# Dataset Provenance & Dataset Card (ID) — Day 66

## 1. Bundel Input Kaggle
Eksperimen dijalankan menggunakan bundel `/kaggle/input/datasets/wafabila/day-66-dataset/day66_codeissue_classifier` yang menghimpun 3 berkas CSV. Folder `datasets/` tidak di-commit ke GitHub (`.gitignore`).

## 2. Rincian Sumber Hulu & Status Verifikasi
1. **`github_issues_4class_train.csv` (`1.997` baris) & `github_issues_4class_test.csv` (`1.997` baris)**
   - **Sumber Hulu Asli (Terverifikasi):** [`pngwn/github-issues-4class` (Hugging Face)](https://huggingface.co/datasets/pngwn/github-issues-4class)
   - **Asal Data:** Kelas `bug`, `feature`, dan `question` berasal dari benchmark **NLBSE'24 Issue Report Classification** (Kallis et al.), sedangkan kelas `support` dikurasi dari label GitHub yang ditetapkan oleh *maintainer*.
   - **Skema:** Kolom `text` dan `label` (`4` kelas seimbang: `bug`, `feature`, `question`, `support`).
   - **Lisensi:** Teks lisensi formal tidak tercatat otomatis di `reports/dataset_audit.json`; wajib diperiksa langsung pada halaman Hugging Face di atas sebelum penggunaan komersial.
   - **Peran:** `train` masuk ke pool pelatihan; `test` dikunci penuh sebagai **held-out test set** (`1.996` baris unik).

2. **`github_issues_extra_train.csv` (`15.000` baris mentah → `2.179` baris valid)**
   - **Bundel Distribusi:** Potongan *custom* `15.000` baris pada [`wafabila/day-66-dataset` (Kaggle)](https://www.kaggle.com/datasets/wafabila/day-66-dataset).
   - **Kandidat Sumber Hulu (Berdasarkan Skema `title`, `body`, `labels`):** [`sharjeelyunus/github-issues-dataset` (Hugging Face)](https://huggingface.co/datasets/sharjeelyunus/github-issues-dataset) atau [`lewtun/github-issues` (Hugging Face)](https://huggingface.co/datasets/lewtun/github-issues).
   - **Status Verifikasi & Lisensi:** Tautan hulu pasti & lisensi resmi masih memerlukan konfirmasi dari skrip pembuatan bundel sebelum distribusi komersial.
   - **Skema:** Kolom `title`, `body`, dan `labels` (daftar multi-tag). Hanya baris yang labelnya cocok dengan `{bug, feature, question}` dan teks `>= 10` karakter yang diambil (`2.179` baris).
   - **Peran:** Memperkaya pool pelatihan/validasi tanpa menyentuh `test` set.

## 3. Cara Memperoleh Kembali Dataset
- Unduh split utama `train`/`test` dari `https://huggingface.co/datasets/pngwn/github-issues-4class` (via `datasets.load_dataset("pngwn/github-issues-4class")`).
- Untuk reproduksi identik `6.170` baris, pasang bundel Kaggle `wafabila/day-66-dataset` di lingkungan Kaggle Notebook.

## 4. Ringkasan Audit & Kebocoran
- Total baris bersih unik: **`6.170`** (`bug`: `2.542`, `feature`: `1.595`, `question`: `1.033`, `support`: `1.000`).
- Duplikat eksak MD5 dibuang: **`3`** (`cross_split_md5_overlap = 0`).
