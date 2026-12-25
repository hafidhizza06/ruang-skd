import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { X } from 'lucide-react'
import type { Cell, Figure, Shape } from '../types'
import { describe } from '../content/generators/util'

/** Teks dengan penanda **tebal** menjadi sorotan. */
export function Rich({ text, className }: { text: string; className?: string }) {
  return <p className={className} style={{ whiteSpace: 'pre-line' }}>{text.split(/(\*\*.+?\*\*|\*[^*\s][^*]*\*)/g).map((t, i) =>
    t.startsWith('**') ? <mark key={i}>{t.slice(2, -2)}</mark> : /^\*.+\*$/.test(t) ? <em key={i}>{t.slice(1, -1)}</em> : t)}</p>
}

export const Bar = ({ value, label }: { value: number; label: string }) => (
  <div className="bar" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(value * 100)}><i style={{ width: `${Math.min(100, Math.max(0, value * 100))}%` }} /></div>
)

/** Logo: tiga gerbang untuk tiga materi */
export const Logo = ({ size = 32 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
    <path d="M3 28V16a13 13 0 0 1 26 0v12" stroke="#3B82F6" strokeWidth="3.4" strokeLinecap="round" />
    <path d="M9 28V16a7 7 0 0 1 14 0v12" stroke="#22D3EE" strokeWidth="3.4" strokeLinecap="round" />
    <path d="M16 28V17" stroke="#FBBF24" strokeWidth="3.4" strokeLinecap="round" />
  </svg>
)

/** Simbol pintu pada denah arsitektur. Pintu terbuka mengikuti progres. */
export function Door({ value, size = 56 }: { value: number; size?: number }) {
  const v = Math.min(1, Math.max(0, value)), a = v * Math.PI / 2, R = 34, x = 9 + R * Math.cos(a), y = 47 - R * Math.sin(a)
  return (
    <svg className="door" width={size} height={size} viewBox="0 0 56 56" fill="none" role="img" aria-label={`Progres ${Math.round(v * 100)} persen`}>
      <path d={`M43 47A${R} ${R} 0 0 0 9 13`} stroke="var(--line)" strokeWidth="2" />
      {v > 0 && <path d={`M43 47A${R} ${R} 0 0 0 ${x} ${y}`} stroke="var(--c)" strokeWidth="3" />}
      {v > 0 && <path d={`M9 47L43 47A${R} ${R} 0 0 0 ${x} ${y}Z`} fill="var(--c)" opacity=".16" />}
      <path d="M0 47h9M43 47h13" stroke="var(--ink)" strokeWidth="4" />
      <path d={`M9 47L${x} ${y}`} stroke="var(--ci)" strokeWidth="3.5" strokeLinecap="round" />
    </svg>
  )
}

/** Jip, teman belajar */
export const Jip = ({ size = 40, mood = 'hi' }: { size?: number; mood?: 'hi' | 'yay' }) => (
  <svg width={size} height={size} viewBox="0 0 80 80" fill="none" aria-hidden="true">
    <path d="M14 72V40a26 26 0 0 1 52 0v32Z" fill="#3B82F6" />
    <path d="M22 72V44a18 18 0 0 1 36 0v28Z" fill="#EAF6FF" />
    <circle cx="32" cy="44" r="4.4" fill="#0F172A" /><circle cx="48" cy="44" r="4.4" fill="#0F172A" />
    <circle cx="33.6" cy="42.4" r="1.4" fill="#fff" /><circle cx="49.6" cy="42.4" r="1.4" fill="#fff" />
    <path d={mood === 'yay' ? 'M33 53q7 9 14 0Z' : 'M35 54q5 4 10 0'} stroke="#0F172A" strokeWidth="2.6" strokeLinecap="round" fill={mood === 'yay' ? '#F87171' : 'none'} />
    <path d="M12 22 40 10l28 12-28 12Z" fill="#0F172A" stroke="#22D3EE" strokeWidth="2" strokeLinejoin="round" />
    <path d="M62 25v13" stroke="#FBBF24" strokeWidth="3" strokeLinecap="round" /><circle cx="62" cy="41" r="3.4" fill="#FBBF24" />
  </svg>
)

const poly = (n: number, r: number, off = -90) => Array.from({ length: n }, (_, i) => { const a = (off + i * 360 / n) * Math.PI / 180; return `${(r * Math.cos(a)).toFixed(2)},${(r * Math.sin(a)).toFixed(2)}` }).join(' ')
function ShapeEl({ s, hatch }: { s: Shape; hatch: string }) {
  const r = s.r ?? 26, f = s.fill ?? 0, fill = f === 1 ? 'currentColor' : f === 2 ? `url(#${hatch})` : 'none'
  const p = { fill, stroke: 'currentColor', strokeWidth: r < 16 ? 3 : 4, strokeLinejoin: 'round' as const }
  const q = r * .88
  const el = {
    circle: <circle r={r} {...p} />, square: <rect x={-q} y={-q} width={2 * q} height={2 * q} {...p} />,
    triangle: <polygon points={poly(3, r * 1.12)} transform={`translate(0 ${r * .18})`} {...p} />, diamond: <polygon points={poly(4, r * 1.12)} {...p} />,
    pentagon: <polygon points={poly(5, r * 1.05)} {...p} />, hexagon: <polygon points={poly(6, r)} {...p} />,
    star: <polygon points={Array.from({ length: 10 }, (_, i) => { const a = (-90 + i * 36) * Math.PI / 180, k = i % 2 ? r * .48 : r * 1.12; return `${k * Math.cos(a)},${k * Math.sin(a)}` }).join(' ')} {...p} />,
    arrow: <polygon points={[[0, -1.1], [.8, -.15], [.32, -.15], [.32, 1.05], [-.32, 1.05], [-.32, -.15], [-.8, -.15]].map(([x, y]) => `${x * r},${y * r}`).join(' ')} {...p} />,
    line: <path d={`M0 ${-r}V${r}`} {...p} />,
    flag: <><path d={`M${-r * .5} ${-r}V${r * 1.1}`} {...p} fill="none" /><polygon points={`${-r * .5},${-r} ${r * .8},${-r * .5} ${-r * .5},0`} {...p} /></>,
    ell: <polygon points={[[-.7, -1.1], [-.05, -1.1], [-.05, .45], [.85, .45], [.85, 1.05], [-.7, 1.05]].map(([x, y]) => `${x * r},${y * r}`).join(' ')} {...p} />,
  }[s.s]
  return <g transform={`translate(${s.x ?? 50} ${s.y ?? 50}) rotate(${s.rot ?? 0}) scale(${s.flip ? -1 : 1} 1)`}>{el}</g>
}
let uid = 0
export function Fig({ cell }: { cell: Shape[] }) {
  const [id] = useState(() => 'h' + ++uid)
  return (
    <svg className="fig" viewBox="0 0 100 100" role="img" aria-label={describe(cell)}>
      <defs><pattern id={id} width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V8" stroke="currentColor" strokeWidth="4" /></pattern></defs>
      {cell.map((s, i) => <ShapeEl key={i} s={s} hatch={id} />)}
    </svg>
  )
}
const CellBox = ({ c }: { c: Cell }) => c ? <div className="cell"><Fig cell={c} /></div> : <div className="cell ask" role="img" aria-label="Gambar yang dicari">?</div>
export function FigureView({ f }: { f: Figure }) {
  if (f.layout === 'matrix') return <div className="figmat">{f.cells.map((c, i) => <CellBox key={i} c={c} />)}</div>
  const sign = f.layout === 'analogy' ? ['→', 'seperti', '→'] : []
  return <div className="figrow">{f.cells.flatMap((c, i) => [<CellBox key={i} c={c} />, sign[i] && <span key={'s' + i} className="mute small" style={sign[i] === 'seperti' ? { flexBasis: '100%', height: 0 } : { fontWeight: 800, fontSize: 20 }}>{sign[i] === 'seperti' ? '' : sign[i]}</span>])}</div>
}

export function Dialog({ title, onClose, children, wide }: { title: ReactNode; onClose: () => void; children: ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => { const d = ref.current!; if (!d.open) d.showModal(); return () => d.close() }, [])
  return (
    <dialog ref={ref} className={wide ? 'wide' : ''} onCancel={e => { e.preventDefault(); onClose() }} onClick={e => { if (e.target === ref.current) onClose() }}>
      <div className="dlg-h"><h2>{title}</h2><button className="icon" onClick={onClose} aria-label="Tutup"><X size={22} /></button></div>
      <div className="dlg-b">{children}</div>
    </dialog>
  )
}

export const Skeleton = ({ h = 160 }: { h?: number }) => <div className="skeleton" style={{ height: h }} role="status"><span className="sr">Memuat</span></div>
export const Empty = ({ title, text, children }: { title: string; text: string; children?: ReactNode }) => (
  <div className="empty"><Jip size={72} /><h3>{title}</h3><p className="mute" style={{ maxWidth: '44ch' }}>{text}</p>{children}</div>
)
export function Seg<T extends string | number>({ name, value, items, onChange }: { name: string; value: T | null; items: [T, string][]; onChange: (v: T) => void }) {
  return <div className="seg">{items.map(([v, l]) => <label key={v}><input type="radio" name={name} checked={v === value} onChange={() => onChange(v)} /><span>{l}</span></label>)}</div>
}
export const css = (o: Record<string, string | number>) => o as CSSProperties

export const mins = (sec: number) => { const m = Math.round(sec / 60); return m >= 60 ? `${Math.floor(m / 60)} j ${m % 60} m` : `${m} mnt` }
export const tanggal = (d: string | Date, o: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' }) => (typeof d === 'string' ? new Date(d + 'T12:00') : d).toLocaleDateString('id-ID', o)
export const pct = (x: number) => Math.round(x * 100) + '%'

/** Ambil data asinkron dengan status muat dan gagal */
export function useAsync<T>(f: () => Promise<T>, deps: unknown[]): { data?: T; error?: boolean; retry: () => void } {
  const [s, set] = useState<{ data?: T; error?: boolean }>({}), [n, setN] = useState(0)
  useEffect(() => {
    let live = true
    set({})
    f().then(data => { if (live) set({ data }) }, () => { if (live) set({ error: true }) })
    return () => { live = false }
    // eslint-disable-next-line
  }, [...deps, n])
  return { ...s, retry: () => setN(x => x + 1) }
}
export const LoadError = ({ retry }: { retry: () => void }) => <div className="card"><Empty title="Konten belum bisa dimuat" text="Periksa koneksi internetmu, lalu coba lagi. Datamu tetap aman."><button className="btn go" onClick={retry}>Coba lagi</button></Empty></div>
