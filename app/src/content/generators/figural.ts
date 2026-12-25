import type { Shape } from '../../types'
import { buildFig, cellKey, type Built, type Rng } from './util'

type Gen = (r: Rng) => Built
const CLOSED = ['circle', 'square', 'triangle', 'diamond', 'pentagon', 'hexagon', 'star'] as const
const TURN = ['arrow', 'flag', 'ell'] as const
const NAME: Record<string, string> = { circle: 'lingkaran', square: 'persegi', triangle: 'segitiga', diamond: 'belah ketupat', pentagon: 'segi lima', hexagon: 'segi enam', star: 'bintang', arrow: 'panah', flag: 'bendera', ell: 'bentuk L' }
const one = (s: Shape['s'], fill: 0 | 1 | 2 = 0, rot = 0, r = 30): Shape[] => [{ s, fill, rot, r }]
const rotate = (c: Shape[], d: number) => c.map(x => ({ ...x, rot: ((x.rot ?? 0) + d + 360) % 360 }))
const mirror = (c: Shape[]) => c.map(x => ({ ...x, x: 100 - (x.x ?? 50), rot: (360 - (x.rot ?? 0)) % 360, flip: !x.flip }))
const invert = (c: Shape[]) => c.map(x => ({ ...x, fill: (x.fill === 1 ? 0 : 1) as 0 | 1 }))
const SPOTS: Record<number, [number, number][]> = {
  1: [[50, 50]], 2: [[30, 50], [70, 50]], 3: [[50, 28], [28, 70], [72, 70]], 4: [[29, 29], [71, 29], [29, 71], [71, 71]],
  5: [[27, 27], [73, 27], [50, 50], [27, 73], [73, 73]], 6: [[24, 32], [50, 32], [76, 32], [24, 68], [50, 68], [76, 68]],
}
const many = (s: Shape['s'], n: number, fill: 0 | 1 | 2 = 0): Shape[] => SPOTS[n].map(([x, y]) => ({ s, x, y, fill, r: n > 3 ? 11 : 14 }))

