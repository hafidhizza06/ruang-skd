import { levelOf } from './config/gamification'
import { SUBJECT_NAME, TOPIC } from './config/topics'
import { getQuestions, loadBank, loadPack } from './content'
import { unlock, type Badge } from './engine/achievements'
import { ensureTodayPlan } from './engine/plan'
import { dueIds, ensureMissions, finishExam, mistakeIds, recordAnswer, weakTopics } from './engine/progress'
import { scoreOf } from './engine/scoring'
import { dailyChallenge, newExam, newSession, spread } from './engine/session'
import { go, swap } from './router'
import { dayOf, today, type Session, type State } from './storage/state'
import { getState, setExam, update } from './storage/store'
import type { Difficulty, Question, Subject } from './types'
import { celebrate, toast } from './ui/toast'

const doneMissions = (s: State) => s.days[today()]?.missions.filter(m => m.done).length ?? 0

/** Jalankan perubahan data, lalu rayakan misi, level, atau badge yang baru tercapai. */
export function act(fn: (s: State) => void, quiet = false) {
  const old = getState(), m = doneMissions(old), lv = levelOf(old.xp).index
  let fresh: Badge[] = []
  update(s => { ensureMissions(s); ensureTodayPlan(s); fn(s); fresh = unlock(s) })
  if (quiet) return
  const now = getState(), lvNow = levelOf(now.xp)
  if (doneMissions(now) > m) toast('Misi harian selesai, +30 XP')
  if (lvNow.index > lv) { toast(`Naik level: ${lvNow.name}`); celebrate() }
  if (fresh.length) { toast(`Badge baru: ${fresh.map(b => b.name).join(', ')}`); celebrate() }
}
/** Siapkan misi dan jadwal hari ini tanpa menghitung ulang yang sudah ada */
export const prepareToday = () => {
  const d = getState().days[today()]
  if (!d?.missions.length || (getState().plan && !d.plan)) act(() => {}, true)
}

const open = (session: Session) => { update(s => { s.session = session }); go('sesi') }
const failed = () => toast('Soal belum bisa dimuat. Periksa koneksi, lalu coba lagi.')

export interface PracticeOptions { n: number; subject?: Subject; topic?: string; topics?: string[]; difficulty?: Difficulty; limit?: number; title?: string; mode?: string }
export async function startPractice(o: PracticeOptions) {
  try {
    const pool = (await loadBank('belajar')).filter(q => (!o.subject || q.subject === o.subject) && (!o.topic || q.topic === o.topic) && (!o.topics || o.topics.includes(q.topic)) && (!o.difficulty || q.difficulty === o.difficulty))
    if (!pool.length) return toast('Belum ada soal dengan kombinasi ini. Coba tingkat kesulitan lain.')
    const byTopic = !!(o.subject || o.topics)
    const qs = o.topic ? spread(pool, o.n, () => '', getState().stats) : spread(pool, o.n, q => byTopic ? q.topic : q.subject, getState().stats)
    if (qs.length < o.n) toast(`Tersedia ${qs.length} soal untuk pilihan ini.`)
    open(newSession(qs, { title: o.title ?? (o.topic ? TOPIC[o.topic].name : o.subject ? SUBJECT_NAME[o.subject] : 'Latihan cepat'), mode: o.mode ?? (o.topic ? 'topic' : o.subject ? 'subject' : 'quick'), limit: o.limit }))
  } catch { failed() }
}
export async function startWeak(n = 10) {
  const w = weakTopics(getState()).slice(0, 4).map(x => x.topic)
  if (w.length) return startPractice({ n, topics: w, title: 'Latihan kelemahan', mode: 'weak' })
}
export async function startReview(ids = mistakeIds(getState()), n = 10, title = 'Review kesalahan') {
  const qs = await getQuestions(ids.slice(0, n))
  if (!qs.length) return ids.length ? failed() : toast('Belum ada kesalahan untuk diulang.')
  open(newSession(qs, { title, mode: 'review' }))
}
export const startDue = (n = 10) => startReview([...new Set([...dueIds(getState()), ...mistakeIds(getState())])], n, 'Pengulangan berjarak')
export async function startDaily() {
  try { open(newSession(dailyChallenge(await loadBank('belajar'), today()), { title: 'Tantangan harian', mode: 'daily', keepOrder: true })) } catch { failed() }
}
export async function startDiagnostic() {
  try { open(newSession(await loadBank('diagnostik'), { title: 'Tes diagnostik', mode: 'diagnostic', kind: 'diagnostic', keepOrder: true })) } catch { failed() }
}
export async function startExam(pack: string) {
  try { setExam(newExam(pack, await loadPack(pack))); go('ujian') } catch { failed() }
}

export function answerSession(q: Question, answer: number, ms: number) {
  act(s => {
    const x = s.session
    if (!x || x.answers[q.id] !== undefined) return
    x.answers[q.id] = answer
    x.ms[q.id] = ms
    recordAnswer(s, q, answer, ms, { xp: true, review: x.mode === 'review' })
  })
}
export function finishSession(qs: Question[]) {
  act(s => {
    const x = s.session
    if (!x || x.finishedAt) return
    x.finishedAt = Date.now()
    if (x.kind === 'diagnostic') {
      const topics: Record<string, [number, number]> = {}
      for (const q of qs) {
        const a = x.answers[q.id], t = (topics[q.topic] ??= [0, 0])
        t[0] += scoreOf(q, a); t[1] += 5
        if (a !== undefined) recordAnswer(s, q, a, x.ms[q.id] ?? 0)
      }
      s.diagnostic = { date: today(), topics }
      dayOf(s).plan = null
      ensureTodayPlan(s)
    } else {
      if (qs.length >= 10 && qs.every(q => scoreOf(q, x.answers[q.id]) === 5)) s.perfect++
      if (x.mode === 'daily') s.awards['harian:' + today()] = today()
    }
  })
}
export function submitExam(exam: Parameters<typeof finishExam>[1], qs: Question[]) {
  act(s => { finishExam(s, exam, qs) }, true)
  setExam(null)
  swap('hasil/' + exam.id)
}
export const toggleBookmark = (id: string) => update(s => { s.bookmarks = s.bookmarks.includes(id) ? s.bookmarks.filter(x => x !== id) : [id, ...s.bookmarks] })

export async function copyText(text: string, done = 'Tersalin.') {
  try { await navigator.clipboard.writeText(text); toast(done) } catch {
    const t = document.createElement('textarea')
    t.value = text; document.body.append(t); t.select()
    const ok = document.execCommand('copy'); t.remove()
    toast(ok ? done : 'Peramban menolak akses salin.')
  }
}
export function download(name: string, data: Blob) {
  const a = document.createElement('a'), url = URL.createObjectURL(data)
  a.href = url; a.download = name; a.click()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}
