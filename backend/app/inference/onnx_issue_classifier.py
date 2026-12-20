from __future__ import annotations

import json
import re
import time
from pathlib import Path
from typing import Any

import joblib
import numpy as np
import onnxruntime as ort

from app.core.config import FEATURIZER_PATH, METADATA_PATH, MODEL_PATH
from app.core.presets import CATEGORY_ROUTING


def clean_issue_text(s: str) -> str:
    s = re.sub(r"```[\s\S]*?```", " [CODE_BLOCK] ", str(s))
    s = re.sub(r"https?://\S+", " [URL] ", s)
    s = re.sub(r"\s+", " ", s).strip()
    return s


def _softmax(logits: np.ndarray) -> np.ndarray:
    shifted = logits - np.max(logits, axis=1, keepdims=True)
    exps = np.exp(shifted)
    return exps / np.sum(exps, axis=1, keepdims=True)


class OnnxIssueClassifier:
    """Runs TF-IDF featurization from text_featurizer.joblib and ONNX CPU inference."""

    def __init__(
        self,
        model_path: Path = MODEL_PATH,
        featurizer_path: Path = FEATURIZER_PATH,
        metadata_path: Path = METADATA_PATH,
    ) -> None:
        self.model_path = Path(model_path)
        self.featurizer_path = Path(featurizer_path)
        self.metadata_path = Path(metadata_path)

        if not self.model_path.exists():
            raise FileNotFoundError(f"ONNX model not found: {self.model_path}")
        if not self.featurizer_path.exists():
            raise FileNotFoundError(f"Text featurizer not found: {self.featurizer_path}")

        bundle = joblib.load(self.featurizer_path)
        self.tfidf = bundle["tfidf"]
        self.svd = bundle.get("svd")
        self.classes: list[str] = list(bundle.get("classes", ["bug", "feature", "question", "support"]))
        self.tfidf_dim: int = int(bundle.get("tfidf_dim", len(self.tfidf.vocabulary_)))
        self.feature_names: np.ndarray = self.tfidf.get_feature_names_out()

        self.metadata: dict[str, Any] = {}
        if self.metadata_path.exists():
            self.metadata = json.loads(self.metadata_path.read_text(encoding="utf-8"))
        self.champion_model: str = str(self.metadata.get("champion_model", "tfidf_logreg"))

        self.session = ort.InferenceSession(str(self.model_path), providers=["CPUExecutionProvider"])
        self.input_name: str = self.session.get_inputs()[0].name

    def _extract_signal_terms(self, x_tfidf_row) -> list[dict[str, Any]]:
        coo = x_tfidf_row.tocoo()
        if coo.nnz == 0:
            return []
        order = np.argsort(coo.data)[::-1][:8]
        return [
            {
                "term": str(self.feature_names[coo.col[idx]]),
                "weight": round(float(coo.data[idx]), 4),
            }
            for idx in order
        ]

    def predict(
        self,
        title: str = "",
        body: str = "",
        repo: str = "",
        confidence_threshold: float = 0.50,
    ) -> dict[str, Any]:
        t_start = time.perf_counter()

        combined_raw = f"{title.strip()}. {body.strip()}".strip(" .")
        cleaned = clean_issue_text(combined_raw)
        if len(cleaned) < 5:
            raise ValueError("Please provide at least 5 characters in the issue title or body.")

        t0 = time.perf_counter()
        x_tfidf = self.tfidf.transform([cleaned])
        signal_terms = self._extract_signal_terms(x_tfidf)
        if self.input_name == "svd_features" and self.svd is not None:
            x_in = self.svd.transform(x_tfidf).astype(np.float32)
        else:
            x_in = x_tfidf.toarray().astype(np.float32)
        featurize_ms = (time.perf_counter() - t0) * 1000.0

        t1 = time.perf_counter()
        outputs = self.session.run(None, {self.input_name: x_in})
        onnx_ms = (time.perf_counter() - t1) * 1000.0

        t2 = time.perf_counter()
        if len(outputs) >= 2:
            probs = np.asarray(outputs[1], dtype=np.float32)[0]
        else:
            probs = _softmax(np.asarray(outputs[0], dtype=np.float32))[0]

        pred_idx = int(np.argmax(probs))
        pred_cat = str(self.classes[pred_idx])
        confidence = float(probs[pred_idx])
        status = "confident" if confidence >= confidence_threshold else "review_needed"

        probabilities = sorted(
            [
                {
                    "category": str(self.classes[i]),
                    "probability": round(float(probs[i]), 6),
                    "percentage": round(float(probs[i]) * 100.0, 2),
                }
                for i in range(len(self.classes))
            ],
            key=lambda x: x["probability"],
            reverse=True,
        )

        route = CATEGORY_ROUTING.get(
            pred_cat,
            {
                "label": pred_cat.upper(),
                "team": "General Triage",
                "suggested_labels": [f"type: {pred_cat}"],
                "action": "Review issue details and assign appropriately.",
            },
        )
        postprocess_ms = (time.perf_counter() - t2) * 1000.0
        total_ms = (time.perf_counter() - t_start) * 1000.0

        display_title = title.strip() or cleaned[:85]
        body_preview = (body.strip() or cleaned)[:180]

        return {
            "title": display_title,
            "body_preview": body_preview,
            "repo": repo.strip() or "default/repo",
            "category": pred_cat,
            "category_label": str(route["label"]),
            "routing_team": str(route["team"]),
            "suggested_labels": list(route["suggested_labels"]),
            "recommended_action": str(route["action"]),
            "confidence": round(confidence, 6),
            "status": status,
            "confidence_threshold": round(confidence_threshold, 4),
            "resolved": False,
            "probabilities": probabilities,
            "signal_terms": signal_terms,
            "latency": {
                "featurize_ms": round(featurize_ms, 3),
                "onnx_ms": round(onnx_ms, 3),
                "postprocess_ms": round(postprocess_ms, 3),
                "total_ms": round(total_ms, 3),
            },
        }


_classifier_singleton: OnnxIssueClassifier | None = None


def get_classifier() -> OnnxIssueClassifier:
    global _classifier_singleton
    if _classifier_singleton is None:
        _classifier_singleton = OnnxIssueClassifier()
    return _classifier_singleton
