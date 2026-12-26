import { createHash } from 'node:crypto'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import react from '@vitejs/plugin-react'
import { SITE } from './src/config/site'
import { defineConfig, type Plugin } from 'vite'

/** Menulis sw.js dengan daftar berkas dan nomor versi dari isi build. */
function serviceWorker(): Plugin {
  return {
    name: 'ruang-skd-sw',
    apply: 'build',
    generateBundle(_, bundle) {
      const pub = readdirSync('public').filter(f => !f.startsWith('.') && !f.endsWith('.txt'))
      const files = ['./', ...Object.keys(bundle).filter(f => f !== 'index.html' && !f.endsWith('.map')), ...pub]
      const h = createHash('sha256')
      for (const f of Object.keys(bundle).sort()) { const b = bundle[f]; h.update(f + (b.type === 'chunk' ? b.code : b.source)) }
      for (const f of pub) h.update(readFileSync(join('public', f)))
      const version = h.digest('hex').slice(0, 10)
      const src = readFileSync('src/sw.js', 'utf8').replace('__VERSION__', version).replace('__FILES__', JSON.stringify(files))
      this.emitFile({ type: 'asset', fileName: 'sw.js', source: src })
    },
  }
}

export default defineConfig({
  base: new URL(SITE).pathname,
  plugins: [react(), serviceWorker()],
  build: { target: 'es2022', chunkSizeWarningLimit: 700 },
})
