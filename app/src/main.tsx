import { Component, StrictMode, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import { startPwa } from './pwa'
import './styles.css'

class Guard extends Component<{ children: ReactNode }, { bad: boolean }> {
  state = { bad: false }
  static getDerivedStateFromError() { return { bad: true } }
  componentDidCatch(e: unknown) { console.error(e) }
  render() {
    return this.state.bad
      ? <main className="main"><div className="card stack" style={{ marginTop: 40 }}><h1>Halaman ini gagal dibuka</h1><p>Data belajarmu masih tersimpan di perangkat ini. Muat ulang untuk melanjutkan.</p><button className="btn go" onClick={() => { location.hash = '#/'; location.reload() }}>Muat ulang</button></div></main>
      : this.props.children
  }
}
createRoot(document.getElementById('root')!).render(<StrictMode><Guard><App /></Guard></StrictMode>)
startPwa()
