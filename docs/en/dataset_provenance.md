# Dataset Provenance & Dataset Card (EN) — Day 66

## 1. Kaggle Input Bundle
The experiment uses the Kaggle bundle `/kaggle/input/datasets/wafabila/day-66-dataset/day66_codeissue_classifier` containing 3 CSV files. Raw datasets are excluded from GitHub via `.gitignore`.

## 2. Upstream Sources & Verification Status
1. **`github_issues_4class_train.csv` (`1,997` rows) & `github_issues_4class_test.csv` (`1,997` rows)**
   - **Original Upstream Source (Verified):** [`pngwn/github-issues-4class` (Hugging Face)](https://huggingface.co/datasets/pngwn/github-issues-4class)
   - **Lineage:** `bug`, `feature`, and `question` come from the **NLBSE'24 Issue Report Classification** benchmark (Kallis et al.), while `support` is sourced from maintainer-assigned GitHub labels.
   - **Schema:** `text` and `label` (`4` balanced classes: `bug`, `feature`, `question`, `support`).
   - **License:** Formal license text is not automatically logged in `reports/dataset_audit.json`; inspect the Hugging Face dataset page above before commercial use.
   - **Role:** `train` joins the training pool; `test` is locked as the **held-out test set** (`1,996` unique rows).

2. **`github_issues_extra_train.csv` (`15,000` raw rows → `2,179` valid rows)**
   - **Distribution Bundle:** Custom `15,000`-row slice hosted in [`wafabila/day-66-dataset` (Kaggle)](https://www.kaggle.com/datasets/wafabila/day-66-dataset).
   - **Candidate Upstream Sources (Matching `title`, `body`, `labels` Schema):** [`sharjeelyunus/github-issues-dataset` (Hugging Face)](https://huggingface.co/datasets/sharjeelyunus/github-issues-dataset) or [`lewtun/github-issues` (Hugging Face)](https://huggingface.co/datasets/lewtun/github-issues).
   - **Verification & License Status:** Exact upstream attribution and formal license require confirmation from the bundle creation script prior to commercial distribution.
   - **Schema:** `title`, `body`, and `labels` (multi-tag list). Only rows matching `{bug, feature, question}` with `>= 10` characters are retained (`2,179` rows).
   - **Role:** Augments the training/validation pool without touching the held-out test set.

## 3. Re-acquiring the Dataset
- Download the primary 4-class train/test splits from `https://huggingface.co/datasets/pngwn/github-issues-4class`.
- For exact `6,170`-row reproduction, attach the Kaggle bundle `wafabila/day-66-dataset`.

## 4. Audit & Leakage Summary
- Clean unique issues: **`6,170`** (`bug`: `2,542`, `feature`: `1,595`, `question`: `1,033`, `support`: `1,000`).
- Exact MD5 duplicates removed: **`3`** (`cross_split_md5_overlap = 0`).
