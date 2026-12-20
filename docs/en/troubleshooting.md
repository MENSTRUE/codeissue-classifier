# Troubleshooting (EN) — Day 66

## 1. `Unsupported model IR version: 13` or `Opset 26` on ONNX Load
- **Cause:** Newer `skl2onnx` exports on Kaggle stamp IR 13 / Opset 26, whereas local `onnxruntime 1.23.2` supports up to IR 11 / Opset 23.
- **Fix (preserves weights identically):**
```powershell
pip install -q onnx
python -c "import onnx; p='models/codeissue_classifier.onnx'; m=onnx.load(p); m.ir_version=10; [setattr(op, 'version', 17) for op in m.opset_import if op.domain in ('', 'ai.onnx')]; onnx.checker.check_model(m); onnx.save(m, p)"
```
- **Verify:** Run `python scriptserify_repo.py` and confirm `VERIFY PASS`.

## 2. `ModuleNotFoundError: No module named 'app'`
- **Cause:** `PYTHONPATH` does not include `backend`.
- **Fix:** Set `$env:PYTHONPATH = "$PWDackend"` before running `uvicorn` or `pytest`.

## 3. `404` on `http://127.0.0.1:8000`
- **Cause:** `frontend/dist/` has not been built yet.
- **Fix:** Run `cd frontend; npm install; npm run build; cd ..` and restart `uvicorn`.
