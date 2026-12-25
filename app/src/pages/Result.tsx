import { Check, CircleAlert, Copy, Download, Image, Printer, Share2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { copyText, download, startReview } from '../actions'
import { EXAM, MAX_SCORE, maxOf, TRACKS } from '../config/exam'
import { SUBJECTS, SUBJECT_NAME, TOPIC } from '../config/topics'
import { getQuestions } from '../content'
import { advice, losses, studyBrief, timing } from '../engine/insight'
import { bestScore } from '../engine/progress'
import { passing, scoreOf } from '../engine/scoring'
import type { TryoutResult } from '../storage/state'
import { update, useStore } from '../storage/store'
import type { Question } from '../types'
import { Bar, Empty, LoadError, mins, pct, Seg, Skeleton, tanggal, useAsync } from '../ui/base'
import { ArchGauge, CompareBars } from '../ui/charts'
import { toast } from '../ui/toast'
import { BookmarkButton, Explanation, Options, QuestionText } from '../ui/question'

const SITE = 'https://hafidhizza06.github.io/ruang-skd/'
const useCount = (to: number) => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, [n, setN] = useState(still ? to : 0)
  useEffect(() => {
    if (still) return
    let f = 0
    const t0 = performance.now(), run = (t: number) => { const p = Math.min(1, (t - t0) / 900); setN(Math.round(to * (1 - (1 - p) ** 3))); if (p < 1) f = requestAnimationFrame(run) }
    f = requestAnimationFrame(run)
    return () => cancelAnimationFrame(f)
  }, [to, still])
  return n
}

