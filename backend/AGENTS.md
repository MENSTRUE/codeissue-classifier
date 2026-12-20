# Backend AGENTS.md — Day 66: CodeIssue Classifier

## Scope
FastAPI modular backend serving `models/text_featurizer.joblib` (TF-IDF 20k features) and `models/codeissue_classifier.onnx` (`tfidf_logreg` champion) on CPU.

## Rules
- Never fabricate issue classifications or bypass `models/codeissue_classifier.onnx`.
- Apply the exact `clean_issue_text` normalization used during training before TF-IDF transform.
- Never persist submitted GitHub issues or uploaded CSVs to disk (in-memory triage queue only).
- Run `pytest backend/tests -v` after any backend change.
