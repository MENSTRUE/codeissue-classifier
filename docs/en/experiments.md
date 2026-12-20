# Experiments & Champion Selection (EN) — Day 66

## 1. Environment & Seed
Full run (`smoke_test: False`, `seed = 42`) executed on Kaggle **Tesla T4** GPU (`Python 3.13.16`, `PyTorch 2.11.0+cu130`).

## 2. Validation Comparison (`n = 627`)
Source: `reports/validation_comparison.csv`.

| Model | Key Configuration | Val Macro-F1 | Val Balanced Acc | Val Accuracy |
| :--- | :--- | :---: | :---: | :---: |
| **`tfidf_logreg` (Champion)** | 20k TF-IDF + `LogisticRegression(C=2.0, class_weight="balanced")` | **`0.7619`** | `0.7736` | `0.7879` |
| `tfidf_sgd_log` | 20k TF-IDF + `SGDClassifier(loss="log_loss", alpha=1e-5, balanced)` | `0.7567` | `0.7403` | `0.7911` |
| `svd_mlp_pytorch` | TF-IDF → SVD 192 → MLP (`256→128→4`, SiLU, BN, Dropout, 18 epochs) | `0.7512` | `0.7760` | `0.7815` |
| `baseline_majority` | Majority `train` class (`bug`) | `0.1643` | `0.2500` | `0.4896` |

## 3. Champion Selection Rationale
`tfidf_logreg` wins strictly on **Validation Macro-F1 (`0.7619`)** while preserving rare lexical signals lost under SVD compression, achieving sub-millisecond ONNX CPU inference (`0.02 ms`), and enabling transparent TF-IDF signal-term explanations.
