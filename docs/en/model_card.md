# Model Card — Day 66: CodeIssue Classifier (`tfidf_logreg` ONNX)

## Model Details
- **Name & Version:** CodeIssue Classifier v1.0 (`models/codeissue_classifier.onnx`)
- **Architecture:** `TfidfVectorizer` (20,000 features, 1–2 gram) + balanced `LogisticRegression` (`C=2.0`) exported via `skl2onnx` and pinned to `ir_version=10`, `ai.onnx` opset `17`.
- **Target Classes:** `['bug', 'feature', 'question', 'support']`.

## Intended Use & Out-of-Scope
- **Intended Use:** Automated first-pass triage for English GitHub issues in a local maintainer workbench.
- **Out-of-Scope:** Unsupervised production auto-assignment, SLA-critical decisions, non-English issues, or deep stack-trace debugging.

## Training & Evaluation Data
- Trained on `3,547` issues (`train`), selected on `627` (`val`), evaluated once on `1,996` balanced held-out test issues (`pngwn/github-issues-4class`).

## Performance Summary (`n = 1,996`)
- **Macro-F1:** `0.7292` (95% CI: `0.7117–0.7487`) | **Balanced Acc:** `0.7260` | **Accuracy:** `0.7260`
- **Per-Class F1:** `support 0.8505`, `feature 0.7333`, `question 0.6704`, `bug 0.6625`.

## Risks, Biases & Mitigations
- Class skew from `github_issues_extra_train.csv` is mitigated via `class_weight="balanced"`, yet `question`/`feature` and `bug`/`support` overlap remains. The Studio provides a **Confidence Guard** (`REVIEW NEEDED`) for human review.
