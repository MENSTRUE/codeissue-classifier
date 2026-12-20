# Model Card — Day 66: CodeIssue Classifier (`tfidf_logreg` ONNX)

## Detail Model
- **Nama & Versi:** CodeIssue Classifier v1.0 (`models/codeissue_classifier.onnx`)
- **Arsitektur:** `TfidfVectorizer` (20.000 fitur, 1–2 gram) + `LogisticRegression` (*balanced*, `C=2.0`) diekspor via `skl2onnx` dan dikalibrasi ke `ir_version=10`, `ai.onnx` opset `17`.
- **Kelas Target:** `['bug', 'feature', 'question', 'support']`.

## Intended Use & Out-of-Scope
- **Intended Use:** Triase awal otomatis GitHub Issue Bahasa Inggris pada *workbench* lokal atau alat bantu *maintainer*.
- **Out-of-Scope:** Penugasan otomatis tanpa peninjauan manusia, keputusan SLA kritis, issue non-Bahasa Inggris, atau analisis *stack trace* kode mendalam.

## Data Pelatihan & Evaluasi
- Dilatih pada `3.547` issues (`train`), diseleksi pada `627` issues (`val`), diuji satu kali pada `1.996` issues seimbang (`test`) dari `pngwn/github-issues-4class`.

## Ringkasan Performa (`n = 1.996`)
- **Macro-F1:** `0.7292` (95% CI: `0.7117–0.7487`) | **Balanced Acc:** `0.7260` | **Accuracy:** `0.7260`
- **Per Kelas (F1):** `support 0.8505`, `feature 0.7333`, `question 0.6704`, `bug 0.6625`.

## Risiko, Bias & Mitigasi
- Ketimpangan distribusi `train` (dominan `bug` dari data tambahan) telah dimitigasi dengan `class_weight="balanced"`, namun batas `question` vs `feature` dan `bug` vs `support` masih dapat tumpang tindih. Aplikasi menyediakan **Confidence Guard** (`REVIEW NEEDED`) agar prediksi berkeyakinan rendah ditinjau manual.
