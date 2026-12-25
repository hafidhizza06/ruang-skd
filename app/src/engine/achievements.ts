import type { Subject } from '../types'
import type { State } from '../storage/state'
import { today } from '../storage/state'
import { bestScore, longestStreak, subjectPerf, totals } from './progress'

export interface Badge { id: string; name: string; how: string; hue: 'blue' | 'violet' | 'emerald' | 'amber' | 'cyan' | 'coral'; mark: string; progress: (s: State) => [number, number] }
const expert = (k: Subject) => (s: State): [number, number] => { const p = subjectPerf(s)[k]; return [p.accuracy >= 0.8 ? Math.min(p.n, 50) : Math.min(p.n, 49), 50] }

export const BADGES: Badge[] = [
  { id: 'first', name: 'First Step', how: 'Selesaikan latihan, materi, atau try out pertama', hue: 'cyan', mark: 'step', progress: s => [Math.min(1, totals(s).answered + Object.values(s.lessons).filter(l => l.done).length), 1] },
  { id: 'q100', name: '100 Questions', how: 'Jawab 100 soal', hue: 'blue', mark: '100', progress: s => [Math.min(100, totals(s).answered), 100] },
  { id: 's7', name: '7 Days Streak', how: 'Belajar 7 hari berturut-turut', hue: 'amber', mark: '7', progress: s => [Math.min(7, longestStreak(s)), 7] },
  { id: 's30', name: '30 Days Streak', how: 'Belajar 30 hari berturut-turut', hue: 'coral', mark: '30', progress: s => [Math.min(30, longestStreak(s)), 30] },
  { id: 'twk', name: 'TWK Expert', how: '50 soal TWK berbeda dengan akurasi 80%', hue: 'blue', mark: 'TWK', progress: expert('TWK') },
  { id: 'tiu', name: 'TIU Master', how: '50 soal TIU berbeda dengan akurasi 80%', hue: 'violet', mark: 'TIU', progress: expert('TIU') },
  { id: 'tkp', name: 'TKP Specialist', how: '50 soal TKP berbeda dengan skor rata-rata 80%', hue: 'emerald', mark: 'TKP', progress: expert('TKP') },
  { id: 'n400', name: 'Score 400+', how: 'Raih skor try out 400', hue: 'cyan', mark: '400', progress: s => [Math.min(400, bestScore(s)), 400] },
  { id: 'n450', name: 'Score 450+', how: 'Raih skor try out 450', hue: 'violet', mark: '450', progress: s => [Math.min(450, bestScore(s)), 450] },
  { id: 'n500', name: 'Score 500+', how: 'Raih skor try out 500', hue: 'amber', mark: '500', progress: s => [Math.min(500, bestScore(s)), 500] },
  { id: 'perfect', name: 'Perfect Practice', how: 'Skor penuh pada latihan minimal 10 soal', hue: 'emerald', mark: 'A+', progress: s => [Math.min(1, s.perfect), 1] },
]
/** Tandai badge yang baru tercapai dan kembalikan daftarnya. */
export function unlock(s: State): Badge[] {
  const fresh = BADGES.filter(b => { const [a, z] = b.progress(s); return !s.badges[b.id] && a >= z })
  fresh.forEach(b => { s.badges[b.id] = today() })
  return fresh
}
