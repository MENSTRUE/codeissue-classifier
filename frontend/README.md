# Frontend Studio — Day 66: CodeIssue Classifier

Antarmuka web interaktif berbasis **React 18 + TypeScript + Vite** yang terhubung langsung ke REST API FastAPI + ONNX CPU (tanpa *mocking* prediksi).

## Arsitektur UI (`frontend/src/`)
- `pages/DashboardPage.tsx`: Orkestrasi state aplikasi, inisialisasi `/api/health`, `/api/metrics`, `/api/presets`, `/api/queue`, serta header status (`TEST MACRO-F1`, `BAL. ACC`, `ONNX CPU`, `Zero Disk Retention`).
- `components/ControlRail.tsx`: Panel kiri berisi form GitHub Issue, 4 tombol *Sample GitHub Issues*, slider *Confidence Guard* (`30%–90%`), dan tombol unggah **Batch CSV**.
- `components/TriageViewport.tsx`: Panel tengah menampilkan kartu routing aktif (kategori, tim, label GitHub, rekomendasi aksi), grafik probabilitas 4 kelas, chip *Top TF-IDF Signal Terms*, dan **Issue Triage Queue** interaktif.
- `components/TelemetryRail.tsx`: Panel kanan menampilkan rincian latensi CPU (`TF-IDF`, `ONNX`, `POST`), komposisi antrean, metrik *Held-Out Test*, dan perbandingan *Validation Macro-F1*.
- `services/apiClient.ts` & `types/api.ts`: Klien HTTP *typed* dan definisi kontrak TypeScript.
- `styles/studio.css`: Tema gelap responsif (`workbench-grid` 3 kolom yang otomatis menjadi 1 kolom pada layar `< 1120px`).

## Setup & Build (PowerShell)
```powershell
Set-Location frontend
npm install
npm run build   # Menghasilkan frontend/dist/ yang disajikan otomatis oleh FastAPI
npm run dev     # Opsional: mode pengembangan Vite (port 5173, proxy /api -> 8000)
```

## Keterbatasan UX Saat Ini
- Belum ada *automated UI test* (Playwright/Vitest); verifikasi dilakukan melalui `tsc && vite build` (`1.14s`) dan uji *live* langsung pada browser (`http://127.0.0.1:8000`).
- Antrean tersimpan di memori backend, sehingga akan kosong kembali jika server di-restart.
