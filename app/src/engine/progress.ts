import { ACTIVE_MIN_QUESTIONS, TRYOUT_MIN_ANSWERED, XP } from '../config/gamification'
import { SUBJECTS, TOPIC, topicsOf } from '../config/topics'
import type { Question, Subject } from '../types'
import { addDays, dayDiff, dayOf, today, type Day, type Exam, type State, type TryoutResult } from '../storage/state'
import { scoreExam, scoreOf } from './scoring'

/** Jarak pengulangan dalam hari untuk kotak 1 sampai 5 */
export const INTERVALS = [1, 3, 7, 14, 30]
/** Soal keluar dari daftar kesalahan setelah dua kali benar berturut-turut */
const CLEAR_BOX = 2

export function award(s: State, amount: number, d = today()) {
  s.xp += amount
  dayOf(s, d).xp += amount
}

/** Catat satu jawaban: statistik, pengulangan berjarak, aktivitas harian, dan XP. */
export function recordAnswer(s: State, q: Question, answer: number, ms: number, opt: { xp: boolean; review?: boolean } = { xp: true }): number {
  const score = scoreOf(q, answer), right = score === 5, d = today(), day = dayOf(s, d)
  const old = s.stats[q.id]
  const box = right ? Math.min((old?.box ?? 0) + 1, 5) : 0
  const sec = Math.min(Math.round(ms / 1000), 300)
  s.stats[q.id] = {
    t: q.topic, n: (old?.n ?? 0) + 1, ok: (old?.ok ?? 0) + (right ? 1 : 0), last: score, box,
    due: addDays(d, right ? INTERVALS[box - 1] : 1),
    wrong: right ? !!old?.wrong && box < CLEAR_BOX : true,
    sec: (old?.sec ?? 0) + sec,
  }
  day.answered++
  day.by[q.subject]++
  day.topics[q.topic] = (day.topics[q.topic] ?? 0) + 1
  if (opt.review) day.reviewed++
  if (right) {
    day.correct++
    // Satu soal hanya memberi XP sekali sehari, jadi memuat ulang atau mengulang tidak menambah XP.
    if (opt.xp && !day.xpq.includes(q.id)) {
      day.xpq.push(q.id)
      award(s, XP.correct, d)
    }
  }
  checkMissions(s, d)
  return score
}

export function completeLesson(s: State, topic: string, quiz: number) {
  const d = today(), day = dayOf(s, d), l = (s.lessons[topic] ??= { step: 0, done: null, quiz: null, review: null })
  l.quiz = quiz
  l.review = addDays(d, quiz >= 0.8 ? 7 : 2)
  l.done ??= d
  if (!day.lessons.includes(topic)) day.lessons.push(topic)
  const key = 'lesson:' + topic
  if (!s.awards[key]) {
    s.awards[key] = d
    award(s, XP.lesson, d)
  }
  checkMissions(s, d)
}

export function finishExam(s: State, exam: Exam, qs: Question[], now = Date.now()): TryoutResult {
  const existing = s.tryouts.find(t => t.id === exam.id)
  if (existing) return existing
  const r = scoreExam(qs, exam.answers), at = Math.min(now, exam.end), d = today()
  const result: TryoutResult = {
    id: exam.id, pack: exam.pack, date: today(new Date(at)), at, seconds: Math.max(0, Math.round((at - exam.startedAt) / 1000)),
    total: r.total, sections: r.sections, detail: { ids: exam.ids, answers: exam.answers, ms: exam.ms, topics: r.topics },
  }
  s.tryouts.push(result)
  for (const q of qs) if (exam.answers[q.id] !== undefined) recordAnswer(s, q, exam.answers[q.id], exam.ms[q.id] ?? 0, { xp: false })
  dayOf(s, d).tryouts++
  if (Object.keys(exam.answers).length >= TRYOUT_MIN_ANSWERED && !s.awards['tryout:' + exam.id]) {
    s.awards['tryout:' + exam.id] = d
    award(s, XP.tryout, d)
  }
  checkMissions(s, d)
  return result
}

// ---------- Misi harian ----------
export function ensureMissions(s: State, d = today()) {
  const day = dayOf(s, d)
  if (day.missions.length) return
  const perf = subjectPerf(s)
  const weak = [...SUBJECTS].sort((a, b) => perf[a].mastery - perf[b].mastery || (s.profile.hardest === b ? 1 : 0) - (s.profile.hardest === a ? 1 : 0))[0]
  const lesson = nextLesson(s)
  const mistakes = Object.values(s.stats).filter(q => q.wrong).length
  const other = SUBJECTS[(SUBJECTS.indexOf(weak) + 1 + (dayDiff('2026-01-01', d) % 2)) % 3]
  const third = SUBJECTS.find(x => x !== weak && x !== other)!
  day.missions = [
    { id: 'm1', kind: 'subject', key: weak, goal: 10, done: false },
    lesson ? { id: 'm2', kind: 'lesson', key: lesson, goal: 1, done: false } : { id: 'm2', kind: 'subject', key: third, goal: 10, done: false },
    mistakes >= 5 ? { id: 'm3', kind: 'review', key: '', goal: 5, done: false } : { id: 'm3', kind: 'subject', key: other, goal: 5, done: false },
  ]
}
export function missionProgress(day: Day, m: { kind: string; key: string; goal: number }) {
  // Misi materi selesai oleh materi mana pun, supaya pengguna bebas memilih.
  const n = m.kind === 'lesson' ? day.lessons.length : m.kind === 'review' ? day.reviewed : day.by[m.key as Subject]
  return Math.min(n, m.goal)
}
export function checkMissions(s: State, d = today()) {
  const day = dayOf(s, d)
  for (const m of day.missions) if (!m.done && missionProgress(day, m) >= m.goal) {
    m.done = true
    award(s, XP.mission, d)
  }
}

