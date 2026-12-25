export type Subject = 'TWK' | 'TIU' | 'TKP'
export type Difficulty = 'easy' | 'medium' | 'hard'
export type BankId = 'belajar' | 'diagnostik' | 'tryout'

/** Satu bentuk di dalam sel gambar 100 x 100. fill: 0 kosong, 1 penuh, 2 arsir */
export interface Shape {
  s: 'circle' | 'square' | 'triangle' | 'diamond' | 'pentagon' | 'hexagon' | 'star' | 'arrow' | 'line' | 'flag' | 'ell'
  x?: number
  y?: number
  r?: number
  rot?: number
  fill?: 0 | 1 | 2
  /** Cerminkan terhadap sumbu tegak */
  flip?: boolean
}
/** null berarti sel tanda tanya */
export type Cell = Shape[] | null

export interface Figure {
  /** row: deret, analogy: A : B = C : ?, matrix: 3 x 3 */
  layout: 'row' | 'analogy' | 'matrix'
  cells: Cell[]
}

export interface Option {
  text: string
  fig?: Shape[]
}

export interface Question {
  id: string
  bank: BankId
  subject: Subject
  topic: string
  difficulty: Difficulty
  question: string
  figure?: Figure
  options: Option[]
  /** Indeks pilihan terbaik */
  correctAnswer: number
  /** Poin tiap pilihan. TWK/TIU: 5 atau 0. TKP: 1 sampai 5 */
  scores: number[]
  explanation: string
  steps?: string[]
  optionExplanations: string[]
  /** Hint 1 konsep, hint 2 metode, hint 3 langkah awal */
  hints: [string, string, string]
  quickMethod?: string
  reference?: string
  /** Detik */
  estimatedTime: number
  /** Sudah melewati audit kunci dan perhitungan */
  reviewed: boolean
}

export type Visual =
  | { type: 'flow'; items: string[] }
  | { type: 'timeline'; items: [string, string][] }
  | { type: 'bars'; items: [string, number][] }
  /** Kiri, kanan, irisan */
  | { type: 'venn'; items: [string, string, string] }
  /** Himpunan luar, himpunan dalam */
  | { type: 'nest'; items: [string, string] }
  | { type: 'compare'; items: [string, string][] }
  | { type: 'figs'; cells: Shape[][]; caption: string }

export interface Lesson {
  topic: string
  minutes: number
  goals: string[]
  concepts: { title: string; text: string }[]
  visual?: Visual
  formulas: { title: string; text: string }[]
  /** from: id soal yang dibangkitkan, dipakai untuk contoh bergambar */
  example: { question: string; steps: string[]; answer: string; from?: string }
  tricks: string[]
  mistakes: string[]
  checkpoint: { statement: string; truth: boolean; why: string }[]
  flashcards: { front: string; back: string }[]
  /** Versi penjelasan yang lebih sederhana untuk Jip */
  simple: string
}
