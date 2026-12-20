# Models Registry — Day 66: CodeIssue Classifier

Folder ini menyimpan artefak model champion ONNX, *featurizer* teks, checkpoint pembanding, dan metadata kontrak inferensi.

## Inventaris Artefak Model
| File | Arsitektur / Isi | Peran | Status |
| :--- | :--- | :--- | :--- |
| `codeissue_classifier.onnx` | `tfidf_logreg` (`LogisticRegression` *balanced*) | **Model Inferensi Aktif (ONNX CPU)** | Terverifikasi (`ir_version=10`, opset `17`, `diff=5.96e-08`) |
| `text_featurizer.joblib` | `TfidfVectorizer` (20k, 1–2 gram) + `TruncatedSVD` (192) | **Preprocessing Aktif** | Terverifikasi (`train`-only fit) |
| `model_metadata.json` | Metadata champion, kelas, dimensi, hasil validasi ONNX | Kontrak & Audit | Terverifikasi |
| `tfidf_logreg.joblib` | Checkpoint scikit-learn asli `tfidf_logreg` | Audit & Pembanding | Terverifikasi |
| `svd_mlp_pytorch.pt` | `state_dict` PyTorch `IssueMLP` (192→256→128→4) | Arsip Kandidat #3 | Terverifikasi |

## Kontrak Input / Output ONNX
- **Preprocessing Wajib:** Terapkan `clean_issue_text()` (`[CODE_BLOCK]`, `[URL]`, normalisasi spasi) lalu `tfidf.transform([cleaned]).toarray().astype(np.float32)`.
- **Input Tensor:** `tfidf_features` berbentuk `float32[batch, 20000]`.
- **Output:** Label prediksi (`int64`) dan matriks probabilitas 4 kelas (`float32[batch, 4]`).
- **Urutan Kelas Tetap:** `0: bug`, `1: feature`, `2: question`, `3: support`.

## Resep Inferensi Cepat Tanpa Training Ulang
```python
from pathlib import Path
import sys
sys.path.insert(0, "backend")
from app.inference.onnx_issue_classifier import OnnxIssueClassifier

clf = OnnxIssueClassifier()
res = clf.predict(
    title="Application crashes with TypeError on empty JSON",
    body="Steps to reproduce: pass empty payload to parser.",
)
print(res["category"], res["confidence"], res["latency"])
```

## Keterbatasan Model
Model hanya mendukung Bahasa Inggris, tidak menangkap konteks semantik blok kode yang diganti menjadi `[CODE_BLOCK]`, dan memiliki tumpang tindih batas kelas pada `bug` (`F1 0.6625`) serta `question` (`F1 0.6704`).
