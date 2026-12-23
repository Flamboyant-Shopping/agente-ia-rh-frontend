import { describe, expect, it } from 'vitest'
import { countAlertsByType, countGapsByTopic, mostRecent } from './summary'
import type { Alert, Gap } from './types'

const gap = (topic: string | null, createdAt: string): Gap => ({
  employeeId: 'colab-001',
  question: 'pergunta de exemplo',
  topic,
  createdAt,
})

const alert = (type: Alert['type']): Alert => ({
  employeeId: 'colab-002',
  type,
  excerpt: null,
  createdAt: '2026-12-11T12:00:00.000Z',
})

describe('countGapsByTopic', () => {
  it('conta por tema, do maior para o menor, com as sem tema juntas', () => {
    const gaps = [
      gap('Férias', '2026-12-11T10:00:00.000Z'),
      gap(null, '2026-12-11T11:00:00.000Z'),
      gap('Férias', '2026-12-11T12:00:00.000Z'),
      gap(null, '2026-12-11T13:00:00.000Z'),
      gap(null, '2026-12-11T14:00:00.000Z'),
    ]
    expect(countGapsByTopic(gaps)).toEqual([
      { key: null, count: 3 },
      { key: 'Férias', count: 2 },
    ])
  })
})

describe('countAlertsByType', () => {
  it('conta por tipo', () => {
    const alerts = [alert('conduct'), alert('circumvention'), alert('conduct')]
    expect(countAlertsByType(alerts)).toEqual([
      { key: 'conduct', count: 2 },
      { key: 'circumvention', count: 1 },
    ])
  })
})

describe('mostRecent', () => {
  it('ordena do mais recente e respeita o limite', () => {
    const gaps = [
      gap('A', '2026-12-11T10:00:00.000Z'),
      gap('B', '2026-12-11T12:00:00.000Z'),
      gap('C', '2026-12-11T11:00:00.000Z'),
    ]
    expect(mostRecent(gaps, 2).map((g) => g.topic)).toEqual(['B', 'C'])
  })
})
