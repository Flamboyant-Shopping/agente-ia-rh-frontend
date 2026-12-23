import { useCallback, useEffect, useRef, useState } from 'react'
import { fetchAlerts, fetchGaps, fetchHealth } from './api'
import type { Alert, Gap, HealthStatus } from './types'

/** Intervalo da atualização automática */
export const REFRESH_INTERVAL_MS = 15_000

/**
 * Estado de cada bloco. Em erro, guarda os últimos dados recebidos (se houver),
 * para o painel continuar de pé quando uma das chamadas falha.
 */
export type Resource<T> =
  | { status: 'loading'; data: null }
  | { status: 'success'; data: T }
  | { status: 'error'; data: T | null }

const LOADING = { status: 'loading', data: null } as const

export function settle<T>(previous: Resource<T>, result: PromiseSettledResult<T>): Resource<T> {
  return result.status === 'fulfilled'
    ? { status: 'success', data: result.value }
    : { status: 'error', data: previous.data }
}

export interface MonitoringData {
  health: Resource<HealthStatus>
  gaps: Resource<Gap[]>
  alerts: Resource<Alert[]>
  /** Fim da última atualização (com ou sem erro) */
  lastUpdatedAt: Date | null
  isRefreshing: boolean
  refresh: () => void
}

// Lê as três rotas juntas a cada 15 segundos; cada bloco tem seu próprio estado
export function useMonitoringData(): MonitoringData {
  const [health, setHealth] = useState<Resource<HealthStatus>>(LOADING)
  const [gaps, setGaps] = useState<Resource<Gap[]>>(LOADING)
  const [alerts, setAlerts] = useState<Resource<Alert[]>>(LOADING)
  const [lastUpdatedAt, setLastUpdatedAt] = useState<Date | null>(null)
  // Começa verdadeiro: a primeira leitura sai assim que a tela abre
  const [isRefreshing, setIsRefreshing] = useState(true)
  const controllerRef = useRef<AbortController | null>(null)

  // O estado só muda no callback da resposta: pode ser chamada direto no efeito
  const load = useCallback(() => {
    // Uma leitura nova cancela a anterior que ainda estiver em andamento
    controllerRef.current?.abort()
    const controller = new AbortController()
    controllerRef.current = controller

    void Promise.allSettled([
      fetchHealth(controller.signal),
      fetchGaps(controller.signal),
      fetchAlerts(controller.signal),
    ]).then(([healthResult, gapsResult, alertsResult]) => {
      // Tela fechada ou leitura substituída por outra: descarta a resposta
      if (controller.signal.aborted) return

      setHealth((previous) => settle(previous, healthResult))
      setGaps((previous) => settle(previous, gapsResult))
      setAlerts((previous) => settle(previous, alertsResult))
      setLastUpdatedAt(new Date())
      setIsRefreshing(false)
      controllerRef.current = null
    })
  }, [])

  const refresh = useCallback(() => {
    setIsRefreshing(true)
    load()
  }, [load])

  useEffect(() => {
    load()
    const interval = window.setInterval(refresh, REFRESH_INTERVAL_MS)
    return () => {
      window.clearInterval(interval)
      controllerRef.current?.abort()
    }
  }, [load, refresh])

  return { health, gaps, alerts, lastUpdatedAt, isRefreshing, refresh }
}
