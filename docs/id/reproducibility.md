# Reproducibility, Backup & Disaster Recovery (ID) — Day 66

## 1. Reproduksi Inferensi Lokal (Tanpa Training Ulang)
```powershell
git clone https://github.com/MENSTRUE/codeissue-classifier.git
cd codeissue-classifier
pip install -r backendequirements.txt
Set-Location frontend; npm install; npm run build; Set-Location ..
python scriptserify_repo.py
$env:PYTHONPATH = "$PWDackend"
pytest backend	ests -v
```

## 2. Reproduksi Eksperimen Penuh di Kaggle
1. Gunakan Kaggle Notebook GPU Tesla T4 dengan input `/kaggle/input/datasets/wafabila/day-66-dataset`.
2. Jalankan `notebooks/day66_codeissue_classifier.ipynb` (`seed = 42`, `DAY66_SMOKE=0`).
3. Unduh `day66_codeissue_classifier_artifacts.zip` dan ekstrak ke root repository.
4. Jika menjalankan di `onnxruntime <= 1.23` lokal, jalankan penyesuaian `ir_version=10` dan opset `17` (lihat [troubleshooting.md](troubleshooting.md)).

## 3. Backup & Disaster Recovery
- **Kode, Model & Laporan:** Tersimpan penuh di GitHub `https://github.com/MENSTRUE/codeissue-classifier` (`models/codeissue_classifier.onnx` dan `models/text_featurizer.joblib` ikut terlacak karena ukurannya masih dalam batas GitHub).
- **Dataset Mentah:** Tidak disimpan di GitHub; cadangan utama berada di Hugging Face (`pngwn/github-issues-4class`) dan bundel Kaggle (`wafabila/day-66-dataset`).
- **Pemulihan Cepat (< 5 Menit):** Cukup `git clone`, `pip install`, `npm run build`, dan `uvicorn`—tidak memerlukan *retraining*.
