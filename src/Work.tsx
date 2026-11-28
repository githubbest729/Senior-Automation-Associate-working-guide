import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useS, toast, Rec } from './store'
import { mods, paths } from './data'
import { ob, mq, skills, rtypes, templates, quizzes, sims } from './content'
import { pct, scoreQuiz, unmet, streak, addDay, today, download } from './lib'
const Bar = ({ v }: { v: number }) => <div className="bar" role="progressbar" aria-valuenow={v}><i style={{ width: v + '%' }} /></div>
const lessons = mods.flatMap(m => m.lessons.map(l => ({ ...l, mid: m.id })))

export function Onboarding() {
  const [s, up] = useS(); const keys = ob.flatMap(p => p[2].map((_, i) => p[0] + i)), dn = keys.filter(k => s.ob[k]).length
  const tg = (k: string) => up(p => { const o = { ...p.ob }; if (o[k]) delete o[k]; else o[k] = 1; return { ...p, ob: o, days: addDay(p.days) } })
  return <><header className="ph"><h1>Onboarding center</h1><p className="lead">A suggested 90-day framework. Adapt it to your employer's actual procedures, tools and access rules.</p></header>
    <section className="panel"><h2>First 90 days: {pct(dn, keys.length)}%</h2><Bar v={pct(dn, keys.length)} /><small>{dn} of {keys.length} tasks complete</small></section>
    {ob.map(([id, t, ts], n) => { const d = ts.filter((_, i) => s.ob[id + i]).length; return <details className="panel chk" key={id} open={n === 0}><summary><b>{t}</b> <small>{d} of {ts.length} done</small></summary>{ts.map((x, i) => <label key={i}><input type="checkbox" checked={!!s.ob[id + i]} onChange={() => tg(id + i)} />{x}</label>)}</details> })}
    <section className="panel"><h2>Manager discussion preparation</h2><ul>{mq.map(q => <li key={q}>{q}</li>)}</ul></section>
    <section className="panel"><h2>Self-evaluation</h2><small>Rate yourself from 1 (new) to 5 (can teach it). Revisit monthly.</small>{skills.map(k => <div key={k} className="row" style={{ marginTop: 8 }}><span style={{ flex: 1 }}>{k}</span><select style={{ width: 90 }} aria-label={k} value={s.quiz['self:' + k] ?? 0} onChange={e => up(p => ({ ...p, quiz: { ...p.quiz, ['self:' + k]: +e.target.value } }))}>{[0, 1, 2, 3, 4, 5].map(n => <option key={n} value={n}>{n || 'Not rated'}</option>)}</select></div>)}</section></>
}

export function Workspace() {
  const [s, up] = useS(); const [f, setF] = useState('All'); const [q, setQ] = useState(''); const [e, setE] = useState<Rec | null>(null)
  const list = s.rec.filter(r => (f === 'All' || r.type === f) && (r.title + ' ' + r.body).toLowerCase().includes(q.toLowerCase())).sort((a, b) => b.at.localeCompare(a.at))
  const save = () => { if (!e || !e.title.trim()) return toast('Add a title first.'); up(p => ({ ...p, rec: e.id ? p.rec.map(r => r.id === e.id ? e : r) : [{ ...e, id: String(Date.now()), at: new Date().toISOString() }, ...p.rec], days: addDay(p.days) })); setE(null); toast('Saved') }
  const md = () => list.map(r => `## ${r.title}\n*${r.type}, ${r.at.slice(0, 10)}${r.done ? ', done' : ''}*\n\n${r.body}\n`).join('\n')
  if (e) return <><header className="ph"><h1>{e.id ? 'Edit record' : 'New record'}</h1></header><section className="panel"><label htmlFor="rt" style={{ marginTop: 0 }}>Type</label><select id="rt" value={e.type} onChange={ev => setE({ ...e, type: ev.target.value, body: e.body || (rtypes.find(r => r[0] === ev.target.value)?.[1] ?? '') })}>{rtypes.map(r => <option key={r[0]}>{r[0]}</option>)}</select>
    <label htmlFor="rn">Title</label><input id="rn" value={e.title} onChange={ev => setE({ ...e, title: ev.target.value })} /><label htmlFor="rb">Details</label><textarea id="rb" style={{ minHeight: 180 }} value={e.body} onChange={ev => setE({ ...e, body: ev.target.value })} /></section>
    <div className="row"><button onClick={save}>Save record</button><button className="ghost" onClick={() => setE(null)}>Cancel</button></div></>
  return <><header className="ph"><h1>Daily workspace</h1><p className="lead">Plan tasks, log work, track issues and write reports. Records are stored only in this browser: clearing site data deletes them and they do not sync between devices. Export regularly. Do not store passwords or customer data.</p><small>Learning streak: {streak(s.days)} days</small></header>
    <div className="row"><button onClick={() => setE({ id: '', type: f === 'All' ? 'Task' : f, title: '', body: rtypes.find(r => r[0] === f)?.[1] ?? '', done: false, at: '' })}>New record</button><button className="ghost" disabled={!list.length} onClick={() => download('workspace.md', md())}>Export Markdown</button><button className="ghost" disabled={!list.length} onClick={() => download('workspace.json', JSON.stringify(list, null, 2), 'application/json')}>Export JSON</button></div>
    <div className="row" style={{ marginTop: 12 }}><input style={{ maxWidth: 320 }} placeholder="Search records" aria-label="Search records" value={q} onChange={ev => setQ(ev.target.value)} /></div>
    <div className="chips" role="group" aria-label="Filter by type">{['All', ...rtypes.map(r => r[0])].map(t => <button key={t} className="fchip" aria-pressed={f === t} onClick={() => setF(t)}>{t}</button>)}</div>
    {!list.length ? <div className="empty"><h2>{s.rec.length ? 'No matching records' : 'Nothing logged yet'}</h2><p>{s.rec.length ? 'Change the filter or search.' : 'Create your first task or work log entry.'}</p></div> : <div className="list">{list.map(r => <div className="pr" style={{ gridTemplateColumns: 'auto 1fr auto' }} key={r.id}><input type="checkbox" aria-label={'Done: ' + r.title} checked={r.done} onChange={() => up(p => ({ ...p, rec: p.rec.map(x => x.id === r.id ? { ...x, done: !x.done } : x) }))} /><div><b style={{ textDecoration: r.done ? 'line-through' : 'none' }}>{r.title}</b><span className="chip">{r.type}</span><br /><small>{r.at.slice(0, 10)} {r.body.slice(0, 90)}</small></div>
      <div className="row"><button className="ghost" onClick={() => setE(r)}>Edit</button><button className="danger" onClick={() => confirm(`Delete "${r.title}"?`) && up(p => ({ ...p, rec: p.rec.filter(x => x.id !== r.id) }))}>Delete</button></div></div>)}</div>}</>
}

