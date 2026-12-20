# Held-Out Evaluation & Error Analysis (EN) — Day 66

## 1. Primary Held-Out Metrics (`n = 1,996`)
Evaluated once after locking `tfidf_logreg` on validation (`reports/test_metrics.json`):
- **Test Macro-F1:** `0.7292` (95% bootstrap CI: `0.7117 – 0.7487`)
- **Test Balanced Accuracy:** `0.7260`
- **Test Accuracy:** `0.7260`

## 2. Per-Class Performance (`reports/test_per_class_metrics.csv`)
| Category | Precision | Recall | F1-Score | Support |
| :--- | :---: | :---: | :---: | :---: |
| `bug` | `0.6890` | `0.6380` | `0.6625` | 500 |
| `feature` | `0.6897` | `0.7827` | `0.7333` | 497 |
| `question` | `0.6307` | `0.7154` | `0.6704` | 499 |
| `support` | `0.9529` | `0.7680` | `0.8505` | 500 |

## 3. Interpretation & Error Analysis
- **`support` achieves `0.9529` precision:** Environment setup, dependency, and installation phrasing is highly distinctive.
- **`bug` vs `question` overlap:** User issues asking *"why does my code fail?"* share both bug symptoms and question phrasing.
- **Top Errors:** The 25 highest-confidence misclassifications are logged in `reports/test_errors_top.csv`.