export const serialFigural: Gen[] = [
  r => {
    const s = r.pick(TURN), step = r.pick(s === 'arrow' ? [45, 90, 135] : [90, 270]), start = r.int(0, 3) * 90, alt = r.pick([true, false])
    const cell = (i: number) => one(s, (alt && i % 2 ? 1 : 0) as 0 | 1, (start + i * step) % 360)
    const ans = cell(4), dir = step > 180 ? `${360 - step}° berlawanan jarum jam` : `${step}° searah jarum jam`
    return buildFig(r, {
      difficulty: alt ? 'medium' : 'easy', time: 45, question: 'Gambar mana yang melanjutkan pola berikut?',
      figure: { layout: 'row', cells: [...[0, 1, 2, 3].map(cell), null] },
      answer: ans, why: 'Putaran dan isiannya melanjutkan pola.',
      wrong: [
        [rotate(ans, 180), 'Arahnya berputar terlalu jauh.'], [cell(3), 'Mengulang gambar terakhir.'],
        [rotate(ans, 90), 'Sudut putarnya tidak sesuai.'], [invert(ans), 'Isiannya tidak sesuai pola.'],
        [rotate(ans, 270), 'Sudut putarnya tidak sesuai.'], [rotate(ans, 45), 'Sudut putarnya tidak sesuai.'],
      ],
      explanation: `Setiap langkah, gambar berputar ${dir}${alt ? ' dan isiannya berganti kosong–penuh' : ''}.`,
      steps: ['Lihat satu ciri dulu, yaitu arah.', `Dari gambar pertama ke kedua, putarannya ${dir}.`, alt ? 'Periksa isian: kosong, penuh, kosong, penuh. Berikutnya kosong.' : 'Isiannya tidak berubah.', 'Terapkan putaran sekali lagi pada gambar keempat.'],
      hints: ['Perhatikan arah gambar.', 'Ukur putaran dari satu gambar ke gambar berikutnya.', alt ? 'Isian juga berubah bergantian.' : 'Isiannya tetap, jadi fokus pada arah.'],
      quick: 'Coret pilihan yang isiannya salah, baru bandingkan arahnya.',
    })
  },
  r => {
    const [a, b] = r.shuffle(CLOSED), start = r.int(1, 2)
    const cell = (i: number) => many(i % 2 ? b : a, start + i, (i % 2) as 0 | 1)
    const n = start + 4 > 6 ? 6 : start + 4, ans = many(a, n, 0)
    return buildFig(r, {
      difficulty: 'medium', time: 45, question: 'Gambar mana yang melanjutkan pola berikut?',
      figure: { layout: 'row', cells: [...[0, 1, 2, 3].map(cell), null] },
      answer: ans, why: `Bentuk ${NAME[a]}, kosong, berjumlah ${n}.`,
      wrong: [[many(b, n, 1), `Gilirannya ${NAME[a]}, bukan ${NAME[b]}.`], [many(a, n, 1), 'Isiannya seharusnya kosong.'], [many(a, n - 1, 0), 'Jumlahnya kurang satu.'], [many(b, n, 0), 'Bentuknya tidak sesuai giliran.'], [many(a, n - 2, 0), 'Jumlahnya kurang dua.']],
      explanation: 'Jumlah bertambah satu, sedangkan bentuk dan isian berganti setiap langkah.',
      steps: [`Jumlah: ${[0, 1, 2, 3].map(i => start + i).join(', ')}. Berikutnya ${n}.`, `Bentuk: ${NAME[a]} dan ${NAME[b]} bergantian. Berikutnya ${NAME[a]}.`, 'Isian: kosong dan penuh bergantian. Berikutnya kosong.'],
      hints: ['Ada tiga hal yang berubah.', 'Periksa jumlah, bentuk, lalu isian satu per satu.', `Jumlah berikutnya adalah ${n}.`],
      quick: 'Hitung jumlahnya dulu. Biasanya dua atau tiga pilihan langsung gugur.',
    })
  },
  r => {
    const s = r.pick(CLOSED), o = r.pick(CLOSED.filter(x => x !== s)), dir = r.pick([1, 3]), st = r.int(0, 3), P: [number, number][] = [[26, 26], [74, 26], [74, 74], [26, 74]]
    const cell = (i: number): Shape[] => [{ s: o, r: 13, fill: 0 }, { s, x: P[(st + i * dir) % 4][0], y: P[(st + i * dir) % 4][1], r: 12, fill: 1 }]
    const ans = cell(3)
    return buildFig(r, {
      difficulty: 'easy', time: 40, question: 'Gambar mana yang melanjutkan pola berikut?',
      figure: { layout: 'row', cells: [cell(0), cell(1), cell(2), null] },
      answer: ans, why: 'Bentuk kecil pindah satu sudut lagi.',
      wrong: [[cell(0), 'Kembali ke posisi awal terlalu cepat.'], [cell(1), 'Bergerak ke arah yang berlawanan.'], [cell(2), 'Belum berpindah dari gambar ketiga.'], [ans.map((x, i) => i ? x : { ...x, fill: 1 as const }), 'Bentuk tengah seharusnya tetap kosong.']],
      explanation: `Bentuk kecil berpindah satu sudut ${dir === 1 ? 'searah' : 'berlawanan arah'} jarum jam, bentuk tengah tetap.`,
      steps: ['Bentuk di tengah tidak berubah.', `Bentuk kecil berpindah satu sudut ${dir === 1 ? 'searah' : 'berlawanan arah'} jarum jam.`, 'Pindahkan satu sudut lagi dari gambar ketiga.'],
      hints: ['Pisahkan bagian yang bergerak dan yang diam.', 'Ikuti bentuk kecil dari sudut ke sudut.', 'Bentuk tengah selalu sama.'],
    })
  },
]

