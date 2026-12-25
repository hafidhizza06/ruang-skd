import type { Lesson, Question } from '../types'

export type Intent = 'simple' | 'hint' | 'next' | 'example' | 'why' | 'fast' | 'repeat' | 'understood'
export interface TutorContext {
  question?: Question
  lesson?: Lesson
  /** Indeks jawaban pengguna, bila sudah menjawab */
  answer?: number
  /** Jumlah petunjuk yang sudah dibuka */
  hintLevel: number
  /** Jumlah langkah pembahasan yang sudah dibuka */
  stepLevel: number
}
export interface TutorReply {
  title: string
  body: string
  hintLevel?: number
  stepLevel?: number
  link?: { label: string; href: string }
}
/**
 * Kontrak tutor. Sekarang diisi StructuredTutor yang membaca konten tersimpan.
 * Tutor AI kelak cukup mengimplementasikan antarmuka ini dan memanggil backend milik sendiri.
 * Kunci API tidak boleh berada di frontend.
 */
export interface TutorProvider {
  readonly name: string
  reply(intent: Intent, ctx: TutorContext): Promise<TutorReply>
}
