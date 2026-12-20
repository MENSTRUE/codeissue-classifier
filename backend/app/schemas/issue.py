from __future__ import annotations

from typing import Literal
from pydantic import BaseModel, Field

CategoryType = Literal["bug", "feature", "question", "support"]


class IssueTriageRequest(BaseModel):
    title: str = Field(default="", max_length=400, description="GitHub issue title")
    body: str = Field(default="", max_length=6000, description="GitHub issue body/description")
    repo: str = Field(default="", max_length=120, description="Optional repository or component")
    confidence_threshold: float = Field(default=0.50, ge=0.25, le=0.95)


class BatchIssueRequest(BaseModel):
    items: list[IssueTriageRequest] = Field(..., min_length=1, max_length=100)


class ProbabilityItem(BaseModel):
    category: str
    probability: float
    percentage: float


class SignalTerm(BaseModel):
    term: str
    weight: float


class LatencyBreakdown(BaseModel):
    featurize_ms: float
    onnx_ms: float
    postprocess_ms: float
    total_ms: float


class IssueTriageResponse(BaseModel):
    id: str
    timestamp: str
    title: str
    body_preview: str
    repo: str
    category: str
    category_label: str
    routing_team: str
    suggested_labels: list[str]
    recommended_action: str
    confidence: float
    status: Literal["confident", "review_needed"]
    confidence_threshold: float
    resolved: bool
    probabilities: list[ProbabilityItem]
    signal_terms: list[SignalTerm]
    latency: LatencyBreakdown


class BatchIssueResponse(BaseModel):
    count: int
    items: list[IssueTriageResponse]


class HealthResponse(BaseModel):
    status: Literal["ok", "degraded"]
    model_ready: bool
    champion_model: str
    tfidf_dim: int
    classes: list[str]
    onnx_file: str
    featurizer_file: str
