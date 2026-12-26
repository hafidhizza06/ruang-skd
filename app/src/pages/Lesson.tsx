import { ArrowLeft, Check, MessageCircle, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { act, startPractice } from '../actions'
import { XP } from '../config/gamification'
import { TOPIC } from '../config/topics'
import { getQuestions, loadBank, loadLesson } from '../content'
import { completeLesson, nextLesson, recordAnswer } from '../engine/progress'
import { pick, shuffle } from '../engine/session'
import { go } from '../router'
import { getState, update, useStore } from '../storage/store'
import type { Lesson, Question, Visual } from '../types'
import { css, Fig, Jip, LoadError, pct, Rich, Skeleton, useAsync } from '../ui/base'
import { JipPanel } from '../ui/jip'
import { BookmarkButton, Explanation, Options, QuestionText } from '../ui/question'

export const PARTS = ['Tujuan belajar', 'Konsep', 'Rumus dan prinsip', 'Contoh soal', 'Pembahasan bertahap', 'Trik cepat', 'Kesalahan umum', 'Latihan terbimbing', 'Mini quiz', 'Evaluasi']
const GUIDED = 2, QUIZ = 5

export function LessonPage({ topic }: { topic: string }) {
  const t = TOPIC[topic]
  const { data, error, retry } = useAsync(async () => {
    if (!t) return null
    const lesson = (await loadLesson(topic))!, bank = (await loadBank('belajar')).filter(q => q.topic === topic)
    const easy = [...bank].sort((a, b) => 'emh'.indexOf(a.difficulty[0]) - 'emh'.indexOf(b.difficulty[0]))
    const guided = pick(easy.slice(0, Math.max(4, Math.floor(bank.length / 3))), GUIDED, getState().stats)
    const quiz = pick(bank.filter(q => !guided.includes(q)), QUIZ, getState().stats)
    const from = lesson.example.from ? (await getQuestions([lesson.example.from]))[0] : undefined
    return { lesson, guided, quiz, from }
  }, [topic])
  if (!t) return <div className="card stack"><h1>Materi tidak ditemukan</h1><a className="btn go" href="#/belajar">Lihat semua materi</a></div>
  if (error) return <LoadError retry={retry} />
  if (!data) return <div className="lesson stack"><Skeleton h={80} /><Skeleton h={320} /></div>
  return <Player {...data} topic={topic} lesson={data.lesson} />
}

function Player({ topic, lesson: l, guided, quiz, from }: { topic: string; lesson: Lesson; guided: Question[]; quiz: Question[]; from?: Question }) {
  const t = TOPIC[topic], saved = useStore(s => s.lessons[topic]), [step, setStep] = useState(() => { const x = saved?.done ? 0 : saved?.step ?? 0; return Math.min(x, 8) })
  const [jip, setJip] = useState(false), [ok, setOk] = useState(true), [result, setResult] = useState<number | null>(null), top = useRef<HTMLHeadingElement>(null)
  const move = (n: number) => { setStep(n); setOk(n !== 4); if (n < 9) update(s => { const x = (s.lessons[topic] ??= { step: 0, done: null, quiz: null, review: null }); x.step = Math.max(x.step, n) }); scrollTo(0, 0); top.current?.focus({ preventScroll: true }) }
  const finish = (score: number) => {
    act(s => { completeLesson(s, topic, score) })
    setResult(score); move(9)
  }
  const locked = step === 7 || step === 8
  return (
    <div className={'lesson stack s24 ' + t.subject}>
      <header className="stack s8">
        <div className="row between nowrap"><a className="row nowrap" style={{ minHeight: 44 }} href="#/belajar"><ArrowLeft size={20} />Semua materi</a><button className="btn sm" onClick={() => setJip(true)}><MessageCircle size={18} />Tanya Jip</button></div>
        <p className="mute">{t.subject}, {t.group}</p><h1>{t.name}</h1>
        <div className="steps" role="progressbar" aria-label="Progres materi" aria-valuemin={1} aria-valuemax={10} aria-valuenow={step + 1}>{PARTS.map((_, i) => <i key={i} className={i <= step ? 'on' : ''} />)}</div>
      </header>
      <section className="card stack page" key={step}>
        <div><h2 ref={top} tabIndex={-1} style={{ outline: 'none' }}>{PARTS[step]}</h2><p className="small mute num">Bagian {step + 1} dari 10</p></div>
        {step === 0 && <><p>Setelah materi ini, kamu bisa:</p><ul className="walk">{l.goals.map((g, i) => <li key={i}><b><Check size={16} /></b><Rich text={g} /></li>)}</ul><p className="small mute">Sekitar {l.minutes} menit. Progres tersimpan di setiap bagian.</p></>}
        {step === 1 && <><Rich className="read" text={l.concepts[0].text} />{l.visual && <VisualView v={l.visual} />}<div>{l.concepts.slice(1).map((c, i) => <details className="acc" key={i} open={i === 0}><summary>{c.title}</summary><div><Rich className="read" text={c.text} /></div></details>)}</div></>}
        {step === 2 && l.formulas.map((f, i) => <div className="formula" key={i}><h3>{f.title}</h3><Rich text={f.text} /></div>)}
        {step === 3 && <Example l={l} from={from} />}
        {step === 4 && <Walk key={topic} l={l} from={from} onDone={setOk} />}
        {step === 5 && <><ul className="stack">{l.tricks.map((x, i) => <li key={i} className="note"><Rich text={x} /></li>)}</ul><h3>Kartu ingatan</h3><Flips items={l.flashcards} /></>}
        {step === 6 && <><ul className="walk">{l.mistakes.map((x, i) => <li key={i}><b><X size={16} /></b><Rich text={x} /></li>)}</ul><h3>Cek pemahaman</h3><Checkpoint l={l} /></>}
        {step === 7 && <Quiz key="g" qs={guided} guided done={() => move(8)} />}
        {step === 8 && <Quiz key="q" qs={quiz} done={finish} />}
        {step === 9 && <Evaluate topic={topic} score={result ?? saved?.quiz ?? 0} back={() => move(1)} />}
      </section>
      {!locked && step < 9 && <div className="dock">{step > 0 && <button className="btn" onClick={() => move(step - 1)}>Kembali</button>}<button className="btn go" disabled={!ok && step === 4} onClick={() => move(step + 1)}>{step === 6 ? 'Mulai latihan terbimbing' : 'Lanjut'}</button></div>}
      {jip && <JipPanel lesson={l} onClose={() => setJip(false)} />}
    </div>
  )
}

function Example({ l, from }: { l: Lesson; from?: Question }) {
  return <><p className="mute">Coba kerjakan sendiri dulu. Pembahasannya ada di bagian berikutnya.</p>{from ? <><QuestionText q={from} /><Options q={from} order={[0, 1, 2, 3, 4]} /></> : <Rich className="q" text={l.example.question} />}</>
}
function Walk({ l, from, onDone }: { l: Lesson; from?: Question; onDone: (b: boolean) => void }) {
  const steps = from?.steps?.length ? from.steps : l.example.steps, [n, setN] = useState(1), all = n > steps.length
  useEffect(() => { onDone(all) }, [all, onDone])
  return <>
    <details className="acc"><summary>Lihat soalnya lagi</summary><div>{from ? <div className="stack"><QuestionText q={from} /><Options q={from} order={[0, 1, 2, 3, 4]} value={all ? from.correctAnswer : undefined} reveal={all} /></div> : <Rich text={l.example.question} />}</div></details>
    <ol className="walk" aria-live="polite">{steps.slice(0, n).map((x, i) => <li key={i}><b>{i + 1}</b><Rich text={x} /></li>)}</ol>
    {all ? <div className="why page"><h3><Check size={20} />Jawaban</h3><Rich text={from ? from.explanation : l.example.answer} /></div> : <button className="btn" onClick={() => setN(n + 1)}>{n === steps.length ? 'Tampilkan jawaban' : 'Langkah berikutnya'}</button>}
  </>
}
export function Flips({ items }: { items: { front: string; back: string }[] }) {
  const [i, setI] = useState(0), [f, setF] = useState(false), c = items[i]
  const to = (n: number) => { setI((n + items.length) % items.length); setF(false) }
  return <><FlipCard key={i} front={c.front} back={c.back} flipped={f} onFlip={() => setF(!f)} /><div className="row between"><button className="btn sm" onClick={() => to(i - 1)}>Sebelumnya</button><span className="small mute num">{i + 1} dari {items.length}</span><button className="btn sm" onClick={() => to(i + 1)}>Berikutnya</button></div></>
}
export const FlipCard = ({ front, back, flipped, onFlip }: { front: string; back: string; flipped: boolean; onFlip: () => void }) => (
  <button className="flip" aria-pressed={flipped} onClick={onFlip}><span><span aria-hidden={flipped}>{front}<small>Ketuk untuk melihat jawaban</small></span><span aria-hidden={!flipped}>{back}</span></span></button>
)
function Checkpoint({ l }: { l: Lesson }) {
  const [a, setA] = useState<Record<number, boolean>>({})
  return <div className="stack">{l.checkpoint.map((c, i) => <div key={i} className="stack s8"><p><strong>{c.statement}</strong></p>
    {a[i] === undefined ? <div className="row"><button className="btn sm" onClick={() => setA({ ...a, [i]: true })}>Benar</button><button className="btn sm" onClick={() => setA({ ...a, [i]: false })}>Salah</button></div>
      : <div className={'why' + (a[i] === c.truth ? '' : ' no')} role="status"><h3>{a[i] === c.truth ? <Check size={20} /> : <X size={20} />}Pernyataan ini {c.truth ? 'benar' : 'salah'}</h3><Rich text={c.why} /></div>}</div>)}</div>
}

function Quiz({ qs, guided, done }: { qs: Question[]; guided?: boolean; done: (score: number) => void }) {
  const [i, setI] = useState(0), [sel, setSel] = useState<number>(), [shown, setShown] = useState(false), [jip, setJip] = useState(false), sum = useRef(0), t0 = useRef(Date.now())
  const orders = useMemo(() => qs.map(() => shuffle([0, 1, 2, 3, 4])), [qs]), q = qs[i]
  const check = () => {
    if (sel === undefined || shown) return
    act(s => { sum.current += recordAnswer(s, q, sel, Date.now() - t0.current) }); setShown(true)
  }
  const next = () => {
    if (i + 1 >= qs.length) return done(sum.current / (qs.length * 5))
    setI(i + 1); setSel(undefined); setShown(false); t0.current = Date.now(); scrollTo(0, 0)
  }
  return <>
    <div className="row between"><span className="small mute num">Soal {i + 1} dari {qs.length}</span><BookmarkButton id={q.id} /></div>
    {guided && !shown && <div className="say"><Jip /><div className="stack s8"><p>Kita kerjakan pelan-pelan. Kalau bingung, minta petunjuk dulu.</p><div className="row"><button className="btn sm" onClick={() => setJip(true)}>Minta petunjuk</button></div></div></div>}
    <QuestionText q={q} /><Options q={q} order={orders[i]} value={sel} reveal={shown} onPick={setSel} />
    {shown && <div aria-live="polite" className="page"><Explanation focus q={q} order={orders[i]} value={sel} /></div>}
    <div className="dock">{shown && <button className="btn" onClick={() => setJip(true)}><MessageCircle size={18} />Jip</button>}{shown ? <button className="btn go" onClick={next}>{i + 1 < qs.length ? 'Soal berikutnya' : guided ? 'Lanjut ke mini quiz' : 'Lihat evaluasi'}</button> : <button className="btn go" disabled={sel === undefined} onClick={check}>Periksa jawaban</button>}</div>
    {jip && <JipPanel question={q} answer={shown ? sel : undefined} onClose={() => setJip(false)} />}
  </>
}
function Evaluate({ topic, score, back }: { topic: string; score: number; back: () => void }) {
  const s = useStore(x => x), next = nextLesson(s), good = score >= 0.8, review = s.lessons[topic]?.review
  return <div className="stack">
    <div className="row nowrap" style={{ gap: 16 }}><Jip size={72} mood={good ? 'yay' : 'hi'} /><div><p className="big">{pct(score)}</p><p className="mute">Skor mini quiz. Materi baru memberi +{XP.lesson} XP sekali.</p></div></div>
    <p>{good ? 'Konsep dasarnya sudah kamu pegang. Perkuat dengan variasi soal, lalu lanjut ke ruang berikutnya.' : score >= 0.5 ? 'Kamu sudah di jalur yang benar. Baca ulang bagian yang masih ragu, lalu kerjakan 10 soal latihan.' : 'Wajar kalau belum lancar. Ulangi konsep dan contoh soalnya sebelum menambah latihan.'}</p>
    {review && <p className="small mute">Sebaiknya diulang {good ? 'dalam seminggu' : 'dalam dua hari'}, supaya ingatanmu bertahan.</p>}
    {!good && <button className="btn go" onClick={back}>Ulangi dari konsep</button>}
    <button className={'btn' + (good && !next ? ' go' : '')} onClick={() => startPractice({ n: 10, topic })}>Latihan 10 soal {TOPIC[topic].name}</button>
    {next && next !== topic && <button className={'btn' + (good ? ' go' : '')} onClick={() => go('belajar/' + next)}>Lanjut ke {TOPIC[next].name}</button>}
  </div>
}

function VisualView({ v }: { v: Visual }) {
  if (v.type === 'flow') return <ol className="walk">{v.items.map((x, i) => <li key={i}><b>{i + 1}</b><Rich text={x} /></li>)}</ol>
  if (v.type === 'timeline') return <ol style={{ borderLeft: '3px solid var(--c)', paddingLeft: 16, display: 'grid', gap: 12 }}>{v.items.map(([a, b], i) => <li key={i}><strong style={{ color: 'var(--ci)' }}>{a}</strong><Rich text={b} /></li>)}</ol>
  if (v.type === 'compare') return <div className="g2" style={{ gap: 12 }}>{v.items.map(([a, b], i) => <div className="note" key={i}><h3>{a}</h3><Rich text={b} /></div>)}</div>
  if (v.type === 'bars') { const m = Math.max(...v.items.map(x => x[1])); return <div className="cmp">{v.items.map(([a, n], i) => <div key={i}><div className="row between small"><span>{a}</span><b className="num">{n.toLocaleString('id-ID')}%</b></div><div className="track"><i style={css({ width: `${n / m * 100}%` })} /></div></div>)}</div> }
  if (v.type === 'nest') return <svg viewBox="0 0 320 200" width="100%" style={{ maxWidth: 380, margin: '0 auto', display: 'block' }} role="img" aria-label={`${v.items[1]} berada di dalam ${v.items[0]}`}>
    <ellipse cx="160" cy="100" rx="154" ry="94" fill="var(--cs)" stroke="var(--c)" strokeWidth="3" /><ellipse cx="160" cy="124" rx="84" ry="44" fill="var(--card)" stroke="var(--c)" strokeWidth="3" />
    <text x="160" y="50" textAnchor="middle" fontSize="15" fontWeight="700" fill="var(--ink)">{v.items[0]}</text><text x="160" y="129" textAnchor="middle" fontSize="15" fontWeight="700" fill="var(--ink)">{v.items[1]}</text></svg>
  if (v.type === 'venn') return <svg viewBox="0 0 340 190" width="100%" style={{ maxWidth: 420, margin: '0 auto', display: 'block' }} role="img" aria-label={`${v.items[0]} dan ${v.items[1]}, bertemu di: ${v.items[2]}`}>
    <circle cx="116" cy="95" r="90" fill="var(--c)" fillOpacity=".16" stroke="var(--c)" strokeWidth="3" /><circle cx="224" cy="95" r="90" fill="var(--c)" fillOpacity=".16" stroke="var(--c)" strokeWidth="3" />
    {v.items.map((x, i) => x.split(' ').map((w, k, ws) => <text key={i + w} x={[78, 262, 170][i]} y={95 + (k - (ws.length - 1) / 2) * 18 + 5} textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--ink)">{w}</text>))}</svg>
  return <figure className="stack s8"><div className="figrow">{v.cells.map((c, i) => <div className="cell" key={i}><Fig cell={c} /></div>)}</div><figcaption className="small mute">{v.caption}</figcaption></figure>
}
