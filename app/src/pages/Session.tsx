import { MessageCircle } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { answerSession, finishSession, startDue, startPractice, startReview } from '../actions'
import { XP } from '../config/gamification'
import { TOPIC } from '../config/topics'
import { getQuestions } from '../content'
import { nextLesson } from '../engine/progress'
import { losses } from '../engine/insight'
import { scoreOf } from '../engine/scoring'
import type { Session } from '../storage/state'
import { update, useStore } from '../storage/store'
import type { Question } from '../types'
import { Bar, Dialog, Empty, Jip, LoadError, pct, Skeleton, useAsync } from '../ui/base'
import { JipPanel } from '../ui/jip'
import { BookmarkButton, Explanation, Options, QuestionMeta, QuestionText } from '../ui/question'
import { CompareBars } from '../ui/charts'

export function SessionPage() {
  const x = useStore(s => s.session), { data, error, retry } = useAsync(async () => {
    const qs = await getQuestions(x?.ids ?? [])
    if (x && qs.length !== x.ids.length) throw new Error('Soal belum lengkap')
    return qs
  }, [x?.id])
  if (!x) return <div className="card"><Empty title="Belum ada latihan aktif" text="Pilih mode latihan untuk memulai."><a className="btn go" href="#/latihan">Pilih latihan</a></Empty></div>
  if (error) return <LoadError retry={retry} />
  if (!data || data[0]?.id !== x.ids[0]) return <div className="lesson stack"><Skeleton h={60} /><Skeleton h={360} /></div>
  return x.finishedAt ? <Done x={x} qs={data} /> : <Play key={x.id} x={x} qs={data} />
}

function Play({ x, qs }: { x: Session; qs: Question[] }) {
  const diag = x.kind === 'diagnostic', pos = Math.min(x.pos, qs.length - 1), q = qs[pos], ans = x.answers[q.id], shown = !diag && ans !== undefined
  const [sel, setSel] = useState<number | undefined>(), [jip, setJip] = useState(false), [stop, setStop] = useState(false), [left, setLeft] = useState(x.limit ?? 0), t0 = useRef(Date.now())
  const value = shown ? ans : sel ?? (diag ? ans : undefined)
  useEffect(() => { setSel(undefined); setJip(false); t0.current = Date.now(); setLeft(x.limit ?? 0) }, [pos, x.limit])
  useEffect(() => {
    if (!x.limit || shown) return
    const t = setInterval(() => {
      const l = Math.max(0, x.limit! - Math.floor((Date.now() - t0.current) / 1000))
      setLeft(l)
      if (!l) { clearInterval(t); answerSession(q, -1, x.limit! * 1000) }
    }, 250)
    return () => clearInterval(t)
  }, [x.limit, shown, q])
  const next = () => {
    if (diag && value !== undefined) update(s => { if (s.session) { s.session.answers[q.id] = value; s.session.ms[q.id] = (s.session.ms[q.id] ?? 0) + Date.now() - t0.current } })
    if (pos + 1 >= qs.length) finishSession(qs)
    else update(s => { if (s.session) s.session.pos = pos + 1 })
    scrollTo(0, 0)
  }
  const check = () => { if (sel !== undefined && !shown) answerSession(q, sel, Date.now() - t0.current) }
  return (
    <div className={'lesson stack ' + q.subject}>
      <div className="row between"><h1 style={{ fontSize: 22 }}>{x.title}</h1><button className="btn sm" onClick={() => setStop(true)}>Akhiri</button></div>
      <Bar value={(pos + (shown ? 1 : 0)) / qs.length} label="Progres latihan" />
      <section className="card stack page" key={q.id}>
        <div className="row between nowrap"><QuestionMeta q={q} />{!diag && <BookmarkButton id={q.id} />}</div>
        <div className="row between small mute num"><span>Soal {pos + 1} dari {qs.length}</span>{x.limit && !shown && <strong role="timer" style={{ color: left <= 10 ? 'var(--bad)' : 'var(--ink)', fontSize: 18 }}>{left} detik</strong>}</div>
        <QuestionText q={q} />
        <Options q={q} order={x.order[q.id]} value={value === -1 ? undefined : value} reveal={shown} onPick={setSel} />
        {shown && <div aria-live="polite" className="page stack"><Explanation focus q={q} order={x.order[q.id]} value={ans} />{scoreOf(q, ans) === 5 && <p className="small mute">+{XP.correct} XP, diberikan sekali per soal setiap hari.</p>}</div>}
      </section>
      <div className="dock">
        {!diag && <button className="btn" onClick={() => setJip(true)}><MessageCircle size={18} />{shown ? 'Diskusi dengan Jip' : 'Petunjuk'}</button>}
        {diag ? <button className="btn go" onClick={next}>{value === undefined ? (pos + 1 < qs.length ? 'Lewati, belum tahu' : 'Lihat hasil') : pos + 1 < qs.length ? 'Lanjut' : 'Lihat hasil'}</button>
          : shown ? <button className="btn go" onClick={next}>{pos + 1 < qs.length ? 'Lanjut' : 'Lihat hasil'}</button> : <button className="btn go" disabled={sel === undefined} onClick={check}>Periksa</button>}
      </div>
      {jip && <JipPanel question={q} answer={shown ? ans : undefined} onClose={() => setJip(false)} />}
      {stop && <Dialog title="Akhiri latihan?" onClose={() => setStop(false)}><p>{diag ? 'Hasil dihitung dari soal yang sudah kamu jawab.' : 'Jawaban yang sudah diperiksa tetap tersimpan.'}</p><div className="row"><button className="btn grow" onClick={() => setStop(false)}>Lanjutkan latihan</button><button className="btn go grow" onClick={() => finishSession(qs)}>Akhiri sekarang</button></div></Dialog>}
    </div>
  )
}

