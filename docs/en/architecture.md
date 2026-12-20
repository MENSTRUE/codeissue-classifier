# Full-Stack System Architecture (EN) — Day 66

## 1. Component Overview
- **Frontend (`frontend/src/`):** React 18 + TypeScript + Vite (built into `frontend/dist/`). Composed of `DashboardPage`, `ControlRail`, `TriageViewport`, and `TelemetryRail`.
- **Backend (`backend/app/`):** Modular FastAPI separated into `api/routes`, `core`, `inference`, `schemas`, and `services`.
- **Inference Engine:** `OnnxIssueClassifier` loads `models/text_featurizer.joblib` and `models/codeissue_classifier.onnx` as a CPU singleton (`CPUExecutionProvider`).
- **Queue State:** `IssueTriageQueueService` stores up to 250 triaged issues in RAM (*zero disk retention*).

## 2. Inference Data Flow
`UI Request (JSON / CSV)` → `FastAPI Validation (Pydantic)` → `clean_issue_text()` → `TF-IDF Transform (20k)` → `ONNX Runtime CPU` → `Routing Rules (Team + Labels)` → `In-Memory Queue` → `JSON Response + Latency Breakdown`.
