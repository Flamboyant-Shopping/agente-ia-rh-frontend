// Contagens e recortes usados pelos blocos de lacunas e alertas

import type { Alert, AlertType, Gap } from './types'

/** Quantos registros cada lista mostra */
export const RECENT_LIMIT = 10

export interface CountEntry<K> {
  key: K
  count: number
}

// Conta por chave, do maior para o menor (empate: ordem de primeira aparição)
function countBy<T, K>(items: T[], keyOf: (item: T) => K): CountEntry<K>[] {
  const counts = new Map<K, number>()
  for (const item of items) {
    const key = keyOf(item)
    counts.set(key, (counts.get(key) ?? 0) + 1)
  }
  return [...counts].map(([key, count]) => ({ key, count })).sort((a, b) => b.count - a.count)
}

/** Lacunas por tema; nulo agrupa as lacunas sem tema */
export function countGapsByTopic(gaps: Gap[]): CountEntry<string | null>[] {
  return countBy(gaps, (gap) => gap.topic)
}

export function countAlertsByType(alerts: Alert[]): CountEntry<AlertType>[] {
  return countBy(alerts, (alert) => alert.type)
}

/** Os mais recentes primeiro, até o limite */
export function mostRecent<T extends { createdAt: string }>(items: T[], limit = RECENT_LIMIT): T[] {
  return [...items]
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
    .slice(0, limit)
}
