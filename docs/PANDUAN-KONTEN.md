# Panduan menambah materi dan soal

Setelah setiap perubahan, jalankan `npm test` di folder `app`. Tes menolak soal dengan kunci, bobot, jumlah pilihan, atau id yang keliru.

## Menambah soal

Tambahkan objek ke berkas yang sesuai di `app/src/content/bank/`:

| Berkas | Isi | Awalan id |
|---|---|---|
| `belajar-twk.json`, `belajar-tiu.json`, `belajar-tkp.json` | Latihan | `b-` |
| `diagnostik.json` | Tes diagnostik | `d-` |
| `tryout-1.json`, `tryout-2.json` | Paket try out | `p1-`, `p2-` |

```json
{
  "id": "b-nasionalisme-07",
  "bank": "belajar",
  "subject": "TWK",
  "topic": "nasionalisme",
  "difficulty": "medium",
  "question": "Teks soal",
  "options": [{ "text": "A" }, { "text": "B" }, { "text": "C" }, { "text": "D" }, { "text": "E" }],
  "correctAnswer": 2,
  "scores": [0, 0, 5, 0, 0],
  "explanation": "Mengapa kuncinya benar",
  "optionExplanations": ["Mengapa A", "Mengapa B", "Mengapa C", "Mengapa D", "Mengapa E"],
  "hints": ["Petunjuk konsep", "Metode", "Langkah awal"],
  "quickMethod": "Cara cepat, boleh dihapus",
  "reference": "Sumber, boleh dihapus",
  "estimatedTime": 45,
  "reviewed": true
}
```

- `correctAnswer` dihitung dari 0. TWK dan TIU memakai skor 5 untuk kunci dan 0 untuk lainnya. TKP memakai 1, 2, 3, 4, 5, masing-masing sekali.
- Jangan mengubah id soal yang sudah terbit, karena riwayat pengguna merujuk ke id itu.
- Pada TKP, buat kelima pilihan sama wajar dan panjangnya mirip. Pilihan terbaik tidak boleh selalu yang terpanjang.
- Beri `reviewed: true` hanya setelah kunci dan hitungan diperiksa ulang.
- Tulis soal sendiri. Jangan menyebutnya bocoran atau soal resmi.
- Gunakan `**tebal**` untuk sorotan.

## Menambah paket try out

1. Buat `tryout-3.json` berisi 30 TWK, 35 TIU, dan 45 TKP dengan awalan id `p3-`.
2. Daftarkan di `PACKS` pada `app/src/content/index.ts`.
3. Jalankan tes. Paket yang nilai maksimumnya bukan 550 akan ditolak.

## Menambah atau mengubah materi

1. Daftarkan materi di `app/src/config/topics.ts`. Urutannya menjadi urutan ruang di halaman Belajar.
2. Tambahkan isi di `app/src/content/lessons/lessons.json` dengan `topic` yang sama. Bentuk lengkapnya ada di tipe `Lesson` pada `app/src/types.ts`.
3. Sediakan minimal 6 soal latihan untuk materi itu, karena dua dipakai di latihan terbimbing dan sisanya di mini quiz.

## Variasi numerik dan figural

Soal ini dibuat dari pola di `app/src/content/generators/`. Id seperti `g:belajar:deret:7` selalu menghasilkan soal yang sama, jadi mengubah pola lama akan mengubah soal yang sudah dikerjakan pengguna. Tambahkan pola baru, jangan mengubah yang lama.

## Aturan ujian

Jumlah soal, durasi, dan ambang batas ada di `app/src/config/exam.ts`. Perbarui juga `reference`, `referenceUrl`, dan `verifiedOn` saat aturan berubah.

## Tutor AI di kemudian hari

Implementasikan `TutorProvider` di `app/src/tutor/types.ts` dan panggil backend milik sendiri. Kunci API harus berada di backend, tidak boleh di repo atau frontend.
