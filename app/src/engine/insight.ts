import { EXAM } from '../config/exam'
import { SUBJECT_NAME, TOPIC } from '../config/topics'
import type { Question, Subject } from '../types'
import type { TryoutResult } from '../storage/state'
import { passing } from './scoring'

export interface Loss { subject: Subject; group: string; lost: number; topics: { id: string; lost: number; accuracy: number }[] }
/** Poin yang hilang per kelompok materi, dari yang terbesar */
export function losses(topics: Record<string, [number, number]>): Loss[] {
  const by = new Map<string, Loss>()
  for (const [id, [got, max]] of Object.entries(topics)) {
    const t = TOPIC[id]
    if (!t || got >= max) continue
    const k = t.subject + t.group, l = by.get(k) ?? { subject: t.subject, group: t.group, lost: 0, topics: [] }
    l.lost += max - got
    l.topics.push({ id, lost: max - got, accuracy: got / max })
    by.set(k, l)
  }
  return [...by.values()].map(l => ({ ...l, topics: l.topics.sort((a, b) => b.lost - a.lost) })).sort((a, b) => b.lost - a.lost)
}

const join = (xs: string[]) => xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} dan ${xs[xs.length - 1]}`
/** Saran belajar dari hasil nyata. Tidak memprediksi kelulusan. */
export function advice(r: TryoutResult, track: string): string[] {
  const out: string[] = [], below = passing(r.sections, track).checks.filter(c => !c.ok)
  if (below.length) out.push(`Dahulukan ${join(below.map(c => `${c.label} (kurang ${c.min - c.value} poin)`))}, karena masih di bawah nilai ambang batas.`)
  if (!r.detail) return out
  const top = losses(r.detail.topics)[0]
  if (top) {
    const names = top.topics.slice(0, 2).map(t => TOPIC[t.id].name)
    const days = Math.min(5, Math.max(1, Math.ceil(top.lost / 12)))
    out.push(`Kamu kehilangan ${top.lost} poin pada ${top.subject} bagian ${top.group.toLowerCase()}. Pelajari ${join(names)} selama ${days} hari sebelum try out berikutnya.`)
  }
  const blank = r.detail.ids.length - Object.keys(r.detail.answers).length
  if (blank) out.push(`Ada ${blank} soal kosong. Jawaban salah tidak mengurangi nilai, jadi isi semua soal sebelum waktu habis.`)
  if (!out.length) out.push('Semua poin berhasil kamu amankan. Pertahankan ritme dengan mengulang materi secara berjarak.')
  return out
}
export function timing(ids: string[], ms: Record<string, number>) {
  const seen = ids.filter(id => ms[id] > 0)
  return { average: seen.length ? seen.reduce((a, id) => a + ms[id], 0) / seen.length / 1000 : 0, slowest: [...seen].sort((a, b) => ms[b] - ms[a]).slice(0, 5) }
}
/** Teks ringkas untuk dibawa ke sesi belajar pribadi */
export function studyBrief(r: TryoutResult, qs: Question[]): string {
  const wrong = qs.filter(q => (q.scores[r.detail?.answers[q.id] ?? -1] ?? 0) < 5)
  return [
    `Hasil try out Ruang SKD ${r.date}: ${r.total}/${EXAM.sections.reduce((a, s) => a + s.count, 0) * EXAM.pointsPerQuestion}`,
    ...EXAM.sections.map(s => `${SUBJECT_NAME[s.subject]}: ${r.sections[s.subject]} (ambang ${s.passing})`),
    '', 'Materi yang masih kurang:',
    ...(r.detail ? losses(r.detail.topics).slice(0, 6).map(l => `- ${l.subject} ${l.group}: ${l.topics.map(t => `${TOPIC[t.id].name} (${Math.round(t.accuracy * 100)}%)`).join(', ')}`) : []),
    '', 'Soal yang belum maksimal:',
    ...wrong.slice(0, 15).map((q, i) => `${i + 1}. [${TOPIC[q.topic].name}] ${q.question.slice(0, 180)}`),
    '', 'Jip, bimbing aku dengan contoh baru satu per satu. Jangan langsung beri jawabannya.',
  ].join('\n')
}
