# Keterbatasan & Batas Klaim (ID) — Day 66

## 1. Keterbatasan Teknis & Riset
1. **Tumpang Tindih Kategori (`bug`, `question`, `feature`):** Terlihat pada Test F1 `bug` (`0.6625`) dan `question` (`0.6704`) serta uji live UI (pertanyaan middleware diprediksi `FEATURE` 54%, kendala SSL Docker diprediksi `QUESTION` 58.5%).
2. **Keterbatasan Leksikal TF-IDF:** Tidak memahami semantik kalimat kompleks atau isi blok kode yang telah diganti token `[CODE_BLOCK]`.
3. **Domain Shift Train vs Test:** Tambahan `2.179` baris dari `github_issues_extra_train.csv` menggeser proporsi kelas `train`, berkontribusi pada selisih Validation (`0.7619`) vs Test (`0.7292`).
4. **Deduplikasi MD5 Saja:** Belum menyaring *near-duplicate* semantik.
5. **Verifikasi Lisensi Formal Hugging Face:** Kedua tautan sumber hulu (`pngwn/github-issues-4class` dan `sharjeelyunus/github-issues-dataset`) sudah 100% terverifikasi, namun teks lisensi formal keduanya perlu diperiksa langsung di halaman Hugging Face sebelum penggunaan komersial.

## 2. Batas Klaim (Claim Boundaries)
- **Terverifikasi:** Prototipe riset + aplikasi web lokal ONNX CPU (`0.7292` Macro-F1, `5/5` API test lulus).
- **Belum Terverifikasi / Di Luar Cakupan:** Kesiapan produksi publik, integrasi GitHub App, dukungan non-Inggris, dan kalibrasi probabilitas formal (ECE).
