# Day 66 — CodeIssue Classifier: GitHub Issue Triage & Category Router

> **Seri:** 100 Days of Projects (Day 66) · **Tugas:** Klasifikasi Otomatis 4 Kategori GitHub Issue (`bug`, `feature`, `question`, `support`) · **Champion:** `tfidf_logreg` (TF-IDF 20.000 fitur + Logistic Regression *balanced* → ONNX CPU) · **Held-Out Test Macro-F1:** `0.7292` (`n = 1.996`) · **ONNX CPU Latency:** `0.02 ms` (Kaggle benchmark) / `~1.02 ms` *end-to-end* lokal.

![CodeIssue Classifier Studio — Live Demo](assets/screenshots/live_demo_studio.png)
*Tangkapan layar aktual aplikasi **CodeIssue Classifier Studio** yang berjalan lokal pada `http://127.0.0.1:8000` dengan inferensi ONNX CPU (`ONNX READY`, `Zero Disk Retention`, latensi total `1.02 ms`), menampilkan routing 4 sampel GitHub issue, skor probabilitas 4 kelas, kata kunci TF-IDF, dan panel telemetri metrik eksperimen.*

---

## Navigasi Dokumentasi Bilingual
- **Dokumentasi Lengkap Bahasa Indonesia:** [docs/id/README.md](docs/id/README.md)
- **Complete English Documentation:** [docs/en/README.md](docs/en/README.md)
- **Indeks Dokumentasi & Hierarki Source-of-Truth:** [docs/README.md](docs/README.md)
- **Panduan Operasional Coding Agent:** [AGENTS.md](AGENTS.md)

---

## 1. Identitas Proyek
| Atribut | Nilai Terverifikasi |
| :--- | :--- |
| **Nama Proyek** | Day 66 — CodeIssue Classifier: GitHub Issue Triage & Category Router |
| **Repository GitHub** | `https://github.com/MENSTRUE/codeissue-classifier` |
| **Domain Masalah** | Natural Language Processing (NLP) / Software Engineering Issue Triage |
| **Model Champion** | `tfidf_logreg` (`TfidfVectorizer` 20.000 fitur 1–2 gram + `LogisticRegression` *balanced*) |
| **Runtime Produksi Lokal** | `onnxruntime` CPU (`models/codeissue_classifier.onnx`, `ir_version=10`, `ai.onnx` opset `17`) |
| **Stack Aplikasi** | FastAPI + Pydantic + ONNX Runtime (Backend) · React 18 + TypeScript + Vite (Frontend) |
| **Lisensi Kode** | MIT License ([LICENSE](LICENSE)) |

## 2. Professional Overview
**CodeIssue Classifier** adalah prototipe riset dan aplikasi web lokal *end-to-end* untuk mengklasifikasikan laporan GitHub Issue secara otomatis ke dalam empat kategori operasional: **`bug`**, **`feature`**, **`question`**, dan **`support`**. Seluruh pipeline—mulai dari audit 3 berkas CSV, deduplikasi MD5 lintas split, pembandingan 4 kandidat model (linear & *deep learning* PyTorch), evaluasi satu kali pada *held-out test set*, hingga ekspor ONNX CPU dan antarmuka *triage studio*—dirancang secara *zero-leakage*, ringan di CPU, dan tanpa ketergantungan pada API LLM eksternal.

## 3. Executive Summary
- **Data Bersih & Bebas Kebocoran:** Dari 3 berkas CSV (`18.994` baris mentah), diperoleh **`6.170` issues unik bersih** lintas 4 kelas setelah penyaringan label target dan penghapusan `3` duplikat MD5 eksak (`0` irisan MD5 antara `train`, `val`, dan `test`).
- **Seleksi Champion Berbasis Validation (`n = 627`):** `tfidf_logreg` keluar sebagai pemenang (**Validation Macro-F1 = `0.7619`**, Balanced Acc = `0.7736`), mengungguli `tfidf_sgd_log` (`0.7567`), `svd_mlp_pytorch` (`0.7512`), dan `baseline_majority` (`0.1643`).
- **Performa Held-Out Test (`n = 1.996`):** **Test Macro-F1 = `0.7292`** (`95% CI: 0.7117–0.7487`), **Balanced Accuracy = `72.60%`**, **Accuracy = `72.60%`**, dengan performa tertinggi pada kelas `support` (`F1 = 0.8505`) dan `feature` (`F1 = 0.7333`).
- **Paritas ONNX & Aplikasi Terverifikasi:** Ekspor `models/codeissue_classifier.onnx` lulus `onnx.checker` dengan `max_abs_diff = 5.96e-08` (`passed = True`), seluruh `5/5` pengujian API `pytest` lulus dalam `1.66s`, dan aplikasi *full-stack* berjalan mulus di `http://127.0.0.1:8000`.

## 4. Real-World Problem Statement
Tim *open-source* dan rekayasa perangkat lunak menerima puluhan hingga ratusan GitHub Issue setiap hari yang bercampur antara laporan *crash/bug*, permintaan fitur baru, pertanyaan pemakaian API, dan kendala instalasi/lingkungan (*support*). Triase manual memakan waktu *maintainer*, sementara pemanggilan API LLM berbayar untuk setiap issue yang masuk menimbulkan biaya berulang, latensi jaringan, dan risiko privasi kode internal.