export const analogiFigural: Gen[] = [
  r => {
    const a = r.pick(TURN), b = r.pick(TURN.filter(x => x !== a)), d = r.pick([90, 180, 270]), inv = r.pick([true, false])
    const A = one(a, 0, r.int(0, 3) * 90), C = one(b, r.pick([0, 1]), r.int(0, 3) * 90)
    const f = (c: Shape[]) => inv ? invert(rotate(c, d)) : rotate(c, d)
    const ans = f(C), t = d === 180 ? '180°' : d === 90 ? '90° searah jarum jam' : '90° berlawanan jarum jam'
    return buildFig(r, {
      difficulty: inv ? 'medium' : 'easy', time: 50, question: 'Gambar pertama berubah menjadi gambar kedua. Dengan aturan yang sama, gambar ketiga berubah menjadi …',
      figure: { layout: 'analogy', cells: [A, f(A), C, null] },
      answer: ans, why: `Diputar ${t}${inv ? ' dan isiannya dibalik' : ''}.`,
      wrong: [[rotate(ans, 180), 'Sudut putarnya tidak sesuai.'], [invert(ans), inv ? 'Isiannya belum dibalik.' : 'Isiannya seharusnya tetap.'], [rotate(ans, 90), 'Sudut putarnya tidak sesuai.'], [rotate(ans, 270), 'Sudut putarnya tidak sesuai.'], [rotate(invert(ans), 90), 'Arah dan isiannya keliru.']],
      explanation: `Aturannya: putar ${t}${inv ? ' lalu balik isiannya' : ' tanpa mengubah isian'}.`,
      steps: ['Bandingkan gambar pertama dan kedua.', `Arahnya berputar ${t}.`, inv ? 'Isiannya berubah dari kosong ke penuh, jadi isian dibalik.' : 'Isiannya tetap.', 'Terapkan aturan yang sama pada gambar ketiga.'],
      hints: ['Cari apa saja yang berubah.', 'Periksa arah, lalu isian.', `Putarannya ${t}.`],
    })
  },
  r => {
    const [a, b, c, d] = r.shuffle(CLOSED)
    const nest = (o: Shape['s'], i: Shape['s'], fo: 0 | 1 | 2, fi: 0 | 1 | 2): Shape[] => [{ s: o, r: 38, fill: fo }, { s: i, r: 15, fill: fi }]
    const ans = nest(d, c, 0, 1)
    return buildFig(r, {
      difficulty: 'medium', time: 50, question: 'Gambar pertama berubah menjadi gambar kedua. Dengan aturan yang sama, gambar ketiga berubah menjadi …',
      figure: { layout: 'analogy', cells: [nest(a, b, 0, 1), nest(b, a, 0, 1), nest(c, d, 0, 1), null] },
      answer: ans, why: 'Bentuk luar dan dalam bertukar tempat.',
      wrong: [[nest(c, d, 0, 1), 'Belum ada perubahan.'], [nest(d, c, 0, 0), 'Bentuk dalam seharusnya tetap penuh.'], [nest(d, d, 0, 1), 'Bentuk dalam seharusnya berganti.'], [nest(c, c, 0, 1), 'Bentuk luar seharusnya berganti.']],
      explanation: 'Bentuk luar dan dalam bertukar tempat, sedangkan bentuk dalam tetap berisi penuh.',
      steps: [`Gambar pertama: ${NAME[a]} di luar, ${NAME[b]} di dalam.`, `Gambar kedua: ${NAME[b]} di luar, ${NAME[a]} di dalam. Keduanya bertukar.`, `Gambar ketiga: ${NAME[c]} di luar, ${NAME[d]} di dalam. Tukarkan keduanya.`],
      hints: ['Lihat bentuk luar dan dalam secara terpisah.', 'Bandingkan posisi kedua bentuk.', 'Keduanya bertukar tempat.'],
    })
  },
  r => {
    const a = r.pick(['flag', 'ell'] as const), b = a === 'flag' ? 'ell' : 'flag', ra = r.int(0, 3) * 90, rb = r.int(0, 3) * 90
    const A = one(a, 0, ra), C = one(b, 1, rb), ans = mirror(C)
    return buildFig(r, {
      difficulty: 'hard', time: 60, question: 'Gambar pertama berubah menjadi gambar kedua. Dengan aturan yang sama, gambar ketiga berubah menjadi …',
      figure: { layout: 'analogy', cells: [A, mirror(A), C, null] },
      answer: ans, why: 'Kiri dan kanan bertukar seperti bayangan cermin.',
      wrong: [[C, 'Belum dicerminkan.'], [rotate(C, 180), 'Diputar, bukan dicerminkan.'], [rotate(ans, 180), 'Dicerminkan terhadap garis mendatar.'], [rotate(C, 90), 'Diputar, bukan dicerminkan.'], [rotate(ans, 90), 'Dicerminkan lalu diputar.']],
      explanation: 'Gambar dicerminkan terhadap garis tegak. Kiri menjadi kanan, atas dan bawah tetap.',
      steps: ['Bagian atas dan bawah tetap di tempatnya.', 'Bagian kiri dan kanan bertukar.', 'Bayangkan cermin tegak di samping gambar ketiga.'],
      hints: ['Apakah gambar kedua bisa diperoleh dengan memutar?', 'Pencerminan membalik arah kiri dan kanan.', 'Atas tetap di atas.'],
      quick: 'Cek satu ujung gambar. Bila di kiri, hasilnya harus di kanan pada ketinggian yang sama.',
    })
  },
  r => {
    const [a, b] = r.shuffle(CLOSED), n = r.int(2, 3), m = r.int(1, 4), k = r.pick([1, 2])
    const ans = many(b, m + k, 1)
    return buildFig(r, {
      difficulty: 'easy', time: 40, question: 'Gambar pertama berubah menjadi gambar kedua. Dengan aturan yang sama, gambar ketiga berubah menjadi …',
      figure: { layout: 'analogy', cells: [many(a, n, 0), many(a, n + k, 1), many(b, m, 0), null] },
      answer: ans, why: `Jumlah bertambah ${k} dan isian menjadi penuh.`,
      wrong: [[many(b, m + k, 0), 'Isiannya belum menjadi penuh.'], [many(b, m, 1), 'Jumlahnya belum bertambah.'], [many(a, m + k, 1), 'Bentuknya seharusnya tetap.'], [many(b, m + (k === 1 ? 2 : 1), 1), 'Penambahannya tidak sesuai.'], [many(b, m, 2), 'Jumlah dan isiannya keliru.']],
      explanation: `Jumlah bentuk bertambah ${k}, lalu isiannya menjadi penuh.`,
      steps: [`Hitung bentuk: ${n} menjadi ${n + k}, bertambah ${k}.`, 'Isian berubah dari kosong menjadi penuh.', `Gambar ketiga berisi ${m} ${NAME[b]}, jadi hasilnya ${m + k} ${NAME[b]} penuh.`],
      hints: ['Hitung jumlah bentuknya.', 'Periksa jumlah dan isian.', `Bertambah ${k}.`],
    })
  },
]

