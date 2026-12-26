import { migrateV1, normalize } from './migrate'
import type { Exam, State } from './state'

/** Isi localStorage dari alamat lama, dikirim lewat bagian # pada tautan sehingga tidak sampai ke server. */
export async function unpack(code: string): Promise<{ state: State; exam: Exam | null }> {
  const bytes = Uint8Array.from(atob(code.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))
  const text = await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).text()
  const raw = JSON.parse(text) as Record<string, string | null>
  const get = (k: string) => typeof raw[k] === 'string' ? raw[k] : null
  const v2 = get('ruangskd:v2')
  if (!v2) { const m = migrateV1(get); if (!m.found) throw new Error('Tidak ada progres'); return { state: m.state, exam: m.exam } }
  const state = normalize(JSON.parse(v2))
  if (!state) throw new Error('Data tidak dikenali')
  const e = JSON.parse(get('ruangskd:exam') ?? 'null') as Exam | null
  const valid = e && Array.isArray(e.ids) && e.ids.length > 0 && Number.isFinite(e.end) && Number.isInteger(e.pos) && e.pos >= 0 && e.pos < e.ids.length && [e.answers, e.flags, e.ms, e.order].every(x => x && typeof x === 'object')
  return { state, exam: valid ? e : null }
}
