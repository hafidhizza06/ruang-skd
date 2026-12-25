import { build, frac, gcd, near, num, type Built, type Rng } from './util'

type Gen = (r: Rng) => Built

export const berhitung: Gen[] = [
  r => {
    const a = r.int(6, 19), b = r.int(4, 12), d = r.int(3, 9), k = r.int(4, 12), c = d * k
    const ans = a * b + k
    return build(r, {
      difficulty: 'easy', time: 40,
      question: `${a} × ${b} + ${c} ÷ ${d} = …`,
      answer: num(ans), why: `${a * b} + ${k} = ${num(ans)}.`,
      wrong: [
        [num((a * b + c) / d), 'Penjumlahan dikerjakan sebelum pembagian.'],
        [num(a * (b + k)), 'Penjumlahan dikerjakan sebelum perkalian.'],
        [num(a * b + c), 'Pembagian terlewat.'],
        [num(a * b - k), 'Tanda tambah terbaca sebagai kurang.'],
      ],
      filler: near(ans, 2),
      explanation: 'Perkalian dan pembagian dikerjakan lebih dulu, baru penjumlahan.',
      steps: [`Kerjakan perkalian: ${a} × ${b} = ${a * b}.`, `Kerjakan pembagian: ${c} ÷ ${d} = ${k}.`, `Jumlahkan kedua hasil: ${a * b} + ${k} = ${num(ans)}.`],
      hints: ['Operasi mana yang harus didahulukan?', 'Kali dan bagi lebih dulu, lalu tambah dan kurang.', `Mulai dari ${a} × ${b}, lalu ${c} ÷ ${d}.`],
    })
  },
  r => {
    const a = r.int(16, 45), b = r.int(2, 5), c = r.int(3, 9)
    const ans = a + b ** 3 - c * c
    const s = ans > 0 ? 1 : 0
    const x = s ? c : 2
    const res = a + b ** 3 - x * x
    return build(r, {
      difficulty: 'medium', time: 50,
      question: `√${num(a * a)} + ${b}³ − ${x}² = …`,
      answer: num(res), why: `${a} + ${b ** 3} − ${x * x} = ${num(res)}.`,
      wrong: [
        [num(a + b * 3 - x * x), `${b}³ dihitung sebagai ${b} × 3.`],
        [num(a + b ** 3 - x * 2), `${x}² dihitung sebagai ${x} × 2.`],
        [num(a + b ** 3 + x * x), 'Tanda kurang terbaca sebagai tambah.'],
        [num(a + b * b - x * x), `${b}³ dihitung sebagai ${b}².`],
      ],
      filler: near(res, 2),
      explanation: 'Hitung akar dan pangkat lebih dulu, baru jumlahkan dan kurangkan.',
      steps: [`Akar: √${num(a * a)} = ${a} karena ${a} × ${a} = ${num(a * a)}.`, `Pangkat tiga: ${b}³ = ${b} × ${b} × ${b} = ${b ** 3}.`, `Pangkat dua: ${x}² = ${x * x}.`, `Gabungkan: ${a} + ${b ** 3} − ${x * x} = ${num(res)}.`],
      hints: ['Ada tiga bagian yang bisa dihitung terpisah.', 'Pangkat tiga berarti mengalikan bilangan itu sebanyak tiga kali.', `Cari bilangan yang jika dikuadratkan menjadi ${num(a * a)}.`],
      quick: `Lihat angka satuan ${num(a * a)} untuk menebak satuan akarnya, lalu perkirakan puluhannya.`,
    })
  },
  r => {
    const a = r.pick([12, 15, 18, 24, 35, 45, 25, 16]), b = r.int(11, 79), c = 100 - b
    const ans = a * 100
    return build(r, {
      difficulty: 'easy', time: 30,
      question: `${a} × ${b} + ${a} × ${c} = …`,
      answer: num(ans), why: `${a} × (${b} + ${c}) = ${a} × 100.`,
      wrong: [
        [num(a * b + c), 'Faktor kedua lupa dikalikan.'],
        [num(ans * 2), 'Faktor yang sama dihitung dua kali.'],
        [num(a * 10), 'Salah menempatkan nol.'],
        [num(ans + a), `Kelebihan satu kali ${a}.`],
      ],
      filler: near(ans, a),
      explanation: `Kedua suku memuat faktor ${a}, sehingga dapat dikeluarkan.`,
      steps: [`Keluarkan faktor yang sama: ${a} × (${b} + ${c}).`, `Jumlahkan isi kurung: ${b} + ${c} = 100.`, `Kalikan: ${a} × 100 = ${num(ans)}.`],
      hints: ['Ada bilangan yang muncul dua kali.', 'Sifat distributif: a × b + a × c = a × (b + c).', `Keluarkan ${a}, lalu jumlahkan ${b} dan ${c}.`],
      quick: `Lihat ${b} + ${c} = 100. Jawabannya langsung ${a} diikuti dua nol.`,
    })
  },
  r => {
    const d = r.int(1, 4), b = r.int(12, 48), n = 100 - d
    const ans = n * b
    return build(r, {
      difficulty: 'medium', time: 40,
      question: `${n} × ${b} = …`,
      answer: num(ans), why: `${num(100 * b)} − ${d * b} = ${num(ans)}.`,
      wrong: [
        [num(100 * b - d), `Yang dikurangkan seharusnya ${d} × ${b}, bukan ${d}.`],
        [num(100 * b + d * b), 'Seharusnya dikurangi, bukan ditambah.'],
        [num(100 * b - d * b - 10), 'Keliru saat meminjam puluhan.'],
        [num(100 * b - d * b + 10), 'Keliru saat meminjam puluhan.'],
      ],
      filler: near(ans, 100),
      explanation: `${n} dekat dengan 100, jadi ubah menjadi 100 − ${d}.`,
      steps: [`Tulis ${n} = 100 − ${d}.`, `Kalikan dengan 100: 100 × ${b} = ${num(100 * b)}.`, `Kalikan sisanya: ${d} × ${b} = ${d * b}.`, `Kurangkan: ${num(100 * b)} − ${d * b} = ${num(ans)}.`],
      hints: [`${n} dekat dengan bilangan bulat yang mudah.`, `(100 − ${d}) × ${b} = 100 × ${b} − ${d} × ${b}.`, `Hitung 100 × ${b} lebih dulu.`],
      quick: `Kalikan dengan 100, lalu kurangi ${d} kali ${b}.`,
    })
  },
  r => {
    const k = r.int(2, 9), b = r.int(31, 88), a = b + k
    const ans = a * a - b * b
    return build(r, {
      difficulty: 'hard', time: 45,
      question: `${a}² − ${b}² = …`,
      answer: num(ans), why: `${k} × ${a + b} = ${num(ans)}.`,
      wrong: [
        [num(k * k), 'Menghitung (a − b)², bukan a² − b².'],
        [num(a + b), `Lupa mengalikan dengan selisihnya, yaitu ${k}.`],
        [num(k * (a + b) + k), 'Keliru pada penjumlahan a + b.'],
        [num(2 * k), 'Pangkat dua dianggap dikali dua.'],
      ],
      filler: near(ans, 10),
      explanation: 'Selisih dua kuadrat dapat difaktorkan sehingga tidak perlu menghitung kuadratnya.',
      steps: [`Gunakan a² − b² = (a − b)(a + b).`, `Selisih: ${a} − ${b} = ${k}.`, `Jumlah: ${a} + ${b} = ${a + b}.`, `Kalikan: ${k} × ${a + b} = ${num(ans)}.`],
      hints: ['Tidak perlu menghitung kedua kuadratnya.', 'a² − b² = (a − b)(a + b).', `Hitung ${a} − ${b} dan ${a} + ${b}.`],
      quick: 'Selisih kali jumlah.',
    })
  },
]

