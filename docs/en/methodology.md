# Methodology & Preprocessing (EN) — Day 66

## 1. Task Formulation
4-class supervised text classification routing English GitHub issues (`title + body`) into `bug`, `feature`, `question`, or `support`.

## 2. Text Normalization (`clean_issue_text`)
Identical cleaning is applied during training and FastAPI inference:
1. Replace fenced markdown code blocks (` ```...``` `) with `[CODE_BLOCK]`.
2. Replace `http(s)://...` URLs with `[URL]`.
3. Collapse repeated whitespace into a single space.

## 3. Zero-Leakage Feature Extraction
- **`TfidfVectorizer`** (`max_features=20000`, `ngram_range=(1, 2)`, `sublinear_tf=True`, `stop_words="english"`) is fit **exclusively on `train`** (`3,547` samples).
- **`TruncatedSVD`** (`n_components=192`, `random_state=42`) is fit exclusively on the `train` TF-IDF matrix for the PyTorch MLP candidate.

## 4. Class Imbalance Handling
Because `github_issues_extra_train.csv` increases `bug` (`1,735`) relative to `support` (`425`) in `train`, all trainable models apply balanced class weighting (`class_weight="balanced"` in scikit-learn and inverse-frequency weights in PyTorch `CrossEntropyLoss`).

## 5. Evaluation Criteria
Primary metric is **Macro-F1** (equal weight across all 4 categories), supported by **Balanced Accuracy**, **Accuracy**, **95% Bootstrap CI (500 resamples)**, and per-class metrics.
