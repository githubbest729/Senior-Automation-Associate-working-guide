import { useEffect, useState } from 'react'
import { NavLink, Link, Route, Routes, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { mods, paths, trouble, prompts, glossary, objectives, fields, template } from './data'
import { useS, load, save, validate, P } from './store'
import Tools from './Tools'
const all = mods.flatMap(m => m.lessons.map(l => ({ ...l, mid: m.id })))
const pct = (n: number, d: number) => (d ? Math.round((n / d) * 100) : 0)
const Bar = ({ v }: { v: number }) => <div className="bar" role="progressbar" aria-valuenow={v}><i style={{ width: v + '%' }} /></div>

function Dashboard() {
  const [s] = useS(); const done = Object.keys(s.done).length
  const next = all.find(l => !s.done[l.id]); const obj = objectives[new Date().getDate() % objectives.length]
  return <><h1>Senior Automation Associate Working Guide</h1><p>Your practical handbook for workflow automation, AI agents, integrations, and operational excellence.</p>
    <div className="grid">
      <div className="card"><h3>Learning progress</h3><Bar v={pct(done, all.length)} /><p>{done} of {all.length} lessons complete</p>{next ? <Link to={`/m/${next.mid}`}>Continue: {next.title}</Link> : <p>All lessons complete.</p>}</div>
      <div className="card"><h3>Daily objective</h3><p>{obj}</p></div>
      <div className="card"><h3>Projects</h3><p style={{ fontSize: 28, margin: 0 }}>{s.projects.length}</p><Link to="/projects">Open workspace</Link></div>
      <div className="card"><h3>Skills checklist</h3>{paths.map(([n, , ms]) => { const ls = all.filter(l => ms.includes(l.mid)); return <div key={n}><small>{n}</small><Bar v={pct(ls.filter(l => s.done[l.id]).length, ls.length)} /></div> })}</div>
      <div className="card"><h3>Recently viewed</h3>{s.recent.length ? s.recent.map(r => <div key={r}><Link to={`/m/${r}`}>{mods.find(m => m.id === r)?.title}</Link></div>) : <p>Nothing yet. Open a module.</p>}</div>
      <div className="card"><h3>Bookmarks</h3>{Object.keys(s.marks).length ? Object.keys(s.marks).map(k => { const l = all.find(x => x.id === k); return l && <div key={k}><Link to={`/m/${l.mid}`}>{l.title}</Link></div> }) : <p>No bookmarks. Use Save on any lesson.</p>}</div>
    </div>
    <h2>Quick actions</h2><div className="row">
      <Link className="btn" to="/learn">Explore automation tools</Link><Link className="btn" to="/m/f">Learn API fundamentals</Link><Link className="btn" to="/tools">Build a workflow</Link>
      <Link className="btn" to="/reference">Troubleshoot an automation</Link><Link className="btn" to="/projects?new=1">Create a project</Link><Link className="btn" to="/projects?new=1&tpl=1">Open documentation template</Link></div></>
}
function Module() {
  const { id } = useParams(); const m = mods.find(x => x.id === id); const [s, up] = useS()
  useEffect(() => { if (m) up(p => ({ ...p, recent: [m.id, ...p.recent.filter(r => r !== m.id)].slice(0, 5) })) }, [id])
  if (!m) return <p>Module not found. <Link to="/learn">Back to learning</Link></p>
  const tog = (k: 'done' | 'marks', i: string) => up(p => { const o = { ...p[k] }; if (o[i]) delete o[i]; else o[i] = 1; return { ...p, [k]: o } })
  return <><p><Link to="/learn">Learn</Link> / {m.title}</p><h1>{m.title}</h1><span className="tag">{m.kind}</span><p>{m.summary}</p>
    {m.lessons.map(l => <div className="card" key={l.id} id={l.id}><h2>{l.title}</h2><p>{l.body}</p>{l.code && <pre>{l.code}</pre>}<p><b>Exercise:</b> {l.ex}</p>
      <div className="row"><label style={{ margin: 0 }}><input type="checkbox" style={{ width: 'auto' }} checked={!!s.done[l.id]} onChange={() => tog('done', l.id)} /> Complete</label>
        <button className="ghost" onClick={() => tog('marks', l.id)}>{s.marks[l.id] ? 'Saved' : 'Save'}</button></div>
      <label htmlFor={'n' + l.id}>My notes</label><textarea id={'n' + l.id} value={s.notes[l.id] ?? ''} onChange={e => up(p => ({ ...p, notes: { ...p.notes, [l.id]: e.target.value } }))} /></div>)}</>
}
function Learn() {
  const [s] = useS()
  return <><h1>Learning paths</h1>{paths.map(([n, lv, ms]) => { const ls = all.filter(l => ms.includes(l.mid)); return <div className="card" key={n}><div className="row"><h2 style={{ margin: 0 }}>{n}</h2><span className="tag">{lv}</span></div>
    <Bar v={pct(ls.filter(l => s.done[l.id]).length, ls.length)} /><div className="row" style={{ marginTop: 8 }}>{ms.map(i => <Link key={i} to={`/m/${i}`}>{mods.find(m => m.id === i)?.title}</Link>)}</div></div> })}
    <h2>All modules</h2><div className="grid">{mods.map(m => <Link key={m.id} to={`/m/${m.id}`} className="card" style={{ textDecoration: 'none', color: 'inherit' }}><h3>{m.title}</h3><small>{m.summary}</small></Link>)}</div></>
}
function Projects() {
  const [s, up] = useS(); const [q] = useSearchParams(); const [d, setD] = useState<P | null>(q.get('new') ? { id: '', status: 'Planned', name: '', ...(q.get('tpl') ? { docs: template } : {}) } : null)
  const saveP = () => { if (!d || !d.name?.trim()) return alert('Enter a project name.'); up(p => ({ ...p, projects: d.id ? p.projects.map(x => x.id === d.id ? d : x) : [...p.projects, { ...d, id: String(Date.now()) }] })); setD(null) }
  if (d) return <><h1>{d.id ? 'Edit project' : 'New project'}</h1><label htmlFor="pn">Project name</label><input id="pn" value={d.name ?? ''} onChange={e => setD({ ...d, name: e.target.value })} />
    <label htmlFor="ps">Status</label><select id="ps" value={d.status} onChange={e => setD({ ...d, status: e.target.value })}>{['Planned', 'Building', 'Testing', 'Live', 'Paused'].map(x => <option key={x}>{x}</option>)}</select>
    {fields.map(([k, n]) => <div key={k}><label htmlFor={'f' + k}>{n}</label><textarea id={'f' + k} value={d[k] ?? ''} onChange={e => setD({ ...d, [k]: e.target.value })} /></div>)}
    <p className="row"><button onClick={saveP}>Save project</button><button className="ghost" onClick={() => setD({ ...d, docs: template })}>Insert documentation template</button><button className="ghost" onClick={() => setD(null)}>Cancel</button></p></>
  return <><h1>Projects</h1><button onClick={() => setD({ id: '', status: 'Planned', name: '' })}>New project</button>
    {!s.projects.length && <p>No projects yet. Create one to document a real automation.</p>}
    {s.projects.map(p => <div className="card" key={p.id}><div className="row"><h2 style={{ margin: 0, flex: 1 }}>{p.name}</h2><span className="tag">{p.status}</span></div><p>{p.problem}</p>
      <div className="row"><button className="ghost" onClick={() => setD(p)}>Edit</button><button className="danger" onClick={() => confirm(`Delete "${p.name}"? This cannot be undone.`) && up(z => ({ ...z, projects: z.projects.filter(x => x.id !== p.id) }))}>Delete</button></div></div>)}</>
}
function Reference() {
  const [f, setF] = useState(''); const m = (t: string) => t.toLowerCase().includes(f.toLowerCase())
  return <><h1>Reference</h1><input placeholder="Filter troubleshooting and glossary" value={f} onChange={e => setF(e.target.value)} aria-label="Filter" />
    <h2>Troubleshooting library</h2>{trouble.filter(t => m(t.join(' '))).map(([n, b]) => <div className="card" key={n}><h3>{n}</h3><p>{b}</p></div>)}
    <h2>Glossary</h2>{glossary.filter(g => m(g.join(' '))).map(([n, b]) => <p key={n}><b>{n}</b>: {b}</p>)}</>
}
function Search() {
  const [q] = useSearchParams(); const t = (q.get('q') ?? '').toLowerCase().trim(); const [s] = useS(); const h = (x: string) => !!t && x.toLowerCase().includes(t)
  const r: [string, string, string][] = [
    ...mods.filter(m => h(m.title + m.summary)).map(m => ['Module', m.title, `/m/${m.id}`] as [string, string, string]),
    ...all.filter(l => h(l.title + l.body + l.ex)).map(l => ['Lesson', l.title, `/m/${l.mid}`] as [string, string, string]),
    ...trouble.filter(x => h(x.join(' '))).map(x => ['Troubleshooting', x[0], '/reference'] as [string, string, string]),
    ...glossary.filter(x => h(x.join(' '))).map(x => ['Glossary', x[0], '/reference'] as [string, string, string]),
    ...prompts.filter(x => h(x.join(' '))).map(x => ['Prompt', x[0], '/tools'] as [string, string, string]),
    ...s.projects.filter(p => h(Object.values(p).join(' '))).map(p => ['Project', p.name, '/projects'] as [string, string, string])]
  return <><h1>Search</h1>{!t ? <p>Type a term in the header search and press Enter.</p> : !r.length ? <p>No results for "{t}". Try a broader term.</p> : r.map(([c, n, to], i) => <div className="card" key={i}><span className="tag">{c}</span> <Link to={to}>{n}</Link></div>)}</>
}
function Settings() {
  const exp = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(load(), null, 2)], { type: 'application/json' })); a.download = 'automation-guide-backup.json'; a.click() }
  const imp = async (f?: File) => { if (!f) return; try { const v = validate(JSON.parse(await f.text())); if (!v) throw new Error('Unexpected file structure'); if (confirm('Replace current data with this file?')) { save(v); location.reload() } } catch (e) { alert('Import failed: ' + (e as Error).message) } }
  return <><h1>Settings and data</h1><p>All data stays in this browser (localStorage). Export regularly.</p><div className="row"><button onClick={exp}>Export JSON</button>
    <label className="btn ghost" style={{ margin: 0, border: '1px solid var(--bd)', color: 'var(--fg)', background: 'transparent' }}>Import JSON<input type="file" accept="application/json" hidden onChange={e => imp(e.target.files?.[0])} /></label>
    <button className="danger" onClick={() => confirm('Delete ALL progress, notes and projects? Export first if unsure.') && (localStorage.removeItem('saa-guide-v1'), location.reload())}>Reset all data</button></div>
    <h2>Install and version</h2><p>Chrome/Edge: use the Install button in the header or the address bar. iPhone/iPad Safari: Share, then Add to Home Screen. Android Chrome: menu, then Install app.</p><p>Version {__APP_VERSION__}. <a href="privacy.html">Privacy</a></p></>
}
const links: [string, string][] = [['/', 'Dashboard'], ['/learn', 'Learn'], ['/projects', 'Projects'], ['/tools', 'Tools'], ['/reference', 'Reference'], ['/settings', 'Settings']]
export default function App() {
  const [s, up] = useS(); const nav = useNavigate(); const [open, setOpen] = useState(false); const [on, setOn] = useState(navigator.onLine); const [q, setQ] = useState(''); const [upd, setUpd] = useState(false); const [ip, setIp] = useState<any>(null)
  useEffect(() => { const u = () => setUpd(true), b = (e: Event) => { e.preventDefault(); setIp(e) }; addEventListener('sw-updated', u); addEventListener('beforeinstallprompt', b); return () => { removeEventListener('sw-updated', u); removeEventListener('beforeinstallprompt', b) } }, [])
  useEffect(() => { document.documentElement.dataset.theme = s.theme }, [s.theme])
  useEffect(() => { const a = () => setOn(true), b = () => setOn(false); addEventListener('online', a); addEventListener('offline', b); return () => { removeEventListener('online', a); removeEventListener('offline', b) } }, [])
  return <>{upd && <div className="off" role="status">A new version is ready. <button className="ghost" style={{ color: '#fff', padding: '1px 8px' }} onClick={() => location.reload()}>Reload</button></div>}{!on && <div className="off">Offline: saved content and your data still work.</div>}<div className="app">
    <nav className={'side' + (open ? ' open' : '')} aria-label="Main" onClick={() => setOpen(false)}><b style={{ display: 'block', margin: '4px 10px 12px' }}>Automation Guide</b>{links.map(([to, n]) => <NavLink key={to} to={to} end={to === '/'}>{n}</NavLink>)}</nav>
    <div><header className="top"><button className="menu ghost" aria-label="Menu" onClick={() => setOpen(!open)}>Menu</button>
      <input type="search" placeholder="Search guide, tools, projects" value={q} aria-label="Search" onChange={e => setQ(e.target.value)} onKeyDown={e => e.key === 'Enter' && nav('/search?q=' + encodeURIComponent(q))} />
      {ip && <button onClick={() => { ip.prompt(); setIp(null) }}>Install</button>}<button className="ghost" onClick={() => up(p => ({ ...p, theme: p.theme === 'dark' ? 'light' : 'dark' }))}>{s.theme === 'dark' ? 'Light' : 'Dark'}</button></header>
      <main><Routes><Route path="/" element={<Dashboard />} /><Route path="/learn" element={<Learn />} /><Route path="/m/:id" element={<Module />} /><Route path="/projects" element={<Projects />} /><Route path="/tools" element={<Tools />} /><Route path="/reference" element={<Reference />} /><Route path="/search" element={<Search />} /><Route path="/settings" element={<Settings />} /><Route path="*" element={<p>Page not found. <Link to="/">Go to dashboard</Link></p>} /></Routes></main></div></div></>
}
