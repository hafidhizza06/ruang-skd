import { ArrowLeft, ArrowRight, Check, Flag, Grid3x3 } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { submitExam } from '../actions'
import { EXAM } from '../config/exam'
import { SUBJECT_NAME } from '../config/topics'
import { getQuestions } from '../content'
import type { Exam } from '../storage/state'
import { getExam, setExam, useExam, useStorageOk } from '../storage/store'
import type { Question } from '../types'
import { Dialog, Empty, LoadError, Skeleton, useAsync } from '../ui/base'
import { Options, QuestionText } from '../ui/question'

export const clock = (sec: number) => [Math.floor(sec / 3600), Math.floor(sec / 60) % 60, sec % 60].map(n => String(n).padStart(2, '0')).join(':')
const remaining = (e: Exam) => Math.max(0, Math.ceil((e.end - Date.now()) / 1000))

export function ExamPage() {
  const exam = useExam(), { data, error, retry } = useAsync(async () => {
    const qs = await getQuestions(exam?.ids ?? [])
    if (exam && qs.length !== exam.ids.length) throw new Error('Soal belum lengkap')
    return qs
  }, [exam?.id])
  if (!exam) return <main className="main"><div className="card"><Empty title="Tidak ada try out yang berjalan" text="Pilih paket untuk memulai simulasi."><a className="btn go" href="#/tryout">Pilih paket</a></Empty></div></main>
  if (error) return <main className="main"><LoadError retry={retry} /></main>
  if (!data?.length) return <main className="main"><Skeleton h={400} /></main>
  return <Run exam={exam} qs={data} />
}

