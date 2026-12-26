// Uji pindah alamat: aplikasi lama, pengalih, lalu aplikasi baru. OLD=<folder rilis lama> node e2e/pindah.mjs
import { createRequire } from 'node:module'
import { cpSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import { extname, join } from 'node:path'

const { chromium } = createRequire(import.meta.url)('playwright')
const NEW = 'https://lawliette-space.github.io/ruangskd/', T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' }
const serve = (dir, port) => new Promise(f => { const s = createServer((q, r) => { const p = new URL(q.url, 'http://x').pathname.replace(/^\/[^/]+\//, '/'); try { let b = readFileSync(join(dir, p === '/' ? 'index.html' : p)); if (extname(p) === '' || p.endsWith('/')) b = b.toString().replaceAll(NEW, 'http://localhost:5202/ruangskd/'); r.writeHead(200, { 'content-type': T[extname(p)] ?? 'text/html' }).end(b) } catch { r.writeHead(404).end() } }).listen(port, () => f(s)) })
const old = mkdtempSync(join(tmpdir(), 'lama-'))
cpSync(process.env.OLD, old, { recursive: true })
const servers = [await serve(old, 5201), await serve('dist', 5202)], b = await chromium.launch(), c = await b.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' }), p = await c.newPage(), errors = []
p.setDefaultTimeout(6000); p.on('pageerror', e => errors.push(String(e)))
const ok = (x, m) => { if (!x) throw new Error(m); console.log('lulus ', m) }, get = k => p.evaluate(k => localStorage.getItem(k), k), OLD = 'http://localhost:5201/ruang-skd/'
await p.goto(OLD); await p.getByRole('button', { name: 'Lewati' }).click()
await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForTimeout(800); await p.reload()
await p.evaluate(() => { location.hash = '#/latihan' }); await p.getByRole('button', { name: 'Mulai 10 soal' }).click(); await p.locator('.opt').first().click(); await p.getByRole('button', { name: 'Periksa' }).click()
await p.evaluate(() => { location.hash = '#/tryout' }); await p.getByRole('button', { name: 'Kerjakan Paket 1' }).click(); await p.getByRole('checkbox').check(); await p.getByRole('button', { name: 'Mulai sekarang' }).click(); await p.locator('.opt').first().click()
await p.evaluate(() => { location.hash = '#/' }); await p.waitForTimeout(300)
const s0 = JSON.parse(await get('ruangskd:v2')), e0 = JSON.parse(await get('ruangskd:exam'))
rmSync(old, { recursive: true }); cpSync('../pengalih', old, { recursive: true }); cpSync('public/icon.svg', join(old, 'icon.svg'))
await p.reload(); await p.getByText('Versi baru').waitFor(); await p.getByRole('button', { name: 'Muat ulang' }).click()
await p.getByRole('heading', { name: 'Ruang SKD pindah alamat' }).waitFor(); ok(true, 'aplikasi lama berganti menjadi pengalih')
await p.getByRole('button', { name: 'Pindahkan progres dan lanjut' }).click()
await p.getByRole('button', { name: 'Pindahkan progres' }).click(); await p.getByText('Try out masih berjalan').waitFor()
const s1 = JSON.parse(await get('ruangskd:v2')), e1 = JSON.parse(await get('ruangskd:exam'))
ok(JSON.stringify(s1.stats) === JSON.stringify(s0.stats) && s1.xp === s0.xp && s1.profile.onboarded, 'progres sama persis')
ok(e1.end === e0.end && JSON.stringify(e1.answers) === JSON.stringify(e0.answers), 'try out berjalan ikut pindah')
ok(!p.url().includes('pindah'), 'data tidak tertinggal di alamat')
await p.goto(OLD); ok(await get('ruangskd:v2'), 'data lama tidak dihapus')
await p.goto('http://localhost:5202/ruangskd/#/pindah/rusak'); await p.getByText('Progres gagal dibaca').waitFor(); ok(true, 'kode rusak ditolak')
const q = await (await b.newContext()).newPage(); await q.goto(OLD + '#/tentang'); await q.waitForURL('http://localhost:5202/ruangskd/#/tentang'); ok(true, 'pengunjung baru langsung dialihkan')
const v1 = await (await b.newContext()).newPage(); await v1.addInitScript(() => { if (location.port === '5201') localStorage.setItem('skdHist', JSON.stringify(['1/12/2026 · Simulasi 01 · 400/550 · TWK 100 · TIU 120 · TKP 180'])) }); await v1.goto(OLD); await v1.click('#pindah'); await v1.getByText('1 try out').waitFor(); ok(true, 'riwayat versi 1 ikut pindah')
ok(!errors.length, 'tanpa error halaman ' + errors); await b.close(); servers.forEach(s => s.close()); rmSync(old, { recursive: true, force: true })
