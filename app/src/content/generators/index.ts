import type { BankId, Question } from '../../types'
import { analogiFigural, ketidaksamaan, matriks, serialFigural } from './figural'
import { berhitung, deret, pecahanPersen, perbandingan, soalCerita } from './numerik'
import { finish, rng, type Built, type Rng } from './util'

/** Materi yang soalnya dibangkitkan dari pola. Tambahkan pola baru di file numerik.ts atau figural.ts. */
export const GENERATORS: Record<string, ((r: Rng) => Built)[]> = {
  berhitung, 'pecahan-persen': pecahanPersen, perbandingan, deret, 'soal-cerita': soalCerita,
  'analogi-figural': analogiFigural, ketidaksamaan, 'serial-figural': serialFigural, matriks,
}

/** Jumlah soal latihan per materi. Boleh dinaikkan tanpa mengubah soal yang sudah ada. */
export const PRACTICE_COUNT = 40

/**
 * id: g:<bank>:<materi>:<nomor>. Id yang sama selalu menghasilkan soal yang sama,
 * sehingga bookmark dan daftar kesalahan cukup menyimpan id.
 */
export function generate(id: string): Question | undefined {
  const [g, bank, topic, n] = id.split(':')
  const list = GENERATORS[topic]
  if (g !== 'g' || !list || !/^\d+$/.test(n ?? '')) return
  return finish(id, topic, bank as BankId, list[(+n - 1) % list.length](rng(id)))
}
