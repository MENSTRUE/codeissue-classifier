# Utility Scripts — Day 66: CodeIssue Classifier

## Daftar Script
| Script | Fungsi | Cara Menjalankan |
| :--- | :--- | :--- |
| `scripts/verify_repo.py` | Memeriksa 8 folder wajib, memastikan tidak ada `datasets/`, membaca `reports/test_metrics.json`, dan menjalankan 1 uji inferensi nyata pada `models/codeissue_classifier.onnx`. | `python scriptserify_repo.py` |

## Contoh Keluaran Terverifikasi
```text
VERIFY PASS | Champion=tfidf_logreg | Test Macro-F1=0.7292 | BalAcc=0.7260 | Sample Route=BUG (72.5%)
```

## Keamanan
Script hanya membaca file lokal dan menjalankan inferensi di memori tanpa mengubah artefak atau menulis ke disk.
