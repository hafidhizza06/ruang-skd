import { EXAM } from '../config/exam'
import type { Question, Subject } from '../types'
import type { Exam, Session, State } from '../storage/state'
import { rng } from '../content/generators/util'

const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7)

export function shuffle<T>(xs: readonly T[], rand = Math.random): T[] {
  const r = [...xs]
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[r[i], r[j]] = [r[j], r[i]]
  }
  return r
}
/** Pilihan hanya diacak saat ditampilkan. Jawaban tetap disimpan memakai indeks asli, jadi kunci dan bobot tidak berubah. */
const orders = (qs: Question[], rand = Math.random) => Object.fromEntries(qs.map(q => [q.id, shuffle([0, 1, 2, 3, 4], rand)]))

/** Dahulukan soal yang belum pernah dikerjakan, lalu yang paling jarang dikerjakan. */
export function pick(pool: Question[], n: number, stats: State['stats'], rand = Math.random): Question[] {
  return shuffle(pool, rand).sort((a, b) => (stats[a.id]?.n ?? 0) - (stats[b.id]?.n ?? 0)).slice(0, n)
}

/** Ambil soal merata dari beberapa kelompok, misalnya per materi. */
export function spread(pool: Question[], n: number, key: (q: Question) => string, stats: State['stats'], rand = Math.random): Question[] {
  const groups = new Map<string, Question[]>()
  for (const q of pick(pool, pool.length, stats, rand)) groups.set(key(q), [...(groups.get(key(q)) ?? []), q])
  const lists = shuffle([...groups.values()], rand), out: Question[] = []
  for (let i = 0; out.length < n && lists.some(l => l.length > i); i++) for (const l of lists) if (l[i] && out.length < n) out.push(l[i])
  return out
}

export function newSession(qs: Question[], o: { title: string; mode: string; kind?: Session['kind']; limit?: number | null; keepOrder?: boolean }): Session {
  const list = o.keepOrder ? qs : shuffle(qs)
  return { id: uid(), kind: o.kind ?? 'practice', title: o.title, mode: o.mode, ids: list.map(q => q.id), order: orders(list), pos: 0, answers: {}, ms: {}, limit: o.limit ?? null, startedAt: Date.now() }
}

export function newExam(pack: string, qs: Question[], now = Date.now()): Exam {
  const list = EXAM.sections.flatMap(s => shuffle(qs.filter(q => q.subject === s.subject)))
  return { id: uid(), pack, ids: list.map(q => q.id), order: orders(list), pos: 0, answers: {}, flags: {}, ms: {}, startedAt: now, end: now + EXAM.durationMinutes * 60000 }
}

/** Tantangan harian: soal yang sama untuk semua orang pada tanggal yang sama. */
export function dailyChallenge(pool: Question[], date: string): Question[] {
  const r = rng('harian:' + date), need: [Subject, number][] = [['TWK', 3], ['TIU', 4], ['TKP', 3]]
  return need.flatMap(([s, n]) => spread(pool.filter(q => q.subject === s), n, q => q.topic, {}, r.next))
}