export const ketidaksamaan: Gen[] = [
  r => {
    const s = r.pick(['flag', 'ell'] as const), f = r.pick([0, 1]) as 0 | 1, rots = r.shuffle([0, 90, 180, 270])
    const odd = mirror(one(s, f, r.int(0, 3) * 90))
    return buildFig(r, {
      difficulty: 'hard', time: 60, question: 'Empat gambar mengikuti aturan yang sama. Gambar mana yang berbeda?',
      answer: odd, why: 'Gambar ini adalah bayangan cermin, bukan hasil putaran.',
      wrong: rots.map((d): [Shape[], string] => [one(s, f, d), 'Dapat diperoleh dengan memutar gambar lainnya.']),
      explanation: 'Empat gambar adalah gambar yang sama dan hanya diputar. Satu gambar tercermin sehingga tidak bisa disamakan dengan putaran.',
      steps: ['Pilih satu gambar sebagai acuan.', 'Putar acuan di pikiran sampai cocok dengan gambar lain.', 'Gambar yang tidak pernah cocok adalah hasil pencerminan.'],
      hints: ['Semua bentuknya mirip, tetapi arahnya berbeda.', 'Bedakan putaran dan pencerminan.', 'Bayangkan setiap gambar diputar sampai tegak.'],
      quick: 'Putar semua gambar sampai tegak, lalu lihat sisi mana yang menonjol.',
    })
  },
  r => {
    const s = r.pick(CLOSED), other = r.pick(CLOSED.filter(x => x !== s)), kind = r.pick(['fill', 'shape'] as const)
    const c = (n: number, bad = false): Shape[] => many(s, n, 0).map((x, i) => i ? x : { ...x, fill: (bad && kind === 'fill' ? 0 : 1) as 0 | 1, s: bad && kind === 'shape' ? other : s })
    const ns = r.shuffle([2, 3, 4, 5, 6]), odd = c(ns[0], true)
    return buildFig(r, {
      difficulty: 'easy', time: 45, question: 'Empat gambar mengikuti aturan yang sama. Gambar mana yang berbeda?',
      answer: odd, why: kind === 'fill' ? 'Tidak ada bentuk yang berisi penuh.' : `Memuat ${NAME[other]} di antara ${NAME[s]}.`,
      wrong: ns.slice(1).map((n): [Shape[], string] => [c(n), `Semua ${NAME[s]}, dengan satu yang penuh.`]),
      explanation: `Aturannya: semua bentuk adalah ${NAME[s]} dan tepat satu berisi penuh. Jumlah bentuk tidak menjadi pembeda.`,
      steps: ['Jumlah bentuk pada kelima gambar memang berbeda-beda, jadi bukan itu aturannya.', 'Periksa isian: tepat satu bentuk penuh.', 'Periksa jenis bentuk: semuanya harus sama.'],
      hints: ['Abaikan ciri yang berbeda pada semua gambar.', 'Periksa isian dan jenis bentuk.', 'Hitung bentuk yang berisi penuh.'],
    })
  },
  r => {
    const xs = r.shuffle(CLOSED).slice(0, 5)
    const pair = (s: Shape['s'], t: Shape['s']): Shape[] => [{ s, r: 38, fill: 0 }, { s: t, r: 15, fill: 1 }]
    const odd = pair(xs[0], xs[1])
    return buildFig(r, {
      difficulty: 'medium', time: 45, question: 'Empat gambar mengikuti aturan yang sama. Gambar mana yang berbeda?',
      answer: odd, why: `${NAME[xs[0]]} di luar, ${NAME[xs[1]]} di dalam.`,
      wrong: xs.slice(1).map((s): [Shape[], string] => [pair(s, s), 'Bentuk luar dan dalamnya sama.']),
      explanation: 'Pada empat gambar, bentuk luar sama dengan bentuk dalam. Satu gambar memakai dua bentuk berbeda.',
      steps: ['Lihat bentuk luar tiap gambar.', 'Bandingkan dengan bentuk dalamnya.', 'Cari gambar yang pasangannya tidak sama.'],
      hints: ['Setiap gambar memiliki dua bagian.', 'Bandingkan bagian luar dan dalam.', 'Pada empat gambar, keduanya sama.'],
    })
  },
]

