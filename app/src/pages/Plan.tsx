import { Check, ChevronLeft, ChevronRight } from 'lucide-react'
import { useMemo, useState } from 'react'
import { act, startDue, startPractice } from '../actions'
import { SUBJECTS, SUBJECT_NAME, TOPIC } from '../config/topics'
import { buildSchedule, planEnd, planProgress, PROGRAMS, studyDays, taskDone } from '../engine/plan'
import { isActive } from '../engine/progress'
import { addDays, dayDiff, dayOf, parseDay, today, type Plan as P, type PlanTask, type State } from '../storage/state'
import { useStore } from '../storage/store'
import type { Subject } from '../types'
import { Bar, Dialog, mins, Seg, tanggal } from '../ui/base'

const DAYS: [number, string][] = [[1, 'Sen'], [2, 'Sel'], [3, 'Rab'], [4, 'Kam'], [5, 'Jum'], [6, 'Sab'], [0, 'Min']]
const label = (t: PlanTask) => t.kind === 'lesson' ? `Pelajari ${TOPIC[t.topic!].name}` : t.kind === 'practice' ? `${t.n} soal ${TOPIC[t.topic!].name}` : t.kind === 'review' ? `Ulangi ${t.n} soal yang jatuh tempo` : 'Try out lengkap 110 soal'
const run = (t: PlanTask) => { if (t.kind === 'lesson') location.hash = '#/belajar/' + t.topic; else if (t.kind === 'practice') void startPractice({ n: t.n, topic: t.topic }); else if (t.kind === 'review') void startDue(t.n); else location.hash = '#/tryout' }

