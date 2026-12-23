// Leitura da API para a tela de acompanhamento.
// Único ponto que conhece as rotas e os campos em português do back-end: converte tudo para os tipos em inglês.
// Quando a API for migrada, só este arquivo muda.

import type { Alert, AlertType, Gap, HealthStatus, LlmMode } from './types'

// Base das chamadas: vazio significa mesma origem (proxy do Vite em /api)
const BASE_URL = import.meta.env.VITE_API_URL ?? ''

/** Tempo limite de cada chamada */
export const REQUEST_TIMEOUT_MS = 10_000

// Rotas de hoje, em português
const PATHS = {
  health: '/api/health',
  gaps: '/api/lacunas',
  alerts: '/api/alertas',
} as const

export type MonitoringApiErrorKind = 'timeout' | 'http' | 'network' | 'invalid-response' | 'aborted'

export class MonitoringApiError extends Error {
  readonly kind: MonitoringApiErrorKind
  readonly path: string

  constructor(kind: MonitoringApiErrorKind, path: string, detail?: string) {
    super(`Falha em ${path} (${kind})${detail ? `: ${detail}` : ''}`)
    this.name = 'MonitoringApiError'
    this.kind = kind
    this.path = path
  }
}

/**
 * GET com tempo limite de 10 segundos (AbortController).
 * O sinal externo permite cancelar a chamada (ex.: a tela foi fechada ou uma atualização nova começou).
 */
async function getJson(path: string, outerSignal?: AbortSignal): Promise<unknown> {
  const controller = new AbortController()
  let timedOut = false
  const timer = setTimeout(() => {
    timedOut = true
    controller.abort()
  }, REQUEST_TIMEOUT_MS)
  const abortFromOuter = () => controller.abort()
  if (outerSignal?.aborted) controller.abort()
  else outerSignal?.addEventListener('abort', abortFromOuter, { once: true })

  try {
    let response: Response
    try {
      response = await fetch(`${BASE_URL}${path}`, {
        signal: controller.signal,
        headers: { Accept: 'application/json' },
      })
    } catch (error) {
      if (timedOut) throw new MonitoringApiError('timeout', path)
      if (controller.signal.aborted) throw new MonitoringApiError('aborted', path)
      throw new MonitoringApiError('network', path, error instanceof Error ? error.message : undefined)
    }
    if (!response.ok) throw new MonitoringApiError('http', path, String(response.status))
    try {
      return await response.json()
    } catch {
      if (timedOut) throw new MonitoringApiError('timeout', path)
      throw new MonitoringApiError('invalid-response', path)
    }
  } finally {
    clearTimeout(timer)
    outerSignal?.removeEventListener('abort', abortFromOuter)
  }
}

// ---------- Conversão: formato da API (português) → tipos da tela (inglês) ----------

type JsonObject = Record<string, unknown>

function isObject(value: unknown): value is JsonObject {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function readString(source: JsonObject, key: string): string | null {
  const value = source[key]
  return typeof value === 'string' ? value : null
}

function readNumber(source: JsonObject, key: string): number | null {
  const value = source[key]
  return typeof value === 'number' && Number.isFinite(value) ? value : null
}

// Busca só nas chaves do próprio mapa (ignora "constructor", "toString" e afins)
function lookup<T>(map: Record<string, T>, key: string | null): T | null {
  return key !== null && Object.hasOwn(map, key) ? map[key] : null
}

// Sequências longas de dígitos (CPF, telefone, datas): 8 caracteres ou mais entre o primeiro e o último dígito
const LONG_DIGIT_SEQUENCE = /\d[\d\s.()/-]{6,}\d/g

/**
 * Segunda barreira contra dados pessoais no texto livre: troca por * os dígitos de CPF, telefone e datas.
 * O back-end já mascara as lacunas; os alertas de conduta e burla chegam com o texto original.
 */
export function maskDigitSequences(text: string): string {
  return text.replace(LONG_DIGIT_SEQUENCE, (match) => match.replace(/\d/g, '*'))
}

const LLM_MODES: Record<string, LlmMode> = {
  claude: 'claude',
  roteirizado: 'scripted',
}

/** GET /api/health → HealthStatus */
export function toHealthStatus(raw: unknown): HealthStatus {
  if (!isObject(raw)) throw new MonitoringApiError('invalid-response', PATHS.health)
  return {
    isOnline: raw.status === 'ok',
    llmMode: lookup(LLM_MODES, readString(raw, 'llm')) ?? 'unknown',
    model: readString(raw, 'modelo'),
    spentTodayUsd: readNumber(raw, 'gastoHojeUsd'),
    dailyBudgetUsd: readNumber(raw, 'orcamentoDiarioUsd'),
    checkedAt: readString(raw, 'horario'),
  }
}

/** GET /api/lacunas → Gap[] (registros incompletos são descartados) */
export function toGaps(raw: unknown): Gap[] {
  if (!Array.isArray(raw)) throw new MonitoringApiError('invalid-response', PATHS.gaps)
  return raw.flatMap((entry): Gap[] => {
    if (!isObject(entry)) return []
    const employeeId = readString(entry, 'perfilId')
    const question = readString(entry, 'pergunta')
    const createdAt = readString(entry, 'horario')
    if (!employeeId || question === null || !createdAt) return []
    const topic = readString(entry, 'tema')?.trim()
    return [{ employeeId, question: maskDigitSequences(question), topic: topic || null, createdAt }]
  })
}

const ALERT_TYPES: Record<string, AlertType> = {
  identificacao: 'identification',
  conduta: 'conduct',
  burla: 'circumvention',
}

/** GET /api/alertas → Alert[] (registros incompletos são descartados) */
export function toAlerts(raw: unknown): Alert[] {
  if (!Array.isArray(raw)) throw new MonitoringApiError('invalid-response', PATHS.alerts)
  return raw.flatMap((entry): Alert[] => {
    if (!isObject(entry)) return []
    const employeeId = readString(entry, 'perfilId')
    const createdAt = readString(entry, 'horario')
    if (!employeeId || !createdAt) return []
    const type = lookup(ALERT_TYPES, readString(entry, 'tipo')) ?? 'other'
    const excerpt = readString(entry, 'trecho')
    return [
      {
        employeeId,
        type,
        // A tentativa de identificação traz dados de confirmação: nunca chega aos componentes
        excerpt: type === 'identification' || excerpt === null ? null : maskDigitSequences(excerpt),
        createdAt,
      },
    ]
  })
}

// ---------- Leitura ----------

export async function fetchHealth(signal?: AbortSignal): Promise<HealthStatus> {
  return toHealthStatus(await getJson(PATHS.health, signal))
}

export async function fetchGaps(signal?: AbortSignal): Promise<Gap[]> {
  return toGaps(await getJson(PATHS.gaps, signal))
}

export async function fetchAlerts(signal?: AbortSignal): Promise<Alert[]> {
  return toAlerts(await getJson(PATHS.alerts, signal))
}
