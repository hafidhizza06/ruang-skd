import { useSyncExternalStore } from 'react'
import { migrateV1, normalize } from './migrate'
import { initialState, today, type Exam, type State } from './state'

const KEY = 'ruangskd:v2'
const EXAM_KEY = 'ruangskd:exam'
const CORRUPT_KEY = 'ruangskd:v2:rusak'

let ok = true
const read = (k: string) => { try { return localStorage.getItem(k) } catch { ok = false; return null } }
const write = (k: string, v: string | null) => {
  try {
    if (v === null) localStorage.removeItem(k)
    else localStorage.setItem(k, v)
    ok = true
  } catch { ok = false }
}

let state: State = initialState()
let exam: Exam | null = null
/** Benar bila data versi lama baru saja dipindahkan */
export let migratedFromV1 = false

function load() {
  const raw = read(KEY)
  if (raw) {
    let parsed: State | null = null
    try { parsed = normalize(JSON.parse(raw)) } catch { /* ditangani di bawah */ }
    if (parsed) state = parsed
    else { write(CORRUPT_KEY, raw); state = initialState() }
    try { exam = JSON.parse(read(EXAM_KEY) ?? 'null') } catch { exam = null }
    return
  }
  const m = migrateV1(read)
  state = m.state
  exam = m.exam
  migratedFromV1 = m.found
  if (m.found) { write(KEY, JSON.stringify(state)); write(EXAM_KEY, exam ? JSON.stringify(exam) : null) }
}
load()

const subs = new Set<() => void>()
const emit = () => subs.forEach(f => f())
const subscribe = (f: () => void) => { subs.add(f); return () => { subs.delete(f) } }

export const getState = () => state
export const getExam = () => exam
export const storageOk = () => ok

/** Ubah data melalui salinan, simpan, lalu kabari tampilan. */
export function update(fn: (s: State) => void) {
  const next = structuredClone(state)
  fn(next)
  state = next
  write(KEY, JSON.stringify(state))
  emit()
}
export function setExam(e: Exam | null) {
  exam = e
  write(EXAM_KEY, e ? JSON.stringify(e) : null)
  emit()
}
export function replaceState(s: State) { state = s; write(KEY, JSON.stringify(s)); emit() }
export function resetAll() { setExam(null); replaceState({ ...initialState(), profile: { ...initialState().profile, theme: state.profile.theme } }) }

export const useStore = <T,>(pick: (s: State) => T): T => useSyncExternalStore(subscribe, () => pick(state))
export const useExam = () => useSyncExternalStore(subscribe, () => exam)
export const useStorageOk = () => useSyncExternalStore(subscribe, () => ok)

/** Selaraskan bila aplikasi terbuka di dua tab */
if (typeof window !== 'undefined') window.addEventListener('storage', e => {
  if (e.key === KEY || e.key === EXAM_KEY) { if (read(KEY)) load(); emit() }
})

export const exportData = () => JSON.stringify({ app: 'ruang-skd', version: 2, exportedAt: new Date().toISOString(), state }, null, 1)
export function parseBackup(text: string): State {
  let raw: unknown
  try { raw = JSON.parse(text) } catch { throw new Error('Berkas ini bukan JSON yang valid.') }
  const o = raw as { app?: string; state?: unknown }
  const s = o?.app === 'ruang-skd' ? normalize(o.state) : null
  if (!s) throw new Error('Berkas ini bukan cadangan Ruang SKD.')
  return s
}
export const backupName = () => `ruang-skd-${today()}.json`
