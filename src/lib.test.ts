import { describe, it, expect } from 'vitest'
import { pct, scoreQuiz, unmet, streak } from './lib'
import { validate } from './store'
describe('lib', () => {
  it('pct handles zero', () => { expect(pct(1, 0)).toBe(0); expect(pct(1, 4)).toBe(25) })
  it('scores quizzes', () => { expect(scoreQuiz([{ a: 1 }, { a: 0 }], [1, 1])).toBe(50) })
  it('completion needs real criteria', () => {
    expect(unmet({ lessonsDone: 30, lessons: 30, quizzes: [100, 100, 100, 100], quizTotal: 4, simsPassed: 5 })).toEqual([])
    expect(unmet({ lessonsDone: 1, lessons: 30, quizzes: [], quizTotal: 4, simsPassed: 0 }).length).toBe(3)
    expect(unmet({ lessonsDone: 30, lessons: 30, quizzes: [100, 60, 100, 100], quizTotal: 4, simsPassed: 5 }).length).toBe(1)
  })
  it('streak counts consecutive days', () => { const n = new Date('2026-03-10T12:00:00Z'); expect(streak(['2026-03-10', '2026-03-09', '2026-03-07'], n)).toBe(2); expect(streak([], n)).toBe(0) })
  it('validates imports', () => { expect(validate(null)).toBeNull(); expect(validate({ done: {}, marks: {}, notes: {}, projects: [], recent: [], plan: [] })).not.toBeNull(); expect(validate({ done: [] })).toBeNull() })
})
