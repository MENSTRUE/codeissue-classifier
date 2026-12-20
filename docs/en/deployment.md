# Deployment Guidance (EN) — Day 66

## 1. Local Execution (Verified)
```powershell
$env:PYTHONPATH = "$PWDackend"
uvicorn app.main:app --host 127.0.0.1 --port 8000
```
FastAPI serves REST endpoints under `/api/*` and the React production build at `/` (`http://127.0.0.1:8000`).

## 2. Environment Variables (`.env.example`)
- `APP_NAME`, `APP_ENV`, `HOST`, `PORT`
- `MODEL_PATH` (`models/codeissue_classifier.onnx`)
- `FEATURIZER_PATH` (`models/text_featurizer.joblib`)
- `METADATA_PATH` (`models/model_metadata.json`)

## 3. Pre-Production Hardening Checklist
- [ ] Restrict `allow_origins=["*"]` in `backend/app/main.py` to explicit frontend origins.
- [ ] Place behind an HTTPS reverse proxy (Nginx/Caddy) with rate limiting on `/api/triage/csv`.
- [ ] Add API authentication before exposing to internal or public networks.
- [ ] Replace in-memory queue with Redis/PostgreSQL if persistence across restarts is needed.
