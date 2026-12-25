import type { Subject } from '../types'
import { initialState, today, type Exam, type Session, type State, type TryoutResult } from './state'

/**
 * Versi 1 menyimpan dua kunci:
 *   skdHist: string[]  contoh "24/12/2026 · Simulasi 01 · 300/550 · TWK 100 · TIU 90 · TKP 110"
 *   skdRun:  { ids, m, p, a, f, end } | null   dengan indeks soal 0..115
 * Kedua kunci lama hanya dibaca dan tidak pernah dihapus.
 */
export const LEGACY_HISTORY = 'skdHist'
export const LEGACY_RUN = 'skdRun'

export const legacyId = (i: number) => (i < 110 ? `p1-${String(i + 1).padStart(3, '0')}` : `d-lama-${i - 109}`)
const LEGACY_TITLES: Record<number, string> = { 0: 'Latihan topik', 2: 'Tes diagnostik' }

export function parseLegacyLine(line: string, index: number): TryoutResult | null {
  const parts = line.split('·').map(x => x.trim())
  const [d, m, y] = (parts[0] ?? '').split('/').map(Number)
  const [total, max] = (parts[2] ?? '').split('/').map(Number)
  if (!/^Simulasi/.test(parts[1] ?? '') || max !== 550 || !Number.isFinite(total) || !y || !m || !d) return null
  const get = (s: Subject) => Number(parts.find(p => p.startsWith(s + ' '))?.slice(4)) || 0
  const date = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`
  return {
    id: `lama-${date}-${index}`, pack: '1', date, at: new Date(y, m - 1, d, 12).getTime() - index, seconds: 0, total,
    sections: { TWK: get('TWK'), TIU: get('TIU'), TKP: get('TKP') }, detail: null, legacyText: line,
  }
}

const identity = (ids: string[]) => Object.fromEntries(ids.map(id => [id, [0, 1, 2, 3, 4]]))

export function migrateRun(run: unknown, now = Date.now()): { exam?: Exam; session?: Session } {
  const r = run as { ids?: number[]; m?: number | boolean; p?: number; a?: Record<string, number>; f?: Record<string, boolean>; end?: number } | null
  if (!r || !Array.isArray(r.ids) || !r.ids.length || !r.ids.every(i => Number.isInteger(i) && i >= 0 && i < 116)) return {}
  const ids = r.ids.map(legacyId)
  const answers = Object.fromEntries(Object.entries(r.a ?? {}).filter(([k, v]) => r.ids!.includes(+k) && v >= 0 && v < 5).map(([k, v]) => [legacyId(+k), v]))
  const base = { id: `lama-${r.end ?? now}`, ids, order: identity(ids), pos: Math.min(Math.max(r.p ?? 0, 0), ids.length - 1), answers, ms: {} }
  if (+(r.m ?? 0) === 1 && ids.length === 110) {
    const end = Number(r.end) || now
    const flags = Object.fromEntries(Object.entries(r.f ?? {}).filter(([k, v]) => v && r.ids!.includes(+k)).map(([k]) => [legacyId(+k), true]))
    return { exam: { ...base, pack: '1', flags, startedAt: end - 6e6, end } }
  }
  const m = +(r.m ?? 0) === 2 ? 2 : 0
  return { session: { ...base, kind: m === 2 ? 'diagnostic' : 'practice', mode: m === 2 ? 'diagnostik' : 'topik', title: LEGACY_TITLES[m], limit: null, startedAt: now } }
}

export function migrateV1(get: (k: string) => string | null, now = Date.now()): { state: State; exam: Exam | null; found: boolean } {
  const state = initialState()
  let exam: Exam | null = null, found = false
  try {
    const h = JSON.parse(get(LEGACY_HISTORY) ?? '[]')
    if (Array.isArray(h)) h.filter((x): x is string => typeof x === 'string').forEach((line, i) => {
      found = true
      const t = parseLegacyLine(line, i)
      if (t) state.tryouts.push(t)
      else state.legacy.push(line)
    })
  } catch { /* riwayat lama rusak: mulai tanpa riwayat, data asli tetap ada */ }
  try {
    const r = migrateRun(JSON.parse(get(LEGACY_RUN) ?? 'null'), now)
    if (r.exam) { exam = r.exam; found = true }
    if (r.session) { state.session = r.session; found = true }
  } catch { /* sesi lama rusak */ }
  return { state, exam, found }
}

const isObj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x)

/** Lengkapi data dari versi atau berkas cadangan mana pun agar bentuknya selalu utuh. */
export function normalize(raw: unknown): State | null {
  if (!isObj(raw) || raw.v !== 2 || !isObj(raw.profile)) return null
  const base = initialState(), s = { ...base } as State & Record<string, unknown>
  for (const k of Object.keys(base) as (keyof State)[]) {
    const b = base[k], v = raw[k]
    if (v === undefined) continue
    if (Array.isArray(b) ? Array.isArray(v) : b === null ? v === null || isObj(v) : isObj(b) ? isObj(v) : typeof v === typeof b) (s as Record<string, unknown>)[k] = v
  }
  const p = { ...base.profile, ...(raw.profile as object) }
  p.name = String(p.name ?? '').slice(0, 24)
  p.target = Math.min(550, Math.max(100, Number(p.target) || 450))
  p.minutes = Number(p.minutes) || 15
  if (p.examDate && !/^\d{4}-\d{2}-\d{2}$/.test(p.examDate)) p.examDate = null
  s.profile = p
  s.xp = Math.max(0, Number(s.xp) || 0)
  s.bookmarks = s.bookmarks.filter(x => typeof x === 'string')
  s.tryouts = s.tryouts.filter(t => isObj(t) && typeof t.total === 'number' && isObj(t.sections) && typeof t.date === 'string')
  for (const [d, v] of Object.entries(s.days)) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d) || !isObj(v)) { delete s.days[d]; continue }
    s.days[d] = { xp: 0, sec: 0, answered: 0, correct: 0, topics: {}, lessons: [], reviewed: 0, tryouts: 0, xpq: [], missions: [], plan: null, manual: [], ...(v as object), by: { TWK: 0, TIU: 0, TKP: 0, ...((v as { by?: object }).by ?? {}) } }
  }
  for (const [id, q] of Object.entries(s.stats)) if (!isObj(q) || typeof q.t !== 'string') delete s.stats[id]
  if (s.session && (!Array.isArray(s.session.ids) || !isObj(s.session.answers))) s.session = null
  // Kunci lama tidak dibutuhkan lagi setelah berganti hari
  const t = today()
  for (const d of Object.keys(s.days)) if (d < t) s.days[d].xpq = []
  return s
}
