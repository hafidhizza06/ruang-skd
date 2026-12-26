import { ArrowRight, BookOpen, Check, Flame, RotateCcw, Timer, Zap } from 'lucide-react'
import { useState } from 'react'
import { startDaily, startDiagnostic, startPractice, startReview } from '../actions'
import { MAX_SCORE } from '../config/exam'
import { XP } from '../config/gamification'
import { SUBJECTS, SUBJECT_NAME, TOPIC, topicsOf } from '../config/topics'
import { bestScore, latestTryout, missionProgress, mistakeIds, nextLesson, streak, subjectPerf } from '../engine/progress'
import { taskDone } from '../engine/plan'
import { dayDiff, dayOf, emptyDay, today, type Mission } from '../storage/state'
import { update, useStore } from '../storage/store'
import type { Subject } from '../types'
import { Bar, Dialog, mins, pct } from '../ui/base'
import { InstallCard } from '../ui/install'
import { ArchGauge, WeekChart } from '../ui/charts'

const greet = (h: number) => h < 4 ? 'malam' : h < 11 ? 'pagi' : h < 15 ? 'siang' : h < 18 ? 'sore' : 'malam'

export const missionText = (m: Mission) => m.kind === 'lesson' ? `Selesaikan 1 materi, misalnya ${TOPIC[m.key]?.name ?? 'yang tersisa'}` : m.kind === 'review' ? `Ulangi ${m.goal} soal yang pernah salah` : `Jawab ${m.goal} soal ${m.key}`

