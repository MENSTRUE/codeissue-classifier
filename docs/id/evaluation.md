# Evaluasi Held-Out Test & Analisis Error (ID) — Day 66

## 1. Metrik Utama (`n = 1.996`)
Dievaluasi satu kali setelah champion `tfidf_logreg` dikunci di validation (`reports/test_metrics.json`):
- **Test Macro-F1:** `0.7292` (95% CI bootstrap: `0.7117 – 0.7487`)
- **Test Balanced Accuracy:** `0.7260`
- **Test Accuracy:** `0.7260`

## 2. Performa Per Kelas (`reports/test_per_class_metrics.csv`)
| Kelas | Precision | Recall | F1-Score | Support |
| :--- | :---: | :---: | :---: | :---: |
| `bug` | `0.6890` | `0.6380` | `0.6625` | 500 |
| `feature` | `0.6897` | `0.7827` | `0.7333` | 497 |
| `question` | `0.6307` | `0.7154` | `0.6704` | 499 |
| `support` | `0.9529` | `0.7680` | `0.8505` | 500 |

## 3. Interpretasi & Error Analysis
- **Kelas `support` paling presisi (`0.9529`):** Kosakata kendala instalasi, lingkungan, dan permintaan bantuan sangat distingtif di korpus ini.
- **Tumpang tindih `bug` & `question`:** Banyak issue pengguna yang menanyakan *"kenapa kode saya error?"* mengandung gejala *bug* sekaligus struktur kalimat *question*.
- **Audit Error Teratas:** 25 salah klasifikasi dengan kepercayaan tertinggi tersimpan lengkap di `reports/test_errors_top.csv`.
