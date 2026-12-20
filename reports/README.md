# Reports & Experiment Evidence — Day 66

Folder ini menyimpan seluruh bukti numerik eksperimen yang dihasilkan langsung oleh `notebooks/day66_codeissue_classifier.ipynb` tanpa modifikasi manual.

## Inventaris Laporan
| Berkas | Isi Utama |
| :--- | :--- |
| `experiment_config.json` | Konfigurasi hyperparameter (`seed=42`, `tfidf_max_features=20000`) & info lingkungan Kaggle Tesla T4. |
| `auxiliary_sources_audit.json` | Audit skema kolom & jumlah baris valid dari 3 berkas CSV mentah. |
| `dataset_audit.json` | Ringkasan `6.170` issues bersih unik, jumlah kelas (`4`), dan sebaran per berkas sumber. |
| `split_summary.csv` | Tabel distribusi jumlah sampel per kelas pada split `train` (`3.547`), `val` (`627`), dan `test` (`1.996`). |
| `leakage_audit.json` | Bukti deduplikasi MD5 (`3` duplikat dibuang) dan `cross_split_md5_overlap = 0`. |
| `validation_comparison.csv` | Perbandingan Macro-F1, Balanced Accuracy, dan Accuracy 4 model pada split `val`. |
| `validation_selection.json` | Keputusan penguncian champion `tfidf_logreg` (Val Macro-F1 `0.7619`). |
| `history_svd_mlp_pytorch.csv` | Riwayat loss & metrik validasi per epoch (`1–18`) untuk kandidat `svd_mlp_pytorch`. |
| `test_metrics.json` | Metrik final held-out test (`Macro-F1 0.7292`, 95% CI `0.7117–0.7487`, confusion matrix). |
| `test_per_class_metrics.csv` | Precision, Recall, F1, dan Support per kategori (`bug`, `feature`, `question`, `support`). |
| `test_errors_top.csv` | 25 contoh salah klasifikasi dengan tingkat keyakinan tertinggi di test set. |
| `onnx_validation.json` | Validasi paritas numerik ONNX (`max_abs_diff = 5.96e-08`, `median_ms_cpu = 0.02`, `passed = True`). |
| `artifact_manifest.json` | Daftar ukuran byte & checksum SHA-256 artefak hasil ekspor Kaggle. |

> **Integritas Data:** Jangan pernah mencampur metrik split `val` (`0.7619`) dengan `test` (`0.7292`).
