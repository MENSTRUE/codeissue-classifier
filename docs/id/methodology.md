# Metodologi Penelitian & Preprocessing (ID) — Day 66

## 1. Perumusan Masalah
Klasifikasi teks multikelas (*4-class supervised classification*) untuk memetakan teks GitHub Issue (`title + body`) ke salah satu kategori `bug`, `feature`, `question`, atau `support`.

## 2. Pipeline Pembersihan Teks (`clean_issue_text`)
Setiap teks issue diproses secara identik pada saat training (notebook) dan inferensi (backend FastAPI):
1. Mengganti blok kode markdown (` ```...``` `) dengan token `[CODE_BLOCK]`.
2. Mengganti seluruh tautan `http(s)://...` dengan token `[URL]`.
3. Menormalisasi *whitespace* berlebih menjadi spasi tunggal.

## 3. Ekstraksi Fitur (Zero-Leakage)
- **`TfidfVectorizer`** (`max_features=20000`, `ngram_range=(1, 2)`, `sublinear_tf=True`, `stop_words="english"`) di-fit **eksklusif pada `train` set** (`3.547` sampel).
- **`TruncatedSVD`** (`n_components=192`, `random_state=42`) di-fit eksklusif pada matriks TF-IDF `train` khusus untuk kandidat PyTorch MLP.

## 4. Penanganan Ketimpangan Kelas
Karena penambahan `github_issues_extra_train.csv` membuat kelas `bug` (`1.735`) jauh lebih besar daripada `support` (`425`) di split `train`, seluruh model *trainable* memakai pembobotan kelas seimbang (`class_weight="balanced"` pada scikit-learn dan bobot invers frekuensi pada `CrossEntropyLoss` PyTorch).

## 5. Kriteria Evaluasi
Metrik primer adalah **Macro-F1** agar keempat kategori memiliki bobot setara, didukung oleh **Balanced Accuracy**, **Accuracy**, **95% Bootstrap CI (500 resample)**, dan metrik per kelas.
