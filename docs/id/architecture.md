# Arsitektur Sistem Full-Stack (ID) — Day 66

## 1. Gambaran Komponen
- **Frontend (`frontend/src/`):** React 18 + TypeScript + Vite (dibangun ke `frontend/dist/`). Terdiri atas `DashboardPage`, `ControlRail`, `TriageViewport`, dan `TelemetryRail`.
- **Backend (`backend/app/`):** FastAPI modular dengan pemisahan `api/routes`, `core`, `inference`, `schemas`, dan `services`.
- **Inference Engine:** `OnnxIssueClassifier` memuat `models/text_featurizer.joblib` dan `models/codeissue_classifier.onnx` secara *singleton* di CPU (`CPUExecutionProvider`).
- **State Antrean:** `IssueTriageQueueService` menyimpan hingga 250 item di RAM (*zero disk retention*).

## 2. Alur Data Inferensi
`UI Request (JSON / CSV)` → `FastAPI Validation (Pydantic)` → `clean_issue_text()` → `TF-IDF Transform (20k)` → `ONNX Runtime CPU` → `Routing Rules (Team + Labels)` → `In-Memory Queue` → `JSON Response + Latency Breakdown`.
