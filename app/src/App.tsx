import { BookOpen, CalendarDays, Dumbbell, Home as HomeIcon, Moon, PanelLeft, Sun, Timer, User } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { prepareToday } from './actions'
import { levelOf } from './config/gamification'
import { warmUp } from './content'
import { useRoute } from './router'
import { dayOf } from './storage/state'
import { update, useExam, useStorageOk, useStore } from './storage/store'
import { Bar, Logo } from './ui/base'
import { InstallButton } from './ui/install'
import { Toasts } from './ui/toast'
import { About } from './pages/About'
import { Bookmarks } from './pages/Bookmarks'
import { Cards } from './pages/Cards'
import { ExamPage } from './pages/Exam'
import { Home } from './pages/Home'
import { Learn } from './pages/Learn'
import { LessonPage } from './pages/Lesson'
import { Move } from './pages/Move'
import { Onboarding } from './pages/Onboarding'
import { Plan } from './pages/Plan'
import { Practice } from './pages/Practice'
import { ProfilePage } from './pages/Profile'
import { Result } from './pages/Result'
import { SessionPage } from './pages/Session'
import { Tryout } from './pages/Tryout'

const NAV = [
  { to: '', label: 'Beranda', icon: HomeIcon, own: [''] },
  { to: 'belajar', label: 'Belajar', icon: BookOpen, own: ['belajar', 'kartu'] },
  { to: 'latihan', label: 'Latihan', icon: Dumbbell, own: ['latihan', 'sesi', 'bookmark'] },
  { to: 'tryout', label: 'Try Out', icon: Timer, own: ['tryout', 'hasil'] },
  { to: 'jadwal', label: 'Jadwal', icon: CalendarDays, own: ['jadwal'], side: true },
  { to: 'profil', label: 'Profil', icon: User, own: ['profil', 'tentang'] },
]
const TITLES: Record<string, string> = { '': 'Beranda', belajar: 'Belajar', kartu: 'Flashcard', latihan: 'Latihan', sesi: 'Sesi latihan', tryout: 'Try Out', ujian: 'Simulasi CAT', hasil: 'Hasil try out', jadwal: 'Jadwal belajar', profil: 'Profil', bookmark: 'Bookmark', tentang: 'Tentang' }

function Page({ route: [a, b] }: { route: string[] }) {
  switch (a) {
    case '': return <Home />
    case 'belajar': return b ? <LessonPage key={b} topic={b} /> : <Learn />
    case 'kartu': return <Cards />
    case 'latihan': return <Practice key={b} preset={b} />
    case 'sesi': return <SessionPage />
    case 'tryout': return <Tryout />
    case 'hasil': return <Result key={b} id={b} />
    case 'jadwal': return <Plan />
    case 'profil': return <ProfilePage />
    case 'bookmark': return <Bookmarks />
    case 'tentang': return <About />
    default: return <div className="card stack"><h1>Halaman tidak ditemukan</h1><p>Tautan ini tidak ada di Ruang SKD.</p><a className="btn go" href="#/">Ke beranda</a></div>
  }
}

function useTheme() {
  const theme = useStore(s => s.profile.theme), [sys, setSys] = useState(() => matchMedia('(prefers-color-scheme: dark)').matches)
  useEffect(() => { const m = matchMedia('(prefers-color-scheme: dark)'), f = () => setSys(m.matches); m.addEventListener('change', f); return () => m.removeEventListener('change', f) }, [])
  const dark = theme === 'dark' || (theme === 'system' && sys)
  useEffect(() => { document.documentElement.dataset.theme = dark ? 'dark' : 'light' }, [dark])
  return { dark, toggle: () => update(s => { s.profile.theme = dark ? 'light' : 'dark' }) }
}

/** Hitung waktu belajar hanya saat tab terlihat dan pengguna aktif dalam 90 detik terakhir */
function useStudyClock() {
  useEffect(() => {
    let last = 0
    const seen = () => { last = Date.now() }
    const names = ['pointerdown', 'keydown', 'scroll'] as const
    names.forEach(n => addEventListener(n, seen, { passive: true }))
    const t = setInterval(() => {
      const r = location.hash.split('/')[1]
      if (document.visibilityState === 'visible' && Date.now() - last < 90000 && ['belajar', 'kartu', 'sesi', 'ujian', 'hasil'].includes(r)) update(s => { dayOf(s).sec += 15 })
    }, 15000)
    return () => { clearInterval(t); names.forEach(n => removeEventListener(n, seen)) }
  }, [])
}