export function Result({ id }: { id: string }) {
  const r = useStore(s => s.tryouts.find(t => t.id === id))
  return r ? <View r={r} /> : <div className="card"><Empty title="Hasil tidak ditemukan" text="Hasil ini mungkin sudah dihapus atau dibuat di perangkat lain."><a className="btn go" href="#/tryout">Ke halaman try out</a></Empty></div>
}
function View({ r }: { r: TryoutResult }) {
  const s = useStore(x => x), p = passing(r.sections, s.profile.track), n = useCount(r.total)
  const prev = [...s.tryouts].filter(t => t.at < r.at).sort((a, b) => b.at - a.at)[0], best = bestScore(s), d = r.detail, [all, setAll] = useState(false)
  const { data, error, retry } = useAsync(async () => { const qs = await getQuestions(d?.ids ?? []); if (d && qs.length !== d.ids.length) throw new Error('Soal belum lengkap'); return qs }, [r.id])
  const topics = d ? Object.entries(d.topics).map(([id, [a, b]]) => ({ id, v: a / b })).sort((a, b) => a.v - b.v) : []
  const weakest = d ? losses(d.topics)[0]?.topics[0].id : undefined
  const text = `Skor try out Ruang SKD: ${r.total} dari ${MAX_SCORE} (TWK ${r.sections.TWK}, TIU ${r.sections.TIU}, TKP ${r.sections.TKP}).`
  const share = async () => {
    if (navigator.share) { try { await navigator.share({ title: 'Hasil Ruang SKD', text, url: SITE }); return } catch (e) { if ((e as Error).name === 'AbortError') return } }
    await copyText(`${text} ${SITE}`, 'Ringkasan dan tautan tersalin.')
  }
  return (
    <div className="stack s24">
      <section className="hero">
        <div className="stack">
          <p className="mute">Paket {r.pack}, {tanggal(r.date)}</p>
          <h1><span className="num" aria-hidden="true">{n}</span><span className="sr">{r.total}</span> dari {MAX_SCORE}</h1>
          <p>{p.ok ? 'Semua nilai ambang batas terlampaui.' : `${p.checks.filter(c => !c.ok).map(c => c.label).join(' dan ')} masih di bawah nilai ambang batas.`} {r.total >= s.profile.target ? 'Target pribadimu juga tercapai.' : `Target pribadimu tinggal ${s.profile.target - r.total} poin lagi.`}</p>
          <p className="small mute">Melewati ambang batas berarti memenuhi nilai minimum, belum tentu lulus seleksi. Kelulusan ditentukan peringkat dan jumlah formasi.</p>
        </div>
        <ArchGauge sections={r.sections} total={n} target={s.profile.target} caption={r.seconds ? `Selesai dalam ${mins(r.seconds)}` : 'Hasil dari versi sebelumnya'} />
      </section>

      <section className="stack">
        <div className="row between"><h2>Status ambang batas</h2><div className="no-print"><label className="sr" htmlFor="jalur">Jenis kebutuhan</label><select id="jalur" className="btn sm" value={s.profile.track} onChange={e => update(x => { x.profile.track = e.target.value })}>{TRACKS.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}</select></div></div>
        <div className="g3">{SUBJECTS.map(k => { const c = p.checks.find(x => x.subject === k); return <article key={k} className={'card stack ' + k}>
          <div className="row between"><span className="chip">{k}</span>{c ? <span className={'chip ' + (c.ok ? 'TKP' : 'TO')}>{c.ok ? <Check size={14} /> : <CircleAlert size={14} />}{c.ok ? 'Terlampaui' : `Kurang ${c.min - c.value}`}</span> : <span className="chip" style={{ background: 'var(--sunk)', color: 'var(--mute)' }}>Tidak ada batas khusus</span>}</div>
          <p><span className="big">{r.sections[k]}</span> <span className="mute num">dari {maxOf(k)}</span></p>
          <Bar value={r.sections[k] / maxOf(k)} label={`Nilai ${k}`} /><p className="small mute num">{SUBJECT_NAME[k]}{c && `, ambang ${c.min}`}</p></article> })}</div>
        {p.checks.filter(c => !c.subject).map(c => <p key="t" className={'note ' + (c.ok ? 'TKP' : 'TO')}>Total kumulatif {c.value} dari minimal {c.min}: {c.ok ? 'terlampaui' : `kurang ${c.min - c.value}`}.</p>)}
      </section>

      <div className="g2">
        <section className="card stack"><h2>Perbandingan total</h2><CompareBars max={MAX_SCORE} line={{ value: s.profile.target, label: 'target pribadi' }} rows={[
          { label: 'Hasil ini', value: r.total }, ...(prev ? [{ label: 'Sebelumnya', value: prev.total, cls: 'base' }] : []), { label: 'Skor terbaik', value: best, cls: 'base' }, { label: 'Jumlah ambang batas umum', value: EXAM.sections.reduce((a, x) => a + x.passing, 0), cls: 'base' }]} />
          {prev && <p className="small mute num">{r.total === prev.total ? 'Sama dengan try out sebelumnya.' : `${Math.abs(r.total - prev.total)} poin ${r.total > prev.total ? 'lebih tinggi' : 'lebih rendah'} dari try out sebelumnya.`}</p>}</section>
        <section className="card stack"><h2>Rekomendasi</h2>{advice(r, s.profile.track).map(x => <p key={x}>{x}</p>)}{!d && <p className="mute">Hasil dari versi lama hanya menyimpan skor, jadi rincian materinya tidak tersedia.</p>}
          <div className="stack s8 no-print">{weakest && <a className="btn go" href={'#/belajar/' + weakest}>Pelajari {TOPIC[weakest].name}</a>}{d && data && data.some(q => scoreOf(q, d.answers[q.id]) < 5) && <button className="btn" onClick={() => startReview(data.filter(q => scoreOf(q, d.answers[q.id]) < 5).map(q => q.id), 20, 'Ulangi kesalahan try out')}>Latih soal yang belum tepat</button>}<a className="btn" href="#/tryout">Ulangi try out</a></div></section>
      </div>

      {d && <div className="g2">
        <section className="card stack"><h2>Penguasaan per materi</h2><p className="small mute">Terlemah: {TOPIC[topics[0].id].name}. Terkuat: {TOPIC[topics[topics.length - 1].id].name}.</p><CompareBars max={100} rows={(all ? topics : topics.slice(0, 8)).map(t => ({ label: TOPIC[t.id].name, note: TOPIC[t.id].subject, value: Math.round(t.v * 100), cls: TOPIC[t.id].subject }))} />{topics.length > 8 && <button className="btn no-print" aria-expanded={all} onClick={() => setAll(!all)}>{all ? 'Tampilkan yang terlemah saja' : `Lihat semua ${topics.length} materi`}</button>}<p className="small mute">Angka adalah persentase poin.</p></section>
        <section className="card stack" style={{ alignContent: 'start' }}><h2>Waktu dan ketelitian</h2>{data ? <Speed r={r} qs={data} /> : error ? <LoadError retry={retry} /> : <Skeleton />}</section>
      </div>}

      <section className="card row no-print">
        <button className="btn" onClick={share}><Share2 size={18} />Bagikan hasil</button>
        <button className="btn" onClick={() => drawCard(r, s.profile.target)}><Image size={18} />Unduh gambar</button>
        <button className="btn" onClick={() => print()}><Printer size={18} />Cetak atau simpan PDF</button>
        {d && data && <button className="btn" onClick={() => copyText(studyBrief(r, data), 'Ringkasan tersalin. Tempel di asisten AI pilihanmu.')}><Copy size={18} />Salin ringkasan belajar</button>}
        <button className="btn" onClick={() => download(`hasil-skd-${r.date}.json`, new Blob([JSON.stringify(r, null, 1)], { type: 'application/json' }))}><Download size={18} />Unduh data</button>
      </section>
      {d && <div className="no-print">{data ? <Review r={r} qs={data} /> : error ? <LoadError retry={retry} /> : <Skeleton />}</div>}
      {r.legacyText && <p className="card small">{r.legacyText}</p>}
    </div>
  )
}
function Speed({ r, qs }: { r: TryoutResult; qs: Question[] }) {
  const d = r.detail!, t = timing(d.ids, d.ms), blank = d.ids.length - Object.keys(d.answers).length
  return <>
    <table><tbody>{SUBJECTS.map(k => { const xs = qs.filter(q => q.subject === k && d.answers[q.id] !== undefined), pts = xs.reduce((a, q) => a + scoreOf(q, d.answers[q.id]), 0); return <tr key={k}><td>{k === 'TKP' ? 'Rata-rata poin TKP yang dijawab' : `Akurasi ${k} yang dijawab`}</td><td className="n">{!xs.length ? '–' : k === 'TKP' ? (pts / xs.length).toFixed(1).replace('.', ',') + ' dari 5' : pct(pts / xs.length / 5)}</td></tr> })}
      <tr><td>Soal kosong</td><td className="n">{blank}</td></tr><tr><td>Rata-rata waktu per soal</td><td className="n">{Math.round(t.average)} detik</td></tr></tbody></table>
    {t.slowest.length > 0 && <><h3>Paling lama dikerjakan</h3><ul className="list">{t.slowest.map(id => { const q = qs.find(x => x.id === id)!; return <li key={id}><span className="grow">Nomor {d.ids.indexOf(id) + 1}, {TOPIC[q.topic].name}</span><span className="num mute">{Math.round(d.ms[id] / 1000)} dtk</span></li> })}</ul></>}
  </>
}
const ORDER = [0, 1, 2, 3, 4]
function Review({ r, qs }: { r: TryoutResult; qs: Question[] }) {
  const d = r.detail!, [f, setF] = useState<'kurang' | 'kosong' | 'semua'>('kurang'), [max, setMax] = useState(20)
  const xs = qs.map((q, i) => ({ q, i, a: d.answers[q.id] })).filter(x => f === 'semua' || (f === 'kosong' ? x.a === undefined : scoreOf(x.q, x.a) < 5))
  return <section className="card stack" id="pembahasan"><h2>Review jawaban</h2>
    <Seg name="review" value={f} items={[['kurang', 'Belum maksimal'], ['kosong', 'Kosong'], ['semua', 'Semua']]} onChange={v => { setF(v); setMax(20) }} />
    {!xs.length && <p className="mute">{f === 'kosong' ? 'Semua soal terjawab.' : 'Tidak ada soal pada pilihan ini.'}</p>}
    <div>{xs.slice(0, max).map(({ q, i, a }) => <Item key={q.id} q={q} i={i} a={a} />)}</div>
    {xs.length > max && <button className="btn" onClick={() => setMax(max + 30)}>Tampilkan lagi ({xs.length - max} soal)</button>}</section>
}
/** Isi dibuat saat dibuka supaya 110 soal tidak dirender sekaligus */
function Item({ q, i, a }: { q: Question; i: number; a?: number }) {
  const [open, setOpen] = useState(false)
  return <details className={'acc ' + q.subject} onToggle={e => setOpen(e.currentTarget.open)}><summary><span className="grow num">{i + 1}. {TOPIC[q.topic].name}</span><span className="chip num">{a === undefined ? 'Kosong' : `${scoreOf(q, a)} poin`}</span></summary>
    {open && <div className="stack"><div className="row between"><span className="small mute">{q.subject}</span><BookmarkButton id={q.id} /></div><QuestionText q={q} /><Options q={q} order={ORDER} value={a} reveal /><Explanation q={q} order={ORDER} value={a} /></div>}</details>
}