// ---------- Penguasaan ----------
export interface Perf { n: number; accuracy: number; mastery: number; sec: number }
/** Cakupan penuh dianggap tercapai setelah 10 soal berbeda per materi */
export const FULL_COVERAGE = 10
const perf = (xs: { last: number; sec: number; n: number }[], cover: number): Perf => {
  if (!xs.length) return { n: 0, accuracy: 0, mastery: 0, sec: 0 }
  const accuracy = xs.reduce((a, x) => a + x.last / 5, 0) / xs.length
  return { n: xs.length, accuracy, mastery: accuracy * Math.min(1, xs.length / cover), sec: xs.reduce((a, x) => a + x.sec, 0) / xs.reduce((a, x) => a + x.n, 0) }
}
export function topicPerf(s: State): Record<string, Perf> {
  const by: Record<string, State['stats'][string][]> = {}
  for (const q of Object.values(s.stats)) (by[q.t] ??= []).push(q)
  return Object.fromEntries(Object.keys(TOPIC).map(t => [t, perf(by[t] ?? [], FULL_COVERAGE)]))
}
export function subjectPerf(s: State): Record<Subject, Perf> {
  const tp = topicPerf(s)
  return Object.fromEntries(SUBJECTS.map(k => {
    const ts = topicsOf(k).map(t => tp[t.id]), n = ts.reduce((a, t) => a + t.n, 0)
    return [k, {
      n, accuracy: n ? ts.reduce((a, t) => a + t.accuracy * t.n, 0) / n : 0,
      mastery: ts.reduce((a, t) => a + t.mastery, 0) / ts.length, sec: n ? ts.reduce((a, t) => a + t.sec * t.n, 0) / n : 0,
    }]
  })) as Record<Subject, Perf>
}
/** Materi dengan data cukup, dari yang paling lemah. Diagnosis menjadi cadangan saat latihan masih sedikit. */
export function weakTopics(s: State, min = 3): { topic: string; accuracy: number }[] {
  const tp = topicPerf(s), diag = s.diagnostic?.topics ?? {}
  return Object.keys(TOPIC).flatMap(t => {
    if (tp[t].n >= min) return [{ topic: t, accuracy: tp[t].accuracy }]
    if (diag[t] && diag[t][0] < diag[t][1]) return [{ topic: t, accuracy: diag[t][0] / diag[t][1] }]
    return []
  }).filter(x => x.accuracy < 0.85).sort((a, b) => a.accuracy - b.accuracy)
}

export function nextLesson(s: State, subject?: Subject): string | null {
  const open = Object.values(TOPIC).filter(t => (!subject || t.subject === subject) && !s.lessons[t.id]?.done)
  if (!open.length) return null
  const started = open.find(t => (s.lessons[t.id]?.step ?? 0) > 0)
  if (started) return started.id
  const weak = weakTopics(s).find(w => open.some(t => t.id === w.topic))
  if (weak) return weak.topic
  const prio = subject ?? s.profile.hardest
  return (open.find(t => t.subject === prio) ?? open[0]).id
}

// ---------- Streak dan pengulangan ----------
export const isActive = (d?: Day) => !!d && (d.answered >= ACTIVE_MIN_QUESTIONS || d.lessons.length > 0 || d.tryouts > 0)
export function streak(s: State, d = today()) {
  let n = 0, cur = isActive(s.days[d]) ? d : addDays(d, -1)
  while (isActive(s.days[cur])) { n++; cur = addDays(cur, -1) }
  return n
}
export function longestStreak(s: State) {
  let best = 0, run = 0, prev = ''
  for (const d of Object.keys(s.days).sort()) if (isActive(s.days[d])) {
    run = prev && addDays(prev, 1) === d ? run + 1 : 1
    best = Math.max(best, run)
    prev = d
  }
  return best
}
export const mistakeIds = (s: State) => Object.entries(s.stats).filter(([, q]) => q.wrong).sort((a, b) => a[1].due.localeCompare(b[1].due)).map(([id]) => id)
/** Jatuh tempo diulang hari ini: soal yang belum dikuasai */
export const dueIds = (s: State, d = today()) => Object.entries(s.stats).filter(([, q]) => q.due <= d && (q.wrong || q.ok < q.n) && q.box < 5).sort((a, b) => a[1].box - b[1].box).map(([id]) => id)
export const bestScore = (s: State) => s.tryouts.reduce((m, t) => Math.max(m, t.total), 0)
export const latestTryout = (s: State) => [...s.tryouts].sort((a, b) => b.at - a.at)[0] as TryoutResult | undefined
export const totals = (s: State) => Object.values(s.days).reduce((a, d) => ({ sec: a.sec + d.sec, answered: a.answered + d.answered, correct: a.correct + d.correct }), { sec: 0, answered: 0, correct: 0 })