export const pecahanPersen: Gen[] = [
  r => {
    const p = r.pick([5, 10, 15, 20, 25, 30, 35, 40]), n = r.int(4, 18) * 20
    const q = r.pick([12, 15, 18, 24, 30, 45].filter(x => x !== p)), m = r.int(2, 8) * 50
    const x = p * n / 100, y = q * m / 100, ans = x + y
    return build(r, {
      difficulty: 'easy', time: 45,
      question: `${p}% dari ${n} + ${q}% dari ${m} = …`,
      answer: num(ans), why: `${num(x)} + ${num(y)} = ${num(ans)}.`,
      wrong: [
        [num((p + q) * (n + m) / 100), 'Persen dan bilangannya dijumlahkan lebih dulu.'],
        [num(Math.abs(x - y)), 'Kedua hasil dikurangkan, bukan dijumlahkan.'],
        [num(p * m / 100 + q * n / 100), 'Persen dipasangkan dengan bilangan yang tertukar.'],
        [num(ans * 10), 'Salah menempatkan koma.'],
      ],
      filler: near(ans, 5),
      explanation: 'Hitung tiap persentase terhadap bilangannya sendiri, lalu jumlahkan.',
      steps: [`${p}% berarti ${p} per 100.`, `${p}/100 × ${n} = ${num(x)}.`, `${q}/100 × ${m} = ${num(y)}.`, `Jumlahkan: ${num(x)} + ${num(y)} = ${num(ans)}.`],
      hints: ['Kerjakan kedua persentase secara terpisah.', 'p% dari N = p × N ÷ 100.', `Hitung ${p} × ${n} ÷ 100.`],
      quick: `Cari 10% lebih dulu dengan menggeser koma satu angka, lalu kembangkan.`,
    })
  },
  r => {
    const a = r.pick([10, 20, 25, 30, 40, 50]), b = r.pick([10, 20, 25, 30].filter(x => x !== a))
    const f = (100 + a) * (100 - b) / 10000, net = Math.round((f - 1) * 10000) / 100
    const lab = (v: number) => v === 0 ? 'Tetap' : `${v > 0 ? 'Naik' : 'Turun'} ${num(Math.abs(v))}%`
    return build(r, {
      difficulty: 'medium', time: 55,
      question: `Harga sebuah barang naik ${a}%, lalu turun ${b}%. Dibandingkan harga awal, harga akhirnya …`,
      answer: lab(net), why: `Faktor gabungannya ${num(f)}.`,
      wrong: [
        [lab(a - b), 'Persentase dikurangkan langsung padahal dasarnya berbeda.'],
        [lab(-net || 5), 'Arah perubahannya terbalik.'],
        [lab(a + b), 'Kedua persentase dijumlahkan.'],
        [lab(-b), 'Kenaikan harga di awal diabaikan.'],
      ],
      filler: [lab(net + 5), lab(net - 5), lab(net + 10), lab(net - 10)],
      explanation: 'Penurunan dihitung dari harga yang sudah naik, bukan dari harga awal.',
      steps: ['Misalkan harga awal 100.', `Setelah naik ${a}%: 100 + ${a} = ${100 + a}.`, `${b}% dari ${100 + a} = ${num((100 + a) * b / 100)}.`, `Harga akhir: ${100 + a} − ${num((100 + a) * b / 100)} = ${num(f * 100)}.`, `Bandingkan dengan 100: ${lab(net).toLowerCase()}.`],
      hints: ['Dasar persentase kedua bukan harga awal.', 'Kalikan faktornya: (1 + naik) × (1 − turun).', 'Misalkan harga awalnya 100.'],
      quick: `Pakai rumus a − b − (a × b ÷ 100): ${a} − ${b} − ${num(a * b / 100)} = ${num(net)}.`,
    })
  },
  r => {
    const b = r.pick([3, 4, 5, 6, 8]), d = r.pick([3, 4, 5, 6, 8, 10].filter(x => x !== b))
    const a = r.int(1, b - 1), c = r.int(1, d - 1)
    const l = b * d / gcd(b, d), n = a * l / b + c * l / d
    return build(r, {
      difficulty: 'easy', time: 45,
      question: `${a}/${b} + ${c}/${d} = …`,
      answer: frac(n, l), why: `${n}/${l} disederhanakan menjadi ${frac(n, l)}.`,
      wrong: [
        [frac(a + c, b + d), 'Pembilang dan penyebut dijumlahkan langsung.'],
        [frac(a * c, b * d), 'Kedua pecahan dikalikan.'],
        [frac(a + c, l), 'Penyebut disamakan, pembilangnya belum disesuaikan.'],
        [frac(n + 1, l), 'Keliru saat menjumlahkan pembilang.'],
      ],
      filler: [frac(n + 2, l), frac(n + 3, l), frac(n, l + 1), frac(n + 5, l)],
      explanation: 'Pecahan hanya dapat dijumlahkan bila penyebutnya sama.',
      steps: [`Cari KPK dari ${b} dan ${d}, yaitu ${l}.`, `${a}/${b} = ${a * l / b}/${l}.`, `${c}/${d} = ${c * l / d}/${l}.`, `Jumlahkan pembilang: ${a * l / b} + ${c * l / d} = ${n}. Hasilnya ${n}/${l} = ${frac(n, l)}.`],
      hints: ['Penyebutnya masih berbeda.', 'Samakan penyebut dengan KPK.', `KPK dari ${b} dan ${d} adalah ${l}.`],
      quick: `Kali silang: (${a} × ${d} + ${c} × ${b}) ÷ (${b} × ${d}).`,
    })
  },
  r => {
    const h = r.int(4, 25) * 20000, a = r.pick([20, 25, 30, 40, 50]), b = r.pick([10, 20])
    const x = h * (100 - a) / 100, ans = x * (100 - b) / 100
    const rp = (v: number) => 'Rp' + num(v)
    return build(r, {
      difficulty: 'medium', time: 60,
      question: `Harga tas ${rp(h)} mendapat diskon ${a}%, lalu diskon tambahan ${b}% dari harga setelah diskon pertama. Harga yang dibayar adalah …`,
      answer: rp(ans), why: `${rp(x)} dikurangi ${b}%.`,
      wrong: [
        [rp(h * (100 - a - b) / 100), `Diskon dijumlahkan menjadi ${a + b}%.`],
        [rp(x), 'Diskon tambahan belum dihitung.'],
        [rp(h - ans), 'Ini jumlah potongannya, bukan harga yang dibayar.'],
        [rp(h * (100 - b) / 100), 'Diskon pertama terlewat.'],
      ],
      filler: [rp(ans + 2000), rp(ans - 2000), rp(ans + 5000), rp(ans + 10000)],
      explanation: 'Diskon kedua dihitung dari harga yang sudah dipotong.',
      steps: [`Potongan pertama: ${a}% × ${rp(h)} = ${rp(h - x)}.`, `Harga sementara: ${rp(h)} − ${rp(h - x)} = ${rp(x)}.`, `Potongan kedua: ${b}% × ${rp(x)} = ${rp(x - ans)}.`, `Harga akhir: ${rp(x)} − ${rp(x - ans)} = ${rp(ans)}.`],
      hints: ['Kedua diskon tidak memakai dasar harga yang sama.', 'Harga akhir = harga × (1 − diskon 1) × (1 − diskon 2).', `Hitung dulu harga setelah diskon ${a}%.`],
      quick: `Kalikan sisa persennya: ${100 - a}% × ${100 - b}% = ${num((100 - a) * (100 - b) / 100)}% dari harga awal.`,
    })
  },
  r => {
    const p = r.pick([12, 15, 16, 24, 35, 36, 45, 48, 64, 65, 72]), t = r.pick([25, 50, 75, 100, 125, 150, 200, 250].filter(x => p * x % 100 === 0))
    const v = p * t / 100
    return build(r, {
      difficulty: 'easy', time: 40,
      question: `Dari ${t} berkas, ${v} sudah diperiksa. Persentase berkas yang sudah diperiksa adalah …`,
      answer: `${p}%`, why: `${v} ÷ ${t} × 100% = ${p}%.`,
      wrong: [
        [`${100 - p}%`, 'Ini persentase yang belum diperiksa.'],
        [`${num(v)}%`, 'Jumlah berkas dianggap sebagai persen.'],
        [`${p + 10}%`, 'Keliru saat membagi.'],
        [`${p - 10}%`, 'Keliru saat membagi.'],
      ],
      filler: [`${p + 5}%`, `${p - 5}%`, `${p + 2}%`, `${p - 2}%`],
      explanation: 'Persentase adalah bagian dibagi keseluruhan, lalu dikali 100%.',
      steps: [`Bagian = ${v}, keseluruhan = ${t}.`, `Bentuk pecahan: ${v}/${t} = ${frac(v, t)}.`, `Kalikan 100%: ${v} × 100 ÷ ${t} = ${p}%.`],
      hints: ['Tentukan mana bagian dan mana keseluruhan.', 'Persen = bagian ÷ keseluruhan × 100%.', `Hitung ${v} ÷ ${t}.`],
      quick: `Ubah penyebut ${t} menjadi 100, lalu kalikan pembilang dengan faktor yang sama.`,
    })
  },
]

