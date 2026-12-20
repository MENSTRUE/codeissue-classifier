# Backend API — Day 66: CodeIssue Classifier

Backend FastAPI modular yang melayani inferensi CPU `models/codeissue_classifier.onnx` dan menyajikan build statis frontend React dari `frontend/dist/`.

## Arsitektur Modul (`backend/app/`)
- `main.py`: Inisialisasi FastAPI, CORS, pendaftaran router `/api`, dan *SPA fallback* ke `frontend/dist/index.html`.
- `core/config.py`: Resolusi path artefak (`MODEL_PATH`, `FEATURIZER_PATH`, `METADATA_PATH`).
- `core/presets.py`: Pemetaan routing 4 kategori (`team`, `suggested_labels`, `action`) dan 4 *Sample GitHub Issues*.
- `inference/onnx_issue_classifier.py`: Fungsi `clean_issue_text()`, ekstraksi 8 *signal terms* TF-IDF, dan `OnnxIssueClassifier` (`CPUExecutionProvider`).
- `schemas/issue.py`: Kontrak validasi Pydantic untuk request/response.
- `services/queue_service.py`: Antrean triase *in-memory* (maks. 250 item, *zero disk retention*) + ekspor CSV.
- `services/metrics_service.py`: Pembacaan metrik eksperimen asli dari `reports/`.
- `api/routes/`: `health.py`, `metrics.py`, `triage.py`.

## Daftar Endpoint REST API
| Method | Endpoint | Fungsi |
| :---: | :--- | :--- |
| `GET` | `/api/health` | Status kesiapan ONNX, nama champion, dimensi TF-IDF, daftar kelas. |
| `GET` | `/api/metrics` | Mengembalikan seluruh metrik eksperimen asli dari `reports/`. |
| `GET` | `/api/presets` | Mengembalikan 4 sampel GitHub Issue siap uji. |
| `POST` | `/api/triage` | Klasifikasi 1 issue dan menambahkannya ke antrean RAM. |
| `POST` | `/api/triage/batch` | Klasifikasi batch JSON (1–100 item). |
| `POST` | `/api/triage/csv` | Unggah CSV UTF-8 (`<= 2 MB`, maks. 100 baris) dengan kolom `title`/`body`/`repo`. |
| `GET` | `/api/queue` | Daftar antrean triase beserta ringkasan jumlah per kategori. |
| `PATCH` | `/api/queue/{item_id}/toggle` | Ubah status selesai (`resolved`) pada item antrean. |
| `DELETE` | `/api/queue/{item_id}` / `/api/queue` | Hapus satu item atau kosongkan seluruh antrean. |
| `GET` | `/api/queue/csv` | Unduh antrean sebagai `day66_codeissue_triage_queue.csv`. |

## Setup, Run & Testing (PowerShell)
```powershell
pip install -r backendequirements.txt
$env:PYTHONPATH = "$PWDackend"
pytest backend	ests -v
uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```
**Status Pengujian:** `5/5` tes di `backend/tests/test_api.py` lulus (`1.66s`) menggunakan model ONNX asli.
