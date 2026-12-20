from __future__ import annotations

import os
from pathlib import Path


def _resolve_repo_root() -> Path:
    return Path(__file__).resolve().parents[3]


REPO_ROOT: Path = _resolve_repo_root()
MODELS_DIR: Path = REPO_ROOT / "models"
REPORTS_DIR: Path = REPO_ROOT / "reports"
FRONTEND_DIST_DIR: Path = REPO_ROOT / "frontend" / "dist"

MODEL_PATH: Path = Path(os.getenv("MODEL_PATH", str(MODELS_DIR / "codeissue_classifier.onnx")))
if not MODEL_PATH.is_absolute():
    MODEL_PATH = REPO_ROOT / MODEL_PATH

FEATURIZER_PATH: Path = Path(os.getenv("FEATURIZER_PATH", str(MODELS_DIR / "text_featurizer.joblib")))
if not FEATURIZER_PATH.is_absolute():
    FEATURIZER_PATH = REPO_ROOT / FEATURIZER_PATH

METADATA_PATH: Path = Path(os.getenv("METADATA_PATH", str(MODELS_DIR / "model_metadata.json")))
if not METADATA_PATH.is_absolute():
    METADATA_PATH = REPO_ROOT / METADATA_PATH

APP_NAME: str = os.getenv("APP_NAME", "CodeIssue Classifier Studio")
APP_VERSION: str = "1.0.0"
