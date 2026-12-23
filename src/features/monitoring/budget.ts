// Percentual do orçamento diário da LLM já gasto

/** Acima desta fração do orçamento, o painel destaca o gasto */
export const BUDGET_WARNING_RATIO = 0.8

export type BudgetLevel = 'normal' | 'warning' | 'exceeded' | 'unknown'

export interface BudgetUsage {
  /** 0 a 100 (pode passar de 100); nulo quando não há como calcular */
  percent: number | null
  level: BudgetLevel
}

/**
 * Calcula o percentual usado do orçamento do dia.
 * "warning" quando passa de 80%; "exceeded" a partir de 100%; "unknown" sem gasto ou orçamento válidos.
 */
export function getBudgetUsage(spentUsd: number | null, dailyBudgetUsd: number | null): BudgetUsage {
  if (
    spentUsd === null ||
    dailyBudgetUsd === null ||
    !Number.isFinite(spentUsd) ||
    !Number.isFinite(dailyBudgetUsd) ||
    spentUsd < 0 ||
    dailyBudgetUsd <= 0
  ) {
    return { percent: null, level: 'unknown' }
  }

  const ratio = spentUsd / dailyBudgetUsd
  const level: BudgetLevel =
    ratio >= 1 ? 'exceeded' : ratio > BUDGET_WARNING_RATIO ? 'warning' : 'normal'
  return { percent: ratio * 100, level }
}
