// Uji alur lengkap di peramban. Jalankan setelah npm run build: npm run e2e
// BASE=https://hafidhizza06.github.io/ruang-skd/ npm run e2e untuk menguji situs live.
import { createRequire } from 'node:module'
import { readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join } from 'node:path'

const require = createRequire(import.meta.url)
const { chromium } = require('playwright')
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' }
const server = createServer((q, r) => {
  const p = new URL(q.url, 'http://x').pathname.replace('/ruang-skd/', '/')
  try { const f = readFileSync(join('dist', p === '/' ? 'index.html' : p)); r.writeHead(200, { 'content-type': TYPES[extname(p)] ?? 'text/html' }).end(f) } catch { r.writeHead(404).end() }
})
await new Promise(f => server.listen(0, f))
const BASE = process.env.BASE ?? `http://localhost:${server.address().port}/ruang-skd/`
const KEY = 'ruangskd:v2', EXAM = 'ruangskd:exam'
const browser = await chromium.launch(), errors = [], results = []
const ok = (c, m) => { if (!c) throw new Error(m) }
const data = p => p.evaluate(k => JSON.parse(localStorage.getItem(k)), KEY), exam = p => p.evaluate(k => JSON.parse(localStorage.getItem(k)), EXAM)

async function open(o = {}, before) {
  const c = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'id-ID', reducedMotion: 'reduce', ...o }), p = await c.newPage()
  p.setDefaultTimeout(6000)
  p.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
  p.on('pageerror', e => errors.push(String(e)))
  p.on('response', r => { if (r.status() >= 400) errors.push(r.status() + ' ' + r.url()) })
  if (before) await c.addInitScript(before)
  await p.goto(BASE)
  return p
}
const skip = p => p.getByRole('button', { name: 'Lewati' }).click()
const to = async (p, r) => { await p.evaluate(h => { location.hash = '#/' + h }, r); await p.waitForTimeout(150) }
async function startExam(p, name = 'Paket 1') {
  await to(p, 'tryout')
  await p.getByRole('button', { name: `Kerjakan ${name}` }).click()
  await p.getByRole('checkbox').check()
  await p.getByRole('button', { name: 'Mulai sekarang' }).click()
  await p.getByRole('timer').waitFor()
}
async function finishExam(p) {
  await p.getByRole('button', { name: /^\d+\/110$/ }).click()
  await p.locator('dialog').getByRole('button', { name: 'Selesaikan ujian' }).click()
  await p.getByRole('button', { name: 'Kumpulkan jawaban' }).click()
  await p.waitForURL(/hasil/)
}

