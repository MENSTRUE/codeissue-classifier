# Notebooks — Day 66: CodeIssue Classifier

Folder ini menyimpan notebook eksperimen asli yang dijalankan penuh di Kaggle GPU Tesla T4 (`smoke_test: False`).

## Daftar Notebook
| File | Tujuan | Lingkungan Teruji |
| :--- | :--- | :--- |
| `day66_codeissue_classifier.ipynb` | Pipeline lengkap end-to-end: audit 3 CSV, deduplikasi MD5, split 85/15 + test terkunci, benchmark 4 model, evaluasi held-out test, ekspor ONNX + ZIP artefak. | Kaggle GPU Tesla T4 · Python `3.13.16` · PyTorch `2.11.0+cu130` |

## Urutan Eksekusi di Kaggle
1. Pasang dataset input `/kaggle/input/datasets/wafabila/day-66-dataset` (memuat folder `day66_codeissue_classifier/`).
2. Aktifkan akselerator **GPU T4 / P100** dan akses **Internet** (untuk instalasi `onnx`, `onnxruntime`, `skl2onnx`).
3. Jalankan **Save Version → Save & Run All** dengan `seed = 42`.

## Keluaran yang Dihasilkan Otomatis
- `models/`: `codeissue_classifier.onnx`, `text_featurizer.joblib`, `tfidf_logreg.joblib`, `svd_mlp_pytorch.pt`, `model_metadata.json`.
- `reports/`: seluruh JSON/CSV audit, metrik validation/test, error analysis, dan `artifact_manifest.json`.
- `assets/plots/`: `01_dataset_overview.png`, `02_learning_curves.png`, `03_test_evaluation.png`.
- `assets/diagrams/inference_pipeline.mmd` dan bundel `/kaggle/working/day66_codeissue_classifier_artifacts.zip`.

> **Catatan Kompatibilitas ONNX Lokal:** Jika `skl2onnx` di Kaggle mengekspor `ir_version > 11` atau opset `> 23`, lihat [docs/id/troubleshooting.md](../docs/id/troubleshooting.md) untuk perintah penyesuaian metadata ke `ir_version=10`, opset `17`.
