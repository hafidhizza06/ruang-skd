import { useSyncExternalStore } from 'react'
import { toast } from './ui/toast'

interface InstallEvent extends Event { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> }
let install: InstallEvent | null = null
const subs = new Set<() => void>(), emit = () => subs.forEach(f => f())
export const useInstall = () => useSyncExternalStore(f => { subs.add(f); return () => { subs.delete(f) } }, () => install)
export const isInstalled = () => matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true
/** Dialog peramban hanya bisa dipakai sekali, jadi peristiwanya dibuang setelah dipanggil */
export async function promptInstall() {
  const e = install
  if (!e) return
  await e.prompt()
  await e.userChoice
  install = null
  emit()
}
export function deviceKind(): 'android' | 'ios' | 'inapp' | 'desktop' {
  const ua = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)
  if (/FBAN|FBAV|Instagram|Line\/|TikTok|musical_ly|; wv\)/i.test(ua)) return 'inapp'
  return ios ? 'ios' : /Android/.test(ua) ? 'android' : 'desktop'
}

export function startPwa() {
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); install = e as InstallEvent; emit() })
  addEventListener('appinstalled', () => { install = null; emit(); toast('Ruang SKD terpasang di perangkat ini.') })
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
