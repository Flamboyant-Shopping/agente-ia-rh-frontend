import { describe, expect, it } from 'vitest'
import { getBudgetUsage } from './budget'

describe('getBudgetUsage', () => {
  it('calcula o percentual usado do orçamento do dia', () => {
    const usage = getBudgetUsage(0.5, 2)
    expect(usage.percent).toBeCloseTo(25, 9)
    expect(usage.level).toBe('normal')
  })

  it('sem gasto: 0%', () => {
    expect(getBudgetUsage(0, 2)).toEqual({ percent: 0, level: 'normal' })
  })

  it('exatamente 80% ainda não destaca', () => {
    const usage = getBudgetUsage(1.6, 2)
    expect(usage.percent).toBeCloseTo(80, 9)
    expect(usage.level).toBe('normal')
  })

  it('acima de 80% destaca', () => {
    const usage = getBudgetUsage(1.62, 2)
    expect(usage.percent).toBeCloseTo(81, 9)
    expect(usage.level).toBe('warning')
  })

  it('a partir de 100% fica esgotado e o percentual pode passar de 100', () => {
    expect(getBudgetUsage(2, 2).level).toBe('exceeded')
    const usage = getBudgetUsage(2.5, 2)
    expect(usage.percent).toBeCloseTo(125, 9)
    expect(usage.level).toBe('exceeded')
  })

  it('sem dados válidos não calcula', () => {
    const unknown = { percent: null, level: 'unknown' }
    expect(getBudgetUsage(null, 2)).toEqual(unknown)
    expect(getBudgetUsage(1, null)).toEqual(unknown)
    expect(getBudgetUsage(1, 0)).toEqual(unknown)
    expect(getBudgetUsage(-1, 2)).toEqual(unknown)
    expect(getBudgetUsage(Number.NaN, 2)).toEqual(unknown)
  })
})
