# Reproducibility, Backup & Disaster Recovery (EN) — Day 66

## 1. Local Inference Reproduction (No Retraining)
```powershell
git clone https://github.com/MENSTRUE/codeissue-classifier.git
cd codeissue-classifier
pip install -r backendequirements.txt
Set-Location frontend; npm install; npm run build; Set-Location ..
python scriptserify_repo.py
$env:PYTHONPATH = "$PWDackend"
pytest backend	ests -v
```

## 2. Full Kaggle Experiment Reproduction
1. Open a Kaggle Notebook with GPU Tesla T4 and attach `/kaggle/input/datasets/wafabila/day-66-dataset`.
2. Execute `notebooks/day66_codeissue_classifier.ipynb` (`seed = 42`, `DAY66_SMOKE=0`).
3. Download `day66_codeissue_classifier_artifacts.zip` and extract into the repository root.
4. On local `onnxruntime <= 1.23`, pin `ir_version=10` and opset `17` (see [troubleshooting.md](troubleshooting.md)).

## 3. Backup & Disaster Recovery
- **Code, Models & Reports:** Versioned on GitHub (`https://github.com/MENSTRUE/codeissue-classifier`).
- **Raw Datasets:** Excluded from GitHub; recoverable from Hugging Face (`pngwn/github-issues-4class`) and the Kaggle bundle (`wafabila/day-66-dataset`).
- **Rapid Recovery (< 5 Minutes):** `git clone`, `pip install`, `npm run build`, and `uvicorn` — no retraining required.
