import { beforeAll, describe, expect, it } from 'vitest'
import { loadBank, loadPack, PACKS } from '../src/content'
import { BADGES, unlock } from '../src/engine/achievements'
import { buildSchedule, isStudyDay, studyDays, taskDone } from '../src/engine/plan'
import { completeLesson, dueIds, ensureMissions, finishExam, isActive, longestStreak, mistakeIds, nextLesson, recordAnswer, streak, weakTopics } from '../src/engine/progress'
import { passing, scoreExam } from '../src/engine/scoring'
import { dailyChallenge, newExam, newSession } from '../src/engine/session'
import { levelOf } from '../src/config/gamification'
import { legacyId, migrateRun, migrateV1, normalize, parseLegacyLine } from '../src/storage/migrate'
import { addDays, dayOf, emptyDay, initialState, today, type Plan } from '../src/storage/state'
import type { Question } from '../src/types'

let pack: Question[], bank: Question[]
beforeAll(async () => { pack = await loadPack('1'); bank = await loadBank('belajar') })
const best = (qs: Question[]) => Object.fromEntries(qs.map(q => [q.id, q.correctAnswer]))
const byScore = (qs: Question[], s: number) => Object.fromEntries(qs.map(q => [q.id, q.scores.indexOf(q.subject === 'TKP' ? s : 5)]))

describe('mesin skor', () => {
  it('semua jawaban terbaik menghasilkan 550 pada setiap paket', async () => {
    for (const p of PACKS) {
      const qs = await loadPack(p.id), r = scoreExam(qs, best(qs))
      expect(r).toMatchObject({ total: 550, blank: 0, sections: { TWK: 150, TIU: 175, TKP: 225 } })
    }
  })
  it('semua jawaban kosong menghasilkan 0', () => {
    expect(scoreExam(pack, {})).toMatchObject({ total: 0, blank: 110, sections: { TWK: 0, TIU: 0, TKP: 0 } })
  })
  it('bobot TKP 1 sampai 5 dihitung benar', () => {
    for (const s of [1, 2, 3, 4, 5]) expect(scoreExam(pack, byScore(pack, s)).sections.TKP).toBe(45 * s)
  })
  it('jawaban salah TWK dan TIU bernilai 0', () => {
    const qs = pack.filter(q => q.subject !== 'TKP')
    expect(scoreExam(qs, Object.fromEntries(qs.map(q => [q.id, (q.correctAnswer + 1) % 5]))).total).toBe(0)
  })
  it('ambang batas diperiksa per materi, tepat di batas dianggap memenuhi', () => {
    expect(passing({ TWK: 65, TIU: 80, TKP: 166 }, 'umum').ok).toBe(true)
    expect(passing({ TWK: 60, TIU: 175, TKP: 225 }, 'umum').ok).toBe(false)
    expect(passing({ TWK: 150, TIU: 75, TKP: 225 }, 'umum').checks.find(c => c.subject === 'TIU')?.ok).toBe(false)
    expect(passing({ TWK: 150, TIU: 175, TKP: 165 }, 'umum').ok).toBe(false)
    expect(passing({ TWK: 50, TIU: 85, TKP: 176 }, 'cumlaude').ok).toBe(true)
    expect(passing({ TWK: 50, TIU: 85, TKP: 175 }, 'cumlaude').ok).toBe(false)
  })
})

describe('pengacakan', () => {
  it('urutan pilihan berubah tetapi indeks jawaban tetap asli', () => {
    const e = newExam('1', pack)
    expect(e.ids.length).toBe(110)
    expect(e.ids).not.toEqual(pack.map(q => q.id))
    for (const o of Object.values(e.order)) expect([...o].sort()).toEqual([0, 1, 2, 3, 4])
    const m = new Map(pack.map(q => [q.id, q]))
    // Pilih jawaban lewat tampilan yang sudah diacak
    const answers = Object.fromEntries(e.ids.map(id => { const q = m.get(id)!; const shown = e.order[id].findIndex(i => q.scores[i] === 5); return [id, e.order[id][shown]] }))
    expect(scoreExam(pack, answers).total).toBe(550)
    expect(e.ids.slice(0, 30).every(id => m.get(id)!.subject === 'TWK')).toBe(true)
    expect(e.end - e.startedAt).toBe(100 * 60000)
  })
  it('tantangan harian sama sepanjang hari dan berganti esok hari', () => {
    const a = dailyChallenge(bank, '2026-12-25').map(q => q.id)
    expect(a.length).toBe(10)
    expect(dailyChallenge(bank, '2026-12-25').map(q => q.id)).toEqual(a)
    expect(dailyChallenge(bank, '2026-12-26').map(q => q.id)).not.toEqual(a)
  })
})