const REL = ['P lebih besar dari Q', 'P lebih kecil dari Q', 'P sama dengan Q', 'Hubungan P dan Q tidak dapat ditentukan']
function compare(r: Rng, o: { difficulty: 'easy' | 'medium' | 'hard'; intro: string; p: string; q: string; rel: 0 | 1 | 2 | 3; fifth: string; steps: string[]; explanation: string; hints: [string, string, string]; quick?: string }): Built {
  const whyNot = ['Hasil hitung tidak menunjukkan P lebih besar.', 'Hasil hitung tidak menunjukkan P lebih kecil.', 'Kedua nilai tidak selalu sama.', 'Informasinya cukup untuk membandingkan P dan Q.']
  return build(r, {
    difficulty: o.difficulty, time: 60,
    question: `${o.intro}P = ${o.p} dan Q = ${o.q}. Hubungan yang tepat adalah …`,
    answer: REL[o.rel], why: o.explanation,
    wrong: [...REL.map((t, i): [string, string] => [t, whyNot[i]]).filter((_, i) => i !== o.rel), [o.fifth, 'Tidak sesuai dengan hasil perhitungan.']],
    explanation: o.explanation, steps: o.steps, hints: o.hints, quick: o.quick,
  })
}
export const perbandingan: Gen[] = [
  r => {
    let a = 0, b = 0, c = 0, d = 0
    do { b = r.int(7, 19); d = r.int(7, 19); a = r.int(3, b - 1); c = r.int(3, d - 1) } while (a * d === b * c || b === d || Math.abs(a / b - c / d) > 0.12)
    const x = a * d, y = c * b
    return compare(r, {
      difficulty: 'medium', intro: '', p: `${a}/${b}`, q: `${c}/${d}`, rel: x > y ? 0 : 1, fifth: 'P tepat dua kali Q',
      explanation: `Perkalian silang memberi ${x} dan ${y}, jadi ${x > y ? 'P' : 'Q'} lebih besar.`,
      steps: [`Kalikan silang untuk P: ${a} × ${d} = ${x}.`, `Kalikan silang untuk Q: ${c} × ${b} = ${y}.`, `Bandingkan ${x} dan ${y}. Yang lebih besar menunjukkan pecahan yang lebih besar.`],
      hints: ['Penyebutnya berbeda, jadi belum bisa dibandingkan langsung.', 'Untuk a/b dan c/d, bandingkan a × d dengan c × b.', `Hitung ${a} × ${d} lebih dulu.`],
      quick: 'Perkalian silang lebih cepat daripada mengubah ke desimal.',
    })
  },
  r => {
    const p = r.pick([12, 15, 16, 24, 32, 35, 45]), n = r.pick([25, 40, 50, 60, 75, 80]), k = r.pick([0, 0, 2, -2])
    const P = p * n / 100, Q = P + k
    return compare(r, {
      difficulty: 'easy', intro: '', p: `${p}% dari ${n}`, q: k === 0 ? `${n}% dari ${p}` : num(Q), rel: k === 0 ? 2 : k > 0 ? 1 : 0, fifth: 'P tepat setengah dari Q',
      explanation: k === 0 ? `Keduanya bernilai ${num(P)} karena a% dari b sama dengan b% dari a.` : `P bernilai ${num(P)}, sedangkan Q bernilai ${num(Q)}.`,
      steps: [`P = ${p} × ${n} ÷ 100 = ${num(P)}.`, k === 0 ? `Q = ${n} × ${p} ÷ 100 = ${num(P)}.` : `Q sudah berupa angka, yaitu ${num(Q)}.`, 'Bandingkan kedua nilai.'],
      hints: ['Ubah P menjadi angka.', 'a% dari b = a × b ÷ 100.', `Hitung ${p} × ${n}, lalu bagi 100.`],
      quick: 'a% dari b selalu sama dengan b% dari a.',
    })
  },
  r => {
    const x = r.int(8, 30), d = r.int(2, 9), y = x + d
    // x(y+1) vs y(x+1): selisih x - y
    return compare(r, {
      difficulty: 'hard', intro: '', p: `${x} × ${y + 1}`, q: `${y} × ${x + 1}`, rel: 1, fifth: `P lebih besar ${d} dari Q`,
      explanation: `P = ${x} × ${y} + ${x} dan Q = ${x} × ${y} + ${y}. Karena ${x} < ${y}, P lebih kecil.`,
      steps: [`Uraikan P: ${x} × (${y} + 1) = ${x * y} + ${x} = ${num(x * y + x)}.`, `Uraikan Q: ${y} × (${x} + 1) = ${x * y} + ${y} = ${num(x * y + y)}.`, `Bagian ${x * y} sama, jadi cukup bandingkan ${x} dan ${y}.`],
      hints: ['Ada bagian yang sama di P dan Q.', 'a × (b + 1) = a × b + a.', `Tulis ${y + 1} sebagai ${y} + 1.`],
      quick: 'Buang bagian yang sama, lalu bandingkan sisanya.',
    })
  },
  r => {
    const y = r.int(3, 14), d = r.int(2, 12), x = y + d, m = r.pick([2, 3])
    const P = x, Q = y * m
    return compare(r, {
      difficulty: 'medium', intro: `Diketahui x + y = ${x + y} dan x − y = ${d}. `, p: 'x', q: `${m}y`, rel: P > Q ? 0 : P < Q ? 1 : 2, fifth: `Selisih P dan Q adalah ${Math.abs(P - Q) + 3}`,
      explanation: `x = ${x} dan y = ${y}, sehingga P = ${P} dan Q = ${Q}.`,
      steps: [`Jumlahkan kedua persamaan: 2x = ${x + y} + ${d} = ${2 * x}, jadi x = ${x}.`, `Masukkan ke persamaan pertama: y = ${x + y} − ${x} = ${y}.`, `P = ${x} dan Q = ${m} × ${y} = ${Q}.`],
      hints: ['Cari nilai x dan y lebih dulu.', 'Jumlahkan kedua persamaan agar y hilang.', `2x = ${2 * x}.`],
      quick: `x = (jumlah + selisih) ÷ 2 dan y = (jumlah − selisih) ÷ 2.`,
    })
  },
  r => {
    const a = r.int(2, 9)
    return compare(r, {
      difficulty: 'hard', intro: 'x adalah bilangan bulat. ', p: `x² + ${a}`, q: `x + ${a}`, rel: 3, fifth: 'P selalu dua kali Q',
      explanation: 'Untuk x = 1 keduanya sama, sedangkan untuk x = 3 P lebih besar.',
      steps: [`Coba x = 1: P = ${1 + a} dan Q = ${1 + a}. Keduanya sama.`, `Coba x = 3: P = ${9 + a} dan Q = ${3 + a}. P lebih besar.`, 'Hubungannya berubah-ubah, jadi tidak dapat ditentukan.'],
      hints: ['Nilai x belum diketahui.', 'Uji beberapa nilai: 0, 1, negatif, dan lebih besar dari 1.', 'Mulai dari x = 1, lalu x = 3.'],
      quick: 'Bila dua nilai percobaan memberi hubungan berbeda, jawabannya tidak dapat ditentukan.',
    })
  },
]