function Run({ exam, qs }: { exam: Exam; qs: Question[] }) {
  const [left, setLeft] = useState(() => remaining(exam)), [nav, setNav] = useState(false), [end, setEnd] = useState(false), [warn, setWarn] = useState(''), [flash, setFlash] = useState(0)
  const since = useRef(Date.now()), sent = useRef(false), saved = useStorageOk(), box = useRef<HTMLDivElement>(null)
  const q = qs[exam.pos], n = qs.length
  /** Ubah dan simpan, sekaligus mencatat lama pengerjaan soal aktif */
  const change = useCallback((fn: (e: Exam) => void) => {
    const cur = getExam()
    if (!cur || sent.current) return
    const e = structuredClone(cur), id = e.ids[e.pos], now = Date.now()
    e.ms[id] = (e.ms[id] ?? 0) + Math.max(0, Math.min(now, e.end) - since.current)
    since.current = now
    fn(e)
    setExam(e)
  }, [])
  const submit = useCallback(() => {
    if (sent.current) return
    change(() => {})
    sent.current = true
    submitExam(getExam()!, qs)
  }, [change, qs])
  useEffect(() => {
    let prev = remaining(getExam()!)
    const tick = () => {
      const e = getExam()
      if (!e) return
      const l = remaining(e)
      for (const m of EXAM.warnAtMinutes) if (prev > m * 60 && l <= m * 60 && l > 0) { setWarn(`Sisa waktu ${m} menit`); setTimeout(() => setWarn(''), 6000) }
      prev = l
      setLeft(l)
      if (l <= 0) submit()
    }
    tick()
    const t = setInterval(tick, 500), hide = () => change(() => {})
    addEventListener('pagehide', hide)
    return () => { clearInterval(t); removeEventListener('pagehide', hide) }
  }, [change, submit])
  const goTo = useCallback((i: number) => { change(e => { e.pos = Math.max(0, Math.min(n - 1, i)) }); setNav(false); scrollTo(0, 0); box.current?.focus({ preventScroll: true }) }, [change, n])
  const pickAns = (i: number) => { change(e => { e.answers[q.id] = i }); setFlash(Date.now()) }
  const flag = () => change(e => { if (e.flags[q.id]) delete e.flags[q.id]; else e.flags[q.id] = true })
  useEffect(() => { if (!flash) return; const t = setTimeout(() => setFlash(0), 1600); return () => clearTimeout(t) }, [flash])
  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      if (nav || end || e.ctrlKey || e.metaKey || e.altKey) return
      const k = 'abcde'.indexOf(e.key.toLowerCase())
      if (e.key === 'ArrowRight') goTo(exam.pos + 1)
      else if (e.key === 'ArrowLeft') goTo(exam.pos - 1)
      else if (e.key.length === 1 && k >= 0) pickAns(exam.order[q.id][k])
      else if (e.key.toLowerCase() === 'r') flag()
    }
    addEventListener('keydown', f)
    return () => removeEventListener('keydown', f)
  })
  const answered = Object.keys(exam.answers).length, flagged = Object.keys(exam.flags).length, isFlag = !!exam.flags[q.id]
  return (
    <div className="exam">
      <h1 className="sr">Simulasi CAT Paket {exam.pack}</h1>
      <header className="exam-top"><div>
        <div style={{ minWidth: 0 }}><strong>{q.subject}</strong> <span className="num" style={{ color: '#B4C1D8' }}>soal {exam.pos + 1}/{n}</span><p className="small" style={{ color: saved ? '#6EE7B7' : '#FCA5A5' }} role="status">{!saved ? 'Gagal menyimpan' : flash ? 'Jawaban tersimpan' : `${answered} terjawab`}</p></div>
        <div className={'clock' + (left <= 60 ? ' crit' : left <= 900 ? ' warn' : '')} role="timer" aria-label={`Sisa waktu ${clock(left)}`}>{clock(left)}</div>
      </div></header>
      {warn && <p role="alert" className="note TO" style={{ textAlign: 'center', borderRadius: 0, fontWeight: 700 }}>{warn}</p>}
      <div className="exam-body">
        <main ref={box} tabIndex={-1} className="card stack" key={q.id} aria-label={`Soal ${exam.pos + 1}`} style={{ alignSelf: 'start' }}>
          <p className="small mute">{SUBJECT_NAME[q.subject]}</p>
          <QuestionText q={q} />
          <Options q={q} order={exam.order[q.id]} value={exam.answers[q.id]} onPick={pickAns} />
          {exam.answers[q.id] !== undefined && <button className="btn sm" style={{ justifySelf: 'start' }} onClick={() => change(e => { delete e.answers[q.id] })}>Kosongkan jawaban</button>}
        </main>
        <aside className="exam-nav card"><Numbers exam={exam} qs={qs} goTo={goTo} /></aside>
      </div>
      <footer className="exam-dock">
        <button className="btn" disabled={exam.pos === 0} onClick={() => goTo(exam.pos - 1)} aria-label="Soal sebelumnya"><ArrowLeft size={20} /><span className="wide">Sebelumnya</span></button>
        <button className="btn" aria-pressed={isFlag} style={isFlag ? { background: '#FBBF24', color: '#0F172A', borderColor: '#FBBF24' } : undefined} onClick={flag}><Flag size={18} />Ragu-ragu</button>
        <button className="btn open-nav num" onClick={() => setNav(true)}><Grid3x3 size={18} />{answered}/{n}</button>
        <span className="wide" />
        <button className="btn wide" style={{ minWidth: 0 }} onClick={() => setEnd(true)}>Selesai</button>
        {exam.pos < n - 1 ? <button className="btn go" onClick={() => goTo(exam.pos + 1)} aria-label="Soal berikutnya"><span className="wide">Berikutnya</span><ArrowRight size={20} /></button> : <button className="btn go" onClick={() => setEnd(true)} aria-label="Selesaikan ujian"><Check size={20} /></button>}
      </footer>
      {nav && <Dialog title="Nomor soal" onClose={() => setNav(false)} wide><Numbers exam={exam} qs={qs} goTo={goTo} /><button className="btn go" onClick={() => { setNav(false); setEnd(true) }}>Selesaikan ujian</button></Dialog>}
      {end && <Dialog title="Selesaikan ujian?" onClose={() => setEnd(false)}>
        <table><tbody><tr><td>Terjawab</td><td className="n">{answered} dari {n}</td></tr><tr><td>Masih kosong</td><td className="n">{n - answered}</td></tr><tr><td>Ragu-ragu</td><td className="n">{flagged}</td></tr><tr><td>Sisa waktu</td><td className="n">{clock(left)}</td></tr></tbody></table>
        <p>{answered < n ? 'Soal kosong bernilai 0, sedangkan jawaban salah tidak mengurangi nilai.' : 'Setelah dikumpulkan, jawaban tidak bisa diubah.'}</p>
        <div className="row"><button className="btn grow" onClick={() => setEnd(false)}>Periksa lagi</button><button className="btn go grow" onClick={submit}>Kumpulkan jawaban</button></div>
      </Dialog>}
    </div>
  )
}
function Numbers({ exam, qs, goTo }: { exam: Exam; qs: Question[]; goTo: (i: number) => void }) {
  const [f, setF] = useState<'semua' | 'kosong' | 'ragu'>('semua')
  const show = (q: Question) => f === 'semua' || (f === 'kosong' ? exam.answers[q.id] === undefined : exam.flags[q.id])
  return <div className="stack">
    <div className="tabs" role="group" aria-label="Saring nomor">{(['semua', 'kosong', 'ragu'] as const).map(k => <button key={k} aria-pressed={f === k} aria-selected={undefined} style={f === k ? { background: 'var(--card)', color: 'var(--ink)', boxShadow: 'var(--shadow)' } : undefined} onClick={() => setF(k)}>{k[0].toUpperCase() + k.slice(1)}</button>)}</div>
    {EXAM.sections.map(sec => { const items = qs.map((q, i) => ({ q, i })).filter(x => x.q.subject === sec.subject && show(x.q)); return items.length > 0 && <section key={sec.subject} className="stack s8"><h3>{sec.subject}</h3><div className="nums">{items.map(({ q, i }) => {
      const done = exam.answers[q.id] !== undefined, fl = exam.flags[q.id], now = i === exam.pos
      return <button key={q.id} className={'no-btn' + (now ? ' now' : fl ? ' flag' : done ? ' done' : '')} aria-current={now ? 'true' : undefined} aria-label={`Soal ${i + 1}, ${done ? 'terjawab' : 'kosong'}${fl ? ', ragu-ragu' : ''}`} onClick={() => goTo(i)}>{i + 1}{fl ? <Flag size={12} fill="currentColor" /> : done ? <Check size={12} strokeWidth={3.5} /> : null}</button>
    })}</div></section> })}
    {!qs.some(show) && <p className="mute">{f === 'kosong' ? 'Semua soal sudah dijawab.' : 'Tidak ada soal yang ditandai ragu-ragu.'}</p>}
    <p className="small mute">Hijau dan centang: terjawab. Kuning dan bendera: ragu-ragu. Abu-abu: kosong. Biru: soal aktif.</p>
  </div>
}