## 5. Target Users dan Use Cases
- **Open-Source Maintainer:** Mengelompokkan issue masuk secara cepat, menyarankan label GitHub (`type: bug`, `type: feature`, dll.), dan mengarahkan ke tim yang sesuai.
- **Engineering Lead / QA Triage:** Memproses daftar issue secara *batch* (unggahan CSV hingga 100 baris) dan mengekspor antrean terklasifikasi ke CSV.
- **ML/NLP Engineer & Peneliti:** Mempelajari studi kasus perbandingan model linear TF-IDF *sparse* vs PyTorch MLP berbasis TruncatedSVD pada data teks issue berukuran menengah.

## 6. Objectives dan Research Questions
1. **RQ1 (Model Selection):** Apakah model linear *sparse* (`tfidf_logreg`, `tfidf_sgd_log`) mampu mengungguli jaringan saraf *dense* (`svd_mlp_pytorch` 192 dimensi) pada korpus GitHub Issue `6.170` sampel? *(Hasil: Ya, `tfidf_logreg` unggul tipis `0.7619` vs `0.7512` pada Validation Macro-F1.)*
2. **RQ2 (Generalization):** Seberapa konsisten performa champion pada *held-out test set* seimbang (`n = 1.996`) dan kelas mana yang paling sering tumpang tindih? *(Hasil: Macro-F1 `0.7292`; kelas `bug` dan `question` memiliki tumpang tindih lebih tinggi dibanding `support`.)*
3. **RQ3 (CPU Deployment):** Apakah model champion dapat diekspor ke ONNX CPU dengan paritas numerik `< 1e-4` dan latensi sub-milidetik untuk antarmuka triase *real-time*? *(Hasil: Ya, `diff = 5.96e-08`, ONNX `0.02–0.11 ms`.)*

## 7. Scope dan Non-Goals
| Dalam Cakupan (Implemented & Evaluated) | Di Luar Cakupan (Non-Goals) |
| :--- | :--- |
| Klasifikasi 4 kategori GitHub Issue (`bug`, `feature`, `question`, `support`) dari teks `title + body` Bahasa Inggris. | Penugasan otomatis ke *developer* individu (*assignee routing*) atau integrasi *webhook* GitHub App produksi. |
| Perbandingan 4 model (`baseline_majority`, `tfidf_logreg`, `tfidf_sgd_log`, `svd_mlp_pytorch`) secara *zero-leakage*. | Estimasi tingkat keparahan (*severity/priority*), deteksi *duplicate issue* semantik, atau *root-cause analysis* kode. |
| Ekspor ONNX CPU, REST API FastAPI, antrean triase RAM (tanpa simpan disk), unggah/ekspor CSV, dan UI React Studio. | Pemrosesan *stack trace* biner panjang, *diff* kode multi-file, atau dukungan multibahasa selain Inggris. |

## 8. Before–Now–Next
- **Before:** Triase issue dilakukan manual tanpa pemisahan kebocoran data; ekspor awal `skl2onnx` dari Kaggle menghasilkan metadata `ir_version = 13` dan `ai.onnx` opset `26` yang gagal dimuat pada `onnxruntime 1.23.2` lokal Windows.
- **Now:** Pipeline Kaggle v2 terverifikasi penuh (`6.170` issues unik, `0` kebocoran MD5), champion `tfidf_logreg` mencapai Test Macro-F1 `0.7292`, file `models/codeissue_classifier.onnx` telah dikalibrasi ke `ir_version = 10` dan opset `17` tanpa mengubah bobot, `5/5` tes API `pytest` lulus, dan aplikasi React + FastAPI Studio berjalan lokal di `http://127.0.0.1:8000`.
- **Next:** Menyelidiki batas kelas `question` vs `feature` dan `bug` vs `support` (misalnya dengan *fine-tuning* encoder ringan seperti MiniLM/SetFit atau kalibrasi probabilitas), memverifikasi tautan hulu resmi untuk `github_issues_extra_train.csv`, serta menyiapkan paket Docker produksi jika diperlukan.

## 9. Current Implementation Status
| Komponen | Status | Bukti Verifikasi |
| :--- | :--- | :--- |
| Eksperimen & Notebook Kaggle | **Selesai (Verified)** | `notebooks/day66_codeissue_classifier.ipynb` (`smoke_test: False`, GPU Tesla T4) |
| Model ONNX & Featurizer | **Selesai (Verified)** | `models/codeissue_classifier.onnx`, `models/text_featurizer.joblib`, `scripts/verify_repo.py` (`VERIFY PASS`) |
| Backend FastAPI & API Tests | **Selesai (Verified)** | `backend/app/main.py`, `pytest backend/tests -v` (**5/5 passed** dalam `1.66s`) |
| Frontend React Studio | **Selesai (Verified)** | `npm run build` sukses (`1.14s`), live UI teruji di `http://127.0.0.1:8000` |
| Dokumentasi Bilingual | **Selesai (Verified)** | `README.md`, `AGENTS.md`, 8 README komponen, `docs/id/` & `docs/en/` |
| Deployment Cloud / GitHub App | **Direncanakan (Not Implemented)** | Belum ada Dockerfile/CI-CD atau integrasi *webhook* GitHub |