const seri = (xs: number[]) => xs.map(num).join(', ') + ', …'
export const deret: Gen[] = [
  r => {
    const a = r.int(2, 15), d = r.int(2, 6), k = r.int(1, 4), xs = [a]
    for (let i = 0; i < 5; i++) xs.push(xs[i] + d + i * k)
    const ans = xs.pop()!, last = xs[4], diffs = xs.slice(1).map((x, i) => x - xs[i]), nd = d + 4 * k
    return build(r, {
      difficulty: 'easy', time: 45, question: `Suku berikutnya dari deret ${seri(xs)} adalah …`,
      answer: num(ans), why: `${last} + ${nd} = ${ans}.`,
      wrong: [[num(last + diffs[3]), 'Mengulang selisih terakhir.'], [num(last + nd + k), 'Selisihnya melompat satu langkah.'], [num(last + d), 'Memakai selisih pertama.'], [num(ans + 1), 'Keliru satu angka saat menjumlahkan.']],
      filler: near(ans),
      explanation: `Selisih antarsuku bertambah ${k} setiap langkah.`,
      steps: [`Tulis selisihnya: ${diffs.join(', ')}.`, `Selisih bertambah ${k} setiap kali.`, `Selisih berikutnya: ${diffs[3]} + ${k} = ${nd}.`, `Suku berikutnya: ${last} + ${nd} = ${ans}.`],
      hints: ['Selisih antarsuku tidak tetap, tetapi teratur.', 'Buat baris kedua berisi selisih.', `Dua selisih pertama adalah ${diffs[0]} dan ${diffs[1]}.`],
    })
  },
  r => {
    const m = r.pick([2, 3]), c = r.pick([-1, 1, 2, 3]), xs = [r.int(2, 6)]
    for (let i = 0; i < 5; i++) xs.push(xs[i] * m + c)
    const ans = xs.pop()!, last = xs[4], sg = c > 0 ? `+ ${c}` : `− ${-c}`
    return build(r, {
      difficulty: 'medium', time: 55, question: `Suku berikutnya dari deret ${seri(xs)} adalah …`,
      answer: num(ans), why: `${num(last)} × ${m} ${sg} = ${num(ans)}.`,
      wrong: [[num(last * m), `Lupa langkah ${sg}.`], [num(last * m - c), 'Tanda pada langkah kedua terbalik.'], [num(last + (last - xs[3])), 'Mengulang selisih terakhir.'], [num(ans + m), 'Keliru pada langkah penjumlahan.']],
      filler: near(ans, 2),
      explanation: `Setiap suku dikali ${m}, lalu ${sg}.`,
      steps: [`Selisihnya membesar cepat, jadi coba perkalian.`, `${xs[0]} × ${m} ${sg} = ${xs[1]} dan ${xs[1]} × ${m} ${sg} = ${xs[2]}. Polanya cocok.`, `Lanjutkan: ${num(last)} × ${m} ${sg} = ${num(ans)}.`],
      hints: ['Kenaikannya semakin besar dengan cepat.', 'Coba pola × lalu + atau −.', `Bandingkan ${xs[1]} dengan ${xs[0]} × ${m}.`],
    })
  },
  r => {
    const a = r.int(2, 12), b = r.int(20, 40), p = r.int(2, 6), q = r.pick([-5, -4, -3, -2, 3, 4, 5].filter(x => x !== p))
    const xs = [0, 1, 2].flatMap(i => [a + i * p, b + i * q]), ans = a + 3 * p
    return build(r, {
      difficulty: 'medium', time: 60, question: `Suku berikutnya dari deret ${seri(xs)} adalah …`,
      answer: num(ans), why: `Giliran deret posisi ganjil: ${a + 2 * p} + ${p} = ${ans}.`,
      wrong: [[num(b + 3 * q), 'Memakai deret posisi genap, padahal gilirannya ganjil.'], [num(ans + p), 'Melompati satu suku.'], [num(b + 2 * q + p), 'Menambahkan pola ganjil pada suku genap.'], [num(a + 2 * p), 'Mengulang suku ganjil sebelumnya.']],
      filler: near(ans),
      explanation: 'Ada dua deret yang berselang-seling.',
      steps: [`Posisi ganjil: ${a}, ${a + p}, ${a + 2 * p}. Polanya +${p}.`, `Posisi genap: ${b}, ${b + q}, ${b + 2 * q}. Polanya ${q > 0 ? '+' : '−'}${Math.abs(q)}.`, `Suku ketujuh berada di posisi ganjil: ${a + 2 * p} + ${p} = ${ans}.`],
      hints: ['Angkanya naik turun bergantian.', 'Pisahkan posisi ganjil dan genap.', `Posisi ganjil: ${a}, ${a + p}, ${a + 2 * p}.`],
      quick: 'Deret dengan enam suku atau lebih yang naik turun biasanya berisi dua deret.',
    })
  },
  r => {
    const m = r.pick([2, 3]), c = r.int(2, 7), xs = [r.int(2, 6)]
    for (let i = 0; i < 6; i++) xs.push(i % 2 ? xs[i] * m : xs[i] + c)
    const ans = xs.pop()!, last = xs[5]
    return build(r, {
      difficulty: 'hard', time: 65, question: `Suku berikutnya dari deret ${seri(xs)} adalah …`,
      answer: num(ans), why: `Giliran dikali ${m}: ${last} × ${m} = ${num(ans)}.`,
      wrong: [[num(last + c), `Gilirannya dikali ${m}, bukan ditambah ${c}.`], [num(last * m + c), 'Mengerjakan dua langkah sekaligus.'], [num(last + last - xs[4]), 'Mengulang selisih terakhir.'], [num(last * (m + 1)), 'Pengalinya terlalu besar.']],
      filler: near(ans, 2),
      explanation: `Polanya bergantian +${c} dan ×${m}.`,
      steps: [`${xs[0]} + ${c} = ${xs[1]}.`, `${xs[1]} × ${m} = ${xs[2]}.`, `${xs[2]} + ${c} = ${xs[3]}, lalu ${xs[3]} × ${m} = ${xs[4]}, dan ${xs[4]} + ${c} = ${xs[5]}.`, `Berikutnya dikali: ${last} × ${m} = ${num(ans)}.`],
      hints: ['Kenaikannya kadang kecil, kadang besar.', 'Coba dua operasi yang bergantian.', `Langkah pertama adalah + ${c}.`],
    })
  },
  r => {
    const xs = [r.int(1, 6), r.int(3, 9)]
    for (let i = 0; i < 5; i++) xs.push(xs[i] + xs[i + 1])
    const ans = xs.pop()!, n = xs.length, l = xs[n - 1], p = xs[n - 2]
    return build(r, {
      difficulty: 'medium', time: 50, question: `Suku berikutnya dari deret ${seri(xs)} adalah …`,
      answer: num(ans), why: `${p} + ${l} = ${ans}.`,
      wrong: [[num(l + (l - p)), 'Mengulang selisih terakhir.'], [num(l * 2), 'Suku terakhir dikali dua.'], [num(ans + xs[0]), 'Menambahkan suku yang tidak diperlukan.'], [num(ans - 1), 'Keliru satu angka saat menjumlahkan.']],
      filler: near(ans),
      explanation: 'Setiap suku adalah jumlah dua suku sebelumnya.',
      steps: [`${xs[0]} + ${xs[1]} = ${xs[2]}.`, `${xs[1]} + ${xs[2]} = ${xs[3]}. Polanya cocok.`, `Suku berikutnya: ${p} + ${l} = ${ans}.`],
      hints: ['Perhatikan hubungan tiga suku berurutan.', 'Coba jumlahkan dua suku sebelumnya.', `${xs[0]} + ${xs[1]} = ?`],
    })
  },
]

