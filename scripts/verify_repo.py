from __future__ import annotations

import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "backend"))

from app.inference.onnx_issue_classifier import OnnxIssueClassifier  # noqa: E402


def main() -> int:
    required_dirs = ["notebooks", "models", "reports", "assets", "backend", "frontend", "docs", "scripts"]
    for d in required_dirs:
        assert (ROOT / d).is_dir(), f"Missing required directory: {d}"
    assert not (ROOT / "datasets").exists(), "Forbidden 'datasets/' directory found in repo!"

    test_metrics_path = ROOT / "reports" / "test_metrics.json"
    assert test_metrics_path.exists(), "Missing reports/test_metrics.json"
    tm = json.loads(test_metrics_path.read_text(encoding="utf-8"))

    clf = OnnxIssueClassifier()
    pred = clf.predict(
        title="App crashes with TypeError on empty JSON",
        body="Steps to reproduce: send empty payload and observe crash.",
    )
    assert pred["category"] in {"bug", "feature", "question", "support"}

    print(
        f"VERIFY PASS | Champion={tm.get('champion_model')} | "
        f"Test Macro-F1={tm['test_metrics']['macro_f1']:.4f} | "
        f"BalAcc={tm['test_metrics']['balanced_acc']:.4f} | "
        f"Sample Route={pred['category'].upper()} ({pred['confidence']*100:.1f}%)"
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
