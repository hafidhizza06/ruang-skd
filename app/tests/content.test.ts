import { beforeAll, describe, expect, it } from 'vitest'
import { EXAM, MAX_SCORE, TOTAL_QUESTIONS } from '../src/config/exam'
import { SUBJECTS, TOPIC, TOPICS } from '../src/config/topics'
import { getQuestions, loadBank, loadLessons, loadPack, PACKS } from '../src/content'
import { generate, GENERATORS } from '../src/content/generators'
import { cellKey } from '../src/content/generators/util'
import type { Question } from '../src/types'

const banks: Record<string, Question[]> = {}
beforeAll(async () => {
  banks.belajar = await loadBank('belajar')
  banks.diagnostik = await loadBank('diagnostik')
  for (const p of PACKS) banks['paket ' + p.id] = await loadPack(p.id)
})
const sig = (q: Question) => q.question + JSON.stringify(q.figure ?? '') + q.options.map(o => o.text || cellKey(o.fig ?? null)).sort().join('|')

describe('bank soal', () => {
  it('setiap soal lengkap, kuncinya benar, dan pilihannya berbeda', () => {
    for (const [name, qs] of Object.entries(banks)) for (const q of qs) {
      const at = `${name} ${q.id}`
      expect(TOPIC[q.topic]?.subject, at).toBe(q.subject)
      expect(q.options.length, at).toBe(5)
      expect(q.optionExplanations.length, at).toBe(5)
      expect(q.optionExplanations.every(Boolean), at).toBe(true)
      expect(q.hints.length, at).toBe(3)
      expect(q.explanation && q.question && q.estimatedTime > 0, at).toBeTruthy()
      expect(q.scores[q.correctAnswer], at).toBe(5)
      expect([...q.scores].sort(), at).toEqual(q.subject === 'TKP' ? [1, 2, 3, 4, 5] : [0, 0, 0, 0, 5])
      expect(new Set(q.options.map(o => o.text || cellKey(o.fig ?? null))).size, at).toBe(5)
      expect(/NaN|undefined|Infinity/.test(JSON.stringify(q)), at).toBe(false)
    }
  })
  it('id unik dan tidak ada soal ganda di dalam atau antar bank', () => {
    const all = Object.values(banks).flat()
    expect(new Set(all.map(q => q.id)).size).toBe(all.length)
    const seen = new Map<string, string>(), dup: string[] = []
    for (const q of all) { const k = sig(q); if (seen.has(k)) dup.push(`${seen.get(k)} = ${q.id}`); seen.set(k, q.id) }
    expect(dup).toEqual([])
  })
  it('setiap paket try out sesuai komposisi resmi', () => {
    for (const p of PACKS) {
      const qs = banks['paket ' + p.id]
      expect(qs.length).toBe(TOTAL_QUESTIONS)
      for (const s of EXAM.sections) expect(qs.filter(q => q.subject === s.subject).length).toBe(s.count)
      expect(qs.reduce((n, q) => n + Math.max(...q.scores), 0)).toBe(MAX_SCORE)
    }
  })
  it('jawaban terbaik TKP tidak bisa ditebak dari panjang kalimat', () => {
    for (const qs of Object.values(banks)) {
      const t = qs.filter(q => q.subject === 'TKP')
      const longest = t.filter(q => q.options.every((o, i) => i === q.correctAnswer || o.text.length < q.options[q.correctAnswer].text.length)).length
      expect(longest / t.length).toBeLessThan(0.45)
    }
  })
  it('setiap materi memiliki soal latihan untuk latihan terbimbing dan kuis', () => {
    for (const t of TOPICS) expect(banks.belajar.filter(q => q.topic === t.id).length, t.id).toBeGreaterThanOrEqual(6)
    for (const s of SUBJECTS) expect(banks.belajar.some(q => q.subject === s && q.difficulty === 'hard'), s).toBe(true)
  })
  it('soal dapat diambil kembali dari id', async () => {
    const ids = Object.values(banks).flat().map(q => q.id)
    expect((await getQuestions(ids)).map(q => q.id)).toEqual(ids)
    expect(await getQuestions(['b-tidak-ada', 'g:x:y:z'])).toEqual([])
  })
})

describe('pembangkit soal', () => {
  it('stabil: id yang sama menghasilkan soal yang sama', () => {
    for (const t of Object.keys(GENERATORS)) expect(generate(`g:belajar:${t}:7`)).toEqual(generate(`g:belajar:${t}:7`))
  })
  it('tetap sah untuk 400 variasi per materi', () => {
    for (const t of Object.keys(GENERATORS)) for (let i = 1; i <= 400; i++) {
      const q = generate(`g:uji:${t}:${i}`)!
      expect(q.scores.filter(x => x === 5).length).toBe(1)
      expect(new Set(q.options.map(o => o.text || cellKey(o.fig ?? null))).size).toBe(5)
      expect(/NaN|undefined|Infinity/.test(JSON.stringify(q)), q.id).toBe(false)
    }
  })
  it('hasil hitung cocok dengan perhitungan ulang yang terpisah', () => {
    const val = (s: string) => Number(s.replace(/\./g, '').replace(',', '.').replace('−', '-'))
    let n = 0
    for (let i = 1; i <= 400; i++) {
      const q = generate(`g:uji:berhitung:${i}`)!
      const e = q.question.replace(' = …', '').replace(/\./g, '').replace(/√(\d+)/g, 'Math.sqrt($1)').replace(/²/g, '**2').replace(/³/g, '**3').replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-')
      expect(val(q.options[q.correctAnswer].text), q.question).toBe(Function(`return ${e}`)())
      n++
      const f = generate(`g:uji:pecahan-persen:${i}`)!, m = f.question.match(/^(\d+)\/(\d+) \+ (\d+)\/(\d+)/)
      if (m) {
        const [a, b = '1'] = f.options[f.correctAnswer].text.split('/')
        expect(+a / +b).toBeCloseTo(+m[1] / +m[2] + +m[3] / +m[4], 9)
      }
      const c = generate(`g:uji:perbandingan:${i}`)!, k = c.question.match(/^P = (\d+)\/(\d+) dan Q = (\d+)\/(\d+)/)
      if (k) expect(c.options[c.correctAnswer].text).toBe(+k[1] / +k[2] > +k[3] / +k[4] ? 'P lebih besar dari Q' : 'P lebih kecil dari Q')
    }
    expect(n).toBe(400)
  })
})

describe('materi', () => {
  it('setiap materi memiliki modul lengkap', async () => {
    const ls = await loadLessons()
    expect(ls.map(l => l.topic).sort()).toEqual(TOPICS.map(t => t.id).sort())
    for (const l of ls) {
      expect(l.goals.length && l.concepts.length && l.formulas.length && l.tricks.length && l.mistakes.length && l.checkpoint.length && l.flashcards.length && l.simple, l.topic).toBeTruthy()
      if (l.example.from) expect(generate(l.example.from)?.steps?.length).toBeGreaterThan(1)
      else expect(l.example.steps.length).toBeGreaterThan(1)
    }
  })
})
