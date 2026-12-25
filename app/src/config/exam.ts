import type { Subject } from '../types'

/**
 * Aturan ujian. Saat aturan resmi berubah, cukup ubah file ini.
 * Sumber: KepmenPANRB 674/2026, Lampiran I huruf F dan Lampiran II.
 */
export const EXAM = {
  year: 2026,
  reference: 'KepmenPANRB Nomor 674 Tahun 2026',
  referenceUrl: 'https://data-jdih.menpan.go.id/dokumen/2026kepmenpanrb674.pdf',
  verifiedOn: '2026-12-25',
  durationMinutes: 100,
  warnAtMinutes: [15, 5, 1],
  pointsPerQuestion: 5,
  sections: [
    { subject: 'TWK' as Subject, count: 30, passing: 65 },
    { subject: 'TIU' as Subject, count: 35, passing: 80 },
    { subject: 'TKP' as Subject, count: 45, passing: 166 },
  ],
} as const

export interface Track {
  id: string
  name: string
  /** Ambang per materi */
  sections: Partial<Record<Subject, number>>
  /** Ambang kumulatif, bila berlaku */
  total?: number
}

export const TRACKS: Track[] = [
  { id: 'umum', name: 'Kebutuhan umum', sections: { TWK: 65, TIU: 80, TKP: 166 } },
  { id: 'cumlaude', name: 'Cum laude atau diaspora', sections: { TIU: 85 }, total: 311 },
  { id: 'afirmasi', name: 'Disabilitas atau Putra/Putri Papua', sections: { TIU: 60 }, total: 286 },
]

export const TOTAL_QUESTIONS = EXAM.sections.reduce((n, s) => n + s.count, 0)
export const MAX_SCORE = TOTAL_QUESTIONS * EXAM.pointsPerQuestion
export const maxOf = (s: Subject) => EXAM.sections.find(x => x.subject === s)!.count * EXAM.pointsPerQuestion
