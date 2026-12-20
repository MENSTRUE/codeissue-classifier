# Panduan Deployment (ID) — Day 66

## 1. Menjalankan Secara Lokal (Terverifikasi)
```powershell
$env:PYTHONPATH = "$PWDackend"
uvicorn app.main:app --host 127.0.0.1 --port 8000
```
Aplikasi melayani API di `/api/*` dan UI React di `/` (`http://127.0.0.1:8000`).

## 2. Variabel Lingkungan (`.env.example`)
- `APP_NAME`, `APP_ENV`, `HOST`, `PORT`
- `MODEL_PATH` (`models/codeissue_classifier.onnx`)
- `FEATURIZER_PATH` (`models/text_featurizer.joblib`)
- `METADATA_PATH` (`models/model_metadata.json`)

## 3. Checklist Sebelum Deployment Produksi
- [ ] Ganti `allow_origins=["*"]` pada `backend/app/main.py` menjadi daftar domain spesifik.
- [ ] Pasang *reverse proxy* HTTPS (Nginx/Caddy) dan *rate limiting* untuk `/api/triage/csv`.
- [ ] Tambahkan autentikasi API jika dipakai oleh tim internal lintas jaringan.
- [ ] Pertimbangkan penyimpanan persisten (Redis/PostgreSQL) jika antrean tidak boleh hilang saat restart.