export function Plan() {
  const s = useStore(x => x), [edit, setEdit] = useState(false), [stop, setStop] = useState(false)
  if (!s.plan || edit) return <Setup s={s} onDone={() => setEdit(false)} />
  return <View s={s} p={s.plan} onEdit={() => setEdit(true)} onStop={() => setStop(true)} stop={stop} close={() => setStop(false)} />
}
function View({ s, p, onEdit, onStop, stop, close }: { s: State; p: P; onEdit: () => void; onStop: () => void; stop: boolean; close: () => void }) {
  const t0 = today(), [sel, setSel] = useState(t0), plan = useMemo(() => buildSchedule(s, p), [s, p]), pr = planProgress(s, p)
  const [month, setMonth] = useState(t0.slice(0, 7) + '-01'), first = parseDay(month), lead = (first.getDay() + 6) % 7, count = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate()
  const tasksOf = (d: string) => d <= t0 ? s.days[d]?.plan ?? (d === t0 ? plan[d] : undefined) ?? [] : plan[d] ?? []
  const tasks = tasksOf(sel), day = s.days[sel], shift = (n: number) => { const x = new Date(first.getFullYear(), first.getMonth() + n, 1); setMonth(today(x)) }
  const over = planEnd(p) < t0
  return <div className="stack s24">
    <div className="row between"><div><h1>Jadwal belajar</h1><p className="mute">{PROGRAMS.find(x => x.id === p.program)!.name}, sampai {tanggal(planEnd(p))}</p></div><div className="row"><button className="btn sm" onClick={onEdit}>Ubah</button><button className="btn sm" onClick={onStop}>Hentikan</button></div></div>
    {over ? <section className="card stack"><h2>Program selesai</h2><p>Kamu menuntaskan {pr.done} dari {pr.total} hari belajar. Susun program baru untuk melanjutkan.</p><button className="btn go" onClick={onEdit}>Buat program baru</button></section>
      : <section className="card stack s8"><div className="row between"><strong className="num">{pr.done} dari {pr.total} hari belajar tuntas</strong><span className="mute num">{pr.left} hari tersisa</span></div><Bar value={pr.done / Math.max(1, pr.total)} label="Progres program" /></section>}
    <div className="g2">
      <section className="card stack">
        <div className="row between nowrap"><h2>{tanggal(month, { month: 'long', year: 'numeric' })}</h2><div className="row nowrap" style={{ gap: 0 }}><button className="icon" aria-label="Bulan sebelumnya" onClick={() => shift(-1)}><ChevronLeft size={22} /></button><button className="icon" aria-label="Bulan berikutnya" onClick={() => shift(1)}><ChevronRight size={22} /></button></div></div>
        <div className="cal">{DAYS.map(([, l]) => <span className="h" key={l}>{l}</span>)}{Array.from({ length: lead }, (_, i) => <span key={'x' + i} />)}{Array.from({ length: count }, (_, i) => {
          const d = addDays(month, i), ts = tasksOf(d), act = isActive(s.days[d]), tr = ts.some(t => t.kind === 'tryout')
          return <button key={d} className={[act ? 'act' : ts.length ? 'plan' : '', tr ? 'try' : '', d === t0 ? 'now' : '', d === sel ? 'sel' : ''].join(' ')} aria-pressed={d === sel} aria-label={`${tanggal(d, { day: 'numeric', month: 'long' })}${act ? ', sudah belajar' : ''}${ts.length ? `, ${ts.length} tugas` : ''}${tr ? ', try out' : ''}`} onClick={() => setSel(d)}>{i + 1}</button>
        })}</div>
        <p className="small mute">Hijau: sudah belajar. Abu-abu: terjadwal. Garis kuning: hari try out.</p>
      </section>
      <section className="card stack" style={{ alignContent: 'start' }}>
        <h2>{sel === t0 ? 'Tugas hari ini' : tanggal(sel, { weekday: 'long', day: 'numeric', month: 'long' })}</h2>
        {!tasks.length ? <p className="mute">{sel < t0 ? 'Tidak ada tugas tercatat.' : 'Hari istirahat. Kamu tetap boleh latihan ringan.'}</p>
          : <ul className="list">{tasks.map(t => { const ok = taskDone(day, t), manual = day?.manual.includes(t.id); return <li key={t.id}>
            {sel === t0 ? <button className="icon" style={{ marginLeft: -10 }} aria-label={ok ? `Selesai: ${label(t)}` : `Tandai selesai: ${label(t)}`} aria-pressed={ok} disabled={ok && !manual} onClick={() => act(x => { const m = dayOf(x).manual; const i = m.indexOf(t.id); if (i >= 0) m.splice(i, 1); else m.push(t.id) })}><span className={'tick' + (ok ? ' on' : '')}><Check size={16} /></span></button> : <span className={'tick' + (ok ? ' on' : '')}><Check size={16} /></span>}
            <div className="grow"><p>{label(t)}</p><p className="small mute">Sekitar {mins(t.minutes * 60)}</p></div>{sel === t0 && !ok && <button className="btn sm" aria-label={`Mulai: ${label(t)}`} onClick={() => run(t)}>Mulai</button>}</li> })}</ul>}
        {sel > t0 && tasks.length > 0 && <p className="small mute">Rencana ini masih bisa berubah mengikuti hasil latihanmu.</p>}
      </section>
    </div>
    {stop && <Dialog title="Hentikan program?" onClose={close}><p>Riwayat belajar, XP, dan skor tetap tersimpan. Hanya jadwalnya yang dihapus.</p><div className="row"><button className="btn grow" onClick={close}>Batal</button><button className="btn bad grow" onClick={() => { close(); act(x => { x.plan = null; dayOf(x).plan = null }) }}>Hentikan</button></div></Dialog>}
  </div>
}
function Setup({ s, onDone }: { s: State; onDone: () => void }) {
  const left = s.profile.examDate ? dayDiff(today(), s.profile.examDate) : null
  const [p, setP] = useState<P>(() => s.plan && planEnd(s.plan) >= today() ? { ...s.plan } : { program: left === null || left > 45 ? '30' : left > 20 ? '14' : '7', start: today(), length: left === null || left > 45 ? 30 : left > 20 ? 14 : 7, weekdays: [1, 2, 3, 4, 5, 6], minutes: s.profile.minutes, priority: s.profile.hardest ? [s.profile.hardest] : [] })
  const [target, setTarget] = useState(s.profile.target), [date, setDate] = useState(s.profile.examDate ?? '')
  const set = (x: Partial<P>) => setP(o => ({ ...o, ...x })), flip = <T,>(xs: T[], x: T) => xs.includes(x) ? xs.filter(y => y !== x) : [...xs, x], days = studyDays({ ...p, start: today() }).length
  return <form className="lesson stack s24" onSubmit={e => { e.preventDefault(); act(x => { x.profile.target = target; x.profile.examDate = date || null; x.profile.minutes = p.minutes; x.plan = { ...p, start: s.plan && planEnd(s.plan) >= today() && s.plan.program === p.program && s.plan.length === p.length ? s.plan.start : today() }; dayOf(x).plan = null; x.days[today()].manual = [] }); act(() => {}, true); onDone(); scrollTo(0, 0) }}>
    <div><h1>Susun jadwal belajar</h1><p className="mute">Jadwal dihitung dari hasil diagnosis dan latihanmu, lalu menyesuaikan sendiri setiap kali kamu belajar.</p></div>
    <fieldset className="stack s8"><legend className="sr">Program</legend>{PROGRAMS.map(x => <label key={x.id} className="card flat row nowrap" style={{ padding: 16, cursor: 'pointer', borderColor: p.program === x.id ? 'var(--go)' : undefined, background: p.program === x.id ? 'var(--twk-soft)' : undefined }}><input type="radio" name="program" checked={p.program === x.id} onChange={() => set({ program: x.id, length: x.days })} style={{ width: 20, height: 20, accentColor: 'var(--go)' }} /><span className="grow"><strong>{x.name}</strong><br /><span className="small mute">{x.note}</span></span></label>)}</fieldset>
    <section className="card stack s24">
      {p.program === 'custom' && <div className="field"><label htmlFor="len">Panjang program (hari)</label><input id="len" type="number" min={3} max={180} required value={p.length || ''} onChange={e => set({ length: Math.min(180, +e.target.value) })} /></div>}
      <fieldset className="field"><legend>Hari belajar</legend><div className="seg">{DAYS.map(([v, l]) => <label key={v}><input type="checkbox" checked={p.weekdays.includes(v)} onChange={() => set({ weekdays: flip(p.weekdays, v) })} /><span>{l}</span></label>)}</div></fieldset>
      <fieldset className="field"><legend>Durasi per hari</legend><Seg name="dur" value={p.minutes} items={[10, 15, 30, 45, 60].map(n => [n, `${n} menit`])} onChange={minutes => set({ minutes })} /></fieldset>
      <fieldset className="field"><legend>Materi prioritas</legend><div className="seg">{SUBJECTS.map(k => <label key={k}><input type="checkbox" checked={p.priority.includes(k)} onChange={() => set({ priority: flip<Subject>(p.priority, k) })} /><span title={SUBJECT_NAME[k]}>{k}</span></label>)}</div></fieldset>
      <div className="g2"><div className="field"><label htmlFor="tg">Target skor</label><input id="tg" type="number" min={311} max={550} required value={target || ''} onChange={e => setTarget(+e.target.value)} /></div><div className="field"><label htmlFor="ex">Tanggal ujian</label><input id="ex" type="date" value={date} onChange={e => setDate(e.target.value)} /></div></div>
    </section>
    <p className="note num">{!p.weekdays.length ? 'Pilih minimal satu hari belajar.' : `${days} hari belajar, sekitar ${mins(days * p.minutes * 60)} di luar waktu try out.`}{date && planEnd({ ...p, start: today() }) > date && ' Program ini berakhir setelah tanggal ujian, pertimbangkan yang lebih pendek.'}</p>
    <div className="row">{s.plan && <button type="button" className="btn" onClick={onDone}>Batal</button>}<button className="btn go grow" disabled={!p.weekdays.length}>Simpan jadwal</button></div>
  </form>
}
