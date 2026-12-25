import type { BankId, Lesson, Question, Subject } from '../types'
import { TOPICS } from '../config/topics'
import { generate, GENERATORS, PRACTICE_COUNT } from './generators'
import { cellKey } from './generators/util'

export interface Pack {
  id: string
  name: string
  note: string
  load: () => Promise<Question[]>
}

const json = (p: Promise<{ default: unknown }>) => p.then(m => m.default as Question[])
const look = (q: Question) => q.question + JSON.stringify(q.figure ?? '') + q.options.map(o => o.text || cellKey(o.fig ?? null)).sort().join('|')
/** Ambil n soal berbeda. Variasi yang kebetulan kembar dilewati, id soal lain tidak berubah. */
function gen(bank: string, topic: string, n: number, skip: Question[] = []): Question[] {
  const seen = new Set(skip.map(look)), out: Question[] = []
  for (let i = 1; out.length < n && i <= n * 6; i++) {
    const q = generate(`g:${bank}:${topic}:${i}`)!, k = look(q)
    if (!seen.has(k)) { seen.add(k); out.push(q) }
  }
  return out
}

/** Soal numerik dan figural paket 2, dibangkitkan dengan id yang berbeda dari bank latihan. */
const PACK2_TIU: [string, number][] = [
  ['berhitung', 3], ['pecahan-persen', 2], ['perbandingan', 3], ['deret', 4], ['soal-cerita', 4],
  ['analogi-figural', 3], ['serial-figural', 3], ['matriks', 2],
]
const DIAG_TIU = ['berhitung', 'pecahan-persen', 'perbandingan', 'deret', 'soal-cerita', 'analogi-figural', 'serial-figural', 'matriks']

const pack2Tiu = () => PACK2_TIU.flatMap(([t, n]) => gen('tryout2', t, n))
const diagTiu = () => DIAG_TIU.flatMap(t => gen('diagnostik', t, 1))

const RANK: Record<Subject, number> = { TWK: 0, TIU: 1, TKP: 2 }
const bySubject = (qs: Question[]) => [...qs].sort((a, b) => RANK[a.subject] - RANK[b.subject])

/** Tambahkan paket try out baru di sini. Setiap paket wajib lolos tes di tests/content.test.ts. */
export const PACKS: Pack[] = [
  { id: '1', name: 'Paket 1', note: 'Soal dari versi pertama Ruang SKD, sudah diaudit ulang.', load: () => json(import('./bank/tryout-1.json')) },
  { id: '2', name: 'Paket 2', note: 'Soal baru, tidak ada yang sama dengan Paket 1 atau bank latihan.', load: async () => bySubject([...(await json(import('./bank/tryout-2.json'))), ...pack2Tiu()]) },
]

const loaders: Record<Exclude<BankId, 'tryout'>, () => Promise<Question[]>> = {
  belajar: async () => {
    const parts = await Promise.all([
      json(import('./bank/belajar-twk.json')), json(import('./bank/belajar-tiu.json')), json(import('./bank/belajar-tkp.json')),
    ])
    // Soal try out dan diagnostik tidak boleh bocor ke bank latihan.
    const reserved = [...pack2Tiu(), ...diagTiu()]
    return [...parts.flat(), ...Object.keys(GENERATORS).flatMap(t => gen('belajar', t, PRACTICE_COUNT, reserved.filter(q => q.topic === t)))]
  },
  diagnostik: async () => bySubject([...(await json(import('./bank/diagnostik.json'))), ...diagTiu()]),
}

const cache = new Map<string, Promise<Question[]>>()
const once = (k: string, f: () => Promise<Question[]>) => {
  if (!cache.has(k)) cache.set(k, f().catch(e => { cache.delete(k); throw e }))
  return cache.get(k)!
}
export const loadBank = (b: Exclude<BankId, 'tryout'>) => once(b, loaders[b])
export const loadPack = (id: string) => {
  const p = PACKS.find(x => x.id === id)
  return p ? once('pack' + id, p.load) : Promise.reject(new Error('Paket tidak ditemukan'))
}

/** Ambil soal menurut id dari bank mana pun. Id yang tidak dikenal dilewati. */
export async function getQuestions(ids: string[]): Promise<Question[]> {
  const need = new Set<string>()
  for (const id of ids) {
    if (id.startsWith('b-')) need.add('belajar')
    else if (id.startsWith('d-')) need.add('diagnostik')
    else if (/^p\d+-/.test(id)) need.add('pack' + id.slice(1).split('-')[0])
  }
  const map = new Map<string, Question>()
  await Promise.all([...need].map(async k => {
    const qs = await (k.startsWith('pack') ? loadPack(k.slice(4)) : loadBank(k as 'belajar')).catch(() => [])
    qs.forEach(q => map.set(q.id, q))
  }))
  return ids.map(id => map.get(id) ?? generate(id)).filter((q): q is Question => !!q)
}

let lessons: Promise<Lesson[]> | undefined
export const loadLessons = () => (lessons ??= import('./lessons/lessons.json').then(m => m.default as unknown as Lesson[]).catch(e => { lessons = undefined; throw e }))
export const loadLesson = async (topic: string) => (await loadLessons()).find(l => l.topic === topic)

/** Dipanggil saat menganggur agar halaman berikutnya terbuka tanpa jeda. */
export const warmUp = () => { void loadLessons(); void loadBank('belajar') }
export { TOPICS }