describe('XP dan aktivitas', () => {
  it('soal yang sama hanya memberi XP sekali sehari', () => {
    const s = initialState(), q = bank[0]
    recordAnswer(s, q, q.correctAnswer, 1000)
    recordAnswer(s, q, q.correctAnswer, 1000)
    expect(s.xp).toBe(10)
    expect(s.stats[q.id].n).toBe(2)
  })
  it('materi hanya memberi XP sekali', () => {
    const s = initialState()
    completeLesson(s, 'nasionalisme', 1)
    completeLesson(s, 'nasionalisme', 1)
    expect(s.xp).toBe(20)
  })
  it('try out memberi 100 XP sekali dan hanya bila minimal separuh dijawab', () => {
    const s = initialState(), e = { ...newExam('1', pack), answers: best(pack) }
    finishExam(s, e, pack)
    finishExam(s, e, pack)
    expect(s.xp).toBe(100)
    expect(s.tryouts.length).toBe(1)
    const s2 = initialState()
    finishExam(s2, newExam('1', pack), pack)
    expect(s2.xp).toBe(0)
  })
  it('misi memberi 30 XP sekali', () => {
    const s = initialState()
    ensureMissions(s)
    const m = dayOf(s).missions.find(x => x.kind === 'subject')!, qs = bank.filter(q => q.subject === m.key).slice(0, m.goal + 2)
    qs.forEach(q => recordAnswer(s, q, (q.correctAnswer + 1) % 5, 0))
    expect(dayOf(s).missions.find(x => x.id === m.id)!.done).toBe(true)
    expect(s.xp).toBe(30)
  })
  it('daftar kesalahan memuat TKP di bawah 5 dan bersih setelah dua kali benar', () => {
    const s = initialState(), q = bank.find(x => x.subject === 'TKP')!
    recordAnswer(s, q, q.scores.indexOf(4), 0)
    expect(mistakeIds(s)).toEqual([q.id])
    expect(dueIds(s, addDays(today(), 1))).toEqual([q.id])
    recordAnswer(s, q, q.correctAnswer, 0)
    expect(mistakeIds(s)).toEqual([q.id])
    recordAnswer(s, q, q.correctAnswer, 0)
    expect(mistakeIds(s)).toEqual([])
  })
  it('streak menghitung hari berurutan dan tidak putus sebelum hari ini selesai', () => {
    const s = initialState(), on = { ...emptyDay(), answered: 5 }
    for (const n of [1, 2, 3]) s.days[addDays(today(), -n)] = structuredClone(on)
    expect(streak(s)).toBe(3)
    s.days[today()] = structuredClone(on)
    expect(streak(s)).toBe(4)
    delete s.days[addDays(today(), -2)]
    expect(streak(s)).toBe(2)
    expect(longestStreak(s)).toBe(2)
    expect(isActive({ ...emptyDay(), answered: 4 })).toBe(false)
  })
  it('level dan badge', () => {
    expect(levelOf(0).name).toBe('Pemula')
    expect(levelOf(1000).name).toBe('Pejuang SKD')
    expect(levelOf(99999).progress).toBe(1)
    const s = initialState()
    expect(unlock(s)).toEqual([])
    finishExam(s, { ...newExam('1', pack), answers: best(pack) }, pack)
    expect(unlock(s).map(b => b.id)).toEqual(expect.arrayContaining(['first', 'q100', 'n400', 'n450', 'n500']))
    expect(unlock(s)).toEqual([])
    expect(BADGES.length).toBe(11)
  })
  it('materi terlemah muncul lebih dulu', () => {
    const s = initialState()
    const wrong = bank.filter(q => q.topic === 'deret').slice(0, 5), ok = bank.filter(q => q.topic === 'nasionalisme').slice(0, 5)
    wrong.forEach(q => recordAnswer(s, q, (q.correctAnswer + 1) % 5, 0))
    ok.forEach(q => recordAnswer(s, q, q.correctAnswer, 0))
    expect(weakTopics(s).map(w => w.topic)).toEqual(['deret'])
    expect(nextLesson(s)).toBe('deret')
  })
})

