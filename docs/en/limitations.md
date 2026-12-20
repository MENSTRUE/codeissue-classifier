# Limitations & Claim Boundaries (EN) — Day 66

## 1. Technical & Research Limitations
1. **Boundary Overlap (`bug`, `question`, `feature`):** Reflected in Test F1 for `bug` (`0.6625`) and `question` (`0.6704`) as well as live UI tests (middleware question routed to `FEATURE` at 54%, Docker SSL setup routed to `QUESTION` at 58.5%).
2. **Bag-of-Ngrams Constraints:** TF-IDF ignores long-range syntax and code semantics replaced by `[CODE_BLOCK]`.
3. **Train-vs-Test Domain Shift:** Adding `2,179` rows from `github_issues_extra_train.csv` shifts `train` class proportions, contributing to the Validation (`0.7619`) vs Test (`0.7292`) gap.
4. **Exact MD5 Deduplication Only:** Semantic near-duplicates are not filtered.
5. **Incomplete Upstream Metadata:** Original URL & license for `github_issues_extra_train.csv` remain unrecorded in local logs.

## 2. Claim Boundaries
- **Verified:** Research prototype + working local ONNX CPU web studio (`0.7292` Macro-F1, `5/5` API tests passing).
- **Not Claimed:** High-scale production readiness, GitHub App webhooks, non-English support, or formal probability calibration (ECE).
