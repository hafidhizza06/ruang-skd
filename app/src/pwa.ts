import { useSyncExternalStore } from 'react'
import { toast } from './ui/toast'

interface InstallEvent extends Event { prompt: () => Promise<void> }
let install: InstallEvent | null = null
const subs = new Set<() => void>(), emit = () => subs.forEach(f => f())
export const useInstall = () => useSyncExternalStore(f => { subs.add(f); return () => { subs.delete(f) } }, () => install)
export const isInstalled = () => matchMedia('(display-mode: standalone)').matches

export function startPwa() {
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); install = e as InstallEvent; emit() })
  addEventListener('appinstalled', () => { install = null; emit() })
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return
  const sw = navigator.serviceWorker
  if (sw.controller) sw.addEventListener('controllerchange', () => location.reload(), { once: true })
  const offer = (w: ServiceWorker | null) => {
    if (w && sw.controller) toast('Versi baru Ruang SKD siap dipakai.', { sticky: true, action: { label: 'Muat ulang', run: () => w.postMessage('update') } })
  }
  addEventListener('load', async () => {
    const reg = await sw.register(import.meta.env.BASE_URL + 'sw.js', { updateViaCache: 'none' }).catch(() => null)
    if (!reg) return
    offer(reg.waiting)
    reg.addEventListener('updatefound', () => {
      const w = reg.installing
      w?.addEventListener('statechange', () => { if (w.state === 'installed') offer(w) })
    })
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') void reg.update().catch(() => {}) })
  })
}
