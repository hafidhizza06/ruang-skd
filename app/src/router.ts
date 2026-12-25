import { useSyncExternalStore } from 'react'

/** Hash routing: halaman dalam tetap aman saat dimuat ulang di GitHub Pages. */
const get = () => location.hash.replace(/^#\/?/, '')
const sub = (f: () => void) => { addEventListener('hashchange', f); return () => removeEventListener('hashchange', f) }
export const useRoute = () => useSyncExternalStore(sub, get).split('?')[0].split('/')
export const go = (path: string) => { location.hash = '#/' + path }
export const swap = (path: string) => { history.replaceState(null, '', '#/' + path); dispatchEvent(new HashChangeEvent('hashchange')) }
