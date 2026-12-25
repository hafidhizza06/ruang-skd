import { Layers } from 'lucide-react'
import { SUBJECTS, SUBJECT_NAME, topicsOf } from '../config/topics'
import { nextLesson, topicPerf } from '../engine/progress'
import { useStore } from '../storage/store'
import type { Subject } from '../types'
import { Bar, Door, pct } from '../ui/base'
import { useState } from 'react'

let lastTab: Subject | null = null
export function Learn() {
  const s = useStore(x => x), next = nextLesson(s), tp = topicPerf(s)
  const [tab, setTab] = useState<Subject>(() => lastTab ?? topicsSubject(next) ?? 'TWK')
  const ts = topicsOf(tab), done = ts.filter(t => s.lessons[t.id]?.done).length, n = nextLesson(s, tab)
  return (
    <div className="stack s24">
      <div className="row between"><div className="grow" style={{ flexBasis: 280 }}><h1>Kelas privat</h1><p className="mute">Setiap materi adalah satu ruang. Pintunya terbuka lebih lebar seiring kamu belajar.</p></div><a className="btn" href="#/kartu"><Layers size={20} />Flashcard</a></div>
      <div className="tabs" role="tablist" aria-label="Kelompok materi">{SUBJECTS.map(k => <button key={k} id={'tab-' + k} role="tab" aria-selected={tab === k} aria-controls="denah" className={k} onClick={() => { lastTab = k; setTab(k) }}>{k}</button>)}</div>
      <section className={'stack page ' + tab} id="denah" key={tab} role="tabpanel" aria-labelledby={'tab-' + tab}>
        <div className="row between"><h2>{SUBJECT_NAME[tab]}</h2><span className="small mute num">{done} dari {ts.length} ruang selesai</span></div>
        <Bar value={done / ts.length} label={`Progres materi ${tab}`} />
        <div className="denah">{ts.map((t, i) => {
          const l = s.lessons[t.id], p = tp[t.id]
          return <a key={t.id} href={'#/belajar/' + t.id} className={t.id === n ? 'next' : ''}>
            <span className="no">{i + 1}. {t.group}{t.id === n && (l?.step ? ', lanjutkan di sini' : ', mulai di sini')}</span>
            <Door value={l?.done ? 1 : (l?.step ?? 0) / 10} />
            <h3>{t.name}</h3>
            <p className="small mute">{l?.done ? `Selesai, mini quiz ${pct(l.quiz ?? 0)}` : l?.step ? `Lanjut di bagian ${l.step + 1} dari 10` : t.blurb}{p.n > 0 && `. Penguasaan ${pct(p.mastery)}`}</p>
          </a>
        })}</div>
      </section>
    </div>
  )
}
const topicsSubject = (id: string | null) => id ? SUBJECTS.find(k => topicsOf(k).some(t => t.id === id)) : undefined