function Done({ x, qs }: { x: Session; qs: Question[] }) {
  const s = useStore(a => a), done = qs.filter(q => x.answers[q.id] !== undefined), got = done.reduce((a, q) => a + scoreOf(q, x.answers[q.id]), 0)
  const right = done.filter(q => scoreOf(q, x.answers[q.id]) === 5).length, wrong = done.filter(q => scoreOf(q, x.answers[q.id]) < 5).map(q => q.id)
  const topics: Record<string, [number, number]> = {}
  for (const q of done) { const t = (topics[q.topic] ??= [0, 0]); t[0] += scoreOf(q, x.answers[q.id]); t[1] += 5 }
  const weak = losses(topics).flatMap(l => l.topics).sort((a, b) => a.accuracy - b.accuracy).slice(0, 3), diag = x.kind === 'diagnostic', acc = done.length ? got / (done.length * 5) : 0
  const lesson = weak[0]?.id ?? nextLesson(s)
  return (
    <div className="lesson stack s24">
      <section className="hero"><div className="row nowrap" style={{ gap: 20 }}><Jip size={88} mood={acc >= .7 ? 'yay' : 'hi'} /><div><h1>{diag ? 'Diagnostik selesai' : acc >= .8 ? 'Kerja bagus!' : 'Latihan selesai'}</h1><p className="mute">{x.title}</p></div></div>
        <dl className="facts"><div><dt>Poin</dt><dd>{pct(acc)}</dd></div><div><dt>{qs.some(q => q.subject === 'TKP') ? 'Jawaban terbaik' : 'Benar'}</dt><dd>{right}/{done.length}</dd></div><div><dt>Rata-rata</dt><dd>{done.length ? Math.round(done.reduce((a, q) => a + (x.ms[q.id] ?? 0), 0) / done.length / 1000) : 0} dtk</dd></div></dl></section>
      {done.length > 0 && <section className="card stack"><h2>Hasil per materi</h2><CompareBars max={100} rows={Object.entries(topics).map(([t, [a, b]]) => ({ label: TOPIC[t].name, note: TOPIC[t].subject, value: Math.round(a / b * 100), cls: TOPIC[t].subject }))} /><p className="small mute">Angka adalah persentase poin.</p></section>}
      <section className="card stack">
        <h2>Langkah berikutnya</h2>
        <p>{weak.length ? `Dahulukan ${weak.map(w => TOPIC[w.id].name).join(', ')}. ${diag ? 'Rekomendasi dan jadwalmu sudah disesuaikan dengan hasil ini.' : 'Baca ulang materinya, lalu coba variasi soal lain.'}` : done.length ? 'Tidak ada kesalahan di sesi ini. Naikkan tingkat kesulitan atau coba materi lain.' : 'Belum ada soal yang dijawab.'}</p>
        {lesson && <a className="btn go" href={'#/belajar/' + lesson}>Pelajari {TOPIC[lesson].name}</a>}
        {wrong.length > 0 && <button className="btn" onClick={() => startReview(wrong, 20, 'Ulangi yang belum tepat')}>Ulangi {wrong.length} soal yang belum tepat</button>}
        {x.mode === 'review' ? <button className="btn" onClick={() => startDue()}>Lanjut mengulang</button> : <button className="btn" onClick={() => startPractice({ n: 10 })}>Latihan cepat 10 soal</button>}
        {diag && !s.plan && <a className="btn" href="#/jadwal">Buat jadwal belajar</a>}
      </section>
      {done.length > 0 && <section className="card"><h2>Pembahasan</h2>{done.map((q, i) => <details className="acc" key={q.id}><summary><span className="grow">{i + 1}. {TOPIC[q.topic].name}</span><span className="chip num">{scoreOf(q, x.answers[q.id])} poin</span></summary><div className="stack"><QuestionText q={q} /><Options q={q} order={x.order[q.id]} value={x.answers[q.id]} reveal /><Explanation q={q} order={x.order[q.id]} value={x.answers[q.id]} /></div></details>)}</section>}
    </div>
  )
}
