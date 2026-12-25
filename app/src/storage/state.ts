import type { Subject } from '../types'

export type Theme = 'system' | 'light' | 'dark'
export interface Profile {
  name: string
  avatar: number
  target: number
  examDate: string | null
  minutes: number
  hardest: Subject | null
  level: 'baru' | 'dasar' | 'mahir'
  track: string
  theme: Theme
  onboarded: boolean
  createdAt: string
}
/** Riwayat ringkas tiap soal. Kotak (box) dipakai untuk pengulangan berjarak. */
export interface QStat {
  t: string
  n: number
  ok: number
  last: number
  box: number
  due: string
  /** Masih ada di daftar kesalahan */
  wrong: boolean
  sec: number
}
export interface Mission { id: string; kind: 'subject' | 'lesson' | 'review'; key: string; goal: number; done: boolean }
export interface PlanTask { id: string; kind: 'lesson' | 'practice' | 'review' | 'tryout'; topic?: string; n: number; minutes: number }
export interface Day {
  xp: number
  sec: number
  answered: number
  correct: number
  by: Record<Subject, number>
  topics: Record<string, number>
  lessons: string[]
  reviewed: number
  tryouts: number
  /** Soal yang sudah memberi XP hari ini */
  xpq: string[]
  missions: Mission[]
  plan: PlanTask[] | null
  manual: string[]
}
export interface Plan {
  program: '7' | '14' | '30' | '60' | 'custom'
  start: string
  length: number
  weekdays: number[]
  minutes: number
  priority: Subject[]
}
export interface Session {
  id: string
  kind: 'practice' | 'diagnostic'
  title: string
  mode: string
  ids: string[]
  order: Record<string, number[]>
  pos: number
  answers: Record<string, number>
  ms: Record<string, number>
  /** Batas detik per soal pada latihan kecepatan */
  limit: number | null
  startedAt: number
  finishedAt?: number
}
export interface Exam {
  id: string
  pack: string
  ids: string[]
  order: Record<string, number[]>
  pos: number
  answers: Record<string, number>
  flags: Record<string, boolean>
  ms: Record<string, number>
  startedAt: number
  end: number
}
export interface TryoutResult {
  id: string
  pack: string
  date: string
  at: number
  seconds: number
  total: number
  sections: Record<Subject, number>
  /** null untuk riwayat dari versi lama yang tidak menyimpan rincian */
  detail: { ids: string[]; answers: Record<string, number>; ms: Record<string, number>; topics: Record<string, [number, number]> } | null
  legacyText?: string
}
export interface State {
  v: 2
  profile: Profile
  xp: number
  awards: Record<string, string>
  days: Record<string, Day>
  stats: Record<string, QStat>
  lessons: Record<string, { step: number; done: string | null; quiz: number | null; review: string | null }>
  cards: Record<string, { box: number; due: string }>
  bookmarks: string[]
  tryouts: TryoutResult[]
  /** Sesi topik dan diagnosis dari versi lama */
  legacy: string[]
  badges: Record<string, string>
  perfect: number
  plan: Plan | null
  session: Session | null
  diagnostic: { date: string; topics: Record<string, [number, number]> } | null
}

export const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const parseDay = (s: string) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d) }
export const addDays = (s: string, n: number) => { const d = parseDay(s); d.setDate(d.getDate() + n); return today(d) }
export const dayDiff = (a: string, b: string) => Math.round((parseDay(b).getTime() - parseDay(a).getTime()) / 864e5)

export const emptyDay = (): Day => ({
  xp: 0, sec: 0, answered: 0, correct: 0, by: { TWK: 0, TIU: 0, TKP: 0 }, topics: {}, lessons: [], reviewed: 0, tryouts: 0,
  xpq: [], missions: [], plan: null, manual: [],
})
export const initialState = (): State => ({
  v: 2,
  profile: { name: '', avatar: 0, target: 450, examDate: null, minutes: 15, hardest: null, level: 'baru', track: 'umum', theme: 'system', onboarded: false, createdAt: today() },
  xp: 0, awards: {}, days: {}, stats: {}, lessons: {}, cards: {}, bookmarks: [], tryouts: [], legacy: [], badges: {}, perfect: 0,
  plan: null, session: null, diagnostic: null,
})
export const dayOf = (s: State, d = today()) => (s.days[d] ??= emptyDay())
