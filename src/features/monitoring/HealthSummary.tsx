import type { ReactNode } from 'react'
import { Esqueleto } from '../../components/Esqueleto'
import { monitoring } from '../../content/monitoring'
import { getBudgetUsage } from './budget'
import { formatPercent, formatUsd } from './format'
import type { HealthStatus } from './types'
import type { Resource } from './useMonitoringData'
import styles from './HealthSummary.module.css'

interface Props {
  health: Resource<HealthStatus>
}

interface IndicatorProps {
  label: string
  highlight?: 'warning' | 'exceeded'
  children: ReactNode
}

function Indicator({ label, highlight, children }: IndicatorProps) {
  return (
    <div className={`${styles.indicator} ${highlight ? styles[highlight] : ''}`}>
      <dt className={styles.label}>{label}</dt>
      <dd className={styles.value}>{children}</dd>
    </div>
  )
}

// Topo do painel: situação da API, modelo, gasto e orçamento do dia
export function HealthSummary({ health }: Props) {
  const t = monitoring.health

  if (health.status === 'loading') {
    return (
      <div className={styles.grid}>
        {[t.api, t.model, t.spentToday, t.dailyBudget].map((label) => (
          <div key={label} className={styles.indicator}>
            <p className={styles.label}>{label}</p>
            <Esqueleto linhas={[70, 45]} rotulo={t.loading} />
          </div>
        ))}
      </div>
    )
  }

  const data = health.data
  const unreachable = health.status === 'error'
  const usage = getBudgetUsage(data?.spentTodayUsd ?? null, data?.dailyBudgetUsd ?? null)
  const highlight =
    usage.level === 'warning' || usage.level === 'exceeded' ? usage.level : undefined

  const model =
    data === null
      ? t.notInformed
      : data.llmMode === 'scripted'
        ? t.scripted
        : (data.model ?? t.notInformed)

  const apiLabel = unreachable ? t.unreachable : data?.isOnline ? t.online : t.offline
  const apiOk = !unreachable && data?.isOnline === true

  return (
    <div>
      {unreachable && (
        <p className={styles.error} role="status">
          {t.error} {data && t.stale}
        </p>
      )}
      <dl className={styles.grid}>
        <Indicator label={t.api}>
          <span className={styles.apiStatus}>
            <span className={`${styles.dot} ${apiOk ? styles.dotOk : styles.dotOff}`} aria-hidden="true" />
            {apiLabel}
          </span>
        </Indicator>

        <Indicator label={t.model}>
          <span className={styles.model}>{model}</span>
        </Indicator>

        <Indicator label={t.spentToday} highlight={highlight}>
          {data?.spentTodayUsd != null ? formatUsd(data.spentTodayUsd) : t.notInformed}
        </Indicator>

        <Indicator label={t.dailyBudget} highlight={highlight}>
          {data?.dailyBudgetUsd != null ? formatUsd(data.dailyBudgetUsd) : t.notInformed}
          {usage.percent !== null && (
            <span className={styles.usage}>
              <span className={styles.bar} aria-hidden="true">
                <span className={styles.barFill} style={{ width: `${Math.min(usage.percent, 100)}%` }} />
              </span>
              <span className={styles.percent}>{t.budgetUsed(formatPercent(usage.percent))}</span>
            </span>
          )}
        </Indicator>
      </dl>

      {highlight && (
        <p className={`${styles.notice} ${styles[highlight]}`} role="status">
          {highlight === 'exceeded' ? t.exceeded : t.warning}
        </p>
      )}
    </div>
  )
}
