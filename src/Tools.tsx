import { useState, useRef, useEffect } from 'react'
import { prompts } from './data'
import { useS, toast } from './store'
const copy = (t: string) => navigator.clipboard?.writeText(t).then(() => toast('Copied to clipboard'), () => toast('Copy failed. Select the text manually.'))
function Json() {
  const [t, setT] = useState('{"lead":{"email":"a@example.com","tags":["new"]}}'); const [msg, setMsg] = useState('')
  const run = (min: boolean) => { try { const o = JSON.parse(t); setT(JSON.stringify(o, null, min ? 0 : 2)); setMsg('Valid JSON') } catch (e) { setMsg('Invalid: ' + (e as Error).message) } }
  return <div><textarea style={{ minHeight: 200 }} value={t} onChange={e => setT(e.target.value)} aria-label="JSON input" />
    <div className="row"><button onClick={() => run(false)}>Validate and format</button><button className="ghost" onClick={() => run(true)}>Minify</button><button className="ghost" onClick={() => copy(t)}>Copy</button><button className="ghost" onClick={() => setT('{"id":"evt_1","items":[{"sku":"A","qty":2}],"note":null}')}>Load sample</button><small>{t.length} characters, {t.split('\n').length} lines</small><span className={msg.startsWith('Valid') ? 'okc' : 'err'}>{msg}</span></div></div>
}
function Req() {
  const [m, setM] = useState('POST'), [u, setU] = useState('https://api.example.com/v1/contacts'), [h, setH] = useState('Authorization: Bearer <YOUR_TOKEN>\nContent-Type: application/json'), [q, setQ] = useState('limit=10'), [b, setB] = useState('{"email":"a@example.com"}')
  const url = u + (q.trim() ? (u.includes('?') ? '&' : '?') + q.trim() : '')
  const prev = `${m} ${url}\n${h}\n${m === 'GET' ? '' : '\n' + b}`
  const curl = `curl -X ${m} '${url}' ${h.split('\n').filter(Boolean).map(x => `-H '${x}'`).join(' ')}${m === 'GET' || !b ? '' : ` -d '${b}'`}`
  return <div><p className="tag">Preview only. Requests are never sent from this page (browser CORS would block most APIs). Use placeholders, not real secrets.</p>
    <div className="row"><select style={{ width: 110 }} value={m} onChange={e => setM(e.target.value)}>{['GET', 'POST', 'PUT', 'PATCH', 'DELETE'].map(x => <option key={x}>{x}</option>)}</select><input style={{ flex: 1 }} value={u} onChange={e => setU(e.target.value)} aria-label="URL" /></div>
    <label>Query parameters</label><input value={q} onChange={e => setQ(e.target.value)} /><label>Headers</label><textarea value={h} onChange={e => setH(e.target.value)} /><label>Body</label><textarea value={b} onChange={e => setB(e.target.value)} />
    <h3>Request preview</h3><pre>{prev}</pre><pre>{curl}</pre><button className="ghost" onClick={() => copy(curl)}>Copy cURL</button></div>
}
const walk = (v: any, p: string, out: string[]) => { const t = v === null ? 'null' : Array.isArray(v) ? `array(${v.length})` : typeof v; out.push(`${p || '$'}  :  ${t}`); if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${p}[${i}]`, out)); else if (v && typeof v === 'object') Object.entries(v).forEach(([k, x]) => walk(x, p ? `${p}.${k}` : k, out)) }
function Insp() {
  const [t, setT] = useState('{"event":"invoice.paid","data":{"id":"inv_1","amount":120.5,"items":[{"sku":"A"}],"note":null}}')
  let out: string[] = [], err = ''; try { walk(JSON.parse(t), '', out) } catch (e) { err = (e as Error).message }
  return <div><textarea value={t} onChange={e => setT(e.target.value)} aria-label="Webhook payload" />{err ? <p className="err">Invalid JSON: {err}</p> : <pre>{out.join('\n')}</pre>}</div>
}
const cron: [string, string][] = [['* * * * *', 'Every minute'], ['*/15 * * * *', 'Every 15 minutes'], ['0 * * * *', 'Hourly'], ['0 9 * * 1-5', 'Weekdays at 09:00'], ['0 0 * * *', 'Daily at midnight'], ['0 8 1 * *', '1st of month at 08:00'], ['0 0 * * 0', 'Weekly on Sunday']]
function Cron() { return <div><p>Fields: minute hour day-of-month month day-of-week. Check the timezone your platform uses.</p><table style={{ width: '100%' }}><tbody>{cron.map(([c, d]) => <tr key={c}><td><code>{c}</code></td><td>{d}</td><td><button className="ghost" onClick={() => copy(c)}>Copy</button></td></tr>)}</tbody></table></div> }
function Plan() {
  const [s, up] = useS(); const [t, setT] = useState('Trigger'); const [x, setX] = useState('')
  const md = s.plan.map((p, i) => `${i + 1}. [${p.t}] ${p.x}`).join('\n')
  return <div><div className="row"><select style={{ width: 140 }} value={t} onChange={e => setT(e.target.value)}>{['Trigger', 'Step', 'Condition', 'Integration', 'Error handling'].map(o => <option key={o}>{o}</option>)}</select>
    <input style={{ flex: 1 }} value={x} onChange={e => setX(e.target.value)} placeholder="Describe this step" aria-label="Step text" /><button onClick={() => { if (x.trim()) { up(p => ({ ...p, plan: [...p.plan, { t, x: x.trim() }] })); setX('') } }}>Add</button></div>
    {!s.plan.length && <p>No steps yet. Start with a trigger.</p>}
    {s.plan.map((p, i) => <div className="card row" key={i}><span className="tag">{p.t}</span><span style={{ flex: 1 }}>{p.x}</span>
      <button className="ghost" disabled={!i} onClick={() => up(z => { const a = [...z.plan];[a[i - 1], a[i]] = [a[i], a[i - 1]]; return { ...z, plan: a } })}>Up</button>
      <button className="ghost" onClick={() => up(z => ({ ...z, plan: z.plan.filter((_, j) => j !== i) }))}>Remove</button></div>)}
    <div className="row"><button className="ghost" onClick={() => copy(md)}>Copy as list</button><button className="danger" onClick={() => confirm('Clear all planner steps?') && up(z => ({ ...z, plan: [] }))}>Clear</button></div></div>
}
function Prompts() {
  const [o, setO] = useState<Record<number, string>>({})
  return <div>{prompts.map(([n, p], i) => <div className="card" key={n}><h3>{n}</h3><textarea value={o[i] ?? p} onChange={e => setO({ ...o, [i]: e.target.value })} aria-label={n} /><button className="ghost" onClick={() => copy(o[i] ?? p)}>Copy</button></div>)}</div>
}
const codes: [number, string, string][] = [[200, 'OK', 'Success'], [201, 'Created', 'Store the new ID'], [204, 'No Content', 'Success, no body'], [301, 'Moved Permanently', 'Update the URL'], [400, 'Bad Request', 'Fix body or params; do not retry'], [401, 'Unauthorized', 'Check or refresh credentials'], [403, 'Forbidden', 'Check scopes and permissions'], [404, 'Not Found', 'Check ID and URL'], [409, 'Conflict', 'Likely duplicate; fetch and update'], [422, 'Unprocessable Entity', 'Fix validation errors'], [429, 'Too Many Requests', 'Wait for Retry-After, back off'], [500, 'Internal Server Error', 'Retry with backoff, then escalate'], [502, 'Bad Gateway', 'Transient; retry'], [503, 'Service Unavailable', 'Retry later'], [504, 'Gateway Timeout', 'Retry; reduce payload']]
function Status() { const [f, setF] = useState(''); return <div><input placeholder="Filter by code or text" aria-label="Filter status codes" value={f} onChange={e => setF(e.target.value)} /><table style={{ width: '100%', marginTop: 10 }}><tbody>{codes.filter(c => (c.join(' ')).toLowerCase().includes(f.toLowerCase())).map(c => <tr key={c[0]}><td><code>{c[0]}</code></td><td>{c[1]}</td><td><small>{c[2]}</small></td></tr>)}</tbody></table></div> }
function Regex() {
  const [p, setP] = useState('[\\w.]+@[\\w.]+'), [fl, setFl] = useState('g'), [x, setX] = useState('Contact ana@example.com or ben@example.org')
  let m: string[] = [], err = ''; try { const r = new RegExp(p, fl.includes('g') ? fl : fl + 'g'); m = Array.from(x.matchAll(r)).map(a => a[0]) } catch (e) { err = (e as Error).message }
  return <div><div className="row"><input style={{ flex: 1 }} value={p} onChange={e => setP(e.target.value)} aria-label="Pattern" /><input style={{ width: 80 }} value={fl} onChange={e => setFl(e.target.value)} aria-label="Flags" /></div><label>Text</label><textarea value={x} onChange={e => setX(e.target.value)} />{err ? <p className="err">{err}</p> : <><p>{m.length} matches</p><pre>{m.join('\n') || '(none)'}</pre></>}</div>
}
function Calc() {
  const [v, setV] = useState({ n: 40, mn: 6, rate: 12, build: 10, cost: 20 }); const k = (a: keyof typeof v) => <input type="number" min={0} value={v[a]} onChange={e => setV({ ...v, [a]: Math.max(0, +e.target.value) })} />
  const hrs = (v.n * 4.33 * v.mn) / 60, save = hrs * v.rate - v.cost, pay = save > 0 ? (v.build * v.rate) / save : 0
  return <div><p className="tag">Estimate only. Uses 4.33 weeks per month. Replace the rates with your own.</p><div className="grid2"><div><label>Runs per week</label>{k('n')}</div><div><label>Minutes saved per run</label>{k('mn')}</div><div><label>Hourly cost of the work</label>{k('rate')}</div><div><label>Build time (hours)</label>{k('build')}</div><div><label>Monthly platform cost</label>{k('cost')}</div></div>
    <pre>{`Hours saved per month: ${hrs.toFixed(1)}\nNet monthly saving: ${save.toFixed(2)}\nPayback: ${save > 0 ? (pay).toFixed(1) + ' months' : 'not reached at these inputs'}`}</pre></div>
}
function Play() {
  const [c, setC] = useState('const items = [{ n: "a", v: 2 }, { n: "b", v: 5 }];\nconsole.log(items.reduce((a, i) => a + i.v, 0));'), [o, setO] = useState(''), f = useRef<HTMLIFrameElement>(null)
  useEffect(() => { const h = (e: MessageEvent) => { if (e.source === f.current?.contentWindow) setO(String(e.data)) }; addEventListener('message', h); return () => removeEventListener('message', h) }, [])
  const run = () => { setO('Running...'); const code = JSON.stringify(c).replace(/</g, '\\u003c'); f.current!.srcdoc = `<script>const out=[];console.log=(...a)=>out.push(a.map(x=>typeof x==='object'?JSON.stringify(x):String(x)).join(' '));try{(0,eval)(${code})}catch(e){out.push('Error: '+e.message)}parent.postMessage(out.join('\\n')||'(no output)','*')<\/script>` }
  return <div><p className="tag">Simulation: your code runs in an isolated sandboxed frame, only when you press Run. Avoid infinite loops. Never paste real secrets.</p><textarea style={{ minHeight: 160 }} value={c} onChange={e => setC(e.target.value)} aria-label="JavaScript code" /><div className="row" style={{ margin: '8px 0' }}><button onClick={run}>Run code</button></div><pre aria-live="polite">{o || 'Output appears here.'}</pre><iframe ref={f} sandbox="allow-scripts" title="Sandbox" hidden /></div>
}
const tabs: [string, string, () => JSX.Element][] = [['json', 'JSON validator', Json], ['req', 'Request builder', Req], ['insp', 'Payload inspector', Insp], ['cron', 'Cron reference', Cron], ['plan', 'Workflow planner', Plan], ['prompt', 'Prompt library', Prompts], ['status', 'HTTP status codes', Status], ['regex', 'Regex tester', Regex], ['calc', 'Time-saving calculator', Calc], ['play', 'JavaScript playground', Play]]
const desc: Record<string, string> = { json: 'Validate, format, minify', req: 'Compose and preview requests', insp: 'Walk a payload field by field', cron: 'Common schedules to copy', plan: 'Plan triggers, steps, errors', prompt: 'Reusable automation prompts', status: 'Meaning and next action', regex: 'Test patterns on sample text', calc: 'Estimate payback of automation', play: 'Safe sandboxed practice' }
export default function Tools() {
  const [a, setA] = useState('json'); const C = tabs.find(x => x[0] === a)![2]
  return <><header className="ph"><h1>Tools</h1><p className="lead">Utilities that run in your browser. Nothing you enter is sent anywhere.</p></header>
    <div className="tools"><div className="trail" role="tablist" aria-label="Tools">{tabs.map(([k, n]) => <button key={k} role="tab" aria-selected={a === k} className={'tab' + (a === k ? ' on' : '')} onClick={() => setA(k)}><b>{n}</b><small>{desc[k]}</small></button>)}</div><section className="panel tp" role="tabpanel"><C /></section></div></>
}