describe('jadwal belajar', () => {
  const plan = (p: Partial<Plan> = {}): Plan => ({ program: '30', start: today(), length: 30, weekdays: [0, 1, 2, 3, 4, 5, 6], minutes: 30, priority: [], ...p })
  it('semua materi terbagi dan ada try out', () => {
    const s = initialState(), sc = buildSchedule(s, plan()), all = Object.values(sc).flat()
    expect(Object.keys(sc).length).toBe(30)
    expect(new Set(all.filter(t => t.kind === 'lesson').map(t => t.topic)).size).toBe(29)
    expect(all.filter(t => t.kind === 'tryout').length).toBe(5)
  })
  it('mengikuti hari belajar dan prioritas', () => {
    const p = plan({ weekdays: [1, 3, 5], priority: ['TKP'] }), s = initialState(), sc = buildSchedule(s, p)
    expect(Object.keys(sc)).toEqual(studyDays(p))
    expect(isStudyDay(p, addDays(p.start, 45))).toBe(false)
    expect(Object.values(sc)[0][0].topic).toBe('pelayanan-publik')
  })
  it('menyesuaikan dengan kelemahan', () => {
    const s = initialState()
    bank.filter(q => q.topic === 'matriks').slice(0, 4).forEach(q => recordAnswer(s, q, (q.correctAnswer + 1) % 5, 0))
    expect(Object.values(buildSchedule(s, plan()))[0][0].topic).toBe('matriks')
  })
  it('tugas selesai dari aktivitas nyata', () => {
    const d = emptyDay()
    d.topics.deret = 5
    expect(taskDone(d, { id: 'a', kind: 'practice', topic: 'deret', n: 5, minutes: 5 })).toBe(true)
    expect(taskDone(d, { id: 'b', kind: 'lesson', topic: 'deret', n: 1, minutes: 5 })).toBe(false)
  })
})

describe('migrasi dan cadangan', () => {
  const line = '24/12/2026 · Simulasi 01 · 402/550 · TWK 110 · TIU 120 · TKP 172'
  it('membaca riwayat simulasi lama', () => {
    expect(parseLegacyLine(line, 0)).toMatchObject({ date: '2026-12-24', total: 402, sections: { TWK: 110, TIU: 120, TKP: 172 }, detail: null })
    expect(parseLegacyLine('24/12/2026 · Diagnosis · 20/30 · TWK 5', 0)).toBeNull()
  })
  it('memindahkan riwayat, ujian berjalan, dan tidak mengubah kunci lama', () => {
    const end = Date.now() + 3e6
    const store: Record<string, string> = {
      skdHist: JSON.stringify([line, '23/12/2026 · Verbal · 30/50 · TIU 30']),
      skdRun: JSON.stringify({ ids: Array.from({ length: 110 }, (_, i) => i), m: 1, p: 7, a: { 0: 0, 109: 2 }, f: { 5: true, 6: false }, end }),
    }
    const copy = { ...store }
    const r = migrateV1(k => store[k] ?? null)
    expect(r.found).toBe(true)
    expect(r.state.tryouts.length).toBe(1)
    expect(r.state.legacy).toEqual(['23/12/2026 · Verbal · 30/50 · TIU 30'])
    expect(r.exam).toMatchObject({ pos: 7, end, answers: { 'p1-001': 0, 'p1-110': 2 }, flags: { 'p1-006': true } })
    expect(scoreExam(pack, r.exam!.answers).total).toBe(10)
    expect(store).toEqual(copy)
  })
  it('semua indeks lama menunjuk ke soal yang ada', async () => {
    const diag = await loadBank('diagnostik'), ids = new Set([...pack, ...diag].map(q => q.id))
    for (let i = 0; i < 116; i++) expect(ids.has(legacyId(i)), String(i)).toBe(true)
    expect(migrateRun({ ids: [110, 111, 112], m: 2, a: { 111: 0 }, p: 1 }).session).toMatchObject({ kind: 'diagnostic', answers: { 'd-lama-2': 0 } })
  })
  it('data rusak tidak membuat aplikasi gagal', () => {
    expect(migrateV1(() => '{rusak').found).toBe(false)
    expect(normalize({ v: 1 })).toBeNull()
    const s = normalize({ v: 2, profile: { name: 'Hafidh', target: 9999 }, days: { '2026-12-01': { xp: 5 }, x: 1 }, stats: null })!
    expect(s.profile).toMatchObject({ name: 'Hafidh', target: 550 })
    expect(s.days['2026-12-01'].by).toEqual({ TWK: 0, TIU: 0, TKP: 0 })
    expect(s.days.x).toBeUndefined()
  })
  it('cadangan pulih utuh', () => {
    const s = initialState()
    s.profile.name = 'Uji'
    s.session = newSession(bank.slice(0, 5), { title: 'x', mode: 'cepat' })
    recordAnswer(s, bank[0], 0, 0)
    expect(normalize(JSON.parse(JSON.stringify(s)))).toEqual(s)
  })
})