/** Kartu hasil 1080 x 1350 untuk dibagikan */
async function drawCard(r: TryoutResult, target: number) {
  await document.fonts.ready
  const c = document.createElement('canvas'), W = c.width = 1080, H = c.height = 1350, g = c.getContext('2d')!, F = "'Plus Jakarta Sans', sans-serif"
  g.fillStyle = '#0F172A'; g.fillRect(0, 0, W, H)
  const C = ['#3B82F6', '#C084FC', '#34D399'], put = (t: string, x: number, y: number, font: string, col = '#fff', al: CanvasTextAlign = 'center') => { g.font = `${font} ${F}`; g.fillStyle = col; g.textAlign = al; g.fillText(t, x, y) }
  put('Ruang SKD', W / 2, 120, '800 46px'); put(`Hasil try out, ${tanggal(r.date)}`, W / 2, 176, '500 32px', '#B4C1D8')
  g.lineWidth = 42
  SUBJECTS.forEach((k, i) => {
    const R = 390 - i * 76, cx = W / 2, cy = 650, foot = 170, arc = Math.PI * R, len = arc + foot * 2, v = r.sections[k] / maxOf(k)
    const path = () => { g.beginPath(); g.moveTo(cx - R, cy + foot); g.lineTo(cx - R, cy); g.arc(cx, cy, R, Math.PI, 0); g.lineTo(cx + R, cy + foot) }
    g.setLineDash([]); g.strokeStyle = '#273650'; path(); g.stroke()
    if (v > 0) { g.setLineDash([len * v, len]); g.strokeStyle = C[i]; path(); g.stroke() }
  })
  g.setLineDash([])
  put(String(r.total), W / 2, 735, '800 150px'); put(`dari ${MAX_SCORE}`, W / 2, 795, '600 36px', '#B4C1D8')
  SUBJECTS.forEach((k, i) => { const x = 220 + i * 320; g.fillStyle = C[i]; g.beginPath(); g.roundRect(x - 40, 930, 80, 10, 5); g.fill(); put(k, x, 990, '600 34px', '#B4C1D8'); put(String(r.sections[k]), x, 1060, '800 64px') })
  put(r.total >= target ? `Target ${target} tercapai` : `${target - r.total} poin lagi menuju target ${target}`, W / 2, 1180, '700 38px'); put('hafidhizza06.github.io/ruang-skd', W / 2, 1270, '500 30px', '#B4C1D8')
  c.toBlob(b => { if (b) { download(`hasil-skd-${r.date}.png`, b); toast('Gambar hasil diunduh.') } }, 'image/png')
}
