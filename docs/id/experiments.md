# Desain Eksperimen & Pemilihan Champion (ID) — Day 66

## 1. Lingkungan & Seed
Dijalankan penuh (`smoke_test: False`, `seed = 42`) pada Kaggle GPU **Tesla T4** (`Python 3.13.16`, `PyTorch 2.11.0+cu130`).

## 2. Perbandingan 4 Kandidat pada Validation Set (`n = 627`)
Sumber: `reports/validation_comparison.csv`.

| Model | Konfigurasi Kunci | Val Macro-F1 | Val Balanced Acc | Val Accuracy |
| :--- | :--- | :---: | :---: | :---: |
| **`tfidf_logreg` (Champion)** | TF-IDF 20k + `LogisticRegression(C=2.0, class_weight="balanced")` | **`0.7619`** | `0.7736` | `0.7879` |
| `tfidf_sgd_log` | TF-IDF 20k + `SGDClassifier(loss="log_loss", alpha=1e-5, balanced)` | `0.7567` | `0.7403` | `0.7911` |
| `svd_mlp_pytorch` | TF-IDF → SVD 192 → MLP (`256→128→4`, SiLU, BN, Dropout, 18 epoch) | `0.7512` | `0.7760` | `0.7815` |
| `baseline_majority` | Prediksi kelas mayoritas `train` (`bug`) | `0.1643` | `0.2500` | `0.4896` |

## 3. Alasan Pemilihan Champion
`tfidf_logreg` dipilih murni karena meraih **Validation Macro-F1 tertinggi (`0.7619`)** sekaligus memiliki keunggulan operasional: tidak kehilangan sinyal kata kunci langka akibat reduksi dimensi SVD, sangat cepat di CPU (`0.02 ms` ONNX), dan mendukung interpretabilitas langsung melalui bobot fitur TF-IDF.
