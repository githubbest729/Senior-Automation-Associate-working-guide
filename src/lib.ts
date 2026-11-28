export const pct = (n: number, d: number) => (d ? Math.round((n / d) * 100) : 0)
export const today = () => new Date().toISOString().slice(0, 10)
export const addDay = (d: string[]) => (d.includes(today()) ? d : [...d, today()].slice(-120))
export const scoreQuiz = (qs: { a: number }[], ans: number[]) => pct(qs.filter((q, i) => ans[i] === q.a).length, qs.length)
export function streak(days: string[], now = new Date()) {
  const set = new Set(days); let n = 0; const d = new Date(now)
  if (!set.has(d.toISOString().slice(0, 10))) d.setDate(d.getDate() - 1)
  while (set.has(d.toISOString().slice(0, 10))) { n++; d.setDate(d.getDate() - 1) }
  return n
}
// Returns the unmet criteria for the completion report. Empty list means eligible.
export function unmet(i: { lessonsDone: number; lessons: number; quizzes: number[]; quizTotal: number; simsPassed: number }) {
  const r: string[] = []
  if (i.lessonsDone < i.lessons) r.push(`Complete all lessons (${i.lessonsDone}/${i.lessons})`)
  if (i.quizzes.length < i.quizTotal || i.quizzes.some(q => q < 70)) r.push(`Score at least 70% on all ${i.quizTotal} knowledge checks`)
  if (i.simsPassed < 5) r.push(`Pass at least 5 simulations (${i.simsPassed}/5)`)
  return r
}
export const download = (name: string, text: string, type = 'text/plain') => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click() }