## 10. Key Features dan Feature Maturity
| Fitur | Kematangan | Keterangan |
| :--- | :--- | :--- |
| Klasifikasi Issue Tunggal (`POST /api/triage`) | **Verified (Live)** | Mengembalikan kategori, tim routing, *suggested labels*, probabilitas 4 kelas, dan latensi CPU. |
| Explainability TF-IDF Signal Terms | **Verified (Live)** | Menampilkan hingga 8 *n-gram* TF-IDF dengan bobot tertinggi yang memicu prediksi. |
| Confidence Guard Slider (`30%–90%`) | **Verified (Live)** | Menandai prediksi di bawah ambang batas sebagai `REVIEW NEEDED`. |
| Batch CSV Triage (`POST /api/triage/csv`) | **Verified (Tested)** | Memproses hingga 100 baris CSV (`<= 2 MB`) secara *in-memory* tanpa menulis ke disk. |
| Interactive Issue Triage Queue + Export CSV | **Verified (Live)** | Filter per kategori, centang selesai (*progress bar*), hapus, dan ekspor ke `day66_codeissue_triage_queue.csv`. |

## 11. System Architecture
```mermaid
flowchart LR
    UI["React 18 + Vite Studio<br/>(ControlRail · TriageViewport · TelemetryRail)"] -->|HTTP JSON / FormData| API["FastAPI Modular Backend<br/>(/api/triage, /api/queue, /api/metrics)"]
    API --> CLEAN["clean_issue_text()<br/>([CODE_BLOCK], [URL], whitespace)"]
    CLEAN --> TFIDF["models/text_featurizer.joblib<br/>(TfidfVectorizer 20k, 1-2 gram)"]
    TFIDF -->|float32[batch, 20000]| ONNX["ONNX Runtime CPU<br/>(models/codeissue_classifier.onnx)"]
    ONNX --> ROUTE["Routing Rules & Queue Service<br/>(In-Memory RAM, Zero Disk Retention)"]
    ROUTE --> UI
```

Lihat juga diagram pipeline inferensi di [assets/diagrams/inference_pipeline.mmd](assets/diagrams/inference_pipeline.mmd) dan detail arsitektur di [docs/id/architecture.md](docs/id/architecture.md).

## 12. End-to-End Workflow
1. Pengguna memasukkan `Issue Title`, `Issue Body`, dan `Repository` (atau memilih salah satu dari 4 *Sample GitHub Issues* / mengunggah file CSV).
2. Backend membersihkan teks menggunakan fungsi `clean_issue_text` yang identik dengan saat pelatihan (mengganti blok kode *fenced* menjadi `[CODE_BLOCK]` dan tautan menjadi `[URL]`).
3. `text_featurizer.joblib` mengubah teks menjadi vektor TF-IDF `float32[1, 20000]` sekaligus mengekstrak 8 *signal terms* teratas.
4. `onnxruntime.InferenceSession` (`CPUExecutionProvider`) menjalankan `codeissue_classifier.onnx` untuk menghasilkan probabilitas 4 kategori.
5. Backend memetakan kategori ke tim tujuan, rekomendasi aksi, serta label GitHub, lalu menyimpannya di antrean RAM dan mengembalikan respons JSON lengkap dengan rincian latensi (`TF-IDF`, `ONNX`, `POST`).

## 13. Dataset Sources dan Provenance
Proyek ini menggunakan bundel input Kaggle `/kaggle/input/datasets/wafabila/day-66-dataset/day66_codeissue_classifier` yang memuat 3 berkas CSV:

