import { TOPIC } from '../config/topics'
import type { Subject } from '../types'
import { addDays, dayDiff, dayOf, parseDay, today, type Day, type Plan, type PlanTask, type State } from '../storage/state'
import { dueIds, weakTopics } from './progress'

export const PROGRAMS: { id: Plan['program']; name: string; days: number; note: string }[] = [
  { id: '7', name: '7 hari intensif', days: 7, note: 'Untuk ujian yang sudah dekat. Fokus materi terlemah.' },
  { id: '14', name: '14 hari persiapan', days: 14, note: 'Materi inti dan dua try out.' },
  { id: '30', name: '30 hari roadmap', days: 30, note: 'Semua materi dengan pengulangan mingguan.' },
  { id: '60', name: '60 hari roadmap', days: 60, note: 'Tempo santai, cocok sambil bekerja.' },
  { id: 'custom', name: 'Atur sendiri', days: 21, note: 'Tentukan panjang program sesukamu.' },
]

export const planEnd = (p: Plan) => addDays(p.start, p.length - 1)
export const isStudyDay = (p: Plan, d: string) => d >= p.start && d <= planEnd(p) && p.weekdays.includes(parseDay(d).getDay())
export function studyDays(p: Plan, from = p.start): string[] {
  const out: string[] = []
  for (let d = from < p.start ? p.start : from; d <= planEnd(p); d = addDays(d, 1)) if (isStudyDay(p, d)) out.push(d)
  return out
}
/** Try out setiap hari belajar ketujuh dan pada hari belajar terakhir */
const isTryoutDay = (all: string[], d: string) => { const i = all.indexOf(d); return i >= 0 && ((i + 1) % 7 === 0 || i === all.length - 1) && i >= 2 }

/** Urutan materi: prioritas pengguna, kelemahan dari diagnosis dan latihan, lalu urutan roadmap. */
function lessonQueue(s: State, p: Plan) {
  const weak = weakTopics(s).map(w => w.topic), order = Object.keys(TOPIC)
  const rank = (t: string) => {
    const w = weak.indexOf(t), pr = p.priority.indexOf(TOPIC[t].subject)
    return (w >= 0 ? -100 + w : 0) + (pr >= 0 ? -40 : 0) + order.indexOf(t) / 10
  }
  return order.filter(t => !s.lessons[t]?.done).sort((a, b) => rank(a) - rank(b))
}

/** Jadwal dari hari ini sampai akhir program. Dihitung ulang dari data terbaru, jadi selalu menyesuaikan. */
export function buildSchedule(s: State, p: Plan, from = today()): Record<string, PlanTask[]> {
  const all = studyDays(p), left = all.filter(d => d >= from), queue = lessonQueue(s, p), out: Record<string, PlanTask[]> = {}
  const weak = weakTopics(s).map(w => w.topic)
  const pool = [...weak, ...Object.keys(TOPIC).filter(t => !weak.includes(t) && (!p.priority.length || p.priority.includes(TOPIC[t].subject as Subject))), ...Object.keys(TOPIC).filter(t => !weak.includes(t))]
  const normal = left.filter(d => !isTryoutDay(all, d)).length || 1
  const perDay = Math.max(1, Math.min(Math.ceil(queue.length / normal), Math.floor(p.minutes / 12) || 1))
  let seen = 0
  left.forEach((d, i) => {
    if (isTryoutDay(all, d)) { out[d] = [{ id: 'tryout', kind: 'tryout', n: 1, minutes: 100 }]; return }
    const tasks: PlanTask[] = []
    let time = p.minutes
    for (let k = 0; k < perDay && queue.length; k++) {
      const topic = queue.shift()!
      tasks.push({ id: 'lesson:' + topic, kind: 'lesson', topic, n: 1, minutes: 10 })
      time -= 10
    }
    const due = i === 0 ? dueIds(s, d).length : seen >= 5 ? 5 : 0
    if (due >= 3 && time >= 5) { const n = Math.min(due, 10, time); tasks.push({ id: 'review', kind: 'review', n, minutes: n }); time -= n }
    if (time >= 5 || !tasks.length) {
      const topic = pool[i % Math.max(1, pool.length)], n = Math.max(5, Math.min(20, Math.floor(time / 5) * 5))
      tasks.push({ id: 'practice:' + topic, kind: 'practice', topic, n, minutes: n })
    }
    seen += 5
    out[d] = tasks
  })
  return out
}

export function taskDone(day: Day | undefined, t: PlanTask) {
  if (!day) return false
  if (day.manual.includes(t.id)) return true
  if (t.kind === 'lesson') return day.lessons.includes(t.topic!)
  if (t.kind === 'practice') return (day.topics[t.topic!] ?? 0) >= t.n
  if (t.kind === 'review') return day.reviewed >= t.n
  return day.tryouts > 0
}
/** Tugas hari ini dikunci sekali agar tidak berubah setelah sebagian selesai. */
export function ensureTodayPlan(s: State, d = today()) {
  if (!s.plan || !isStudyDay(s.plan, d)) return
  const day = dayOf(s, d)
  day.plan ??= buildSchedule(s, s.plan, d)[d] ?? []
}
export function planProgress(s: State, p: Plan) {
  const all = studyDays(p), past = all.filter(d => d <= today()), done = past.filter(d => { const t = s.days[d]?.plan; return !!t?.length && t.every(x => taskDone(s.days[d], x)) }).length
  return { total: all.length, passed: past.length, done, left: Math.max(0, dayDiff(today(), planEnd(p)) + 1) }
}
