import type { Subject } from '../types'

export interface Topic {
  id: string
  subject: Subject
  name: string
  group: string
  blurb: string
  /** Tercantum sebagai submateri di kisi-kisi KepmenPANRB 674/2026 */
  official: boolean
}

const t = (subject: Subject, group: string, id: string, name: string, blurb: string, official = true): Topic =>
  ({ id, subject, name, group, blurb, official })

/** Urutan di sini adalah urutan roadmap, dari dasar ke lanjutan. */
export const TOPICS: Topic[] = [
  t('TWK', 'Sikap kebangsaan', 'nasionalisme', 'Nasionalisme', 'Cinta tanah air tanpa merendahkan yang lain'),
  t('TWK', 'Sikap kebangsaan', 'integritas', 'Integritas', 'Selaras antara pikiran, ucapan, dan tindakan'),
  t('TWK', 'Sikap kebangsaan', 'bela-negara', 'Bela Negara', 'Hak dan kewajiban setiap warga'),
  t('TWK', 'Konsensus kebangsaan', 'pilar-negara', 'Pilar Negara', 'Lembaga negara dan pembagian wewenangnya'),
  t('TWK', 'Bahasa', 'bahasa-indonesia', 'Bahasa Indonesia', 'Kalimat efektif, ejaan, dan simpulan bacaan'),
  t('TWK', 'Konsensus kebangsaan', 'pancasila', 'Pancasila', 'Dasar negara dan penerapan tiap sila'),
  t('TWK', 'Konsensus kebangsaan', 'uud-1945', 'UUD 1945', 'Pasal penting dan hasil amendemen'),
  t('TWK', 'Konsensus kebangsaan', 'sejarah', 'Sejarah Perjuangan Bangsa', 'Dari kebangkitan nasional sampai kedaulatan'),
  t('TWK', 'Konsensus kebangsaan', 'bhinneka', 'Bhinneka Tunggal Ika', 'Persatuan di tengah keberagaman'),
  t('TWK', 'Konsensus kebangsaan', 'nkri', 'NKRI', 'Bentuk negara, wilayah, dan otonomi daerah'),

  t('TIU', 'Verbal', 'analogi-verbal', 'Analogi Verbal', 'Menemukan hubungan antarkata', false),
  t('TIU', 'Verbal', 'silogisme', 'Silogisme', 'Menarik simpulan yang pasti dari premis'),
  t('TIU', 'Verbal', 'penalaran-induktif', 'Penalaran Induktif', 'Membuat generalisasi yang didukung data'),
  t('TIU', 'Verbal', 'analitis', 'Analitis', 'Menyusun urutan dan posisi dari syarat'),
  t('TIU', 'Numerik', 'berhitung', 'Kemampuan Berhitung', 'Urutan operasi, akar, dan pangkat'),
  t('TIU', 'Numerik', 'pecahan-persen', 'Pecahan dan Persentase', 'Mengubah bentuk dan menghitung perubahan', false),
  t('TIU', 'Numerik', 'perbandingan', 'Perbandingan Kuantitatif', 'Membandingkan P dan Q dengan cepat'),
  t('TIU', 'Numerik', 'deret', 'Deret Angka', 'Menemukan pola antarangka'),
  t('TIU', 'Numerik', 'soal-cerita', 'Soal Cerita', 'Menerjemahkan cerita menjadi hitungan'),
  t('TIU', 'Figural', 'analogi-figural', 'Analogi Figural', 'Menerapkan perubahan gambar yang sama'),
  t('TIU', 'Figural', 'ketidaksamaan', 'Ketidaksamaan Figural', 'Mencari gambar yang melanggar aturan', false),
  t('TIU', 'Figural', 'serial-figural', 'Serial Figural', 'Melanjutkan pola gambar'),
  t('TIU', 'Figural', 'matriks', 'Penalaran Matriks', 'Membaca pola baris dan kolom'),

  t('TKP', 'Melayani', 'pelayanan-publik', 'Pelayanan Publik', 'Ramah, tuntas, dan sesuai aturan'),
  t('TKP', 'Berkolaborasi', 'jejaring-kerja', 'Jejaring Kerja', 'Membangun kerja sama yang jelas'),
  t('TKP', 'Berkolaborasi', 'sosial-budaya', 'Sosial Budaya', 'Menghargai perbedaan dalam tindakan'),
  t('TKP', 'Bekerja', 'tik', 'Teknologi Informasi dan Komunikasi', 'Adaptif dan aman memakai teknologi'),
  t('TKP', 'Bekerja', 'profesionalisme', 'Profesionalisme', 'Akuntabel terhadap mutu hasil kerja'),
  t('TKP', 'Berkolaborasi', 'antiradikalisme', 'Antiradikalisme', 'Menolak kekerasan, merawat dialog'),
]

export const TOPIC = Object.fromEntries(TOPICS.map(x => [x.id, x])) as Record<string, Topic>
export const SUBJECTS: Subject[] = ['TWK', 'TIU', 'TKP']
export const SUBJECT_NAME: Record<Subject, string> = {
  TWK: 'Tes Wawasan Kebangsaan',
  TIU: 'Tes Intelegensia Umum',
  TKP: 'Tes Karakteristik Pribadi',
}
export const topicsOf = (s: Subject) => TOPICS.filter(x => x.subject === s)