| Berkas di Bundel | Baris Mentah / Valid | Kolom Terdeteksi | Peran di Proyek | Sumber Hulu Asli & Status Verifikasi |
| :--- | :---: | :--- | :--- | :--- |
| `github_issues_4class_train.csv` | `1.997` / `1.997` | `text`, `label` | Korpus Latih Utama (`bug`, `feature`, `question`, `support`) | **Terverifikasi:** [`pngwn/github-issues-4class` (Hugging Face)](https://huggingface.co/datasets/pngwn/github-issues-4class) — `bug`/`feature`/`question` dari benchmark **NLBSE'24** (Kallis et al.) + kelas `support` dari label GitHub *maintainer*. |
| `github_issues_4class_test.csv` | `1.997` / `1.997` | `text`, `label` | **Held-Out Test Set Terkunci** (`1.996` unik setelah deduplikasi MD5) | **Terverifikasi:** Split uji resmi [`pngwn/github-issues-4class` (Hugging Face)](https://huggingface.co/datasets/pngwn/github-issues-4class). |
| `github_issues_extra_train.csv` | `15.000` / `2.179` | `title`, `body`, `labels` | Tambahan Korpus Latih (hanya baris berlabel `bug`, `feature`, `question`) | **Potongan *custom* `15.000` baris** dari bundel [`wafabila/day-66-dataset` (Kaggle)](https://www.kaggle.com/datasets/wafabila/day-66-dataset). Kandidat hulu paling mendekati berdasarkan skema (`title`, `body`, `labels`): [`sharjeelyunus/github-issues-dataset`](https://huggingface.co/datasets/sharjeelyunus/github-issues-dataset) atau [`lewtun/github-issues`](https://huggingface.co/datasets/lewtun/github-issues) *(status hulu pasti & lisensi masih perlu konfirmasi dari skrip pembuatan bundel)*. |

- **Penyimpanan Lokal:** Folder `datasets/` tidak disimpan di GitHub (diblokir `.gitignore`). Lihat [docs/id/dataset_provenance.md](docs/id/dataset_provenance.md) untuk panduan memperoleh kembali dataset.

## 14. Dataset Licensing dan Attribution
- **`pngwn/github-issues-4class` (Hugging Face):** Tautan sumber hulu terverifikasi; teks lisensi formal tidak dicatat otomatis di `reports/dataset_audit.json`, sehingga pengguna wajib memeriksa halaman dataset Hugging Face terkait (serta ketentuan benchmark NLBSE'24) sebelum distribusi komersial.
- **`github_issues_extra_train.csv`:** Tersedia di bundel [`wafabila/day-66-dataset`](https://www.kaggle.com/datasets/wafabila/day-66-dataset) sebagai potongan `15.000` baris (kandidat hulu: [`sharjeelyunus/github-issues-dataset`](https://huggingface.co/datasets/sharjeelyunus/github-issues-dataset) / [`lewtun/github-issues`](https://huggingface.co/datasets/lewtun/github-issues)); sumber hulu pasti & lisensi resmi wajib dikonfirmasi sebelum penggunaan komersial.
- **Kode Aplikasi & Dokumentasi:** Berlisensi MIT ([LICENSE](LICENSE)).

## 15. Dataset Discovery dan Audit
Audit otomatis pada sel 2 notebook (`reports/auxiliary_sources_audit.json` & `reports/dataset_audit.json`) memindai seluruh CSV, menormalisasi label multi-tag (`ast.literal_eval` / pemisah koma), dan menyaring teks `< 10` karakter:
- `github_issues_4class_train.csv`: `1.997` baris valid (4 kelas).
- `github_issues_4class_test.csv`: `1.997` baris valid (4 kelas).
- `github_issues_extra_train.csv`: dari `15.000` baris mentah, hanya **`2.179` baris** yang memiliki label cocok dengan himpunan target (`bug`, `feature`, `question`) dan teks valid; sisanya dibuang secara deterministik.
- Total akhir korpus bersih unik: **`6.170` issues**.

![Dataset Overview](assets/plots/01_dataset_overview.png)
*Grafik distribusi 4 kategori GitHub Issue per split (`train`, `val`, `test`) dan histogram panjang kata teks issue. Terlihat kelas `bug` mendominasi split `train`/`val` karena tambahan dari `github_issues_extra_train.csv`, sedangkan `test` set seimbang (~500 per kelas).*

## 16. Label / Class Definitions
| Indeks | Kelas | Definisi Operasional | Tim Routing Default di Studio |
| :---: | :--- | :--- | :--- |
| `0` | `bug` | Laporan kesalahan program, *crash*, *exception*, regresi, atau perilaku tak sesuai spesifikasi. | Core Engineering / Bug Triage |
| `1` | `feature` | Permintaan fitur baru, peningkatan fungsionalitas (*enhancement*), atau usulan API baru. | Product & Roadmap |
| `2` | `question` | Pertanyaan cara penggunaan, arsitektur, contoh kode, atau klarifikasi dokumentasi. | Community & DevRel |
| `3` | `support` | Bantuan instalasi, konfigurasi lingkungan, error dependensi/SSL/Docker, atau kendala *setup*. | Technical Support |

## 17. Data Cleaning dan Preprocessing
1. **Penggabungan Teks:** Jika file memiliki `title` dan `body`, keduanya digabung menjadi `"{title}. {body}"`.
2. **Normalisasi Teks (`clean_issue_text`):**
   - Blok kode *markdown* (` ```...``` `) diganti token `[CODE_BLOCK]`.
   - URL `http(s)://...` diganti token `[URL]`.
   - Spasi berlebih dirapikan menjadi spasi tunggal.
3. **Ekstraksi Fitur (`train`-only fit):** `TfidfVectorizer(max_features=20000, ngram_range=(1, 2), sublinear_tf=True, stop_words="english")` di-fit **hanya pada `train` set** (`3.547` baris). Untuk kandidat PyTorch MLP, `TruncatedSVD(n_components=192, random_state=42)` juga di-fit murni pada matriks TF-IDF `train`.

## 18. Dataset Split dan Sample Distribution
Split `test` dikunci dari `github_issues_4class_test.csv` (terdeduplikasi MD5), sedangkan gabungan bersih `github_issues_4class_train.csv` + `github_issues_extra_train.csv` (`4.174` baris) dibagi secara berstrata **85% train / 15% val** (`seed = 42`). Sumber: `reports/split_summary.csv`.

| Split | `bug` | `feature` | `question` | `support` | **Total** |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **`train`** | 1.735 | 933 | 454 | 425 | **3.547** |
| **`val`** | 307 | 165 | 80 | 75 | **627** |
| **`test`** (Held-Out) | 500 | 497 | 499 | 500 | **1.996** |
| **Total** | **2.542** | **1.595** | **1.033** | **1.000** | **6.170** |

## 19. Duplicate / Leakage Assessment
Audit kebocoran (`reports/leakage_audit.json`):
- **Deduplikasi MD5 Eksak:** `3` duplikat eksak (berbasis MD5 teks *lowercase* bersih) dibuang sebelum pemodelan (`1` dari test set, `2` dari pool latih).
- **Irisan Lintas Split:** `cross_split_md5_overlap = 0` (terverifikasi melalui `assert md5_tr.isdisjoint(md5_va) and md5_tr.isdisjoint(md5_te) and md5_va.isdisjoint(md5_te)`).
- **Keterbatasan Audit Kebocoran:** Deduplikasi berbasis MD5 hanya mendeteksi teks identik persis, belum mendeteksi *near-duplicate* semantik atau parafrase.

## 20. Model Architecture
Champion **`tfidf_logreg`** menggabungkan representasi *sparse* TF-IDF 1–2 gram (`20.000` dimensi, *sublinear TF*, *English stop words*) dengan `LogisticRegression(C=2.0, max_iter=1000, class_weight="balanced", random_state=42)`. Pemberian bobot kelas seimbang (`class_weight="balanced"`) mengompensasi ketimpangan distribusi kelas `train` (di mana `bug` berjumlah `1.735` sementara `support` `425`).

## 21. Experiment Design dan Baseline
Empat kandidat dibandingkan pada split `val` (`n = 627`) yang identik:
1. **`baseline_majority`:** Prediksi selalu kelas mayoritas `train` (`bug`) sebagai batas bawah.
2. **`tfidf_logreg`:** TF-IDF 20k + Logistic Regression (`C=2.0`, `class_weight="balanced"`).
3. **`tfidf_sgd_log`:** TF-IDF 20k + SGDClassifier (`loss="log_loss"`, `alpha=1e-5`, `class_weight="balanced"`).
4. **`svd_mlp_pytorch`:** TF-IDF 20k → `TruncatedSVD(192)` → PyTorch MLP (`192 → 256 → 128 → 4`, `BatchNorm1d`, `SiLU`, `Dropout 0.30/0.20`, `CrossEntropyLoss` berbobot kelas, `AdamW lr=1.5e-3`, `18` epoch di GPU Tesla T4).

## 22. Training Configuration
| Parameter | Nilai |
| :--- | :--- |
| Global Seed | `42` (`random`, `numpy`, `torch`, `PYTHONHASHSEED`) |
| `max_train_rows` / `val_ratio` | `25.000` (batas atas) / `0.15` |
| `tfidf_max_features` / `ngram_range` | `20.000` / `(1, 2)` |
| `svd_components` | `192` |
| PyTorch MLP (`epochs`, `batch_size`, `lr`) | `18`, `128`, `1.5e-3` (GPU Tesla T4, `smoke_test=False`) |

## 23. Champion Model Selection Logic
Pemilihan champion dilakukan **murni pada Validation Set (`n = 627`)** menggunakan metrik primer **Validation Macro-F1** (dengan *tie-breaker* Validation Balanced Accuracy) dan hanya mempertimbangkan model *trainable*. Test set tidak pernah disentuh selama pemilihan model.

## 24. Validation Metrics
Sumber: `reports/validation_comparison.csv` & `reports/validation_selection.json`.

| Peringkat | Model | Trainable | Val Macro-F1 | Val Balanced Acc | Val Accuracy |
| :---: | :--- | :---: | :---: | :---: | :---: |
| **1 (Champion)** | **`tfidf_logreg`** | Ya | **`0.7619`** (`0.761861`) | `0.7736` (`0.773564`) | `0.7879` (`0.787879`) |
| 2 | `tfidf_sgd_log` | Ya | `0.7567` (`0.756667`) | `0.7403` (`0.740324`) | `0.7911` (`0.791069`) |
| 3 | `svd_mlp_pytorch` | Ya | `0.7512` (`0.751209`) | `0.7760` (`0.776045`) | `0.7815` (`0.781499`) |
| 4 | `baseline_majority` | Tidak | `0.1643` (`0.164347`) | `0.2500` (`0.250000`) | `0.4896` (`0.489633`) |

![Learning Curves and Validation Comparison](assets/plots/02_learning_curves.png)
*Kiri: Kurva penurunan training loss `svd_mlp_pytorch` selama 18 epoch. Kanan: Perbandingan Validation Macro-F1 keempat kandidat yang menunjukkan keunggulan `tfidf_logreg` (`0.7619`).*

## 25. Final Held-Out Test Metrics
Dievaluasi **satu kali** menggunakan champion `tfidf_logreg` pada `test` set (`n = 1.996`). Sumber: `reports/test_metrics.json`.

| Metrik Held-Out Test (`n = 1.996`) | Nilai |
| :--- | :---: |
| **Test Macro-F1** | **`0.7292`** |
| **95% Bootstrap CI (Test Macro-F1, 500 resample)** | **`0.7117 – 0.7487`** |
| **Test Balanced Accuracy** | **`0.7260` (`72.60%`)** |
| **Test Accuracy** | **`0.7260` (`72.60%`)** |

## 26. Per-Class Metrics dan Confusion Matrix
Sumber: `reports/test_per_class_metrics.csv`.

| Kategori Issue | Precision | Recall | F1-Score | Support (`n`) |
| :--- | :---: | :---: | :---: | :---: |
| **`support`** | `0.9529` | `0.7680` | **`0.8505`** | 500 |
| **`feature`** | `0.6897` | `0.7827` | **`0.7333`** | 497 |
| **`question`** | `0.6307` | `0.7154` | **`0.6704`** | 499 |
| **`bug`** | `0.6890` | `0.6380` | **`0.6625`** | 500 |

![Test Confusion Matrix and Per-Category F1](assets/plots/03_test_evaluation.png)
*Kiri: Confusion matrix held-out test (`n = 1.996`). Kanan: Perbandingan F1-Score per kategori yang menegaskan ketajaman deteksi `support` (`0.8505`) dan tantangan tumpang tindih pada `bug` (`0.6625`) serta `question` (`0.6704`).*

## 27. Error Analysis dan Results Interpretation
- **Mengapa `tfidf_logreg` mengalahkan `svd_mlp_pytorch`?** Fitur kata kunci spesifik isu GitHub (mis. `typeerror`, `crash`, `feature request`, `how to`, `install`, `ssl`) langsung tertangkap pada ruang *sparse* `20.000` dimensi, sedangkan kompresi linear `TruncatedSVD(192)` menghilangkan sebagian sinyal leksikal berfrekuensi rendah.
- **Gap Validation (`0.7619`) vs Test (`0.7292`):** Penurunan `~0.033` F1 wajar terjadi karena `train`/`val` mengandung `2.179` sampel tambahan dari `github_issues_extra_train.csv` (dominan `bug`), sedangkan `test` set 100% berasal dari `github_issues_4class_test.csv` yang seimbang 4 kelas.
- **Observasi Uji Live UI:** Pada uji langsung 4 sampel di Studio, *crash* `TypeError` terklasifikasi akurat sebagai `BUG` (`55%`) dan permintaan *webhook/dark mode* sebagai `FEATURE` (`79%`). Namun pertanyaan *"How do I pass custom headers to the authentication middleware?"* terprediksi `FEATURE` (`54%`) dan kendala instalasi Docker SSL terprediksi `QUESTION` (`58.5%`, *runner-up* `SUPPORT 18.3%`)—mencerminkan tumpang tindih semantik nyata antar kelas yang konsisten dengan Test Macro-F1 `0.7292`. Detail 25 error berkeyakinan tertinggi tersimpan di `reports/test_errors_top.csv`.

## 28. Model Artifacts dan Inference Contracts
| Artefak | Lokasi | Deskripsi & Kontrak |
| :--- | :--- | :--- |
| Model ONNX Champion | `models/codeissue_classifier.onnx` | `tfidf_logreg` (input `tfidf_features`: `float32[batch, 20000]`; output label + probabilitas 4 kelas; `ir_version=10`, opset `17`). |
| Featurizer Bundle | `models/text_featurizer.joblib` | Dictionary berisi `tfidf` (`TfidfVectorizer` 20k), `svd`, `svd_dim=192`, `tfidf_dim=20000`, `classes`. |
| Metadata Model | `models/model_metadata.json` | Mencatat champion, kelas, dimensi fitur, dan ringkasan validasi ONNX (`diff=5.96e-08`, `cpu=0.02 ms`). |
| Checkpoint Pembanding | `models/tfidf_logreg.joblib`, `models/svd_mlp_pytorch.pt` | Disimpan untuk audit & reproduksi; aplikasi *production* lokal memakai ONNX. |

> **Catatan Checksum (`reports/artifact_manifest.json`):** `reports/artifact_manifest.json` menyimpan SHA-256 seluruh artefak hasil ekspor Kaggle. Karena `models/codeissue_classifier.onnx` telah dikalibrasi metadata-nya secara lokal (`ir_version 13 → 10`, `ai.onnx` opset `26 → 17` tanpa mengubah bobot), SHA-256 file ONNX lokal berbeda dari entri awal manifest Kaggle.

## 29. Backend dan API Capabilities
Backend FastAPI modular (`backend/app/`) menyediakan:
- `GET /api/health` — Status kesiapan model ONNX, dimensi TF-IDF, dan daftar kelas.
- `GET /api/metrics` & `GET /api/presets` — Membaca metrik asli dari `reports/` dan 4 sampel issue.
- `POST /api/triage` — Klasifikasi 1 issue (`title`, `body`, `repo`, `confidence_threshold`).
- `POST /api/triage/batch` & `POST /api/triage/csv` — Triase *batch* JSON atau CSV (maks. `100` baris, `2 MB`).
- `GET /api/queue`, `PATCH /api/queue/{id}/toggle`, `DELETE /api/queue/{id}`, `DELETE /api/queue`, `GET /api/queue/csv` — Manajemen antrean triase *in-memory* dan ekspor CSV.

Detail lengkap: [backend/README.md](backend/README.md).

## 30. Frontend dan User Workflow
Frontend React 18 + TypeScript + Vite (`frontend/src/`) mengusung tata letak 3 kolom:
1. **ControlRail (Kiri):** Form input issue, 4 tombol *Sample GitHub Issues*, slider *Confidence Guard*, dan unggah **Batch CSV**.
2. **TriageViewport (Tengah):** Kartu keputusan routing aktif (badge kategori, tim, aksi, label GitHub), grafik probabilitas 4 kelas, *Top TF-IDF Signal Terms*, dan **Issue Triage Queue** (filter kategori, centang selesai, ekspor CSV).
3. **TelemetryRail (Kanan):** Rincian latensi CPU (`TF-IDF`, `ONNX`, `POST`), komposisi kategori antrean, metrik *Held-Out Test*, dan perbandingan *Validation Macro-F1*.

Detail lengkap: [frontend/README.md](frontend/README.md).

## 31. Repository Structure Aktual
```text
codeissue-classifier/
├── README.md
├── AGENTS.md
├── LICENSE
├── .gitignore
├── .env.example
├── notebooks/
│   ├── README.md
│   └── day66_codeissue_classifier.ipynb
├── models/
│   ├── README.md
│   ├── codeissue_classifier.onnx
│   ├── model_metadata.json
│   ├── svd_mlp_pytorch.pt
│   ├── text_featurizer.joblib
│   └── tfidf_logreg.joblib
├── reports/
│   ├── README.md
│   ├── artifact_manifest.json
│   ├── auxiliary_sources_audit.json
│   ├── dataset_audit.json
│   ├── experiment_config.json
│   ├── history_svd_mlp_pytorch.csv
│   ├── leakage_audit.json
│   ├── onnx_validation.json
│   ├── split_summary.csv
│   ├── test_errors_top.csv
│   ├── test_metrics.json
│   ├── test_per_class_metrics.csv
│   ├── validation_comparison.csv
│   └── validation_selection.json
├── assets/
│   ├── README.md
│   ├── diagrams/inference_pipeline.mmd
│   ├── examples/.gitkeep
│   ├── plots/
│   │   ├── 01_dataset_overview.png
│   │   ├── 02_learning_curves.png
│   │   └── 03_test_evaluation.png
│   └── screenshots/live_demo_studio.png
├── backend/
│   ├── README.md
│   ├── AGENTS.md
│   ├── requirements.txt
│   ├── app/
│   │   ├── main.py
│   │   ├── api/routes/{health.py,metrics.py,triage.py}
│   │   ├── core/{config.py,presets.py}
│   │   ├── inference/onnx_issue_classifier.py
│   │   ├── schemas/issue.py
│   │   └── services/{metrics_service.py,queue_service.py}
│   └── tests/test_api.py
├── frontend/
│   ├── README.md
│   ├── AGENTS.md
│   ├── package.json
│   ├── index.html
│   ├── tsconfig.json
│   ├── vite.config.ts
│   └── src/{App.tsx,main.tsx,components/,pages/,services/,styles/,types/}
├── docs/
│   ├── README.md
│   ├── id/ (11 dokumen lengkap Bahasa Indonesia)
│   └── en/ (11 dokumen lengkap English)
└── scripts/
    ├── README.md
    └── verify_repo.py
```

## 32. Hardware / Software Requirements
- **Inferensi & Aplikasi Lokal:** CPU standar (tanpa GPU), RAM `>= 2 GB`, Python `3.11+` (teruji di Python `3.11.9` Windows), Node.js `18+` & npm.
- **Training Ulang Notebook (Opsional):** Kaggle Notebook dengan GPU Tesla T4/P100 (teruji di Python `3.13.16`, PyTorch `2.11.0+cu130`).

## 33. Installation dan Environment Setup (Windows PowerShell)
```powershell
git clone https://github.com/MENSTRUE/codeissue-classifier.git
cd codeissue-classifier

# 1. Install dependensi backend Python
pip install -r backendequirements.txt

# 2. Install & build frontend React (Vite -> frontend/dist/)
Set-Location frontend
npm install
npm run build
Set-Location ..
```

## 34. How to Run dan Example Commands
```powershell
# Verifikasi artefak model ONNX & struktur repo
python scriptserify_repo.py

# Jalankan aplikasi Full-Stack (FastAPI menyajikan API + React build)
$env:PYTHONPATH = "$PWDackend"
uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```
Buka **`http://127.0.0.1:8000`** di browser. Contoh uji cepat lewat PowerShell:
```powershell
Invoke-RestMethod -Uri "http://127.0.0.1:8000/api/health"
```

## 35. End-to-End Testing
Jalankan 5 pengujian otomatis API terhadap model ONNX asli:
```powershell
$env:PYTHONPATH = "$PWDackend"
pytest backend	ests -v
```
**Hasil Terverifikasi:** `5 passed in 1.66s` (`test_health_endpoint`, `test_metrics_and_presets_endpoints`, `test_triage_single_issue_returns_valid_category_and_latency`, `test_queue_toggle_and_csv_export`, `test_csv_batch_upload_endpoint`).

## 36. Reproducibility dan Experiment Lineage
Seluruh benih acak dikunci ke `seed = 42`. Untuk mereproduksi eksperimen penuh dari nol di Kaggle, pasang bundel dataset `/kaggle/input/datasets/wafabila/day-66-dataset`, aktifkan GPU T4, dan jalankan `notebooks/day66_codeissue_classifier.ipynb`. Panduan lengkap termasuk *disaster recovery* dan *backup* tersedia di [docs/id/reproducibility.md](docs/id/reproducibility.md).

## 37. Deployment Readiness dan Guidance
Status saat ini adalah **Research Prototype / Local CPU Studio** (belum *production-ready* untuk trafik publik tinggi). Untuk *deployment* ke server internal/cloud, gunakan `uvicorn` di belakang *reverse proxy* (Nginx/Caddy), batasi `allow_origins` CORS dari `["*"]` ke domain spesifik, dan tambahkan autentikasi API. Lihat [docs/id/deployment.md](docs/id/deployment.md).

## 38. Security, Privacy, dan Data Handling
- **Zero Disk Retention:** Teks issue tunggal dan berkas CSV yang diunggah ke `/api/triage/csv` diproses murni di RAM (`IssueTriageQueueService`) dan tidak pernah ditulis ke disk.
- **Input Guardrails:** Validasi panjang karakter (`title <= 400`, `body <= 6.000`, minimal `5` karakter gabungan), batas ukuran CSV `2 MB`, batas baris `100`, serta penanganan error HTTP `400`/`413`/`422`.
- **Catatan Keamanan:** CORS saat ini terbuka (`*`) khusus untuk pengembangan lokal; wajib diperketat sebelum eksposur jaringan publik.

## 39. Known Limitations
1. **Tumpang Tindih Semantik `question` vs `feature` dan `bug` vs `support`:** Terlihat pada Test F1 `bug` (`0.6625`) dan `question` (`0.6704`) serta pada uji live UI.
2. **Representasi Bag-of-Ngrams:** Model TF-IDF tidak menangkap konteks urutan kalimat panjang atau makna kode yang diganti menjadi `[CODE_BLOCK]`.
3. **Domain Bahasa Inggris:** Stop words dan kosakata pelatihan khusus Bahasa Inggris.
4. **Metadata Hulu & Lisensi Tambahan:** Tautan hulu utama `pngwn/github-issues-4class` sudah terverifikasi, sedangkan `github_issues_extra_train.csv` merupakan potongan `15.000` baris di bundel Kaggle dengan kandidat hulu (`sharjeelyunus/github-issues-dataset` / `lewtun/github-issues`) yang masih memerlukan konfirmasi pasti beserta teks lisensi resminya.
5. **Antrean Bersifat Ephemeral:** Restart server mengosongkan antrean triase karena penyimpanan murni di RAM.

## 40. Claim Boundaries
- **Diklaim & Terverifikasi:** Klasifikasi 4 kategori GitHub Issue Bahasa Inggris pada korpus `6.170` sampel bersih (`0` overlap MD5), Test Macro-F1 `0.7292`, paritas ONNX `5.96e-08`, serta aplikasi FastAPI + React lokal yang lolos `5/5` tes API.
- **TIDAK Diklaim:** Kesiapan produksi skala besar, integrasi GitHub Webhook, akurasi lintas bahasa, atau deteksi *duplicate issue* semantik.

## 41. Roadmap dan Improvement Priorities
| Prioritas | Target Peningkatan | Kriteria Penerimaan (Acceptance Criteria) |
| :---: | :--- | :--- |
| **P1** | Kalibrasi probabilitas & perbaikan batas `bug`/`question`/`support` | Peningkatan Test Macro-F1 > `0.76` pada `n = 1.996` tanpa mengorbankan latensi CPU `< 20 ms`. |
| **P1** | Verifikasi tautan hulu & lisensi `github_issues_extra_train.csv` | URL dan lisensi resmi tercatat di `docs/*/dataset_provenance.md`. |
| **P2** | Eksperimen *lightweight transformer* (SetFit / MiniLM ONNX INT8) | Perbandingan adil pada split yang sama dengan pelaporan latensi CPU. |
| **P3** | Pengemasan Docker & pembatasan CORS/Auth | `docker compose up` langsung menjalankan Studio dengan CORS terkunci. |

## 42. Troubleshooting
- **Error `Unsupported model IR version: 13` atau `Opset 26`:** Terjadi jika menggunakan file ONNX mentah hasil ekspor `skl2onnx` baru pada `onnxruntime <= 1.23`. File di repo ini sudah diperbaiki ke `ir_version=10` dan opset `17`. Lihat [docs/id/troubleshooting.md](docs/id/troubleshooting.md) untuk perintah perbaikan cepat.
- **Error `ModuleNotFoundError: No module named 'app'`:** Pastikan `$env:PYTHONPATH = "$PWDackend"` diset sebelum menjalankan `uvicorn` atau `pytest`.

## 43. FAQ
- **Apakah butuh GPU untuk menjalankan aplikasi?** Tidak. Inferensi ONNX berjalan di CPU biasa dengan latensi `~1 ms`.
- **Apakah saya perlu training ulang untuk mencoba aplikasi?** Tidak. File `models/codeissue_classifier.onnx` dan `models/text_featurizer.joblib` sudah tersedia langsung di repository ini.
- **Mengapa model linear TF-IDF dipilih daripada PyTorch MLP?** Karena pada Validation Set (`n = 627`), `tfidf_logreg` meraih Macro-F1 tertinggi (`0.7619` vs `0.7512`), lebih cepat di CPU, dan lebih mudah diinterpretasi lewat *signal terms*.

## 44. License dan Third-Party Attribution
- **Kode Proyek:** MIT License — lihat [LICENSE](LICENSE).
- **Dataset Utama (`github_issues_4class_*.csv`):** [`pngwn/github-issues-4class`](https://huggingface.co/datasets/pngwn/github-issues-4class) (Hugging Face; turunan benchmark NLBSE'24 oleh Kallis et al. + label GitHub *maintainer*). Periksa lisensi pada halaman sumber.
- **Dataset Tambahan (`github_issues_extra_train.csv`):** Potongan `15.000` baris pada bundel [`wafabila/day-66-dataset`](https://www.kaggle.com/datasets/wafabila/day-66-dataset) (kandidat hulu: [`sharjeelyunus/github-issues-dataset`](https://huggingface.co/datasets/sharjeelyunus/github-issues-dataset) / [`lewtun/github-issues`](https://huggingface.co/datasets/lewtun/github-issues)) — lihat [docs/id/dataset_provenance.md](docs/id/dataset_provenance.md).
- **Library Utama:** FastAPI, Uvicorn, Pydantic, scikit-learn, ONNX Runtime, PyTorch, React, Vite, Lucide React.

## 45. References dan Additional Documentation
- **Kallis, R. et al. (2024):** *The NLBSE'24 Tool Competition* (Issue Report Classification Track).
- **Hugging Face Dataset:** `https://huggingface.co/datasets/pngwn/github-issues-4class`
- **Dokumentasi Detail Bahasa Indonesia:** [docs/id/README.md](docs/id/README.md)
- **Detailed English Documentation:** [docs/en/README.md](docs/en/README.md)