export function Templates() {
  const [i, setI] = useState(0); const [o, setO] = useState<Record<number, string>>({}); const t = o[i] ?? templates[i][1]
  return <><header className="ph"><h1>Templates and SOP library</h1><p className="lead">Editable starting points. Edits last for this visit; copy or download to keep them. Adapt them to your employer's standards.</p></header>
    <div className="tools"><div className="trail" role="tablist" aria-orientation="vertical">{templates.map((x, n) => <button key={x[0]} role="tab" aria-selected={i === n} className={'tab' + (i === n ? ' on' : '')} onClick={() => setI(n)}><b>{x[0]}</b></button>)}</div>
      <section className="panel"><h2>{templates[i][0]}</h2><textarea style={{ minHeight: 280 }} aria-label="Template text" value={t} onChange={e => setO({ ...o, [i]: e.target.value })} /><div className="row" style={{ marginTop: 10 }}><button onClick={() => navigator.clipboard?.writeText(t).then(() => toast('Copied'), () => toast('Copy failed'))}>Copy</button><button className="ghost" onClick={() => download(templates[i][0].toLowerCase().replace(/\W+/g, '-') + '.md', `# ${templates[i][0]}\n\n${t}\n`)}>Download .md</button><button className="ghost" onClick={() => { const r = { ...o }; delete r[i]; setO(r) }}>Reset</button></div></section></div></>
}

export function Simulations() {
  const [s, up] = useS(); const [id, setId] = useState<string | null>(null); const sm = sims.find(x => x.id === id)
  const got = (m: typeof sims[0]) => m.acc.filter((_, i) => s.sim[m.id + ':' + i]).length
  if (sm) return <><p><button className="ghost" onClick={() => setId(null)}>All simulations</button></p><header className="ph"><h1>{sm.t}</h1><span className="chip on" style={{ marginLeft: 0 }}>{sm.lv}</span><p className="lead">Simulation: you build it in your own sandbox accounts; nothing here calls real systems, and some platforms need paid plans for certain features.</p></header>
    <section className="panel"><h2>Business scenario and requirements</h2><p>{sm.sc}</p><h3>Input data</h3><pre>{sm.inp}</pre><h3>Expected output</h3><p>{sm.out}</p></section>
    <section className="panel"><h2>Workflow architecture</h2><pre>{sm.arch}</pre></section>
    <section className="panel"><h2>Implementation and testing steps</h2><ol>{sm.steps.map(x => <li key={x}>{x}</li>)}</ol></section>
    <section className="panel"><h2>Failure scenarios and troubleshooting</h2><ul>{sm.fail.map(x => <li key={x}>{x}</li>)}</ul></section>
    <section className="panel chk"><h2>Acceptance criteria</h2><small>Check each only after you have tested it yourself.</small>{sm.acc.map((x, i) => <label key={i}><input type="checkbox" checked={!!s.sim[sm.id + ':' + i]} onChange={() => up(p => { const o = { ...p.sim }, k = sm.id + ':' + i; if (o[k]) delete o[k]; else o[k] = 1; return { ...p, sim: o, days: addDay(p.days) } })} />{x}</label>)}</section>
    <details className="panel"><summary><b>Example solution (try first)</b></summary><p>{sm.sol}</p></details></>
  return <><header className="ph"><h1>Simulation center</h1><p className="lead">Ten workplace assignments. Pass one by meeting every acceptance criterion.</p></header><div className="list">{sims.map(m => <button key={m.id} className="ri" style={{ width: '100%', textAlign: 'left', background: 'transparent', color: 'inherit', border: 0, borderTop: '1px solid var(--line)', borderRadius: 0, display: 'block' }} onClick={() => setId(m.id)}><div className="t"><b>{m.t}</b><span className={'chip' + (got(m) === m.acc.length ? ' ok' : '')}>{got(m) === m.acc.length ? 'Passed' : m.lv}</span></div><Bar v={pct(got(m), m.acc.length)} /></button>)}</div></>
}

