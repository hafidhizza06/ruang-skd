import { swap } from '../router'
import { getState, replaceState, setExam } from '../storage/store'
import { unpack } from '../storage/transfer'
import { Jip, Skeleton, useAsync } from '../ui/base'
import { toast } from '../ui/toast'

/** Penerima progres dari alamat lama. Selalu meminta persetujuan sebelum mengganti data. */
export function Move({ code }: { code: string }) {
  const { data, error } = useAsync(() => unpack(code), [code]), cur = getState(), busy = cur.xp > 0 || Object.keys(cur.stats).length > 0
  const accept = () => { replaceState(data!.state); setExam(data!.exam); swap(''); toast('Progres berhasil dipindahkan.') }
  return <main className="main"><div className="lesson card stack" style={{ marginTop: 32 }}>
    <Jip size={72} />
    {error ? <><h1>Progres gagal dibaca</h1><p>Kembali ke alamat lama, unduh cadangan, lalu pulihkan dari halaman Profil di sini.</p><button className="btn go" onClick={() => swap('')}>Buka Ruang SKD</button></>
      : !data ? <Skeleton h={120} /> : <><h1>Pindahkan progres ke sini?</h1>
        <p>Dari alamat lama{data.state.profile.name && ` atas nama ${data.state.profile.name}`}: {data.state.xp.toLocaleString('id-ID')} XP, {data.state.tryouts.length} try out, dan {Object.keys(data.state.stats).length} soal{data.exam ? ', termasuk try out yang masih berjalan' : ''}.</p>
        {busy && <p className="note TO">Di sini sudah ada progres dengan {cur.xp.toLocaleString('id-ID')} XP. Progres itu akan diganti.</p>}
        <button className="btn go" onClick={accept}>Pindahkan progres</button><button className="btn" onClick={() => swap('')}>Jangan pindahkan</button></>}
  </div></main>
}
