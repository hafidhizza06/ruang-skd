import { useEffect, useRef, useState } from 'react'
import { tutor } from '../tutor/structured'
import type { Intent, TutorReply } from '../tutor/types'
import type { Lesson, Question } from '../types'
import { Dialog, Jip, Rich } from './base'

const ASK: [Intent, string][] = [
  ['hint', 'Berikan petunjuk'], ['simple', 'Jelaskan lebih sederhana'], ['next', 'Tunjukkan langkah berikutnya'], ['why', 'Mengapa jawabanku salah?'],
  ['fast', 'Bagaimana cara tercepat?'], ['example', 'Berikan contoh lain'], ['repeat', 'Ulangi materi'], ['understood', 'Saya sudah paham'],
]
export function JipPanel({ question, lesson, answer, onClose }: { question?: Question; lesson?: Lesson; answer?: number; onClose: () => void }) {
  const [log, setLog] = useState<TutorReply[]>([]), lv = useRef({ hint: 0, step: 0 }), end = useRef<HTMLDivElement>(null)
  const ask = async (i: Intent) => {
    const r = await tutor.reply(i, { question, lesson, answer, hintLevel: lv.current.hint, stepLevel: lv.current.step })
    if (r.hintLevel) lv.current.hint = r.hintLevel
    if (r.stepLevel) lv.current.step = r.stepLevel
    setLog(l => [...l, r])
  }
  useEffect(() => { if (log.length) end.current?.scrollIntoView({ block: 'nearest' }) }, [log])
  const tried = answer !== undefined
  const items = ASK.filter(([i]) => i !== 'why' || !question || tried)
  return (
    <Dialog title="Diskusi dengan Jip" onClose={onClose} wide>
      <div className="say"><Jip /><div><p>{question ? (tried ? 'Bagian mana yang ingin kita bahas?' : 'Mau dibantu dari mana? Aku mulai dari petunjuk kecil dulu, jawabannya tetap kamu yang temukan.') : 'Bagian mana yang masih membingungkan?'}</p></div></div>
      <div aria-live="polite" className="stack">{log.map((r, i) => <div className="say" key={i}><Jip /><div className="stack s8"><h3>{r.title}</h3><Rich text={r.body} />{r.link && <a href={r.link.href} onClick={onClose}>{r.link.label}</a>}</div></div>)}</div>
      <div className="asks" ref={end}>{items.map(([i, l]) => <button key={i} onClick={() => ask(i)}>{l}</button>)}</div>
      <p className="small mute">Jip menjawab dari materi yang sudah disiapkan, bukan AI generatif.</p>
    </Dialog>
  )
}
