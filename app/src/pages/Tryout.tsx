import { useState } from 'react'
import { startExam } from '../actions'
import { EXAM, MAX_SCORE, TOTAL_QUESTIONS } from '../config/exam'
import { SUBJECT_NAME } from '../config/topics'
import { PACKS } from '../content'
import { bestScore } from '../engine/progress'
import { passing } from '../engine/scoring'
import { useExam, useStore } from '../storage/store'
import { Dialog, Empty, mins, tanggal } from '../ui/base'

export function Tryout() {
  const s = useStore(x => x), exam = useExam(), [pack, setPack] = useState<string | null>(null), [ready, setReady] = useState(false)
  const hist = [...s.tryouts].sort((a, b) => b.at - a.at), best = bestScore(s), chosen = PACKS.find(p => p.id === pack)
  return (
    <div className="stack s24">
      <div><h1>Try out CAT</h1><p className="mute">{TOTAL_QUESTIONS} soal dalam {EXAM.durationMinutes} menit, dengan susunan dan penilaian seperti SKD.</p></div>
      <div className="g2">{PACKS.map(p => { const n = s.tryouts.filter(t => t.pack === p.id); return <section key={p.id} className="card stack TO">
        <div className="row between"><h2>{p.name}</h2>{n.length > 0 && <span className="chip num">Terbaik {Math.max(...n.map(t => t.total))}</span>}</div>
        <p className="mute">{p.note}</p><p className="small mute">{n.length ? `Sudah dikerjakan ${n.length} kali. Nilai ulangan cenderung lebih tinggi karena soalnya sudah pernah kamu lihat.` : 'Belum pernah dikerjakan.'}</p>
        <button className="btn go" style={{ marginTop: 'auto' }} disabled={!!exam} onClick={() => { setPack(p.id); setReady(false) }}>{exam?.pack === p.id ? 'Sedang berjalan' : `Kerjakan ${p.name}`}</button>
      </section> })}</div>
      <section className="card stack">
        <h2>Aturan simulasi</h2>
        <table><thead><tr><th>Materi</th><th className="n">Soal</th><th className="n">Nilai maks</th><th className="n">Ambang batas</th></tr></thead><tbody>{EXAM.sections.map(x => <tr key={x.subject}><td>{x.subject}<span className="small mute"> {SUBJECT_NAME[x.subject]}</span></td><td className="n">{x.count}</td><td className="n">{x.count * EXAM.pointsPerQuestion}</td><td className="n">{x.passing}</td></tr>)}<tr><td><strong>Total</strong></td><td className="n">{TOTAL_QUESTIONS}</td><td className="n">{MAX_SCORE}</td><td className="n">Per materi</td></tr></tbody></table>
        <p className="small mute">TWK dan TIU: benar 5, salah atau kosong 0. TKP: 1 sampai 5, kosong 0. Sumber: <a href={EXAM.referenceUrl} target="_blank" rel="noreferrer">{EXAM.reference}</a>, diperiksa {tanggal(EXAM.verifiedOn)}. Selalu cek pengumuman resmi tahun seleksimu.</p>
      </section>
      <section className="card stack">
        <h2>Riwayat</h2>
        {!hist.length ? <Empty title="Belum ada hasil" text="Skor, rincian materi, dan pembahasan akan tersimpan di sini setelah try out pertamamu." />
          : <ul className="list">{hist.map(t => { const p = passing(t.sections, s.profile.track); return <li key={t.id}><div className="grow"><p className="row"><span className="big" style={{ fontSize: 24 }}>{t.total}</span>{t.total === best && <span className="chip TKP">Tertinggi</span>}<span className={'chip ' + (p.ok ? 'TKP' : 'TO')}>{p.ok ? 'Di atas ambang' : 'Di bawah ambang'}</span></p><p className="small mute num">{tanggal(t.date)}, Paket {t.pack}{t.seconds > 0 && `, ${mins(t.seconds)}`}. TWK {t.sections.TWK}, TIU {t.sections.TIU}, TKP {t.sections.TKP}</p></div><a className="btn sm" href={'#/hasil/' + t.id} aria-label={`Lihat hasil ${t.total} tanggal ${tanggal(t.date)}`}>Lihat</a></li> })}</ul>}
        {s.legacy.length > 0 && <details className="acc"><summary>Catatan latihan versi lama ({s.legacy.length})</summary><div className="stack s8">{s.legacy.map((x, i) => <p key={i} className="small">{x}</p>)}</div></details>}
      </section>
      {chosen && <Dialog title={`Mulai ${chosen.name}?`} onClose={() => setPack(null)}>
        <ul className="walk TO"><li><b>1</b><p>Waktu {EXAM.durationMinutes} menit terus berjalan, termasuk saat halaman ditutup atau dimuat ulang.</p></li><li><b>2</b><p>Jawaban tersimpan otomatis di perangkat ini. Saat waktu habis, ujian dikumpulkan sendiri.</p></li><li><b>3</b><p>Kunci, petunjuk, dan XP disembunyikan sampai selesai.</p></li></ul>
        <label className="row nowrap" style={{ minHeight: 44 }}><input type="checkbox" checked={ready} onChange={e => setReady(e.target.checked)} style={{ width: 22, height: 22, accentColor: 'var(--go)' }} />Saya siap mengerjakan sampai selesai</label>
        <button className="btn go" disabled={!ready} onClick={() => { setPack(null); void startExam(chosen.id) }}>Mulai sekarang</button>
      </Dialog>}
    </div>
  )
}
