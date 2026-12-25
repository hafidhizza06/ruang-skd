import { Bookmark, Check, CircleAlert, X, Zap } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { toggleBookmark } from '../actions'
import { TOPIC } from '../config/topics'
import { scoreOf } from '../engine/scoring'
import { useStore } from '../storage/store'
import type { Question } from '../types'
import { Fig, FigureView, Rich } from './base'

export const LETTERS = ['A', 'B', 'C', 'D', 'E']
export const DIFF = { easy: 'Mudah', medium: 'Sedang', hard: 'Sulit' }

export function QuestionText({ q }: { q: Question }) {
  return <div className="stack"><Rich className="q" text={q.question} />{q.figure && <FigureView f={q.figure} />}</div>
}

/** order: urutan tampil. value dan onPick selalu memakai indeks asli. */
export function Options({ q, order, value, onPick, reveal }: { q: Question; order: number[]; value?: number; onPick?: (i: number) => void; reveal?: boolean }) {
  const figs = q.options.some(o => o.fig)
  return (
    <div className={'opts' + (figs ? ' figs' : '')} role="group" aria-label="Pilihan jawaban">
      {order.map((i, k) => {
        const best = i === q.correctAnswer, mine = value === i, tkp = q.subject === 'TKP'
        const cls = reveal ? (best ? 'ok' : mine ? 'no' : '') : mine ? 'sel' : ''
        return (
          <button key={i} className={'opt ' + cls} aria-pressed={mine} disabled={reveal || !onPick} onClick={() => onPick?.(i)}>
            <b>{LETTERS[k]}</b>
            <span>{q.options[i].fig ? <Fig cell={q.options[i].fig!} /> : q.options[i].text}
              {reveal && (best || mine) && <span className="sr">{best ? ' (terbaik)' : ' (pilihanmu)'}</span>}</span>
            {reveal && (tkp ? <span className="chip num">{q.scores[i]} poin</span> : best ? <Check size={20} aria-hidden="true" /> : mine ? <X size={20} aria-hidden="true" /> : null)}
          </button>
        )
      })}
    </div>
  )
}

export function BookmarkButton({ id }: { id: string }) {
  const on = useStore(s => s.bookmarks.includes(id))
  return <button className={'icon' + (on ? ' on' : '')} aria-pressed={on} aria-label={on ? 'Hapus bookmark' : 'Simpan soal'} onClick={() => toggleBookmark(id)}><Bookmark size={22} fill={on ? 'currentColor' : 'none'} /></button>
}

/** focus: gulir ke penjelasan begitu jawaban diperiksa */
export function Explanation({ q, order, value, focus }: { q: Question; order: number[]; value?: number; focus?: boolean }) {
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => { if (focus) box.current?.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }) }, [focus])
  const s = scoreOf(q, value), blank = value === undefined || value < 0, tone = s === 5 ? '' : s > 0 ? ' mid' : ' no'
  return (
    <div className="stack">
      <div className={'why' + tone} ref={box}>
        <h3>{s === 5 ? <Check size={20} /> : <CircleAlert size={20} />}{blank ? 'Belum dijawab' : s === 5 ? (q.subject === 'TKP' ? 'Pilihan terbaik, 5 poin' : 'Benar') : s > 0 ? `Pilihanmu bernilai ${s} dari 5` : 'Belum tepat'}</h3>
        {!blank && s < 5 && <Rich text={q.optionExplanations[value!]} />}
        <Rich text={q.explanation} />
      </div>
      <div>
        {q.steps && q.steps.length > 0 && <details className="acc" open={s < 5}><summary>Langkah pengerjaan</summary><div><ol className="walk TIU">{q.steps.map((x, i) => <li key={i}><b>{i + 1}</b><Rich text={x} /></li>)}</ol></div></details>}
        <details className="acc"><summary>Mengapa pilihan lain kurang tepat</summary><div className="stack s8">{order.map((i, k) => i !== q.correctAnswer && <p key={i}><strong>{LETTERS[k]}.</strong> {q.optionExplanations[i]}</p>)}</div></details>
        {q.quickMethod && <details className="acc" open><summary><span className="row nowrap"><Zap size={18} />Cara cepat</span></summary><div><Rich text={q.quickMethod} /></div></details>}
      </div>
      {q.reference && <p className="small mute">Rujukan: {q.reference}</p>}
    </div>
  )
}
export const QuestionMeta = ({ q }: { q: Question }) => <div className={'row ' + q.subject}><span className="chip">{q.subject}</span><span className="small mute">{TOPIC[q.topic].name}, {DIFF[q.difficulty].toLowerCase()}</span></div>
