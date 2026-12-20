# AGENTS.md — Operational Engineering Rules (Day 66: CodeIssue Classifier)

## 1. Project Context & Objectives
- **Project:** Day 66 — CodeIssue Classifier (GitHub Issue Triage & Category Router, 100 Days of Projects).
- **Task:** 4-class English GitHub issue classification (`bug`, `feature`, `question`, `support`) using CPU ONNX inference (`tfidf_logreg`).
- **Objective:** Maintain a reproducible, zero-leakage research pipeline and a verified local FastAPI + React + ONNX CPU triage application.

## 2. Source-of-Truth Priority
When discrepancies appear, resolve strictly in this order:
1. Executed experiment artifacts in `reports/*.json` and `reports/*.csv`.
2. Actual code in `backend/app/`, `frontend/src/`, `notebooks/day66_codeissue_classifier.ipynb`, and `scripts/verify_repo.py`.
3. Live verification outputs (`pytest backend/tests -v`, `python scripts/verify_repo.py`).
4. Root `README.md`, then `docs/id/` and `docs/en/`.

## 3. Existing Repository Structure & Filesystem Invariants
- Preserve all 8 core directories: `notebooks/`, `models/`, `reports/`, `assets/`, `backend/`, `frontend/`, `docs/`, `scripts/`.
- **NEVER** create or commit a `datasets/` folder.
- **NEVER** rename root directories or delete verified experiment artifacts in `models/` or `reports/`.

## 4. Before–Now–Next
- **Before:** Raw Kaggle ONNX export (`ir_version=13`, opset `26`) failed on local Windows `onnxruntime 1.23.2`.
- **Now:** ONNX pinned to `ir_version=10`, opset `17`; `tfidf_logreg` champion verified (`Test Macro-F1 = 0.7292`, `5/5 pytest passed`, live UI verified at `http://127.0.0.1:8000`).
- **Next:** Investigate `question`/`feature` and `bug`/`support` boundary overlap, verify upstream URL/license of `github_issues_extra_train.csv`, and add production CORS/Docker hardening if deployed.

## 5. Dataset Handling, Leakage Prevention & Provenance
- `github_issues_4class_test.csv` (deduplicated to `1.996` rows) is the **locked held-out test set** — never train or tune on it.
- Keep `cross_split_md5_overlap = 0`.
- Fit `TfidfVectorizer` and `TruncatedSVD` exclusively on `train` (`3.547` rows).
- Never fabricate upstream verification; keep `github_issues_extra_train.csv` clearly marked as a `15,000`-row slice with schema-matched candidate upstream links until confirmed from the bundle script.

## 6. Model & Checkpoint Integrity
- Production local inference MUST use `models/text_featurizer.joblib` + `models/codeissue_classifier.onnx`.
- Preserve class order `['bug', 'feature', 'question', 'support']` and `clean_issue_text()` preprocessing parity.
- Do not retrain models unless explicitly requested with a documented experimental reason.

## 7. Scientific Integrity Rules
- Always distinguish: Implemented vs Planned, Verified vs Assumed, Validation (`0.7619`) vs Test (`0.7292`), Research Prototype vs Production-Ready.
- Never fabricate metrics, screenshots, or test results.

## 8. Backend, Frontend & API Contract Standards
- Follow component rules in `backend/AGENTS.md` and `frontend/AGENTS.md`.
- Keep `/api/health`, `/api/metrics`, `/api/presets`, `/api/triage`, `/api/triage/csv`, and `/api/queue*` contracts backward-compatible.
- Never persist user-submitted issues or uploaded CSV files to disk.

## 9. Testing, Documentation Sync & Bilingual Rules
- After any backend/model change, run `python scripts/verify_repo.py` and `pytest backend/tests -v`.
- After any frontend change, run `cd frontend && npm run build`.
- Keep `README.md`, `docs/id/`, and `docs/en/` synchronized with equal depth in both Indonesian and English.
- All relative links and Markdown image references must resolve to existing files.

## 10. Definition of Done & Git Hygiene
- Code compiles/builds cleanly, `5/5` API tests pass, `verify_repo.py` prints `VERIFY PASS`, and documentation matches actual code/reports.
- Use conventional commits (`feat(day66):`, `fix(day66):`, `docs(day66):`, `chore(day66):`).
- **Prohibited Actions:** Committing raw datasets/ZIPs, committing `.env` secrets, mocking ONNX inference in production routes, or claiming tests passed without executing them.