export const matriks: Gen[] = [
  r => {
    const S = r.shuffle(CLOSED).slice(0, 3), f = r.shuffle([0, 1, 2] as const)
    const cells = [0, 1, 2].flatMap(i => [0, 1, 2].map(j => one(S[i], f[j])))
    const ans = cells[8]
    return buildFig(r, {
      difficulty: 'easy', time: 50, question: 'Gambar mana yang melengkapi kotak kosong?',
      figure: { layout: 'matrix', cells: [...cells.slice(0, 8), null] },
      answer: ans, why: 'Bentuk sesuai baris ketiga, isian sesuai kolom ketiga.',
      wrong: [[one(S[2], f[0]), 'Isiannya milik kolom pertama.'], [one(S[2], f[1]), 'Isiannya milik kolom kedua.'], [one(S[0], f[2]), 'Bentuknya milik baris pertama.'], [one(S[1], f[2]), 'Bentuknya milik baris kedua.']],
      explanation: 'Setiap baris memakai bentuk yang sama, dan setiap kolom memakai isian yang sama.',
      steps: [`Baris ketiga berisi ${NAME[S[2]]}.`, 'Kolom ketiga memakai isian yang sama dari atas ke bawah.', 'Gabungkan bentuk baris dan isian kolom.'],
      hints: ['Baca menurut baris, lalu menurut kolom.', 'Baris menentukan bentuk, kolom menentukan isian.', `Bentuknya ${NAME[S[2]]}.`],
      quick: 'Cukup lihat tetangga di kiri untuk bentuk dan tetangga di atas untuk isian.',
    })
  },
  r => {
    const S = r.shuffle(CLOSED).slice(0, 3), b = r.pick([0, 1])
    const n = (i: number, j: number) => 1 + b + i + j
    const cells = [0, 1, 2].flatMap(i => [0, 1, 2].map(j => many(S[(i + j) % 3], n(i, j), 0)))
    const ans = cells[8], s = S[1], k = n(2, 2)
    return buildFig(r, {
      difficulty: 'hard', time: 70, question: 'Gambar mana yang melengkapi kotak kosong?',
      figure: { layout: 'matrix', cells: [...cells.slice(0, 8), null] },
      answer: ans, why: `${k} ${NAME[s]}.`,
      wrong: [[many(s, k - 1, 0), 'Jumlahnya kurang satu.'], [many(S[0], k, 0), 'Bentuk ini sudah ada di baris ketiga.'], [many(S[2], k, 0), 'Bentuk ini sudah ada di baris ketiga.'], [many(s, k, 1), 'Isiannya seharusnya kosong.']],
      explanation: 'Jumlah bertambah satu ke kanan dan ke bawah. Setiap baris memuat ketiga jenis bentuk.',
      steps: [`Jumlah pada baris ketiga: ${n(2, 0)}, ${n(2, 1)}, lalu ${k}.`, `Baris ketiga sudah memuat ${NAME[S[2]]} dan ${NAME[S[0]]}.`, `Bentuk yang belum ada adalah ${NAME[s]}.`],
      hints: ['Ada dua aturan: jumlah dan jenis bentuk.', 'Setiap baris memuat tiga bentuk yang berbeda.', `Jumlahnya ${k}.`],
    })
  },
  r => {
    const s = r.pick(TURN), a = r.int(0, 3) * 90, dr = r.pick([90, 180, 270]), F = r.shuffle([0, 1, 2] as const)
    const cell = (i: number, j: number) => one(s, F[i], (a + i * 90 + j * dr) % 360)
    const cells = [0, 1, 2].flatMap(i => [0, 1, 2].map(j => cell(i, j)))
    const ans = cells[8], t = dr === 180 ? '180°' : dr === 90 ? '90° searah jarum jam' : '90° berlawanan jarum jam'
    return buildFig(r, {
      difficulty: 'medium', time: 65, question: 'Gambar mana yang melengkapi kotak kosong?',
      figure: { layout: 'matrix', cells: [...cells.slice(0, 8), null] },
      answer: ans, why: `Diputar ${t} dari gambar di kirinya.`,
      wrong: [[rotate(ans, 90), 'Arahnya tidak sesuai.'], [rotate(ans, 180), 'Arahnya tidak sesuai.'], [rotate(ans, 270), 'Arahnya tidak sesuai.'], [one(s, F[0], ans[0].rot), 'Isiannya milik baris pertama.']],
      explanation: `Ke kanan, gambar berputar ${t}. Setiap baris memakai isian yang sama.`,
      steps: [`Bandingkan kolom pertama dan kedua: putarannya ${t}.`, 'Aturan itu berlaku di ketiga baris.', 'Terapkan pada gambar kedua di baris ketiga.', 'Isiannya mengikuti baris ketiga.'],
      hints: ['Ikuti arah gambar dari kiri ke kanan.', 'Cari sudut putar yang sama di setiap baris.', `Putarannya ${t}.`],
    })
  },
]

export { cellKey }
