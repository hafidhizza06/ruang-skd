import { TOPIC } from '../config/topics'
import { loadLesson } from '../content'
import type { TutorProvider, TutorReply } from './types'

const HINTS = ['Petunjuk konsep', 'Rumus atau metode', 'Langkah awal', 'Pembahasan lengkap']

export const structuredTutor: TutorProvider = {
  name: 'Konten terstruktur',
  async reply(intent, c): Promise<TutorReply> {
    const q = c.question, topic = q?.topic ?? c.lesson?.topic ?? '', lesson = c.lesson ?? (await loadLesson(topic)), tried = c.answer !== undefined
    const link = { label: `Buka materi ${TOPIC[topic]?.name ?? ''}`, href: `#/belajar/${topic}` }
    switch (intent) {
      case 'simple':
        return { title: 'Versi sederhana', body: lesson?.simple ?? 'Coba baca ulang soalnya perlahan dan cari kata kuncinya.', link: q ? link : undefined }
      case 'hint': {
        if (!q) return { title: 'Petunjuk', body: lesson?.tricks[0] ?? '' }
        const lv = Math.min(c.hintLevel + 1, 4)
        if (lv <= 3) return { title: `Hint ${lv} dari 4: ${HINTS[lv - 1]}`, body: q.hints[lv - 1], hintLevel: lv }
        if (!tried) return { title: 'Coba jawab dulu, ya', body: 'Kamu sudah punya konsep, metode, dan langkah awalnya. Pilih satu jawaban, lalu pembahasan lengkap akan terbuka.' }
        return { title: `Hint 4 dari 4: ${HINTS[3]}`, body: [...(q.steps ?? []), q.explanation].join('\n'), hintLevel: 4 }
      }
      case 'next': {
        if (!q) return { title: 'Langkah berikutnya', body: 'Lanjutkan ke bagian berikutnya, lalu kerjakan latihan terbimbing.' }
        const steps = q.steps ?? [...q.hints, q.explanation], cap = tried ? steps.length : Math.max(1, steps.length - 1)
        if (c.stepLevel >= cap) return tried
          ? { title: 'Semua langkah sudah terbuka', body: q.explanation }
          : { title: 'Tinggal satu langkah lagi', body: 'Selesaikan langkah terakhir sendiri, lalu pilih jawabanmu.' }
        return { title: `Langkah ${c.stepLevel + 1} dari ${steps.length}`, body: steps[c.stepLevel], stepLevel: c.stepLevel + 1 }
      }
      case 'example': {
        const e = lesson?.example
        if (!e || e.from) return { title: 'Contoh lain', body: `Contoh bergambar ada di materi ${TOPIC[topic]?.name}.`, link }
        return { title: 'Contoh lain', body: [e.question, ...e.steps, `Jawaban: ${e.answer}`].join('\n') }
      }
      case 'why': {
        if (!q) return { title: 'Kesalahan yang sering terjadi', body: lesson?.mistakes.join('\n') ?? '' }
        if (!tried) return { title: 'Belum ada jawaban', body: 'Pilih satu jawaban dulu, nanti kita bahas alasannya bersama.' }
        const s = q.scores[c.answer!]
        if (s === undefined) return { title: 'Waktunya habis', body: `Kamu belum sempat menjawab. ${q.explanation}` }
        if (s === 5) return { title: 'Jawabanmu sudah tepat', body: q.optionExplanations[c.answer!] }
        const best = q.options[q.correctAnswer].text
        return { title: q.subject === 'TKP' ? `Pilihanmu bernilai ${s} dari 5` : 'Ini yang membuatnya kurang tepat', body: `${q.optionExplanations[c.answer!]}\n${best ? `Pilihan terbaik: ${best} ` : 'Pilihan terbaik: '}${q.optionExplanations[q.correctAnswer]}` }
      }
      case 'fast':
        return { title: 'Cara tercepat', body: q?.quickMethod ?? lesson?.tricks.join('\n') ?? '' }
      case 'repeat':
        return q ? { title: 'Ulangi materinya', body: 'Baca konsepnya sebentar, lalu kembali ke soal ini. Sesi latihanmu tersimpan.', link }
          : { title: 'Ulangi materi', body: lesson?.concepts.map(x => `${x.title}: ${x.text}`).join('\n') ?? '' }
      case 'understood':
        return { title: 'Mantap', body: q ? (tried ? 'Lanjut ke soal berikutnya selagi masih ingat.' : 'Sekarang pilih jawabanmu.') : 'Uji pemahamanmu lewat mini quiz di akhir materi.' }
    }
  },
}
/** Ganti nilai ini saat tutor lain sudah siap. */
export const tutor: TutorProvider = structuredTutor
