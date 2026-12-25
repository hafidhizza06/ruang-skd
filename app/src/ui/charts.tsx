import { useState } from 'react'
import { MAX_SCORE, maxOf } from '../config/exam'
import { SUBJECTS } from '../config/topics'
import { addDays, today, type State } from '../storage/state'
import type { Subject } from '../types'
import { css, mins, tanggal } from './base'

/** Tiga gerbang: tiap lengkung mewakili satu materi dan terisi sesuai skornya. */
export function ArchGauge({ sections, total, target, caption }: { sections: Record<Subject, number> | null; total: number | null; target: number; caption: string }) {
  const R = [118, 94, 70], C = ['#3B82F6', '#C084FC', '#34D399']
  const d = (r: number) => `M${150 - r} 190V${150}a${r} ${r} 0 0 1 ${2 * r} 0v40`
  return (
    <figure>
      <svg viewBox="0 0 300 200" width="100%" style={{ maxWidth: 360, display: 'block', margin: '0 auto' }} role="img" aria-label={total === null ? 'Belum ada skor try out' : `Skor ${total} dari ${MAX_SCORE}, target ${target}. ${SUBJECTS.map(s => `${s} ${sections![s]} dari ${maxOf(s)}`).join(', ')}`}>
        {SUBJECTS.map((s, i) => { const v = sections ? sections[s] / maxOf(s) : 0; return <g key={s} fill="none" strokeWidth="14">
          <path d={d(R[i])} stroke="#273650" />
          {v > 0 && <path d={d(R[i])} stroke={C[i]} pathLength={100} strokeDasharray={`${v * 100} 100`} style={{ transition: 'stroke-dasharray .6s var(--ease)' }} />}
        </g> })}
        <text x="150" y="152" textAnchor="middle" fill="#fff" fontSize="42" fontWeight="800" style={{ letterSpacing: '-.03em' }}>{total ?? '–'}</text>
        <text x="150" y="176" textAnchor="middle" fill="#B4C1D8" fontSize="14" fontWeight="600">dari {MAX_SCORE}</text>
      </svg>
      <figcaption className="small" style={{ textAlign: 'center', display: 'grid', gap: 6 }}>
        <span className="row" style={{ justifyContent: 'center', gap: 14 }}>{SUBJECTS.map((s, i) => <span key={s} className="row nowrap num" style={{ gap: 6 }}><i style={{ width: 10, height: 10, borderRadius: 3, background: C[i] }} />{s} <b>{sections ? sections[s] : '–'}</b></span>)}</span>
        <span className="mute">{caption}</span>
      </figcaption>
    </figure>
  )
}

export function WeekChart({ s }: { s: State }) {
  const days = Array.from({ length: 7 }, (_, i) => addDays(today(), i - 6)), [sel, setSel] = useState(today())
  const v = days.map(d => s.days[d]?.answered ?? 0), max = Math.max(...v, 10), top = Math.max(...v), cur = s.days[sel]
  return (
    <div className="stack">
      <div className="week">{days.map((d, i) => (
        <button key={d} aria-pressed={sel === d} onClick={() => setSel(d)} onPointerEnter={() => setSel(d)} onFocus={() => setSel(d)} aria-label={`${tanggal(d, { weekday: 'long', day: 'numeric', month: 'long' })}: ${v[i]} soal`}>
          <b>{v[i] && (v[i] === top || d === sel) ? v[i] : ''}</b>
          <span className={'col' + (v[i] ? '' : ' zero')} style={{ height: `${v[i] / max * 100}%` }} />
          <small>{d === today() ? 'Hari ini' : tanggal(d, { weekday: 'short' })}</small>
        </button>
      ))}</div>
      <p className="small mute num" aria-live="polite">{tanggal(sel, { weekday: 'long', day: 'numeric', month: 'long' })}: {cur && (cur.answered || cur.sec || cur.lessons.length) ? `${cur.answered} soal, ${cur.correct} benar, ${mins(cur.sec)}, ${cur.lessons.length} materi, ${cur.xp} XP` : 'belum ada aktivitas'}.</p>
    </div>
  )
}

export const CompareBars = ({ rows, max, line }: { rows: { label: string; value: number; cls?: string; note?: string }[]; max: number; line?: { value: number; label: string } }) => (
  <div className="cmp">
    {line && <p className="small mute">Garis putus-putus: {line.label} <b className="num">{line.value}</b></p>}
    {rows.map(r => <div key={r.label} className={r.cls} title={`${r.label}: ${r.value} dari ${max}`}>
      <div className="row between small"><span>{r.label}{r.note && <span className="mute"> · {r.note}</span>}</span><b className="num">{r.value}</b></div>
      <div className="track"><i style={css({ width: `${Math.min(100, r.value / max * 100)}%` })} />{line && <u style={{ left: `${line.value / max * 100}%` }} />}</div>
    </div>)}
  </div>
)
