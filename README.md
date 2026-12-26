# Ruang SKD

Belajar dan latihan SKD CPNS: kelas privat 29 materi, latihan adaptif, dan simulasi CAT 110 soal. Tanpa akun, tanpa backend, bisa dipakai offline.

Situs: https://lawliette-space.github.io/ruangskd/

## Struktur

```
index.html, assets/, sw.js, ikon   Hasil build. Jangan diedit langsung.
app/                               Sumber aplikasi (React, TypeScript, Vite)
  src/config/                      Aturan ujian, daftar materi, XP dan level
  src/content/bank/*.json          Bank soal
  src/content/lessons/             Isi kelas privat
  src/content/generators/          Pembuat variasi soal numerik dan figural
  src/engine/                      Skor, progres, jadwal, sesi, rekomendasi, badge
  src/storage/                     Penyimpanan lokal dan migrasi data
  src/tutor/                       Tutor Jip (antarmuka dan isi terstruktur)
  src/ui/, src/pages/              Tampilan
  tests/, e2e/                     Tes otomatis
pengalih/                          Halaman untuk alamat lama (hafidhizza06.github.io/ruang-skd)
docs/                              Panduan konten dan catatan pengembangan
```

## Menjalankan

```
cd app
npm ci
npm run dev            # server pengembangan
npm test               # tes logika dan konten
npm run build          # cek tipe lalu build
npm run e2e            # uji alur di peramban, butuh Playwright
npm run publish:root   # build lalu salin ke akar repo
```

GitHub Pages menyajikan akar branch `main`. Alur rilis: ubah di `develop`, jalankan tes, `npm run publish:root`, commit, lalu gabungkan ke `main`.

## Data pengguna

Semua data ada di `localStorage`: `ruangskd:v2` (progres) dan `ruangskd:exam` (ujian berjalan). Kunci versi lama `skdHist` dan `skdRun` dibaca sekali lalu dibiarkan. Bila bentuk data berubah, tambahkan langkah di `src/storage/migrate.ts` dan jangan menghapus data pengguna.

Panduan menambah materi dan soal: [docs/PANDUAN-KONTEN.md](docs/PANDUAN-KONTEN.md). Status pekerjaan: [docs/PROGRESS.md](docs/PROGRESS.md).
