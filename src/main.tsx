import React from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import App from './App'
import './styles.css'
class EB extends React.Component<{ children: React.ReactNode }, { e?: Error }> {
  state: { e?: Error } = {}
  static getDerivedStateFromError(e: Error) { return { e } }
  render() { return this.state.e ? <div style={{ padding: 24, fontFamily: 'system-ui' }}><h1>Something went wrong</h1><p>{this.state.e.message}</p><button onClick={() => location.reload()}>Reload</button> <button onClick={() => { try { localStorage.removeItem('saa-guide-v1') } catch (_) {} location.reload() }}>Reset local data</button></div> : this.props.children }
}
createRoot(document.getElementById('root')!).render(<React.StrictMode><EB><HashRouter><App /></HashRouter></EB></React.StrictMode>)
;(window as any).__booted = true
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  const had = !!navigator.serviceWorker.controller
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (had) window.dispatchEvent(new Event('sw-updated')) })
  window.addEventListener('load', () => navigator.serviceWorker.register(import.meta.env.BASE_URL + 'sw.js', { scope: import.meta.env.BASE_URL }).then(r => r.update()).catch(() => {}))
}
