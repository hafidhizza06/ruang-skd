export const XP = { lesson: 20, correct: 10, mission: 30, tryout: 100 } as const
/** Try out memberi XP hanya bila minimal separuh soal dijawab */
export const TRYOUT_MIN_ANSWERED = 55
/** Hari dihitung aktif bila ada minimal 5 soal, satu materi selesai, atau satu try out */
export const ACTIVE_MIN_QUESTIONS = 5

export const LEVELS = [
  { name: 'Pemula', xp: 0 }, { name: 'Pembelajar', xp: 300 }, { name: 'Pejuang SKD', xp: 1000 },
  { name: 'Analis', xp: 2500 }, { name: 'Strategist', xp: 5000 }, { name: 'SKD Master', xp: 10000 },
]
export function levelOf(xp: number) {
  let i = 0
  while (i + 1 < LEVELS.length && xp >= LEVELS[i + 1].xp) i++
  const cur = LEVELS[i], next = LEVELS[i + 1]
  return { index: i + 1, name: cur.name, next, progress: next ? (xp - cur.xp) / (next.xp - cur.xp) : 1, left: next ? next.xp - xp : 0 }
}
