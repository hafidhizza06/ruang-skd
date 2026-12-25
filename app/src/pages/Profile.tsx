import { Download, Smartphone, Upload } from 'lucide-react'
import { useRef, useState } from 'react'
import { copyText, download } from '../actions'
import { ACTIVE_MIN_QUESTIONS, LEVELS, levelOf, TRYOUT_MIN_ANSWERED, XP } from '../config/gamification'
import { TRACKS } from '../config/exam'
import { SUBJECTS } from '../config/topics'
import { BADGES } from '../engine/achievements'
import { bestScore, longestStreak, streak, totals } from '../engine/progress'
import { isInstalled, useInstall } from '../pwa'
import type { State, Theme } from '../storage/state'
import { backupName, exportData, parseBackup, replaceState, resetAll, update, useStore } from '../storage/store'
import type { Subject } from '../types'
import { Avatar, AVATARS, BadgeArt } from '../ui/art'
import { Bar, Dialog, mins, Seg, tanggal } from '../ui/base'
import { toast } from '../ui/toast'

export function ProfilePage() {
  const s = useStore(x => x), lv = levelOf(s.xp), t = totals(s), [edit, setEdit] = useState(false), [reset, setReset] = useState(false), [word, setWord] = useState(''), [incoming, setIncoming] = useState<State | null>(null), file = useRef<HTMLInputElement>(null), install = useInstall()
  const read = async (f?: File) => { if (!f) return; try { setIncoming(parseBackup(await f.text())) } catch (e) { toast((e as Error).message) } if (file.current) file.current.value = '' }
  const save = () => { download(backupName(), new Blob([exportData()], { type: 'application/json' })); toast('Cadangan diunduh.') }
  const share = async () => { const url = 'https://hafidhizza06.github.io/ruang-skd/'; if (navigator.share) { try { await navigator.share({ title: 'Ruang SKD', text: 'Belajar dan simulasi SKD gratis', url }); return } catch (e) { if ((e as Error).name === 'AbortError') return } } await copyText(url, 'Tautan tersalin.') }
  const stats: [string, string][] = [['Streak', `${streak(s)} hari`], ['Streak terpanjang', `${longestStreak(s)} hari`], ['Waktu belajar', mins(t.sec)], ['Soal dijawab', t.answered.toLocaleString('id-ID')], ['Skor terbaik', bestScore(s) ? String(bestScore(s)) : '–'], ['Try out', String(s.tryouts.length)]]
  return <div className="stack s24">
    <h1 className="sr">Profil</h1>
    <section className="hero"><div className="row nowrap" style={{ gap: 16 }}><Avatar i={s.profile.avatar} name={s.profile.name} size={72} /><div className="grow"><h2 style={{ fontSize: 24 }}>{s.profile.name || 'Pejuang SKD'}</h2><p className="mute">Level {lv.index}, {lv.name}</p><button className="btn line sm" style={{ marginTop: 8 }} onClick={() => setEdit(true)}>Ubah profil</button></div></div>
      <div className="stack s8" style={{ ['--sunk' as string]: '#273650', ['--c' as string]: '#22D3EE' }}><div className="row between"><b className="num">{s.xp.toLocaleString('id-ID')} XP</b><span className="small mute num">{lv.next ? `${lv.left.toLocaleString('id-ID')} XP menuju ${lv.next.name}` : 'Level tertinggi'}</span></div><Bar value={lv.progress} label="Progres level" /></div></section>
    <section className="card"><dl style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: 16, margin: 0 }}>{stats.map(([a, b]) => <div key={a}><dt className="small mute">{a}</dt><dd style={{ margin: 0, fontSize: 22, fontWeight: 800, letterSpacing: '-.02em' }} className="num">{b}</dd></div>)}</dl></section>
    <section className="card stack"><div className="row between"><h2>Achievement</h2><span className="small mute num">{Object.keys(s.badges).length} dari {BADGES.length} terbuka</span></div>
      <ul className="badges">{BADGES.map(b => { const [a, z] = b.progress(s), on = !!s.badges[b.id]; return <li key={b.id}><BadgeArt b={b} on={on} /><h3>{b.name}</h3><p className="small mute">{on ? `Diraih ${tanggal(s.badges[b.id])}` : b.how}</p>{!on && <p className="small mute num">{a} dari {z}</p>}</li> })}</ul></section>
    <div className="g2">
      <section className="card stack" style={{ alignContent: 'start' }}><h2>Tampilan dan aplikasi</h2><fieldset className="field"><legend>Tema</legend><Seg<Theme> name="tema" value={s.profile.theme} items={[['system', 'Ikuti perangkat'], ['light', 'Terang'], ['dark', 'Gelap']]} onChange={v => update(x => { x.profile.theme = v })} /></fieldset>
        {isInstalled() ? <p className="mute">Aplikasi sudah terpasang di perangkat ini.</p> : install ? <button className="btn" onClick={() => install.prompt()}><Smartphone size={18} />Pasang di perangkat</button> : <details className="acc"><summary>Pasang di layar utama</summary><div className="stack s8"><p>Android: buka menu Chrome, lalu pilih Instal aplikasi atau Tambahkan ke layar utama.</p><p>iPhone: buka di Safari, tekan Bagikan, lalu Tambah ke Layar Utama.</p></div></details>}
        <button className="btn" onClick={share}>Bagikan Ruang SKD</button></section>
      <section className="card stack" style={{ alignContent: 'start' }}><h2>Data belajar</h2><p className="mute">Semua data hanya ada di peramban ini. Unduh cadangan sebelum ganti ponsel atau membersihkan peramban.</p>
        <button className="btn" onClick={save}><Download size={18} />Unduh cadangan</button><button className="btn" onClick={() => file.current?.click()}><Upload size={18} />Pulihkan cadangan</button><input ref={file} type="file" accept="application/json,.json" hidden aria-label="Berkas cadangan" onChange={e => read(e.target.files?.[0])} />
        <button className="btn bad" onClick={() => { setWord(''); setReset(true) }}>Hapus semua data</button></section>
    </div>
    <section className="card"><details className="acc"><summary>Cara XP dan streak dihitung</summary><div className="stack s8"><ul style={{ listStyle: 'disc', paddingLeft: 20 }}><li>Materi baru selesai: +{XP.lesson} XP, sekali untuk tiap materi.</li><li>Jawaban terbaik saat latihan: +{XP.correct} XP, sekali per soal setiap hari.</li><li>Misi harian: +{XP.mission} XP.</li><li>Try out: +{XP.tryout} XP bila minimal {TRYOUT_MIN_ANSWERED} soal dijawab.</li><li>Streak bertambah bila sehari menjawab {ACTIVE_MIN_QUESTIONS} soal, menyelesaikan satu materi, atau satu try out.</li></ul><p className="num">Level: {LEVELS.map(l => `${l.name} ${l.xp.toLocaleString('id-ID')}`).join(', ')} XP.</p></div></details>
      {[['#/tryout', 'Riwayat try out'], ['#/bookmark', `Bookmark (${s.bookmarks.length})`], ['#/jadwal', 'Jadwal belajar'], ['#/tentang', 'Tentang, sumber, dan batasan']].map(([h, l]) => <a key={h} href={h} className="row" style={{ minHeight: 52, borderTop: '1px solid var(--line)' }}>{l}</a>)}</section>
    {edit && <EditProfile onClose={() => setEdit(false)} />}
    {incoming && <Dialog title="Pulihkan cadangan?" onClose={() => setIncoming(null)}><p>Cadangan ini berisi {incoming.xp.toLocaleString('id-ID')} XP, {incoming.tryouts.length} try out, dan {Object.keys(incoming.stats).length} soal. Data yang ada sekarang akan diganti.</p><button className="btn" onClick={save}>Unduh data sekarang dulu</button><div className="row"><button className="btn grow" onClick={() => setIncoming(null)}>Batal</button><button className="btn go grow" onClick={() => { replaceState(incoming); setIncoming(null); toast('Cadangan dipulihkan.') }}>Pulihkan</button></div></Dialog>}
    {reset && <Dialog title="Hapus semua data?" onClose={() => setReset(false)}><p>XP, riwayat, jadwal, dan bookmark akan hilang dan tidak bisa dikembalikan tanpa cadangan.</p><div className="field"><label htmlFor="hapus">Ketik HAPUS untuk melanjutkan</label><input id="hapus" value={word} autoComplete="off" onChange={e => setWord(e.target.value)} /></div><div className="row"><button className="btn grow" onClick={() => setReset(false)}>Batal</button><button className="btn bad grow" disabled={word.trim().toUpperCase() !== 'HAPUS'} onClick={() => { resetAll(); location.hash = '#/' }}>Hapus data</button></div></Dialog>}
  </div>
}
function EditProfile({ onClose }: { onClose: () => void }) {
  const cur = useStore(s => s.profile), [p, setP] = useState(cur), set = (x: Partial<typeof p>) => setP(o => ({ ...o, ...x }))
  return <Dialog title="Ubah profil" onClose={onClose}><form className="stack s24" onSubmit={e => { e.preventDefault(); update(s => { s.profile = { ...p, theme: s.profile.theme, name: p.name.trim() } }); onClose() }}>
    <div className="field"><label htmlFor="n">Nama panggilan</label><input id="n" maxLength={24} value={p.name} onChange={e => set({ name: e.target.value })} /></div>
    <fieldset className="field"><legend>Avatar</legend><div className="seg">{Array.from({ length: AVATARS }, (_, i) => <label key={i}><input type="radio" name="av" aria-label={`Avatar ${i + 1}`} checked={p.avatar === i} onChange={() => set({ avatar: i })} /><span style={{ padding: 6 }}><Avatar i={i} name={p.name} size={36} /></span></label>)}</div></fieldset>
    <div className="g2"><div className="field"><label htmlFor="tt">Target skor</label><input id="tt" type="number" min={311} max={550} required value={p.target || ''} onChange={e => set({ target: +e.target.value })} /></div><div className="field"><label htmlFor="dd">Tanggal ujian</label><input id="dd" type="date" value={p.examDate ?? ''} onChange={e => set({ examDate: e.target.value || null })} /></div></div>
    <fieldset className="field"><legend>Target harian</legend><Seg name="mm" value={p.minutes} items={[10, 15, 30, 45, 60].map(n => [n, `${n} menit`])} onChange={minutes => set({ minutes })} /></fieldset>
    <fieldset className="field"><legend>Materi tersulit</legend><Seg<Subject> name="hh" value={p.hardest} items={SUBJECTS.map(k => [k, k])} onChange={hardest => set({ hardest })} /></fieldset>
    <div className="field"><label htmlFor="jj">Jenis kebutuhan</label><select id="jj" value={p.track} onChange={e => set({ track: e.target.value })}>{TRACKS.map(x => <option key={x.id} value={x.id}>{x.name}</option>)}</select></div>
    <button className="btn go">Simpan</button></form></Dialog>
}
