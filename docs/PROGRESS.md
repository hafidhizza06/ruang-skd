# Catatan pengembangan

## Keputusan

- **CSS biasa dan SVG sendiri, tanpa Tailwind, Recharts, atau Framer Motion.** Grafik yang dibutuhkan sederhana, dan aplikasi jadi lebih ringan untuk pemakaian offline.
- **Hasil build disimpan di akar repo.** GitHub Pages sudah menyajikan akar branch `main`, jadi URL dan pengaturan tidak berubah.
- **Hash routing** (`#/belajar`) supaya halaman dalam tidak 404 saat dimuat ulang.
- **Tutor Jip memakai konten terstruktur**, bukan AI generatif. Antarmuka `TutorProvider` disiapkan untuk backend di masa depan.
- **Penyimpanan hanya `localStorage`.** Tidak ada layanan eksternal.
- **Biru, ungu, dan hijau sulit dibedakan sebagian orang buta warna**, jadi tiap batang dan lengkung selalu punya nama dan angka.
- Biru `#3B82F6` dipakai untuk aksen. Tombol memakai `#2563EB` agar kontras teks putih memenuhi WCAG AA.
- Aturan ujian mengikuti KepmenPANRB 674/2026, diperiksa 25 Desember 2026.

## Hasil pengujian 2.0.0

- 37 tes logika dan konten lulus: skor 550 dan 0, bobot TKP, ambang batas, XP tidak ganda, misi, streak, jadwal, migrasi, cadangan, serta 400 variasi untuk setiap pola soal.
- 18 uji peramban (Chromium) lulus: onboarding, latihan, kelas, CAT, timer dan jawaban setelah dimuat ulang, migrasi, tema, offline, keyboard, serta 16 halaman pada lebar 360, 390, 430, 820, 1366, dan 1920 piksel tanpa geser horizontal, teks terpotong, atau kontras di bawah AA.

## Batasan yang diketahui

- Soal diaudit oleh AI dan tes otomatis (`reviewed`), belum oleh ahli SKD.
- 360 dari 488 soal latihan adalah variasi pola numerik dan figural.
- Kelas TWK dan TKP memakai mini quiz 4 soal karena bank per materi berisi 6 soal.
- Belum diuji di Safari iPhone atau ponsel Android fisik.
- Data tidak tersinkron antarperangkat. Pakai cadangan JSON untuk pindah.

## Langkah berikutnya

- Tambah soal TWK, TIU verbal, dan TKP serta paket 3.
- Minta orang yang paham SKD meninjau soal.
- Sinkronisasi akun atau tutor AI hanya bila pemilik menyetujui layanan eksternal.
