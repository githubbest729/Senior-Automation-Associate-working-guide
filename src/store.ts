import { useState } from 'react'
export type P = { id: string; status: string; [k: string]: string }
export type S = { done: Record<string, 1>; marks: Record<string, 1>; notes: Record<string, string>; projects: P[]; recent: string[]; plan: { t: string; x: string }[]; theme: 'light' | 'dark' }
const K = 'saa-guide-v1'
export const def: S = { done: {}, marks: {}, notes: {}, projects: [], recent: [], plan: [], theme: 'light' }
export const load = (): S => { try { return { ...def, ...JSON.parse(localStorage.getItem(K) || '{}') } } catch { return def } }
export const save = (s: S) => { try { localStorage.setItem(K, JSON.stringify(s)) } catch { alert('Storage is full or blocked. Export your data and free space.') } }
export function useS() {
  const [s, set] = useState<S>(load)
  const up = (f: (x: S) => S) => set(p => { const n = f(p); save(n); return n })
  return [s, up] as const
}
export const validate = (o: any): S | null => {
  if (!o || typeof o !== 'object' || Array.isArray(o)) return null
  const ok = (v: any) => v && typeof v === 'object' && !Array.isArray(v)
  if (!ok(o.done) || !ok(o.marks) || !ok(o.notes) || !Array.isArray(o.projects) || !Array.isArray(o.recent) || !Array.isArray(o.plan)) return null
  return { ...def, ...o, theme: o.theme === 'dark' ? 'dark' : 'light' }
}
export const toast = (m: string) => window.dispatchEvent(new CustomEvent('toast', { detail: m }))