export const soalCerita: Gen[] = [
  r => {
    let w = 0, d = 0, e = 0, out = 0
    do { w = r.int(8, 20); d = r.int(10, 24); e = r.int(2, 6); out = r.int(2, 6) } while ((w * (d - e)) % (w - out) !== 0)
    const sisa = w * (d - e), ans = sisa / (w - out)
    return build(r, {
      difficulty: 'hard', time: 80,
      question: `${w} pekerja dapat menyelesaikan gedung dalam ${d} hari. Setelah ${e} hari, ${out} pekerja berhenti. Sisa pekerjaan selesai dalam … hari lagi.`,
      answer: num(ans), why: `${sisa} ÷ ${w - out} = ${ans}.`,
      wrong: [[num(d - e), 'Mengabaikan pekerja yang berhenti.'], [num(ans + e), 'Ini lama seluruhnya, bukan sisa harinya.'], [num(d), 'Memakai rencana awal.'], [num(ans - 1), 'Keliru saat membagi.']],
      filler: near(ans),
      explanation: 'Beban kerja dihitung dalam orang-hari, yaitu jumlah pekerja dikali jumlah hari.',
      steps: [`Beban seluruhnya: ${w} × ${d} = ${w * d} orang-hari.`, `Sudah dikerjakan: ${w} × ${e} = ${w * e} orang-hari.`, `Sisa: ${w * d} − ${w * e} = ${sisa} orang-hari.`, `Pekerja tersisa: ${w} − ${out} = ${w - out} orang.`, `Waktu: ${sisa} ÷ ${w - out} = ${ans} hari.`],
      hints: ['Pekerja berkurang, jadi waktunya bertambah.', 'Orang-hari = jumlah pekerja × jumlah hari.', `Beban seluruhnya ${w} × ${d}.`],
      quick: `Langsung hitung sisa: ${w} × ${d - e} ÷ ${w - out}.`,
    })
  },
  r => {
    const v1 = r.int(8, 14) * 5, v2 = r.int(8, 14) * 5, t = r.int(2, 5), s = (v1 + v2) * t
    return build(r, {
      difficulty: 'medium', time: 60,
      question: `Dua mobil berangkat bersamaan dari dua kota berjarak ${s} km dan saling mendekat dengan kecepatan ${v1} km/jam dan ${v2} km/jam. Keduanya bertemu setelah … jam.`,
      answer: num(t), why: `${s} ÷ ${v1 + v2} = ${t}.`,
      wrong: [[num(Math.round(s / v1 * 10) / 10), 'Hanya memakai kecepatan mobil pertama.'], [num(t * 2), 'Memakai rata-rata kecepatan, bukan jumlahnya.'], [num(t + 1), 'Keliru saat membagi.'], [num(Math.round(s / v2 * 10) / 10), 'Hanya memakai kecepatan mobil kedua.']],
      filler: [num(t + 0.5), num(t + 1.5), num(t + 2), num(t + 3)],
      explanation: 'Saat saling mendekat, jarak berkurang sebesar jumlah kedua kecepatan.',
      steps: [`Kecepatan mendekat: ${v1} + ${v2} = ${v1 + v2} km/jam.`, `Waktu = jarak ÷ kecepatan.`, `${s} ÷ ${v1 + v2} = ${t} jam.`],
      hints: ['Dalam satu jam, berapa jarak yang ditempuh keduanya?', 'Berlawanan arah: kecepatan dijumlahkan.', `Jumlahkan ${v1} dan ${v2}.`],
    })
  },
  r => {
    const n = r.int(5, 12), m = r.int(68, 82), up = r.int(1, 3), x = m + up * (n + 1)
    return build(r, {
      difficulty: 'medium', time: 60,
      question: `Rata-rata nilai ${n} peserta adalah ${m}. Setelah satu peserta baru bergabung, rata-ratanya menjadi ${m + up}. Nilai peserta baru itu adalah …`,
      answer: num(x), why: `${num((n + 1) * (m + up))} − ${num(n * m)} = ${x}.`,
      wrong: [[num(m + up), 'Ini rata-rata baru, bukan nilai peserta baru.'], [num(m + up * n), `Jumlah pesertanya sudah menjadi ${n + 1}.`], [num(m + up * (n + 2)), 'Jumlah peserta kelebihan satu.'], [num(x - 5), 'Keliru saat mengurangkan.']],
      filler: near(x),
      explanation: 'Nilai baru adalah selisih jumlah nilai sesudah dan sebelum peserta bergabung.',
      steps: [`Jumlah nilai awal: ${n} × ${m} = ${num(n * m)}.`, `Jumlah nilai akhir: ${n + 1} × ${m + up} = ${num((n + 1) * (m + up))}.`, `Selisihnya: ${num((n + 1) * (m + up))} − ${num(n * m)} = ${x}.`],
      hints: ['Ubah rata-rata menjadi jumlah nilai.', 'Jumlah = rata-rata × banyak data.', `Jumlah nilai awal ${n} × ${m}.`],
      quick: `Rata-rata lama + kenaikan × jumlah orang sekarang: ${m} + ${up} × ${n + 1}.`,
    })
  },
  r => {
    let a = 0, b = 0
    do { a = r.int(2, 7); b = r.int(3, 9) } while (a >= b || gcd(a, b) > 1)
    const k = r.int(3, 12), d = (b - a) * k, ans = (a + b) * k
    return build(r, {
      difficulty: 'easy', time: 50,
      question: `Perbandingan pegawai unit A dan B adalah ${a} : ${b}. Selisih jumlah pegawainya ${d} orang. Jumlah seluruh pegawai kedua unit adalah … orang.`,
      answer: num(ans), why: `${a + b} bagian × ${k} = ${ans}.`,
      wrong: [[num(b * k), 'Ini hanya jumlah pegawai unit B.'], [num(a * k), 'Ini hanya jumlah pegawai unit A.'], [num((a + b) * d), 'Selisih dianggap sebagai nilai satu bagian.'], [num(ans + k), 'Kelebihan satu bagian.']],
      filler: near(ans, 2),
      explanation: 'Cari nilai satu bagian dari selisihnya, lalu kalikan dengan jumlah bagian.',
      steps: [`Selisih bagian: ${b} − ${a} = ${b - a} bagian.`, `Nilai satu bagian: ${d} ÷ ${b - a} = ${k} orang.`, `Jumlah bagian: ${a} + ${b} = ${a + b}.`, `Jumlah pegawai: ${a + b} × ${k} = ${ans} orang.`],
      hints: ['Selisih orang sama dengan selisih bagian.', 'Satu bagian = selisih nyata ÷ selisih bagian.', `${b - a} bagian = ${d} orang.`],
      quick: `Jumlah = selisih × (jumlah bagian ÷ selisih bagian) = ${d} × ${a + b}/${b - a}.`,
    })
  },
  r => {
    const [a, b] = r.pick([[6, 3], [12, 6], [12, 4], [20, 5], [10, 15], [30, 20], [24, 8], [18, 9], [21, 28], [30, 15], [40, 24], [36, 18], [45, 30], [28, 21]]), ans = a * b / (a + b)
    return build(r, {
      difficulty: 'medium', time: 60,
      question: `Pompa A mengisi kolam dalam ${a} jam, pompa B dalam ${b} jam. Jika keduanya menyala bersama, kolam penuh dalam … jam.`,
      answer: num(ans), why: `(${a} × ${b}) ÷ (${a} + ${b}) = ${num(ans)}.`,
      wrong: [[num((a + b) / 2), 'Memakai rata-rata kedua waktu.'], [num(a + b), 'Waktu dijumlahkan, padahal bekerja bersama lebih cepat.'], [num(Math.abs(a - b)), 'Waktu dikurangkan.'], [num(ans + 1), 'Keliru saat membagi.']],
      filler: near(ans, 0.5),
      explanation: 'Yang dijumlahkan adalah laju kerja per jam, bukan waktunya.',
      steps: [`Laju A: 1/${a} kolam per jam. Laju B: 1/${b} kolam per jam.`, `Laju gabungan: ${b}/${a * b} + ${a}/${a * b} = ${a + b}/${a * b}.`, `Waktu = kebalikan dari laju: ${a * b}/${a + b} = ${num(ans)} jam.`],
      hints: ['Hasilnya pasti lebih cepat daripada pompa tercepat.', 'Jumlahkan bagian kolam yang terisi setiap jam.', `Setiap jam, A mengisi 1/${a} dan B mengisi 1/${b}.`],
      quick: 'Waktu bersama = hasil kali ÷ hasil jumlah.',
    })
  },
  r => {
    const s = r.pick([200, 250, 400, 500]), l = r.int(3, 9) * 2, m = s / 100, ans = l * m * m
    return build(r, {
      difficulty: 'medium', time: 60,
      question: `Pada denah berskala 1 : ${s}, luas sebuah ruang adalah ${l} cm². Luas sebenarnya adalah … m².`,
      answer: num(ans), why: `${l} × ${num(m)} × ${num(m)} = ${num(ans)}.`,
      wrong: [[num(l * m), 'Skala panjang belum dikuadratkan.'], [num(l * s), 'Satuan belum diubah ke meter.'], [num(ans * 10), 'Salah menempatkan nol.'], [num(l * m * 2), 'Skala dikali dua, bukan dikuadratkan.']],
      filler: near(ans, 5),
      explanation: 'Luas memakai skala panjang yang dikuadratkan.',
      steps: [`1 cm pada denah = ${s} cm = ${num(m)} m.`, `1 cm² pada denah = ${num(m)} × ${num(m)} = ${num(m * m)} m².`, `Luas sebenarnya: ${l} × ${num(m * m)} = ${num(ans)} m².`],
      hints: ['Yang ditanyakan luas, bukan panjang.', 'Skala luas = skala panjang dikuadratkan.', `1 cm = ${num(m)} m.`],
    })
  },
  r => {
    const both = r.int(4, 15), a = both + r.int(6, 20), b = both + r.int(6, 20), none = r.int(2, 10), n = a + b - both + none
    return build(r, {
      difficulty: 'medium', time: 60,
      question: `Dari ${n} pelamar, ${a} mengikuti kelas TWK dan ${b} mengikuti kelas TIU. Sebanyak ${none} pelamar tidak mengikuti keduanya. Yang mengikuti kedua kelas ada … orang.`,
      answer: num(both), why: `${a} + ${b} − ${n - none} = ${both}.`,
      wrong: [[num(Math.abs(a + b - n)), 'Pelamar yang tidak ikut keduanya belum dikurangkan.'], [num(a - both), 'Ini yang hanya mengikuti TWK.'], [num(b - both), 'Ini yang hanya mengikuti TIU.'], [num(n - none), 'Ini yang mengikuti setidaknya satu kelas.']],
      filler: near(both),
      explanation: 'Orang yang mengikuti kedua kelas terhitung dua kali dalam penjumlahan.',
      steps: [`Yang mengikuti setidaknya satu kelas: ${n} − ${none} = ${n - none}.`, `Jumlah kedua kelas: ${a} + ${b} = ${a + b}.`, `Kelebihannya adalah yang terhitung dua kali: ${a + b} − ${n - none} = ${both}.`],
      hints: ['Gambar dua lingkaran yang beririsan.', 'Gabungan = A + B − irisan.', `Gabungannya ${n} − ${none}.`],
    })
  },
  r => {
    const m = r.int(4, 30) * 10000, p = r.pick([10, 15, 20, 25, 30, 40]), j = m * (100 + p) / 100
    const rp = (v: number) => 'Rp' + num(v)
    return build(r, {
      difficulty: 'medium', time: 60,
      question: `Pedagang menjual barang seharga ${rp(j)} dan memperoleh untung ${p}% dari harga beli. Harga beli barang itu adalah …`,
      answer: rp(m), why: `${rp(j)} ÷ ${num((100 + p) / 100)} = ${rp(m)}.`,
      wrong: [[rp(j * (100 - p) / 100), 'Untung dihitung dari harga jual.'], [rp(j - m), 'Ini besar untungnya.'], [rp(j * (100 + p) / 100), 'Untung ditambahkan sekali lagi.'], [rp(m - 5000), 'Keliru saat membagi.']],
      filler: [rp(m + 5000), rp(m + 10000), rp(m - 10000)],
      explanation: `Harga jual setara ${100 + p}% dari harga beli.`,
      steps: [`Harga beli = 100%, untung = ${p}%, jadi harga jual = ${100 + p}%.`, `1% = ${rp(j)} ÷ ${100 + p} = ${rp(j / (100 + p))}.`, `100% = ${rp(m)}.`],
      hints: ['Dasar persentasenya adalah harga beli.', `Harga jual = ${100 + p}% × harga beli.`, `Bagi harga jual dengan ${100 + p}.`],
      quick: `Harga beli = harga jual × 100 ÷ ${100 + p}.`,
    })
  },
]