export function Assessment() {
  const [s, up] = useS(); const [ans, setAns] = useState<Record<string, number[]>>({})
  const ld = lessons.filter(l => s.done[l.id]).length, passed = sims.filter(m => m.acc.every((_, i) => s.sim[m.id + ':' + i])).length
  const qs = quizzes.map(q => s.quiz['q:' + q[0]]).filter(x => x !== undefined), gaps = unmet({ lessonsDone: ld, lessons: lessons.length, quizzes: qs, quizTotal: quizzes.length, simsPassed: passed })
  const submit = (id: string, q: typeof quizzes[0][2]) => { const a = ans[id] ?? []; if (a.length < q.length || a.some(x => x === undefined)) return toast('Answer every question first.'); const sc = scoreQuiz(q, a); up(p => ({ ...p, quiz: { ...p.quiz, ['q:' + id]: sc }, days: addDay(p.days) })); toast(sc >= 70 ? `Passed: ${sc}%` : `Score ${sc}%. Review the lesson and retry.`) }
  const report = () => download('completion-report.txt', `Senior Automation Associate Working Guide: completion report\nDate: ${today()}\nLessons: ${ld}/${lessons.length}\nQuizzes: ${quizzes.map(q => `${q[1]} ${s.quiz['q:' + q[0]]}%`).join(', ')}\nSimulations passed: ${passed}/${sims.length}\nSelf-reported progress; not an official certification.\n`)
  return <><header className="ph"><h1>Progress and assessment</h1><p className="lead">Completion is earned by passing checks, not by opening pages.</p></header>
    <div className="stats" style={{ gridTemplateColumns: 'repeat(4,1fr)' }}><div><b>{pct(ld, lessons.length)}%</b><small>lessons</small></div><div><b>{qs.filter(x => x >= 70).length}/{quizzes.length}</b><small>quizzes passed</small></div><div><b>{passed}/{sims.length}</b><small>simulations</small></div><div><b>{streak(s.days)}</b><small>day streak</small></div></div>
    <section className="panel"><h2>Competency matrix</h2><div style={{ overflowX: 'auto' }}><table style={{ width: '100%', borderCollapse: 'collapse' }}><thead><tr><th align="left">Journey</th><th align="left">Lessons</th><th align="left">Knowledge check</th></tr></thead><tbody>{paths.map(([n, , ms]) => { const ls = lessons.filter(l => ms.includes(l.mid)), qz = quizzes.filter(q => ms.includes(q[0])).map(q => s.quiz['q:' + q[0]]); return <tr key={n}><td>{n}</td><td>{pct(ls.filter(l => s.done[l.id]).length, ls.length)}%</td><td>{qz.length ? qz.map(x => x === undefined ? 'not taken' : x + '%').join(', ') : 'none yet'}</td></tr> })}</tbody></table></div></section>
    <section className="panel"><h2>Completion report</h2>{gaps.length ? <><p>Still required:</p><ul>{gaps.map(g => <li key={g}>{g}</li>)}</ul></> : <><p className="okc">All criteria met.</p><button onClick={report}>Download completion report</button></>}</section>
    <h2 className="sh">Knowledge checks</h2>{quizzes.map(([id, t, q]) => <section className="panel" key={id}><h2>{t} {s.quiz['q:' + id] !== undefined && <span className={'chip' + (s.quiz['q:' + id] >= 70 ? ' ok' : '')}>{s.quiz['q:' + id]}%</span>}</h2>{q.map((x, qi) => <fieldset key={qi} style={{ border: 0, padding: 0, margin: '10px 0' }}><legend><b>{x.q}</b></legend>{x.o.map((o, oi) => <label key={oi} style={{ fontWeight: 400, margin: '3px 0' }}><input type="radio" name={id + qi} checked={ans[id]?.[qi] === oi} onChange={() => { const a = [...(ans[id] ?? [])]; a[qi] = oi; setAns({ ...ans, [id]: a }) }} /> {o}</label>)}</fieldset>)}<button onClick={() => submit(id, q)}>Submit answers</button></section>)}</>
}

export function More() {
  const L: [string, string][] = [['/onboarding', 'Onboarding center'], ['/assessment', 'Progress and assessment'], ['/simulations', 'Simulation center'], ['/templates', 'Templates and SOPs'], ['/projects', 'Projects'], ['/reference', 'Reference'], ['/settings', 'Settings and data']]
  return <><header className="ph"><h1>More</h1></header><div className="list">{L.map(([to, n]) => <Link key={to} className="ri" to={to}><b>{n}</b></Link>)}</div></>
}