const tests = {
  async 'onboarding, diagnostik, dan rekomendasi'() {
    const p = await open()
    await p.getByLabel('Nama panggilan').fill('Hafidh')
    await p.getByRole('button', { name: 'Lanjut' }).click()
    await p.getByLabel('Tanggal ujian').fill('2027-03-01')
    await p.getByRole('button', { name: 'Lanjut' }).click()
    await p.getByLabel('30 menit').check()
    await p.getByLabel('Tes Intelegensia Umum').check()
    await p.getByRole('button', { name: 'Lanjut' }).click()
    await p.getByRole('button', { name: 'Mulai tes diagnostik' }).click()
    for (let i = 0; i < 24; i++) {
      await p.getByText(`Soal ${i + 1} dari 24`).waitFor()
      await p.locator('.opt').first().click()
      await p.locator('.dock .go').click()
    }
    await p.getByRole('heading', { name: 'Diagnostik selesai' }).waitFor()
    const s = await data(p)
    ok(s.diagnostic && Object.keys(s.diagnostic.topics).length > 15, 'diagnostik tidak tersimpan')
    ok(s.profile.name === 'Hafidh' && s.profile.minutes === 30 && s.profile.hardest === 'TIU', 'profil salah')
    await to(p, '')
    await p.getByRole('heading', { name: /Selamat \w+, Hafidh!/ }).waitFor()
  },
  async 'latihan: hint, periksa, pembahasan, bookmark, XP tidak dobel'() {
    const p = await open(); await skip(p); await to(p, 'latihan')
    await p.getByRole('radio', { name: '5', exact: true }).first().check()
    await p.getByRole('button', { name: 'Mulai 5 soal' }).click()
    for (let i = 0; i < 5; i++) {
      await p.getByText(`Soal ${i + 1} dari 5`).waitFor()
      if (!i) {
        await p.getByRole('button', { name: 'Petunjuk' }).click()
        for (let k = 0; k < 4; k++) await p.getByRole('button', { name: 'Berikan petunjuk' }).click()
        await p.getByText('Coba jawab dulu, ya').waitFor()
        await p.getByRole('button', { name: 'Tutup' }).click()
        await p.getByRole('button', { name: 'Simpan soal' }).click()
      }
      await p.locator('.opt').nth(i).click()
      await p.getByRole('button', { name: 'Periksa' }).click()
      await p.locator('.why').waitFor()
      if (i === 1) {
        const xp = (await data(p)).xp
        await p.reload(); await p.locator('.why').waitFor()
        ok((await data(p)).xp === xp, 'XP bertambah saat dimuat ulang')
      }
      await p.locator('.dock .go').click()
    }
    await p.getByText('Hasil per materi').waitFor()
    const s = await data(p), d = Object.values(s.days)[0]
    ok(d.answered === 5 && s.bookmarks.length === 1, 'jumlah jawaban atau bookmark salah')
    ok(d.xp === d.correct * 10 && s.xp === d.xp, `XP ${s.xp} tidak sesuai ${d.correct} benar`)
    await to(p, 'bookmark'); await p.locator('details.acc').first().waitFor()
  },
  async 'latihan kecepatan menutup soal saat waktu habis'() {
    const p = await open(); await skip(p)
    await p.clock.install()
    await to(p, 'latihan')
    await p.getByLabel('30 dtk').check()
    await p.locator('section', { hasText: 'Latihan kecepatan' }).getByRole('button', { name: 'Mulai' }).last().click()
    await p.getByText('Soal 1 dari 10').waitFor()
    await p.clock.runFor(31000)
    await p.getByText('Belum dijawab').waitFor()
  },
  async 'kelas privat sampai evaluasi'() {
    const p = await open(); await skip(p); await to(p, 'belajar/deret')
    const next = () => p.locator('.dock .go').click()
    for (let i = 0; i < 4; i++) { await p.getByText(`Bagian ${i + 1} dari 10`).waitFor(); await next() }
    await p.getByText('Bagian 5 dari 10').waitFor(); ok(await p.locator('.dock .go').isDisabled(), 'pembahasan bisa dilewati')
    while (await p.getByRole('button', { name: /Langkah berikutnya|Tampilkan jawaban/ }).count()) await p.getByRole('button', { name: /Langkah berikutnya|Tampilkan jawaban/ }).click()
    await next(); await p.locator('.flip').click(); await next()
    await p.getByRole('button', { name: 'Benar', exact: true }).first().click()
    await p.reload(); await p.getByText('Bagian 7 dari 10').waitFor(); await next()
    for (let i = 0; i < 7; i++) { await p.locator('.opt').first().click(); await p.getByRole('button', { name: 'Periksa jawaban' }).click(); await p.locator('.why').waitFor(); await next() }
    await p.getByText('Skor mini quiz').waitFor()
    const s = await data(p)
    ok(s.lessons.deret.done && s.awards['lesson:deret'], 'materi tidak tercatat selesai')
  },
  async 'CAT: 110 nomor, simpan otomatis, timer bertahan, ragu, hasil'() {
    const p = await open(); await skip(p); await startExam(p)
    const e0 = await exam(p)
    ok(e0.ids.length === 110 && e0.end - e0.startedAt === 6e6, 'jumlah soal atau durasi salah')
    ok(!/XP|Petunjuk|Jip|Pembahasan/.test(await p.locator('body').innerText()), 'ada bantuan saat ujian')
    await p.locator('.opt').nth(2).click()
    await p.getByRole('button', { name: 'Ragu-ragu' }).click()
    await p.getByRole('button', { name: 'Soal berikutnya' }).click()
    await p.keyboard.press('b')
    await p.keyboard.press('ArrowRight')
    await p.getByRole('button', { name: '2/110' }).click()
    ok(await p.locator('dialog .no-btn').count() === 110, 'nomor tidak 110')
    await p.getByRole('button', { name: 'Ragu', exact: true }).click()
    ok(await p.locator('dialog .no-btn').count() === 1, 'saringan ragu salah')
    await p.getByRole('button', { name: 'Kosong', exact: true }).click()
    ok(await p.locator('dialog .no-btn').count() === 108, 'saringan kosong salah')
    await p.getByRole('button', { name: 'Semua', exact: true }).click()
    await p.locator('dialog .no-btn').nth(109).click()
    await p.waitForTimeout(1100); await p.reload(); await p.getByRole('timer').waitFor()
    const e1 = await exam(p)
    ok(e1.end === e0.end && Object.keys(e1.answers).length === 2 && e1.pos === 109, 'pemulihan gagal')
    ok(!(await p.getByRole('timer').innerText()).startsWith('01:40:00'), 'timer kembali ke awal')
    await to(p, ''); await p.getByText('Try out masih berjalan').waitFor(); await to(p, 'ujian'); await p.getByRole('timer').waitFor()
    await finishExam(p)
    await p.getByText('Status ambang batas').waitFor()
    const s = await data(p)
    ok(s.tryouts.length === 1 && !(await exam(p)), 'hasil tidak tersimpan')
    ok(s.xp < 100, 'XP try out diberikan padahal hanya 2 soal')
    await p.reload(); await p.getByText('Review jawaban').waitFor()
    await p.getByRole('radio', { name: 'Semua' }).check()
    await p.locator('#pembahasan details').first().locator('summary').click(); await p.locator('#pembahasan .why').first().waitFor()
    const [f] = await Promise.all([p.waitForEvent('download'), p.getByRole('button', { name: 'Unduh gambar' }).click()])
    ok(f.suggestedFilename().endsWith('.png'), 'gambar tidak terunduh')
    await to(p, 'tryout'); await p.getByRole('link', { name: /Lihat hasil/ }).waitFor()
  },
  async 'CAT: semua kosong 0, dikumpulkan otomatis saat waktu habis'() {
    const p = await open(); await skip(p); await startExam(p, 'Paket 2')
    await to(p, 'tryout'); await p.evaluate(k => { const e = JSON.parse(localStorage.getItem(k)); e.end = Date.now() + 61500; localStorage.setItem(k, JSON.stringify(e)) }, EXAM)
    await p.reload(); await to(p, 'ujian'); await p.getByText('Sisa waktu 1 menit').waitFor()
    await to(p, 'tryout'); await p.evaluate(k => { const e = JSON.parse(localStorage.getItem(k)); e.end = Date.now() + 1500; localStorage.setItem(k, JSON.stringify(e)) }, EXAM)
    await p.reload(); await to(p, 'ujian'); await p.waitForURL(/hasil/)
    ok((await data(p)).tryouts[0].total === 0, 'nilai kosong bukan 0')
  },
  async 'CAT: jawaban terbaik semua 550'() {
    const p = await open(); await skip(p); await startExam(p)
    const key = JSON.parse(readFileSync('src/content/bank/tryout-1.json', 'utf8'))
    await to(p, 'tryout'); await p.evaluate(([k, a]) => { const e = JSON.parse(localStorage.getItem(k)); e.answers = a; localStorage.setItem(k, JSON.stringify(e)) }, [EXAM, Object.fromEntries(key.map(q => [q.id, q.correctAnswer]))])
    await p.reload(); await to(p, 'ujian'); await p.getByRole('timer').waitFor()
    await p.getByRole('button', { name: '110/110' }).click(); await p.locator('dialog').getByRole('button', { name: 'Selesaikan ujian' }).click(); await p.getByRole('button', { name: 'Kumpulkan jawaban' }).click()
    await p.getByText('Semua nilai ambang batas terlampaui').waitFor()
    const s = await data(p); ok(s.tryouts[0].total === 550 && s.badges.n500 && s.awards['tryout:' + s.tryouts[0].id], 'nilai atau badge salah')
  },
  async 'migrasi data versi lama'() {
    const p = await open({}, () => { if (!localStorage.getItem('skdHist')) localStorage.setItem('skdHist', JSON.stringify(['1/12/2026 · Simulasi 01 · 400/550 · TWK 100 · TIU 120 · TKP 180'])); if (!localStorage.getItem('skdRun')) localStorage.setItem('skdRun', JSON.stringify({ ids: Array.from({ length: 110 }, (_, i) => i), m: 1, p: 4, a: { 0: 1, 3: 2 }, f: { 3: true }, end: Date.now() + 3e6 })) })
    await p.getByText('Riwayat dari versi sebelumnya').waitFor()
    ok(await p.evaluate(() => !!localStorage.getItem('skdHist')), 'data lama terhapus')
    const s = await data(p), e = await exam(p)
    ok(s.tryouts[0].total === 400 && s.tryouts[0].sections.TKP === 180, 'riwayat tidak pindah')
    ok(e.pos === 4 && Object.keys(e.answers).length === 2, 'ujian berjalan tidak pindah')
    await skip(p); await to(p, 'ujian'); await p.getByText('soal 5/110').waitFor()
  },
  async 'cadangan, pulihkan, hapus data, dan tema'() {
    const p = await open(); await skip(p); await to(p, 'profil')
    await p.getByRole('radio', { name: 'Gelap' }).check()
    ok(await p.evaluate(() => document.documentElement.dataset.theme) === 'dark', 'tema tidak berubah')
    await p.reload(); ok(await p.evaluate(() => document.documentElement.dataset.theme) === 'dark', 'tema tidak tersimpan')
    await p.getByRole('button', { name: 'Ubah profil' }).click(); await p.getByLabel('Nama panggilan').fill('Rani'); await p.getByRole('button', { name: 'Simpan' }).click()
    const [f] = await Promise.all([p.waitForEvent('download'), p.getByRole('button', { name: 'Unduh cadangan' }).click()]), path = await f.path()
    await p.getByRole('button', { name: 'Hapus semua data' }).click(); await p.getByLabel(/Ketik HAPUS/).fill('HAPUS'); await p.getByRole('button', { name: 'Hapus data', exact: true }).click()
    await skip(p); ok((await data(p)).profile.name === '', 'data tidak terhapus')
    await to(p, 'profil'); await p.locator('input[type=file]').setInputFiles({ name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('{}') }); await p.getByText('bukan cadangan Ruang SKD').waitFor()
    await p.locator('input[type=file]').setInputFiles({ name: 'c.json', mimeType: 'application/json', buffer: readFileSync(path) }); await p.getByRole('button', { name: 'Pulihkan', exact: true }).click()
    await p.getByRole('heading', { name: 'Rani' }).waitFor()
  },
  async 'jadwal belajar'() {
    const p = await open(); await skip(p); await to(p, 'jadwal')
    await p.getByRole('radio', { name: /14 hari/ }).check()
    for (const d of ['Min']) await p.getByRole('checkbox', { name: d }).check()
    await p.getByRole('button', { name: 'Simpan jadwal' }).click()
    await p.getByRole('heading', { name: 'Tugas hari ini' }).waitFor()
    await p.getByRole('button', { name: /Tandai selesai/ }).first().click()
    await p.getByRole('button', { name: /^Selesai:/ }).first().waitFor()
    ok((await data(p)).plan.length === 14, 'program salah')
  },
  async 'offline setelah kunjungan pertama'() {
    const p = await open(); await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForTimeout(600)
    await p.reload(); await p.context().setOffline(true); await p.reload(); await skip(p); await to(p, 'belajar/matriks')
    await p.getByText('Bagian 1 dari 10').waitFor(); await startExam(p, 'Paket 2')
  },
  async 'pasang aplikasi: dialog peramban, langkah iPhone, dan tautan dari Instagram'() {
    const p = await open(); await skip(p)
    await p.evaluate(() => { const e = new Event('beforeinstallprompt'); e.prompt = async () => { window.__diminta = true }; e.userChoice = Promise.resolve({ outcome: 'accepted' }); dispatchEvent(e) })
    await p.locator('.install').getByRole('button', { name: 'Pasang aplikasi' }).click()
    ok(await p.evaluate(() => window.__diminta), 'dialog peramban tidak dipanggil')
    await p.getByRole('button', { name: 'Tutup ajakan pasang' }).click(); await p.reload(); await p.getByRole('heading', { level: 1 }).waitFor()
    ok(await p.locator('.install').count() === 0, 'ajakan muncul lagi')
    for (const [ua, text] of [['Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 Version/18.5 Mobile/15E148 Safari/604.1', 'Tambah ke Layar Utama'], ['Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Instagram 350.0', 'Buka di peramban']]) {
      const x = await open({ userAgent: ua }); await skip(x)
      await x.locator('.top').getByRole('button', { name: 'Pasang aplikasi' }).click(); await x.locator('dialog').getByText(text).waitFor()
    }
  },
  async 'keyboard: lewati ke isi, dialog menahan fokus, Escape menutup'() {
    const p = await open({ viewport: { width: 1280, height: 800 } }); await skip(p); await p.reload()
    await p.getByRole('heading', { level: 1 }).waitFor()
    await p.keyboard.press('Tab'); ok(await p.evaluate(() => document.activeElement.className) === 'skip', 'tautan lewati bukan fokus pertama')
    await p.keyboard.press('Enter'); ok(await p.evaluate(() => document.activeElement.id) === 'isi', 'fokus tidak pindah ke isi')
    await p.getByRole('button', { name: 'Ubah target' }).focus(); await p.keyboard.press('Enter'); await p.locator('dialog[open]').waitFor()
    ok(await p.evaluate(() => document.querySelector('dialog').contains(document.activeElement)), 'fokus di luar dialog')
    await p.keyboard.press('Escape'); ok(await p.locator('dialog').count() === 0, 'Escape tidak menutup')
  },
}

