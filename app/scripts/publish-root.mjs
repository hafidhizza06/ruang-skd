// Salin hasil build ke akar repo. GitHub Pages menyajikan situs langsung dari akar branch main.
import { cpSync, existsSync, readdirSync, rmSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../../', import.meta.url)), dist = fileURLToPath(new URL('../dist/', import.meta.url))
if (!existsSync(dist + 'index.html') || !existsSync(root + 'app/package.json')) throw new Error('Jalankan npm run build lebih dulu.')
rmSync(root + 'assets', { recursive: true, force: true })
cpSync(dist, root, { recursive: true })
console.log('Tersalin ke akar repo:', readdirSync(dist).join(', '))
