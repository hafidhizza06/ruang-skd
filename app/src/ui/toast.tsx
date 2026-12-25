import { useEffect, useSyncExternalStore } from 'react'

interface T { id: number; text: string; action?: { label: string; run: () => void }; sticky?: boolean }
let list: T[] = [], n = 0, party = 0
const subs = new Set<() => void>()
const emit = () => subs.forEach(f => f())
const sub = (f: () => void) => { subs.add(f); return () => { subs.delete(f) } }
export function toast(text: string, o: { action?: T['action']; sticky?: boolean } = {}) {
  const id = ++n
  list = [...list.slice(-2), { id, text, ...o }]
  emit()
  if (!o.sticky) setTimeout(() => drop(id), 4200)
}
const drop = (id: number) => { list = list.filter(t => t.id !== id); emit() }
export const celebrate = () => { party++; emit() }

const COLORS = ['#3B82F6', '#22D3EE', '#10B981', '#FBBF24', '#A855F7']
export function Toasts() {
  const xs = useSyncExternalStore(sub, () => list), p = useSyncExternalStore(sub, () => party)
  useEffect(() => { if (p) { const t = setTimeout(() => { party = 0; emit() }, 2200); return () => clearTimeout(t) } }, [p])
  return <>
    <div className="toasts" role="status" aria-live="polite">{xs.map(t => <div className="toast" key={t.id}><span>{t.text}</span>{t.action && <button onClick={() => { t.action!.run(); drop(t.id) }}>{t.action.label}</button>}</div>)}</div>
    {p > 0 && <div className="confetti" key={p} aria-hidden="true">{Array.from({ length: 36 }, (_, i) => <i key={i} style={{ left: `${(i * 37) % 100}%`, background: COLORS[i % 5], animationDelay: `${(i % 9) * 45}ms`, ['--dx' as string]: `${(i * 53) % 120 - 60}px`, ['--rot' as string]: `${(i * 97) % 720}deg` }} />)}</div>}
  </>
}