export function Home() {
  const s = useStore(x => x), d = s.days[today()] ?? emptyDay(), [edit, setEdit] = useState(false)
  const last = latestTryout(s), best = bestScore(s), perf = subjectPerf(s), next = nextLesson(s), wrong = mistakeIds(s).length, st = streak(s)
  const left = s.profile.examDate ? dayDiff(today(), s.profile.examDate) : null, started = Object.keys(s.stats).length > 0
  const goal = s.profile.minutes * 60, plan = d.plan ?? []
  const run = (m: Mission) => { if (m.kind === 'lesson') location.hash = '#/belajar/' + m.key; else if (m.kind === 'review') void startReview(undefined, 10); else void startPractice({ n: m.goal, subject: m.key as Subject }) }
  return (
    <div className="stack s24">
      <section className="hero">
        <div className="stack">
          <h1>Selamat {greet(new Date().getHours())}{s.profile.name && `, ${s.profile.name}`}!</h1>
          <p className="mute">Sedikit progres hari ini membawamu lebih dekat ke target.</p>
          <div>
            <div className="row between small"><span>Target harian</span><b className="num">{mins(d.sec)} dari {s.profile.minutes} mnt</b></div>
            <div style={{ ['--sunk' as string]: '#273650', ['--c' as string]: '#22D3EE', marginTop: 8 }}><Bar value={d.sec / goal} label="Target belajar harian" /></div>
          </div>
          <dl className="facts">
            <div><dt>Streak</dt><dd className="row nowrap" style={{ gap: 4 }}><Flame size={20} color="#FBBF24" aria-hidden="true" />{st} hari</dd></div>
            <div><dt>XP hari ini</dt><dd>{d.xp}</dd></div>
            <div><dt>Soal</dt><dd>{d.answered}</dd></div>
          </dl>
          <p>{left === null ? <a href="#/profil" style={{ color: '#93C5FD' }}>Isi tanggal ujian untuk melihat hitung mundur</a> : left > 0 ? <><b className="num">{left} hari</b> menuju ujian</> : left === 0 ? <b>Hari ini ujianmu. Tenang dan percaya pada persiapanmu.</b> : <a href="#/profil" style={{ color: '#93C5FD' }}>Tanggal ujian sudah lewat, perbarui di profil</a>}</p>
        </div>
        <div className="stack">
          <ArchGauge sections={last?.sections ?? null} total={last?.total ?? null} target={s.profile.target}
            caption={last ? (last.total >= s.profile.target ? 'Target tercapai pada try out terakhir' : `${s.profile.target - last.total} poin lagi menuju target ${s.profile.target}`) : `Belum ada try out. Targetmu ${s.profile.target}.`} />
          <div className="row" style={{ justifyContent: 'center' }}>{last && <span className="small num">Tertinggi {best}</span>}<button className="btn line sm" onClick={() => setEdit(true)}>Ubah target</button></div>
        </div>
      </section>

      <InstallCard />
      {!started && <section className="card row between" style={{ gap: 16 }}><div className="grow" style={{ flexBasis: 260 }}><h2>Mulai dari tes diagnostik</h2><p className="mute">24 soal untuk menemukan materi yang perlu kamu dahulukan.</p></div><button className="btn go" onClick={() => startDiagnostic()}>Mulai diagnostik</button></section>}

      <section className="quick" aria-label="Aksi cepat">
        <a className="card TWK" href={next ? '#/belajar/' + next : '#/belajar'}><span className="badge-i"><BookOpen size={22} /></span><div><h3>Lanjutkan belajar</h3><small>{next ? TOPIC[next].name : 'Semua materi selesai'}</small></div></a>
        <button className="card TKP" onClick={() => startPractice({ n: 10 })}><span className="badge-i"><Zap size={22} /></span><div><h3>Latihan cepat</h3><small>10 soal campuran</small></div></button>
        <a className="card TO" href="#/tryout"><span className="badge-i"><Timer size={22} /></span><div><h3>Mulai try out</h3><small>110 soal, 100 menit</small></div></a>
        <button className="card TIU" onClick={() => startReview()}><span className="badge-i"><RotateCcw size={22} /></span><div><h3>Review kesalahan</h3><small>{wrong ? `${wrong} soal menunggu` : 'Belum ada kesalahan'}</small></div></button>
      </section>

      <section className="stack">
        <h2>Penguasaan materi</h2>
        <div className="g3">{SUBJECTS.map(k => {
          const ts = topicsOf(k), done = ts.filter(t => s.lessons[t.id]?.done).length, n = nextLesson(s, k)
          return <article key={k} className={'card stack ' + k}>
            <div className="row between"><span className="chip">{k}</span><span className="big">{pct(perf[k].mastery)}</span></div>
            <div><h3>{SUBJECT_NAME[k]}</h3><p className="small mute num">{perf[k].n} soal dikerjakan, {done} dari {ts.length} materi selesai</p></div>
            <Bar value={perf[k].mastery} label={`Penguasaan ${k}`} />
            <a className="row nowrap" style={{ minHeight: 44 }} href={n ? '#/belajar/' + n : '#/latihan'}><span className="grow">{n ? `Berikutnya: ${TOPIC[n].name}` : 'Perkuat dengan latihan'}</span><ArrowRight size={18} /></a>
          </article>
        })}</div>
      </section>

      <div className="g2">
        <section className="card stack">
          <h2>Misi hari ini</h2>
          <ul className="list">{d.missions.map(m => { const n = missionProgress(d, m); return <li key={m.id}><span className={'tick' + (m.done ? ' on' : '')}><Check size={16} /></span><div className="grow"><p>{missionText(m)}</p><p className="small mute num">{n} dari {m.goal}, +{XP.mission} XP</p></div>{!m.done && <button className="btn sm" onClick={() => run(m)} aria-label={`Kerjakan: ${missionText(m)}`}>Kerjakan</button>}</li> })}
            <li><span className={'tick' + (s.awards['harian:' + today()] ? ' on' : '')}><Check size={16} /></span><div className="grow"><p>Tantangan harian</p><p className="small mute">10 soal pilihan untuk hari ini</p></div>{!s.awards['harian:' + today()] && <button className="btn sm" onClick={() => startDaily()} aria-label="Kerjakan: tantangan harian">Kerjakan</button>}</li>
          </ul>
        </section>
        <section className="card stack"><h2>Aktivitas 7 hari</h2><WeekChart s={s} /></section>
      </div>
      <section className="card row between" style={{ gap: 16 }}><div className="grow" style={{ flexBasis: 240 }}><h2>Jadwal belajar</h2><p className="mute">{!s.plan ? 'Susun program 7 sampai 60 hari yang menyesuaikan hasil latihanmu.' : plan.length ? `${plan.filter(t => taskDone(d, t)).length} dari ${plan.length} tugas hari ini selesai.` : 'Hari ini tidak ada tugas terjadwal.'}</p></div><a className="btn" href="#/jadwal">{s.plan ? 'Lihat jadwal' : 'Buat jadwal'}</a></section>
      {edit && <TargetDialog onClose={() => setEdit(false)} />}
    </div>
  )
}
export function TargetDialog({ onClose }: { onClose: () => void }) {
  const cur = useStore(s => s.profile.target), [v, setV] = useState(cur)
  return <Dialog title="Target skor" onClose={onClose}>
    <div className="field"><label htmlFor="t">Target: <span className="num">{v}</span> dari {MAX_SCORE}</label><input id="t" type="range" min={311} max={MAX_SCORE} value={v} onChange={e => setV(+e.target.value)} /></div>
    <p className="small mute">Total nilai ambang batas TWK, TIU, dan TKP adalah 311. Peringkat seleksi biasanya butuh nilai lebih tinggi.</p>
    <button className="btn go" onClick={() => { update(s => { s.profile.target = v; dayOf(s) }); onClose() }}>Simpan target</button>
  </Dialog>
}
