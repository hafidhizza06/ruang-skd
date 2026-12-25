import { useState } from 'react'
import { startDiagnostic } from '../actions'
import { MAX_SCORE } from '../config/exam'
import { SUBJECT_NAME, SUBJECTS } from '../config/topics'
import { ensureMissions } from '../engine/progress'
import { dayOf, today, type Profile } from '../storage/state'
import { getState, migratedFromV1, update } from '../storage/store'
import type { Subject } from '../types'
import { Jip, Logo, Seg } from '../ui/base'
import { StudyArt } from '../ui/art'

export function Onboarding() {
  const [step, setStep] = useState(0), [p, setP] = useState<Profile>(() => ({ ...getState().profile }))
  const set = (x: Partial<Profile>) => setP(o => ({ ...o, ...x }))
  const finish = (keep: boolean) => update(s => { s.profile = { ...(keep ? p : s.profile), name: (keep ? p.name : s.profile.name).trim().slice(0, 24), onboarded: true }; dayOf(s).missions = []; ensureMissions(s) })
  const next = () => setStep(x => x + 1)
  return (
    <div className="onb">
      <div className="art"><StudyArt /></div>
      <main className="form">
        <div className="row between"><span className="brand"><Logo />Ruang SKD</span>{step < 3 && <button className="btn sm" onClick={() => finish(false)}>Lewati</button>}</div>
        <form className="stack s24 page" key={step} onSubmit={e => { e.preventDefault(); next() }}>
          {step === 0 && <>
            <h1>Belajar SKD sedikit demi sedikit, sampai siap ujian</h1>
            <p className="mute">Materi, latihan, dan simulasi CAT dalam satu tempat. Tanpa akun, dan datamu hanya tersimpan di perangkat ini.</p>
            {migratedFromV1 && <p className="note TKP">Riwayat dari versi sebelumnya sudah dipindahkan.</p>}
            <div className="field"><label htmlFor="nama">Nama panggilan</label><input id="nama" value={p.name} maxLength={24} autoComplete="given-name" onChange={e => set({ name: e.target.value })} /></div>
            <button className="btn go">Lanjut</button>
          </>}
          {step === 1 && <>
            <h1>Tentukan tujuanmu</h1>
            <div className="field"><label htmlFor="target">Target skor SKD: <span className="num">{p.target}</span> dari {MAX_SCORE}</label><input id="target" type="range" min={311} max={MAX_SCORE} value={p.target} onChange={e => set({ target: +e.target.value })} /></div>
            <div className="field"><label htmlFor="tgl">Tanggal ujian</label><input id="tgl" type="date" min={today()} value={p.examDate ?? ''} onChange={e => set({ examDate: e.target.value || null })} /><p className="small mute">Belum ada jadwal? Kosongkan saja.</p></div>
            <div className="row"><button type="button" className="btn" onClick={() => setStep(0)}>Kembali</button><button className="btn go grow">Lanjut</button></div>
          </>}
          {step === 2 && <>
            <h1>Sesuaikan ritme belajar</h1>
            <fieldset className="field"><legend>Waktu belajar per hari</legend><Seg name="menit" value={p.minutes} items={[10, 15, 30, 45, 60].map(n => [n, `${n} menit`])} onChange={minutes => set({ minutes })} /></fieldset>
            <fieldset className="field"><legend>Materi yang terasa paling sulit</legend><Seg<Subject> name="sulit" value={p.hardest} items={SUBJECTS.map(s => [s, SUBJECT_NAME[s]])} onChange={hardest => set({ hardest })} /></fieldset>
            <fieldset className="field"><legend>Kemampuanmu sekarang</legend><Seg<Profile['level']> name="level" value={p.level} items={[['baru', 'Baru mulai'], ['dasar', 'Sudah tahu dasarnya'], ['mahir', 'Sering latihan']]} onChange={level => set({ level })} /></fieldset>
            <div className="row"><button type="button" className="btn" onClick={() => setStep(1)}>Kembali</button><button className="btn go grow">Lanjut</button></div>
          </>}
          {step === 3 && <>
            <Jip size={88} mood="yay" />
            <h1>{p.name.trim() ? `Siap, ${p.name.trim()}!` : 'Siap mulai!'}</h1>
            <p>Aku Jip, teman belajarmu. Kerjakan dulu 24 soal diagnostik, sekitar 20 menit. Hasilnya dipakai untuk memilih materi yang perlu kamu dahulukan.</p>
            <button type="button" className="btn go" onClick={() => { finish(true); void startDiagnostic() }}>Mulai tes diagnostik</button>
            <button type="button" className="btn" onClick={() => finish(true)}>Nanti saja, lihat beranda</button>
          </>}
        </form>
      </main>
    </div>
  )
}
