import { expect, test } from 'vitest'
import { advice, losses, timing } from '../src/engine/insight'
import type { TryoutResult } from '../src/storage/state'

const r: TryoutResult = {
  id: 'x', pack: '1', date: '2026-12-25', at: 0, seconds: 10, total: 0, sections: { TWK: 60, TIU: 90, TKP: 170 },
  detail: { ids: ['a', 'b', 'c'], answers: { a: 1, b: 2 }, ms: { a: 1000, b: 5000 }, topics: { 'soal-cerita': [10, 35], deret: [15, 25], nasionalisme: [10, 15] } },
}
test('poin hilang dijumlahkan per kelompok', () => {
  const [top, second] = losses(r.detail!.topics)
  expect(top).toMatchObject({ subject: 'TIU', group: 'Numerik', lost: 35 })
  expect(top.topics[0].id).toBe('soal-cerita')
  expect(second.lost).toBe(5)
})
test('rekomendasi memakai angka nyata', () => {
  const text = advice(r, 'umum').join(' ')
  expect(text).toContain('TWK (kurang 5 poin)')
  expect(text).toContain('kehilangan 35 poin pada TIU bagian numerik')
  expect(text).toContain('Ada 1 soal kosong')
})
test('waktu dihitung dari soal yang dibuka', () => {
  expect(timing(['a', 'b', 'c'], r.detail!.ms)).toEqual({ average: 3, slowest: ['b', 'a'] })
})
