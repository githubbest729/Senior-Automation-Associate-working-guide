import { useEffect, useRef, useState } from 'react'
import { NavLink, Link, Route, Routes, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { mods, paths, trouble, prompts, glossary, objectives, fields, template } from './data'
import { useS, load, save, validate, toast, P, S } from './store'
import Tools from './Tools'
import { Onboarding, Workspace, Templates, Simulations, Assessment, More } from './Work'
import { pct, addDay } from './lib'
const all = mods.flatMap(m => m.lessons.map(l => ({ ...l, mid: m.id })))
const Bar = ({ v }: { v: number }) => <div className="bar" role="progressbar" aria-valuenow={v}><i style={{ width: v + '%' }} /></div>

const IC: Record<string, string> = {"home": "M3 11l9-8 9 8M5 10v10h14V10", "learn": "M4 4h6a2 2 0 012 2v14a2 2 0 00-2-2H4zM20 4h-6a2 2 0 00-2 2v14a2 2 0 012-2h6z", "projects": "M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2z", "tools": "M14 6l4 4-9 9H5v-4zM13 7l4 4", "ref": "M12 3a9 9 0 100 18 9 9 0 000-18zM9.5 9.5a2.5 2.5 0 114 2c-1 .7-1.5 1-1.5 2M12 17h.01", "settings": "M4 7h10M18 7h2M4 17h2M10 17h10M14 5v4M6 15v4", "search": "M11 4a7 7 0 100 14 7 7 0 000-14zM21 21l-4.3-4.3", "check": "M5 12l5 5 9-10", "moon": "M20 14A8 8 0 1110 4a6 6 0 0010 10z", "sun": "M12 8a4 4 0 100 8 4 4 0 000-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M19 5l-1.5 1.5M6.5 17.5L5 19", "arrow": "M5 12h14M13 6l6 6-6 6", "download": "M12 4v11M7 11l5 5 5-5M5 20h14"}
const I = ({ n }: { n: string }) => <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={IC[n]} /></svg>
const Ring = ({ v, s = 56 }: { v: number; s?: number }) => { const r = s / 2 - 4, c = 2 * Math.PI * r; return <svg width={s} height={s} role="img" aria-label={v + ' percent complete'}><circle cx={s / 2} cy={s / 2} r={r} className="rt" /><circle cx={s / 2} cy={s / 2} r={r} className="rv" strokeDasharray={c} strokeDashoffset={c * (1 - v / 100)} transform={`rotate(-90 ${s / 2} ${s / 2})`} /><text x="50%" y="50%" dy=".35em" textAnchor="middle" className="rn">{v}%</text></svg> }
const pathStats = (ms: string[], s: S) => { const ls = all.filter(l => ms.includes(l.mid)), d = ls.filter(l => s.done[l.id]).length; return { d, n: ls.length, v: pct(d, ls.length), next: ls.find(l => !s.done[l.id]) } }
const Empty = ({ t, b, to, a }: { t: string; b: string; to?: string; a?: string }) => <div className="empty"><h2>{t}</h2><p>{b}</p>{to && <Link className="btn" to={to}>{a}</Link>}</div>
const acts: [string, string, string][] = [['/learn', 'Explore automation tools', 'learn'], ['/m/f', 'Learn API fundamentals', 'ref'], ['/tools', 'Build a workflow', 'tools'], ['/reference', 'Troubleshoot an automation', 'ref'], ['/projects?new=1', 'Create a project', 'projects'], ['/projects?new=1&tpl=1', 'Open documentation template', 'download']]
function Dashboard() {
  const [s] = useS(); const done = Object.keys(s.done).length, v = pct(done, all.length), next = all.find(l => !s.done[l.id]); const obj = objectives[new Date().getDate() % objectives.length]
  const marks = Object.keys(s.marks).map(k => all.find(x => x.id === k)).filter(Boolean) as typeof all
  return <><header className="ph"><p className="sub">{new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</p><h1>Senior Automation Associate Working Guide</h1><p className="lead">Your practical handbook for workflow automation, AI agents, integrations, and operational excellence.</p></header>
    <div className="cols"><div>
      <section className="panel cont"><Ring v={v} s={72} /><div><h2>{next ? 'Continue where you left off' : 'Every lesson complete'}</h2><p>{next ? next.title : 'Review your notes or start a project.'}</p></div>{next ? <Link className="btn" to={`/m/${next.mid}`}>Resume lesson <I n="arrow" /></Link> : <Link className="btn" to="/projects">Open projects</Link>}</section>
      <h2 className="sh">Learning journeys</h2><div className="list">{paths.map(([n, lv, ms]) => { const p = pathStats(ms, s); return <Link key={n} to="/learn" className="ri"><div className="t"><b>{n}</b><span className={'chip' + (p.v === 100 ? ' ok' : '')}>{p.v === 100 ? 'Complete' : lv}</span></div><div className="bar"><i style={{ width: p.v + '%' }} /></div><small>{p.d} of {p.n} lessons{p.next ? '. Next: ' + p.next.title : ''}</small></Link> })}</div></div>
    <aside><section className="panel"><h2>Today's objective</h2><p className="obj">{obj}</p></section>
      <div className="stats"><div><b>{done}</b><small>lessons done</small></div><div><b>{s.projects.length}</b><small>projects</small></div><div><b>{marks.length}</b><small>saved</small></div></div>
      <section className="panel"><h2>Quick actions</h2><div className="acts">{acts.map(([to, n, ic]) => <Link key={n} to={to}><I n={ic} />{n}</Link>)}</div></section>
      <section className="panel"><h2>Recently viewed</h2>{s.recent.length ? s.recent.map(r => <div key={r}><Link to={`/m/${r}`}>{mods.find(m => m.id === r)?.title}</Link></div>) : <small>Open a module and it will appear here.</small>}
        <h2 style={{ marginTop: 14 }}>Saved lessons</h2>{marks.length ? marks.map(l => <div key={l.id}><Link to={`/m/${l.mid}`}>{l.title}</Link></div>) : <small>Use Save on a lesson to bookmark it.</small>}</section></aside></div></>
}
function Module() {
  const { id } = useParams(); const m = mods.find(x => x.id === id); const [s, up] = useS()
  useEffect(() => { if (m) up(p => ({ ...p, recent: [m.id, ...p.recent.filter(r => r !== m.id)].slice(0, 5) })) }, [id])
  if (!m) return <Empty t="Module not found" b="That module does not exist." to="/learn" a="Back to learning" />
  const tog = (k: 'done' | 'marks', i: string) => up(p => { const o = { ...p[k] }; if (o[i]) delete o[i]; else o[i] = 1; return { ...p, [k]: o, days: k === 'done' ? addDay(p.days) : p.days } })
  const d = m.lessons.filter(l => s.done[l.id]).length, i = mods.indexOf(m), pv = mods[i - 1], nx = mods[i + 1]
  return <><p><Link to="/learn">Learning journeys</Link> / {m.title}</p><header className="ph"><h1>{m.title}</h1><p className="lead">{m.summary}</p><div className="row"><span className="chip">{m.kind}</span><small>{d} of {m.lessons.length} lessons complete</small></div></header>
    {m.lessons.map(l => <section className="lesson" key={l.id} id={l.id}><h2>{l.title}</h2><p>{l.body}</p>{l.code && <pre>{l.code}</pre>}<div className="ex"><b>Exercise</b><p>{l.ex}</p></div>
      <div className="row"><button aria-pressed={!!s.done[l.id]} className={s.done[l.id] ? '' : 'ghost'} onClick={() => { tog('done', l.id); toast(s.done[l.id] ? 'Marked incomplete' : 'Lesson complete') }}><I n="check" />{s.done[l.id] ? 'Completed' : 'Mark complete'}</button>
        <button className="ghost" aria-pressed={!!s.marks[l.id]} onClick={() => { tog('marks', l.id); toast(s.marks[l.id] ? 'Bookmark removed' : 'Bookmarked') }}>{s.marks[l.id] ? 'Saved' : 'Save'}</button></div>
      <label htmlFor={'n' + l.id}>My notes</label><textarea id={'n' + l.id} placeholder="Notes save automatically on this device." value={s.notes[l.id] ?? ''} onChange={e => up(p => ({ ...p, notes: { ...p.notes, [l.id]: e.target.value } }))} /></section>)}
    <div className="pager">{pv ? <Link className="btn ghost" to={`/m/${pv.id}`}>Previous: {pv.title}</Link> : <span />}{nx && <Link className="btn" to={`/m/${nx.id}`}>Next: {nx.title} <I n="arrow" /></Link>}</div></>
}
function Learn() {
  const [s] = useS()
  return <><header className="ph"><h1>Learning journeys</h1><p className="lead">Seven structured paths. Complete each lesson and your next step appears here and on the dashboard.</p></header>
    {paths.map(([n, lv, ms]) => { const p = pathStats(ms, s); return <section className="panel" key={n}><div className="jh"><Ring v={p.v} /><div><h2>{n}</h2><span className="chip on" style={{ marginLeft: 0 }}>{lv}</span> <small>{p.d} of {p.n} lessons</small></div>{p.next ? <Link className="btn ghost" to={`/m/${p.next.mid}`}>Next: {p.next.title}</Link> : <span className="chip ok">Complete</span>}</div>
      <ol className="steps">{ms.map(id => { const m = mods.find(x => x.id === id)!, d = m.lessons.filter(l => s.done[l.id]).length, st = d === m.lessons.length ? 'done' : d ? 'now' : 'todo'; return <li key={id} className={st}><span className="node">{st === 'done' && <I n="check" />}</span><Link to={`/m/${id}`}><b>{m.title}</b><small>{m.summary} ({d}/{m.lessons.length} lessons)</small></Link></li> })}</ol></section> })}</>
}
const STEPS = ['Define scope', 'Map the process', 'Build the workflow', 'Test with sample data', 'Document', 'Deploy and monitor']
const groups: [string, string, string[]][] = [['Objective', 'What problem are you solving and what does success look like?', ['problem', 'outcome']], ['Process', 'How the work happens today and how it will run once automated.', ['manual', 'auto']], ['Workflow', 'The tools, endpoints, trigger and actions you will implement.', ['tools', 'integrations', 'design']], ['Delivery', 'Testing, failure handling, rollout and the written record.', ['testing', 'errors', 'deploy', 'issues', 'docs']]]
function Projects() {
  const [s, up] = useS(); const [q] = useSearchParams(); const [d, setD] = useState<P | null>(q.get('new') ? { id: '', status: 'Planned', name: '', ...(q.get('tpl') ? { docs: template } : {}) } : null)
  const saveP = () => { if (!d || !d.name?.trim()) return toast('Enter a project name first.'); up(p => ({ ...p, projects: d.id ? p.projects.map(x => x.id === d.id ? d : x) : [...p.projects, { ...d, id: String(Date.now()) }] })); setD(null); toast('Project saved') }
  const fl = Object.fromEntries(fields); const sd = (p: P) => (p.steps ?? '').split(',').filter(Boolean)
  if (d) return <><header className="ph"><h1>{d.id ? 'Edit project' : 'New project'}</h1><p className="lead">Work top to bottom. Fill what you know; the checklist tracks delivery.</p></header>
    <section className="panel"><label htmlFor="pn" style={{ marginTop: 0 }}>Project name</label><input id="pn" value={d.name ?? ''} onChange={e => setD({ ...d, name: e.target.value })} /><label htmlFor="ps">Status</label><select id="ps" value={d.status} onChange={e => setD({ ...d, status: e.target.value })}>{['Planned', 'Building', 'Testing', 'Live', 'Paused'].map(x => <option key={x}>{x}</option>)}</select></section>
    <section className="panel chk"><h2>Implementation steps</h2>{STEPS.map((n, i) => <label key={n}><input type="checkbox" checked={sd(d).includes(String(i))} onChange={e => { const a = sd(d).filter(x => x !== String(i)); if (e.target.checked) a.push(String(i)); setD({ ...d, steps: a.join(',') }) }} />{n}</label>)}</section>
    {groups.map(([g, hint, ks]) => <section className="panel" key={g}><h2>{g}</h2><small>{hint}</small>{ks.map(k => <div key={k}><label htmlFor={'f' + k}>{fl[k]}</label><textarea id={'f' + k} value={d[k] ?? ''} onChange={e => setD({ ...d, [k]: e.target.value })} /></div>)}</section>)}
    <div className="row"><button onClick={saveP}>Save project</button><button className="ghost" onClick={() => setD({ ...d, docs: template })}>Insert documentation template</button><button className="ghost" onClick={() => setD(null)}>Cancel</button></div></>
  return <><header className="ph"><h1>Projects</h1><p className="lead">Document each automation from business problem to deployment. Data stays on this device.</p></header><div className="row" style={{ marginBottom: 14 }}><button onClick={() => setD({ id: '', status: 'Planned', name: '' })}>New project</button></div>
    {!s.projects.length ? <Empty t="No projects yet" b="Start with a real process you want to automate. The form walks you through objective, workflow and delivery." /> : <div className="list">{s.projects.map(p => { const st = sd(p).length, fd = fields.filter(([k]) => (p[k] ?? '').trim()).length; return <div className="pr" key={p.id}><div><b>{p.name}</b><span className={'chip' + (p.status === 'Live' ? ' ok' : ' on')}>{p.status}</span><br /><small>{fd} of {fields.length} sections documented</small></div><div><div className="bar"><i style={{ width: pct(st, STEPS.length) + '%' }} /></div><small>{st} of {STEPS.length} steps done</small></div>
      <div className="row"><button className="ghost" onClick={() => setD(p)}>Edit</button><button className="danger" onClick={() => confirm(`Delete "${p.name}"? This cannot be undone.`) && (up(z => ({ ...z, projects: z.projects.filter(x => x.id !== p.id) })), toast('Project deleted'))}>Delete</button></div></div> })}</div>}</>
}
function Reference() {
  const [f, setF] = useState(''); const m = (t: string) => t.toLowerCase().includes(f.toLowerCase())
  return <><h1>Reference</h1><input placeholder="Filter troubleshooting and glossary" value={f} onChange={e => setF(e.target.value)} aria-label="Filter" />
    <h2>Troubleshooting library</h2>{trouble.filter(t => m(t.join(' '))).map(([n, b]) => <div className="card" key={n}><h3>{n}</h3><p>{b}</p></div>)}
    <h2>Glossary</h2>{glossary.filter(g => m(g.join(' '))).map(([n, b]) => <p key={n}><b>{n}</b>: {b}</p>)}</>
}
function Search() {
  const [q] = useSearchParams(); const t = (q.get('q') ?? '').toLowerCase().trim(); const [s] = useS(); const [f, setF] = useState('All'); const h = (x: string) => !!t && x.toLowerCase().includes(t)
  type R = [string, string, string, string]
  const r: R[] = [...mods.filter(m => h(m.title + m.summary)).map(m => ['Module', m.title, `/m/${m.id}`, m.summary] as R), ...all.filter(l => h(l.title + l.body + l.ex)).map(l => ['Lesson', l.title, `/m/${l.mid}`, l.body.slice(0, 110) + '...'] as R),
    ...trouble.filter(x => h(x.join(' '))).map(x => ['Troubleshooting', x[0], '/reference', x[1].slice(0, 110) + '...'] as R), ...glossary.filter(x => h(x.join(' '))).map(x => ['Glossary', x[0], '/reference', x[1]] as R),
    ...prompts.filter(x => h(x.join(' '))).map(x => ['Prompt', x[0], '/tools', x[1].slice(0, 110) + '...'] as R), ...s.projects.filter(p => h(Object.values(p).join(' '))).map(p => ['Project', p.name, '/projects', p.status] as R)]
  const cats = ['All', ...Array.from(new Set(r.map(x => x[0])))], shown = r.filter(x => f === 'All' || x[0] === f)
  return <><header className="ph"><h1>Search</h1><p className="lead">{t ? `${r.length} results for "${t}"` : 'Search lessons, troubleshooting, glossary, prompts and your projects.'}</p></header>
    {t && <div className="chips" role="group" aria-label="Filter results">{cats.map(c => <button key={c} className="fchip" aria-pressed={f === c} onClick={() => setF(c)}>{c}</button>)}</div>}
    {!t ? <Empty t="Start typing" b="Use the search box above and press Enter. Shortcut: press / anywhere." /> : !shown.length ? <Empty t="No matches" b="Try a broader or different term, for example 'webhook' or 'retry'." /> : <div className="list">{shown.map((x, i) => <Link key={i} className="ri" to={x[2]}><div className="t"><b>{x[1]}</b><span className="chip">{x[0]}</span></div><small>{x[3]}</small></Link>)}</div>}</>
}
function Settings() {
  const exp = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(load(), null, 2)], { type: 'application/json' })); a.download = 'automation-guide-backup.json'; a.click() }
  const imp = async (f?: File) => { if (!f) return; try { const v = validate(JSON.parse(await f.text())); if (!v) throw new Error('Unexpected file structure'); if (confirm('Replace current data with this file?')) { save(v); location.reload() } } catch (e) { toast('Import failed: ' + (e as Error).message) } }
  return <><h1>Settings and data</h1><p>All data stays in this browser (localStorage). Export regularly.</p><div className="row"><button onClick={exp}>Export JSON</button>
    <label className="btn ghost" style={{ margin: 0, border: '1px solid var(--bd)', color: 'var(--fg)', background: 'transparent' }}>Import JSON<input type="file" accept="application/json" hidden onChange={e => imp(e.target.files?.[0])} /></label>
    <button className="danger" onClick={() => confirm('Delete ALL progress, notes and projects? Export first if unsure.') && (localStorage.removeItem('saa-guide-v1'), location.reload())}>Reset all data</button></div>
    <h2>Install and version</h2><p>Chrome/Edge: use the Install button in the header or the address bar. iPhone/iPad Safari: Share, then Add to Home Screen. Android Chrome: menu, then Install app.</p><p>Version {__APP_VERSION__}. <a href="privacy.html">Privacy</a></p></>
}
const groupsNav: [string, [string, string, string][]][] = [['Learn', [['/', 'Dashboard', 'home'], ['/learn', 'Learning journeys', 'learn'], ['/onboarding', 'Onboarding', 'check'], ['/assessment', 'Assessment', 'check']]], ['Build', [['/workspace', 'Daily workspace', 'projects'], ['/simulations', 'Simulations', 'tools'], ['/projects', 'Projects', 'projects'], ['/templates', 'Templates', 'download'], ['/tools', 'Tools', 'tools']]], ['Support', [['/reference', 'Reference', 'ref'], ['/settings', 'Settings', 'settings']]]]
const mobile: [string, string, string][] = [['/', 'Home', 'home'], ['/learn', 'Learn', 'learn'], ['/workspace', 'Workspace', 'projects'], ['/tools', 'Tools', 'tools'], ['/more', 'More', 'settings']]
export default function App() {
  const [s, up] = useS(); const nav = useNavigate(); const [on, setOn] = useState(navigator.onLine); const [q, setQ] = useState(''); const [upd, setUpd] = useState(false); const [ip, setIp] = useState<any>(null); const [ts, setTs] = useState<{ id: number; m: string }[]>([]); const si = useRef<HTMLInputElement>(null)
  useEffect(() => { const u = () => setUpd(true), b = (e: Event) => { e.preventDefault(); setIp(e) }, t = (e: Event) => { const id = Date.now() + Math.random(); setTs(a => [...a, { id, m: (e as CustomEvent).detail }]); setTimeout(() => setTs(a => a.filter(x => x.id !== id)), 2600) }
    const k = (e: KeyboardEvent) => { const el = e.target as HTMLElement; if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(el.tagName)) { e.preventDefault(); si.current?.focus() } }
    addEventListener('sw-updated', u); addEventListener('beforeinstallprompt', b); addEventListener('toast', t); addEventListener('keydown', k); return () => { removeEventListener('sw-updated', u); removeEventListener('beforeinstallprompt', b); removeEventListener('toast', t); removeEventListener('keydown', k) } }, [])
  useEffect(() => { document.documentElement.dataset.theme = s.theme }, [s.theme])
  useEffect(() => { const a = () => setOn(true), b = () => setOn(false); addEventListener('online', a); addEventListener('offline', b); return () => { removeEventListener('online', a); removeEventListener('offline', b) } }, [])
  const all_ = all.length, dn = Object.keys(s.done).length
  return <>{upd && <div className="ban" role="status">A new version is ready. <button className="ghost" style={{ color: 'inherit', padding: '0 8px', minHeight: 26 }} onClick={() => location.reload()}>Reload</button></div>}{!on && <div className="off" role="status">Offline. Saved content and your data still work.</div>}
    <div className="shell"><nav className="side" aria-label="Main"><div className="brand"><img src={import.meta.env.BASE_URL + 'icons/icon-192.png'} alt="" />Automation Guide</div>
      {groupsNav.map(([g, ls]) => <div key={g}><div className="grp">{g}</div>{ls.map(([to, n, ic]) => <NavLink key={to} to={to} end={to === '/'}><I n={ic} />{n}</NavLink>)}</div>)}
      <div className="sidefoot"><Ring v={pct(dn, all_)} s={44} /><span>{dn} of {all_} lessons complete</span></div></nav>
      <div><header className="top"><div className="sbox"><I n="search" /><input ref={si} type="search" placeholder="Search guide, tools, projects" value={q} aria-label="Search" onChange={e => setQ(e.target.value)} onKeyDown={e => e.key === 'Enter' && nav('/search?q=' + encodeURIComponent(q))} /><kbd aria-hidden="true">/</kbd></div>
        {ip && <button onClick={() => { ip.prompt(); setIp(null) }}><I n="download" />Install</button>}
        <button className="ghost" title={s.theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'} aria-label="Toggle theme" onClick={() => up(p => ({ ...p, theme: p.theme === 'dark' ? 'light' : 'dark' }))}><I n={s.theme === 'dark' ? 'sun' : 'moon'} /></button>
        <Link className="btn ghost" to="/settings" title="Settings and data" aria-label="Settings"><I n="settings" /></Link></header>
        <main className="page"><Routes><Route path="/" element={<Dashboard />} /><Route path="/learn" element={<Learn />} /><Route path="/m/:id" element={<Module />} /><Route path="/projects" element={<Projects />} /><Route path="/tools" element={<Tools />} /><Route path="/reference" element={<Reference />} /><Route path="/search" element={<Search />} /><Route path="/onboarding" element={<Onboarding />} /><Route path="/workspace" element={<Workspace />} /><Route path="/templates" element={<Templates />} /><Route path="/simulations" element={<Simulations />} /><Route path="/assessment" element={<Assessment />} /><Route path="/more" element={<More />} /><Route path="/settings" element={<Settings />} /><Route path="*" element={<Empty t="Page not found" b="That address does not exist in this guide." to="/" a="Go to dashboard" />} /></Routes></main></div></div>
    <nav className="bnav" aria-label="Primary">{mobile.map(([to, n, ic]) => <NavLink key={to} to={to} end={to === '/'}><I n={ic} />{n}</NavLink>)}</nav>
    <div className="toasts" role="status" aria-live="polite">{ts.map(t => <div className="toast" key={t.id}>{t.m}</div>)}</div></>
}
