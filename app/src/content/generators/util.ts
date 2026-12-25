import type { Cell, Difficulty, Option, Question, Shape } from '../../types'
import { TOPIC } from '../../config/topics'

/** Pembangkit acak dengan benih, sehingga id yang sama selalu menghasilkan soal yang sama. */
export function rng(seed: string) {
  let h = 1779033703 ^ seed.length
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(h ^ seed.charCodeAt(i), 3432918353)
    h = (h << 13) | (h >>> 19)
  }
  let a = h >>> 0
  const next = () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  for (let i = 0; i < 5; i++) next()
  const int = (lo: number, hi: number) => lo + Math.floor(next() * (hi - lo + 1))
  const pick = <T,>(xs: readonly T[]) => xs[int(0, xs.length - 1)]
  const shuffle = <T,>(xs: readonly T[]) => {
    const r = [...xs]
    for (let i = r.length - 1; i > 0; i--) {
      const j = int(0, i)
      ;[r[i], r[j]] = [r[j], r[i]]
    }
    return r
  }
  return { next, int, pick, shuffle }
}
export type Rng = ReturnType<typeof rng>

/** Format angka Indonesia: 1.234,5 */
export const num = (n: number) => {
  const r = Math.round(n * 1000) / 1000
  const [a, b] = Math.abs(r).toString().split('.')
  return (r < 0 ? '−' : '') + a.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (b ? ',' + b : '')
}
export const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a))
export const frac = (a: number, b: number) => {
  const g = gcd(a, b)
  return b / g === 1 ? num(a / g) : `${a / g}/${b / g}`
}

export interface Draft {
  difficulty: Difficulty
  question: string
  answer: string
  why: string
  /** Pengecoh yang berasal dari kesalahan umum: [teks, alasan] */
  wrong: [string, string][]
  /** Cadangan bila pengecoh di atas kebetulan sama */
  filler?: string[]
  explanation: string
  steps: string[]
  hints: [string, string, string]
  quick?: string
  time: number
}

export type Built = Omit<Question, 'id' | 'bank' | 'subject' | 'topic' | 'reviewed'>

export function build(r: Rng, d: Draft): Built {
  const used = new Set([d.answer])
  const wrong: [string, string][] = []
  const add = (t: string, w: string) => {
    if (wrong.length < 4 && !used.has(t)) {
      used.add(t)
      wrong.push([t, w])
    }
  }
  d.wrong.forEach(([t, w]) => add(t, w))
  d.filler?.forEach(t => add(t, 'Tidak sesuai dengan hasil perhitungan.'))
  if (wrong.length < 4) throw new Error('Pengecoh kurang: ' + d.question)
  const all = r.shuffle([[d.answer, d.why, 5] as const, ...wrong.map(([t, w]) => [t, w, 0] as const)])
  return {
    difficulty: d.difficulty,
    question: d.question,
    options: all.map(x => ({ text: x[0] })),
    correctAnswer: all.findIndex(x => x[2] === 5),
    scores: all.map(x => x[2]),
    explanation: d.explanation,
    steps: d.steps,
    optionExplanations: all.map(x => x[1]),
    hints: d.hints,
    quickMethod: d.quick,
    estimatedTime: d.time,
  }
}

/** Angka di sekitar jawaban sebagai cadangan pengecoh */
export const near = (n: number, step = 1, f: (n: number) => string = num) =>
  [1, -1, 2, -2, 3, -3, 4].map(k => n + k * step).filter(x => x > 0).map(f)

const SYMMETRY: Record<Shape['s'], number> = {
  circle: 1, square: 90, triangle: 120, diamond: 90, pentagon: 72, hexagon: 60, star: 72,
  arrow: 360, line: 180, flag: 360, ell: 360,
}
const CHIRAL = new Set(['flag', 'ell'])

/** Kunci tampilan: dua sel dengan kunci sama terlihat identik. */
export const cellKey = (c: Cell) =>
  c === null ? '?' : c.map(s => {
    const sym = SYMMETRY[s.s]
    const rot = sym === 1 ? 0 : (((s.rot ?? 0) % sym) + sym) % sym
    return [s.s, s.x ?? 50, s.y ?? 50, s.r ?? 26, rot, s.fill ?? 0, CHIRAL.has(s.s) && s.flip ? 1 : 0].join(',')
  }).sort().join(';')

const NAMES: Record<Shape['s'], string> = {
  circle: 'lingkaran', square: 'persegi', triangle: 'segitiga', diamond: 'belah ketupat', pentagon: 'segi lima',
  hexagon: 'segi enam', star: 'bintang', arrow: 'panah', line: 'garis', flag: 'bendera', ell: 'bentuk L',
}
const FILLS = ['kosong', 'penuh', 'arsir']
const DIRS = ['atas', 'kanan atas', 'kanan', 'kanan bawah', 'bawah', 'kiri bawah', 'kiri', 'kiri atas']
/** Deskripsi teks untuk pembaca layar */
export const describe = (c: Cell): string => {
  if (!c) return 'tanda tanya'
  return c.map(s => {
    const parts: string[] = [NAMES[s.s], FILLS[s.fill ?? 0]]
    if (s.s === 'arrow') parts[1] = 'menghadap ' + DIRS[Math.round((((s.rot ?? 0) % 360) + 360) % 360 / 45) % 8]
    else if (SYMMETRY[s.s] === 360) parts.push(`putar ${(((s.rot ?? 0) % 360) + 360) % 360} derajat${s.flip ? ' tercermin' : ''}`)
    const x = s.x ?? 50, y = s.y ?? 50
    if (x !== 50 || y !== 50) parts.push('di ' + [y < 45 ? 'atas' : y > 55 ? 'bawah' : 'tengah', x < 45 ? 'kiri' : x > 55 ? 'kanan' : ''].filter(Boolean).join(' '))
    return parts.join(' ')
  }).join(', ')
}

export interface FigDraft {
  difficulty: Difficulty
  question: string
  figure?: Question['figure']
  answer: Shape[]
  why: string
  wrong: [Shape[], string][]
  explanation: string
  steps: string[]
  hints: [string, string, string]
  quick?: string
  time: number
}
export function buildFig(r: Rng, d: FigDraft): Built {
  const used = new Set([cellKey(d.answer)])
  const wrong = d.wrong.filter(([c]) => {
    const k = cellKey(c)
    if (used.has(k)) return false
    used.add(k)
    return true
  }).slice(0, 4)
  if (wrong.length < 4) throw new Error('Pengecoh gambar kurang: ' + d.question)
  const all = r.shuffle([[d.answer, d.why, 5] as const, ...wrong.map(([c, w]) => [c, w, 0] as const)])
  return {
    difficulty: d.difficulty,
    question: d.question,
    figure: d.figure,
    options: all.map((x): Option => ({ text: '', fig: x[0] })),
    correctAnswer: all.findIndex(x => x[2] === 5),
    scores: all.map(x => x[2]),
    explanation: d.explanation,
    steps: d.steps,
    optionExplanations: all.map(x => x[1]),
    hints: d.hints,
    quickMethod: d.quick,
    estimatedTime: d.time,
  }
}

export const finish = (id: string, topic: string, bank: Question['bank'], b: Built): Question =>
  ({ id, bank, subject: TOPIC[topic].subject, topic, reviewed: true, ...b })