export function App() {
  const route = useRoute(), theme = useTheme(), onboarded = useStore(s => s.profile.onboarded), xp = useStore(s => s.xp)
  const exam = useExam(), storageOk = useStorageOk(), main = useRef<HTMLElement>(null), first = useRef(true)
  const [mini, setMini] = useState(() => { try { return localStorage.getItem('ruangskd:sidebar') === 'mini' } catch { return false } })
  const key = route.join('/'), page = route[0]
  useStudyClock()
  useEffect(() => {
    prepareToday()
    const f = () => { if (document.visibilityState === 'visible') prepareToday() }
    document.addEventListener('visibilitychange', f)
    const t = setTimeout(warmUp, 1500)
    return () => { document.removeEventListener('visibilitychange', f); clearTimeout(t) }
  }, [])
  useEffect(() => {
    document.title = (TITLES[page] ? TITLES[page] + ' · ' : '') + 'Ruang SKD'
    if (first.current) { first.current = false; return }
    scrollTo(0, 0)
    main.current?.focus({ preventScroll: true })
  }, [key, page])

  if (page === 'pindah') return <><Move code={route[1] ?? ''} /><Toasts /></>
  if (page === 'ujian') return <ExamPage />
  if (!onboarded) return <Onboarding />
  const lv = levelOf(xp)
  const collapse = () => setMini(m => { try { localStorage.setItem('ruangskd:sidebar', m ? 'full' : 'mini') } catch { /* hanya preferensi */ } return !m })
  const current = (n: typeof NAV[number]) => n.own.includes(page) ? 'page' as const : undefined
  const ThemeIcon = theme.dark ? Sun : Moon, themeLabel = theme.dark ? 'Mode terang' : 'Mode gelap'
  return (
    <div className={'app' + (mini ? ' mini' : '')}>
      <a className="skip" href="#isi" onClick={e => { e.preventDefault(); main.current?.focus() }}>Langsung ke isi</a>
      <aside className="side">
        <a className="brand" href="#/" aria-label="Ruang SKD, beranda"><Logo /><b>Ruang SKD</b></a>
        <nav aria-label="Menu utama" style={{ display: 'grid', gap: 4 }}>{NAV.map(n => <a key={n.to} href={'#/' + n.to} aria-current={current(n)} aria-label={n.label} title={mini ? n.label : undefined}><n.icon size={20} /><b>{n.label}</b></a>)}</nav>
        <div className="end">
          <div className="lvl"><span>Level {lv.index}, {lv.name}</span><Bar value={lv.progress} label="Progres level" /><span className="num" style={{ color: '#B4C1D8' }}>{xp.toLocaleString('id-ID')} XP</span></div>
          <button onClick={theme.toggle} aria-label={themeLabel}><ThemeIcon size={20} /><b>{themeLabel}</b></button>
          <button onClick={collapse} aria-label={mini ? 'Lebarkan menu' : 'Ciutkan menu'} aria-expanded={!mini}><PanelLeft size={20} /><b>Ciutkan menu</b></button>
        </div>
      </aside>
      <div style={{ minWidth: 0 }}>
        <header className="top"><a className="brand" href="#/"><Logo size={28} />Ruang SKD</a>
          <div className="row nowrap" style={{ gap: 0 }}><InstallButton className="icon" compact /><a className="icon" href="#/jadwal" aria-label="Jadwal belajar"><CalendarDays size={22} /></a><button className="icon" onClick={theme.toggle} aria-label={themeLabel}><ThemeIcon size={22} /></button></div>
        </header>
        <main className="main" id="isi" ref={main} tabIndex={-1}>
          {!storageOk && <p className="note TO" role="alert" style={{ marginBottom: 16 }}>Penyimpanan peramban penuh atau diblokir, jadi progres terbaru mungkin hilang. Unduh cadangan dari halaman Profil.</p>}
          {exam && <p className="note TO row between" style={{ marginBottom: 16 }}><strong>Try out masih berjalan dan waktunya terus dihitung.</strong><a className="btn go sm" href="#/ujian">Kembali ke try out</a></p>}
          <div className="page" key={key}><Page route={route} /></div>
        </main>
      </div>
      <nav className="bottom" aria-label="Menu utama">{NAV.filter(n => !n.side).map(n => <a key={n.to} href={'#/' + n.to} aria-current={current(n)}><span><n.icon size={22} /></span>{n.label}</a>)}</nav>
      <Toasts />
    </div>
  )
}
