import { Smartphone, X } from 'lucide-react'
import { useState } from 'react'
import { copyText } from '../actions'
import { deviceKind, isInstalled, promptInstall, useInstall } from '../pwa'
import { Dialog } from './base'

const SITE = 'https://hafidhizza06.github.io/ruang-skd/'
const STEPS = {
  android: ['Tekan menu titik tiga di pojok kanan atas Chrome.', 'Pilih **Instal aplikasi** atau **Tambahkan ke layar utama**.', 'Tekan **Instal**. Ikon Ruang SKD muncul di layar utama.'],
  ios: ['Tekan tombol **Bagikan**, yaitu kotak dengan panah ke atas. Di iOS terbaru tombol ini bisa berada di menu titik tiga.', 'Gulir ke bawah, lalu pilih **Tambah ke Layar Utama**.', 'Tekan **Tambah**. Ikon Ruang SKD muncul di layar utama.'],
  inapp: ['Tekan menu di pojok layar ini.', 'Pilih **Buka di peramban**, Chrome, atau Safari.', 'Tekan lagi tombol pasang di Ruang SKD.'],
  desktop: ['Buka alamat Ruang SKD di ponselmu, lalu tekan tombol pasang di sana.', 'Untuk memasang di komputer ini, tekan ikon instal di ujung kanan bilah alamat Chrome atau Edge.'],
}
const bold = (t: string) => t.split('**').map((x, i) => i % 2 ? <strong key={i}>{x}</strong> : x)

/** Tombol pasang. Memakai dialog bawaan peramban bila tersedia, selain itu menampilkan langkah sesuai perangkat. */
export function InstallButton({ className = 'btn', compact }: { className?: string; compact?: boolean }) {
  const ready = useInstall(), [help, setHelp] = useState(false), kind = deviceKind()
  if (isInstalled()) return null
  return <>
    <button className={className} aria-label={compact ? 'Pasang aplikasi' : undefined} onClick={() => ready ? void promptInstall() : setHelp(true)}><Smartphone size={compact ? 22 : 18} />{!compact && 'Pasang aplikasi'}</button>
    {help && <Dialog title="Pasang Ruang SKD" onClose={() => setHelp(false)}>
      {kind === 'inapp' && <p>Tautan ini terbuka di dalam aplikasi lain, jadi belum bisa dipasang dari sini.</p>}
      <ol className="walk TWK">{STEPS[kind].map((t, i) => <li key={i}><b>{i + 1}</b><p>{bold(t)}</p></li>)}</ol>
      {kind === 'ios' && <p className="note TO small">Di iPhone, progres di Safari tidak otomatis ikut ke aplikasi. Kalau sudah pernah belajar di sini, unduh cadangan dari Profil dulu, lalu pulihkan di aplikasi.</p>}
      {(kind === 'inapp' || kind === 'desktop') && <button className="btn" onClick={() => copyText(SITE, 'Tautan tersalin.')}>Salin tautan</button>}
      <button className="btn go" onClick={() => setHelp(false)}>Mengerti</button>
    </Dialog>}
  </>
}

const HIDE = 'ruangskd:pasang'
/** Ajakan di beranda. Setelah ditutup, tombol tetap ada di bilah atas dan Profil. */
export function InstallCard() {
  const [hide, setHide] = useState(() => { try { return localStorage.getItem(HIDE) === 'tutup' } catch { return false } })
  if (hide || isInstalled()) return null
  const close = () => { try { localStorage.setItem(HIDE, 'tutup') } catch { /* hanya preferensi */ } setHide(true) }
  return <section className="card install TWK"><span className="badge-i"><Smartphone size={22} /></span><div className="grow"><h2>Pasang di ponselmu</h2><p className="small mute">Buka langsung dari layar utama, layar penuh, dan tetap bisa dipakai offline.</p></div><InstallButton className="btn go" /><button className="icon" aria-label="Tutup ajakan pasang" onClick={close}><X size={20} /></button></section>
}
