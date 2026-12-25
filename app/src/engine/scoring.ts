import { EXAM, TRACKS } from '../config/exam'
import type { Question, Subject } from '../types'

export const scoreOf = (q: Question, answer: number | undefined) => (answer === undefined ? 0 : q.scores[answer] ?? 0)

export function scoreExam(qs: Question[], answers: Record<string, number>) {
  const sections: Record<Subject, number> = { TWK: 0, TIU: 0, TKP: 0 }
  const topics: Record<string, [number, number]> = {}
  let blank = 0
  for (const q of qs) {
    const s = scoreOf(q, answers[q.id])
    if (answers[q.id] === undefined) blank++
    sections[q.subject] += s
    const t = (topics[q.topic] ??= [0, 0])
    t[0] += s
    t[1] += EXAM.pointsPerQuestion
  }
  return { sections, topics, blank, total: sections.TWK + sections.TIU + sections.TKP }
}

export interface Check { label: string; value: number; min: number; ok: boolean; subject?: Subject }
/** Bandingkan dengan nilai ambang batas. Ini bukan penentuan kelulusan seleksi. */
export function passing(sections: Record<Subject, number>, trackId: string): { ok: boolean; checks: Check[]; trackName: string } {
  const track = TRACKS.find(t => t.id === trackId) ?? TRACKS[0]
  const checks: Check[] = (Object.entries(track.sections) as [Subject, number][])
    .map(([subject, min]) => ({ label: subject, subject, value: sections[subject], min, ok: sections[subject] >= min }))
  if (track.total) {
    const value = sections.TWK + sections.TIU + sections.TKP
    checks.push({ label: 'Total', value, min: track.total, ok: value >= track.total })
  }
  return { ok: checks.every(c => c.ok), checks, trackName: track.name }
}