const ROUTES = ['', 'belajar', 'belajar/deret', 'belajar/silogisme', 'belajar/matriks', 'kartu', 'latihan', 'sesi', 'tryout', 'hasil/x1', 'jadwal', 'profil', 'bookmark', 'tentang', 'tidak-ada', 'ujian']
/** Isi contoh hanya untuk uji tampilan */
const seed = () => {
  if (localStorage.getItem('ruangskd:v2')) return
  localStorage.setItem('ruangskd:v2', JSON.stringify({ v: 2, profile: { name: 'Namapanjangsekali Duapuluh', onboarded: true, target: 450, examDate: '2027-02-20', minutes: 30, theme: window.__theme ?? 'light' }, xp: 12345, tryouts: [{ id: 'x1', pack: '1', date: '2026-12-20', at: 1, seconds: 5000, total: 331, sections: { TWK: 60, TIU: 95, TKP: 176 }, detail: null }] }))
}
/** Kontras teks terhadap latar solid terdekat, ambang WCAG AA */
const contrast = () => {
  const px = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
  const rgb = c => { px.clearRect(0, 0, 1, 1); px.fillStyle = c; px.fillRect(0, 0, 1, 1); return [...px.getImageData(0, 0, 1, 1).data] }
  const lum = c => { const [r, g, b] = c.slice(0, 3).map(v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4 }); return .2126 * r + .7152 * g + .0722 * b }
  const bad = []
  for (const el of document.querySelectorAll('body *')) {
    if (el.closest('svg, .sr, .skip, :disabled, .flip, option') || ![...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) continue
    const r = el.getBoundingClientRect(), st = getComputedStyle(el)
    if (!r.width || st.visibility === 'hidden') continue
    let b = el, bg = [0, 0, 0, 0]
    while (b && bg[3] < 250) { bg = rgb(getComputedStyle(b).backgroundColor); b = b.parentElement }
    const a = lum(rgb(st.color)), z = lum(bg), c = (Math.max(a, z) + .05) / (Math.min(a, z) + .05), big = parseFloat(st.fontSize) >= 24 || (parseFloat(st.fontSize) >= 18.66 && +st.fontWeight >= 700)
    if (c < (big ? 3 : 4.5)) bad.push(`${el.textContent.trim().slice(0, 30)} ${c.toFixed(2)}`)
  }
  return [...new Set(bad)]
}
for (const [w, h, theme] of [[360, 740, 'light'], [390, 844, 'dark'], [430, 932, 'light'], [820, 1180, 'light'], [1366, 768, 'dark'], [1920, 1080, 'light']]) tests[`tampilan ${w}px ${theme}`] = async () => {
  const p = await open({ viewport: { width: w, height: h } }, `window.__theme='${theme}';(${seed})()`), bad = []
  for (const r of ROUTES) {
    await to(p, r); await p.locator('h1:not(.sr), h2, h3, .empty').first().waitFor(); await p.waitForTimeout(120)
    const over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)
    if (over > 0) bad.push(`${r}: melebar ${over}px`)
    const small = await p.evaluate(() => [...document.querySelectorAll('button, a.btn, nav a, select, summary')].filter(e => { const r = e.getBoundingClientRect(); return r.width && !e.closest('.sr') && (r.height < 43.5 || r.width < 40) }).map(e => (e.getAttribute('aria-label') ?? e.textContent).slice(0, 30)))
    if (small.length) bad.push(`${r}: sasaran sentuh kecil ${small}`)
    const cut = await p.evaluate(() => [...document.querySelectorAll('.btn, .chip, h1:not(.sr), h2, h3, .tabs button')].filter(e => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline').map(e => e.textContent.slice(0, 30)))
    if (cut.length) bad.push(`${r}: teks terpotong ${cut}`)
    const c = await p.evaluate(contrast)
    if (c.length) bad.push(`${r}: kontras ${c}`)
    const links = await p.evaluate(() => [...document.querySelectorAll('a[href^="#/"]')].map(a => a.getAttribute('href').slice(2).split('/')[0]))
    const dead = links.filter(l => !['', 'belajar', 'kartu', 'latihan', 'sesi', 'tryout', 'ujian', 'hasil', 'jadwal', 'profil', 'bookmark', 'tentang'].includes(l))
    if (dead.length) bad.push(`${r}: tautan mati ${dead}`)
  }
  ok(!bad.length, bad.join('\n   '))
}

const only = process.argv[2], queue = Object.entries(tests).filter(([n]) => !only || new RegExp(only).test(n))
await Promise.all(Array.from({ length: 3 }, async () => {
  for (let t; (t = queue.shift());) {
    try { await t[1](); results.push([t[0]]) } catch (e) { results.push([t[0], e.message.split('\n').slice(0, 14).join('\n')]) }
  }
}))
await browser.close(); server.close()
for (const [n, e] of results) console.log(e ? `GAGAL  ${n}\n   ${e}` : `lulus  ${n}`)
console.log(`\n${results.filter(r => !r[1]).length} dari ${results.length} lulus. Error konsol: ${errors.length}`)
errors.slice(0, 10).forEach(e => console.log('  ', e))
process.exit(results.some(r => r[1]) || errors.length ? 1 : 0)
