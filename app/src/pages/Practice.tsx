import { Bookmark, CalendarCheck, Gauge, RotateCcw, Target, Zap } from 'lucide-react'
import { useState } from 'react'
import { startDaily, startDiagnostic, startPractice, startReview, startWeak } from '../actions'
import { SUBJECTS, TOPIC, topicsOf } from '../config/topics'
import { mistakeIds, weakTopics } from '../engine/progress'
import { today } from '../storage/state'
import { useStore } from '../storage/store'
import type { Difficulty, Subject } from '../types'
import { Seg } from '../ui/base'

const COUNTS: [number, string][] = [[5, '5'], [10, '10'], [15, '15'], [20, '20']]
export function Practice({ preset }: { preset?: string }) {
  const s = useStore(x => x), pre = preset ? TOPIC[preset] : undefined
  const [quick, setQuick] = useState(10), [sub, setSub] = useState<Subject | 'semua'>(pre?.subject ?? 'semua'), [topic, setTopic] = useState(pre?.id ?? ''), [diff, setDiff] = useState<Difficulty | 'semua'>('semua'), [n, setN] = useState(10), [limit, setLimit] = useState(45)
  const wrong = mistakeIds(s).length, weak = weakTopics(s).slice(0, 3), daily = s.awards['harian:' + today()], cur = s.session && !s.session.finishedAt ? s.session : null
  return (
    <div className="stack s24">
      <div><h1>Latihan</h1><p className="mute">Pembahasan muncul setelah kamu menjawab. Soal yang masih salah disimpan untuk diulang.</p></div>
      {cur && <section className="card row between TO" style={{ background: 'var(--cs)' }}><div><h2>{cur.title}</h2><p className="num">{Object.keys(cur.answers).length} dari {cur.ids.length} soal sudah dijawab</p></div><a className="btn go" href="#/sesi">Lanjutkan</a></section>}
      <section className="card stack TWK">
        <div className="row nowrap"><span className="badge-i"><Zap size={22} /></span><div><h2>Latihan cepat</h2><p className="mute small">Campuran TWK, TIU, dan TKP</p></div></div>
        <div className="row between"><Seg name="cepat" value={quick} items={COUNTS} onChange={setQuick} /><button className="btn go" onClick={() => startPractice({ n: quick })}>Mulai {quick} soal</button></div>
      </section>
      <div className="g2">
        <Mode icon={<Target size={22} />} cls="TIU" title="Latihan kelemahan" text={weak.length ? `Fokus: ${weak.map(w => TOPIC[w.topic].name).join(', ')}` : 'Aktif setelah tes diagnostik atau minimal 3 soal pada satu materi.'}>{weak.length ? <button className="btn" onClick={() => startWeak()}>Mulai 10 soal</button> : <button className="btn" onClick={() => startDiagnostic()}>Tes diagnostik</button>}</Mode>
        <Mode icon={<RotateCcw size={22} />} cls="TO" title="Review kesalahan" text={wrong ? `${wrong} soal yang salah, atau TKP yang belum 5 poin. Soal keluar dari daftar setelah dua kali benar.` : 'Belum ada kesalahan tersimpan. Soal yang salah akan muncul di sini.'}><button className="btn" disabled={!wrong} onClick={() => startReview()}>Ulangi {Math.min(10, wrong) || ''} soal</button></Mode>
        <Mode icon={<CalendarCheck size={22} />} cls="TKP" title="Tantangan harian" text={daily ? 'Selesai untuk hari ini. Soal baru tersedia besok.' : '10 soal pilihan yang berganti setiap hari.'}><button className="btn" onClick={() => startDaily()}>{daily ? 'Kerjakan lagi' : 'Mulai tantangan'}</button></Mode>
        <Mode icon={<Gauge size={22} />} cls="TWK" title="Latihan kecepatan" text="10 soal TIU dengan batas waktu tiap soal."><div className="stack s8"><Seg name="batas" value={limit} items={[[30, '30 dtk'], [45, '45 dtk'], [60, '60 dtk']]} onChange={setLimit} /><button className="btn" onClick={() => startPractice({ n: 10, subject: 'TIU', limit, title: 'Latihan kecepatan', mode: 'speed' })}>Mulai</button></div></Mode>
      </div>
      <section className="card stack">
        <h2>Susun latihan sendiri</h2>
        <fieldset className="field"><legend>Kelompok</legend><Seg name="kelompok" value={sub} items={[['semua', 'Semua'], ...SUBJECTS.map(k => [k, k] as [Subject, string])]} onChange={v => { setSub(v); setTopic('') }} /></fieldset>
        <div className="field"><label htmlFor="materi">Materi</label><select id="materi" value={topic} onChange={e => setTopic(e.target.value)}><option value="">Semua materi</option>{SUBJECTS.filter(k => sub === 'semua' || k === sub).map(k => <optgroup key={k} label={k}>{topicsOf(k).map(t => <option key={t.id} value={t.id}>{t.name}</option>)}</optgroup>)}</select></div>
        <fieldset className="field"><legend>Tingkat kesulitan</legend><Seg<Difficulty | 'semua'> name="sulit" value={diff} items={[['semua', 'Campuran'], ['easy', 'Mudah'], ['medium', 'Sedang'], ['hard', 'Sulit']]} onChange={setDiff} /></fieldset>
        <fieldset className="field"><legend>Jumlah soal</legend><Seg name="jumlah" value={n} items={COUNTS} onChange={setN} /></fieldset>
        <button className="btn go" onClick={() => startPractice({ n, subject: topic || sub === 'semua' ? undefined : sub, topic: topic || undefined, difficulty: diff === 'semua' ? undefined : diff })}>Mulai latihan</button>
      </section>
      <a className="card row nowrap" href="#/bookmark" style={{ display: 'flex' }}><Bookmark size={22} /><span className="grow"><strong>Bookmark</strong><br /><span className="small mute">{s.bookmarks.length ? `${s.bookmarks.length} soal tersimpan` : 'Simpan soal penting untuk dibuka lagi'}</span></span></a>
    </div>
  )
}
const Mode = ({ icon, cls, title, text, children }: { icon: React.ReactNode; cls: string; title: string; text: string; children: React.ReactNode }) => (
  <section className={'card stack ' + cls} style={{ alignContent: 'start' }}><div className="row nowrap"><span className="badge-i">{icon}</span><h2>{title}</h2></div><p className="mute">{text}</p><div style={{ marginTop: 'auto' }}>{children}</div></section>
)
