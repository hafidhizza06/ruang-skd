import { ArrowLeft } from 'lucide-react'
import { useMemo, useState } from 'react'
import { SUBJECTS, TOPIC } from '../config/topics'
import { loadLessons } from '../content'
import { INTERVALS } from '../engine/progress'
import { shuffle } from '../engine/session'
import { addDays, today } from '../storage/state'
import { getState, update, useStore } from '../storage/store'
import type { Subject } from '../types'
import { Empty, LoadError, Seg, Skeleton, useAsync } from '../ui/base'
import { FlipCard } from './Lesson'

export function Cards() {
  const { data, error, retry } = useAsync(loadLessons, [])
  return <div className="lesson stack s24">
    <div><a className="row nowrap" style={{ minHeight: 44 }} href="#/belajar"><ArrowLeft size={20} />Kelas privat</a><h1>Flashcard</h1><p className="mute">Kartu yang belum kamu hafal muncul lagi besok. Yang sudah hafal muncul makin jarang.</p></div>
    {error ? <LoadError retry={retry} /> : !data ? <Skeleton h={320} /> : <Deck all={data.flatMap(l => l.flashcards.map((c, i) => ({ ...c, id: `${l.topic}:${i}`, topic: l.topic })))} />}
  </div>
}
type Card = { id: string; topic: string; front: string; back: string }
function Deck({ all }: { all: Card[] }) {
  const [sub, setSub] = useState<Subject | 'semua'>('semua'), [round, setRound] = useState(0), [i, setI] = useState(0), [f, setF] = useState(false), cards = useStore(s => s.cards)
  const deck = useMemo(() => {
    const seen = getState().cards, pool = all.filter(c => sub === 'semua' || TOPIC[c.topic].subject === sub)
    const due = pool.filter(c => seen[c.id] && seen[c.id].due <= today()), fresh = pool.filter(c => !seen[c.id])
    return [...shuffle(due), ...shuffle(fresh)].slice(0, 15)
    // eslint-disable-next-line
  }, [all, sub, round])
  const c = deck[i], known = all.filter(x => (cards[x.id]?.box ?? 0) >= 2).length
  const rate = (ok: boolean) => {
    update(s => { const box = ok ? Math.min((s.cards[c.id]?.box ?? 0) + 1, 5) : 0; s.cards[c.id] = { box, due: addDays(today(), ok ? INTERVALS[box - 1] : 1) } })
    setF(false); setI(i + 1)
  }
  return <div className="stack">
    <Seg name="kartu" value={sub} items={[['semua', 'Semua'], ...SUBJECTS.map(k => [k, k] as [Subject, string])]} onChange={v => { setSub(v); setI(0); setF(false) }} />
    {c ? <div className={'stack ' + TOPIC[c.topic].subject}>
      <div className="row between small"><span className="chip">{TOPIC[c.topic].name}</span><span className="mute num">{i + 1} dari {deck.length}</span></div>
      <FlipCard key={c.id} front={c.front} back={c.back} flipped={f} onFlip={() => setF(!f)} />
      {f ? <div className="g2" style={{ gridTemplateColumns: '1fr 1fr', gap: 8 }}><button className="btn" onClick={() => rate(false)}>Belum hafal</button><button className="btn go" onClick={() => rate(true)}>Sudah hafal</button></div> : <button className="btn go" onClick={() => setF(true)}>Lihat jawaban</button>}
    </div> : <div className="card"><Empty title={deck.length ? 'Putaran selesai' : 'Tidak ada kartu untuk hari ini'} text={deck.length ? 'Kartu yang belum hafal akan muncul lagi besok.' : 'Semua kartu pilihan ini sudah terjadwal untuk hari lain.'}>{deck.length > 0 && <button className="btn go" onClick={() => { setRound(round + 1); setI(0) }}>Putaran baru</button>}</Empty></div>}
    <p className="small mute num">{known} dari {all.length} kartu sudah kamu ingat dengan baik.</p>
  </div>
}
