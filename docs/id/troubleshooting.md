# Troubleshooting (ID) — Day 66

## 1. `Unsupported model IR version: 13` atau `Opset 26` saat memuat ONNX
- **Penyebab:** `skl2onnx` versi baru di Kaggle menandai metadata IR 13 / Opset 26, sedangkan `onnxruntime 1.23.2` lokal maksimal mendukung IR 11 / Opset 23.
- **Solusi (tanpa mengubah bobot):**
```powershell
pip install -q onnx
python -c "import onnx; p='models/codeissue_classifier.onnx'; m=onnx.load(p); m.ir_version=10; [setattr(op, 'version', 17) for op in m.opset_import if op.domain in ('', 'ai.onnx')]; onnx.checker.check_model(m); onnx.save(m, p)"
```
- **Verifikasi:** Jalankan `python scriptserify_repo.py` hingga muncul `VERIFY PASS`.

## 2. `ModuleNotFoundError: No module named 'app'`
- **Penyebab:** `PYTHONPATH` belum diarahkan ke folder `backend`.
- **Solusi:** Jalankan `$env:PYTHONPATH = "$PWDackend"` di PowerShell sebelum `uvicorn` atau `pytest`.

## 3. Halaman `http://127.0.0.1:8000` mengembalikan `404`
- **Penyebab:** Folder `frontend/dist/` belum dibangun.
- **Solusi:** Jalankan `cd frontend; npm install; npm run build; cd ..` lalu restart `uvicorn`.
