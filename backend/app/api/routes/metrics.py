from __future__ import annotations

from typing import Any

from fastapi import APIRouter

from app.core.presets import ISSUE_PRESETS
from app.services.metrics_service import load_experiment_metrics

router = APIRouter(tags=["metrics"])


@router.get("/metrics")
def get_metrics() -> dict[str, Any]:
    return load_experiment_metrics()


@router.get("/presets")
def get_presets() -> dict[str, Any]:
    return {"presets": ISSUE_PRESETS}
