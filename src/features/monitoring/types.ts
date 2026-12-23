// Tipos da tela de acompanhamento. Os componentes só usam estes nomes, nunca os da API.

export type LlmMode = 'claude' | 'scripted' | 'unknown'

export interface HealthStatus {
  isOnline: boolean
  llmMode: LlmMode
  /** Nulo quando a API roda sem LLM ou não informa */
  model: string | null
  /** Nulo quando a API não informa */
  spentTodayUsd: number | null
  /** Nulo quando a API não informa */
  dailyBudgetUsd: number | null
  /** ISO 8601, horário do servidor */
  checkedAt: string | null
}

export interface Gap {
  employeeId: string
  /** Já mascarada pelo back-end; o front mascara de novo por segurança */
  question: string
  /** Nulo enquanto a API não classificar a lacuna por tema */
  topic: string | null
  /** ISO 8601 */
  createdAt: string
}

export type AlertType = 'identification' | 'conduct' | 'circumvention' | 'other'

export interface Alert {
  employeeId: string
  type: AlertType
  /** Nulo em alertas de identificação: a tentativa de confirmação nunca aparece na tela */
  excerpt: string | null
  /** ISO 8601 */
  createdAt: string
}
