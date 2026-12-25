import { EXAM, TRACKS } from '../config/exam'
import { TOPICS } from '../config/topics'
import { tanggal } from '../ui/base'

export const About = () => <div className="lesson stack s24">
  <h1>Tentang Ruang SKD</h1>
  <section className="card stack"><h2>Apa ini</h2><p>Ruang SKD adalah alat belajar mandiri. Situs ini tidak berafiliasi dengan BKN, Kementerian PANRB, atau instansi mana pun.</p><p>Semua soal ditulis untuk latihan berdasarkan kisi-kisi. Tidak ada soal bocoran atau soal resmi BKN, dan skor di sini tidak memprediksi kelulusan.</p></section>
  <section className="card stack"><h2>Aturan yang dipakai</h2><p>Jumlah soal, waktu, pembobotan, dan nilai ambang batas mengikuti <a href={EXAM.referenceUrl} target="_blank" rel="noreferrer">{EXAM.reference}</a>. Terakhir diperiksa {tanggal(EXAM.verifiedOn)}.</p>
    <table><thead><tr><th>Kebutuhan</th><th>Syarat nilai</th></tr></thead><tbody>{TRACKS.map(t => <tr key={t.id}><td>{t.name}</td><td>{[...Object.entries(t.sections).map(([k, v]) => `${k} ${v}`), t.total && `total ${t.total}`].filter(Boolean).join(', ')}</td></tr>)}</tbody></table>
    <p className="small mute">Peserta disabilitas sensorik netra mendapat 130 menit. Simulasi di sini memakai 100 menit.</p>
    <p className="small mute">Materi tambahan yang tidak disebut eksplisit di kisi-kisi {EXAM.year}: {TOPICS.filter(t => !t.official).map(t => t.name).join(', ')}. Materi ini tetap disediakan sebagai latihan dasar.</p></section>
  <section className="card stack"><h2>Mutu soal</h2><p>Kunci, hitungan, dan bobot diperiksa ulang dengan bantuan AI dan tes otomatis, belum ditinjau ahli. Sebagian soal numerik dan figural dibuat dari pola dengan angka atau gambar berbeda. Kalau menemukan yang janggal, cocokkan dengan sumber resmi.</p></section>
  <section className="card stack"><h2>Privasi</h2><p>Tanpa akun, tanpa pelacak. Nama, jawaban, dan riwayat hanya disimpan di peramban perangkatmu. Tutor Jip memakai materi tersimpan dan tidak mengirim apa pun.</p></section>
</div>
