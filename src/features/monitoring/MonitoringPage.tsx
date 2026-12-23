import { RefreshCw } from 'lucide-react'
import { ScreenHeader } from '../../components/ScreenHeader'
import { Section } from '../../components/Section'
import type { VariantePill } from '../../components/Pill'
import { monitoring } from '../../content/monitoring'
import { formatTime } from './format'
import { HealthSummary } from './HealthSummary'
import { RecordsPanel, type RecordsView } from './RecordsPanel'
import { countAlertsByType, countGapsByTopic, mostRecent } from './summary'
import type { Alert, AlertType, Gap } from './types'
import { useMonitoringData } from './useMonitoringData'
import styles from './MonitoringPage.module.css'

const ALERT_TAG_VARIANT: Record<AlertType, VariantePill> = {
  identification: 'amber',
  conduct: 'llm',
  circumvention: 'embedding',
  other: 'zero',
}

// Lacunas → linhas do bloco (só id do colaborador, pergunta, tema e horário)
function toGapsView(gaps: Gap[]): RecordsView {
  const t = monitoring.gaps
  return {
    total: gaps.length,
    counts: countGapsByTopic(gaps).map(({ key, count }) => ({
      key: key ?? '',
      label: key ?? t.noTopic,
      count,
    })),
    rows: mostRecent(gaps).map((gap, index) => ({
      key: `${gap.createdAt}-${gap.employeeId}-${index}`,
      text: gap.question,
      tag: gap.topic ?? t.noTopic,
      employeeId: gap.employeeId,
      createdAt: gap.createdAt,
    })),
  }
}

// Alertas → linhas do bloco; o trecho de identificação nunca aparece
function toAlertsView(alerts: Alert[]): RecordsView {
  const t = monitoring.alerts
  return {
    total: alerts.length,
    counts: countAlertsByType(alerts).map(({ key, count }) => ({
      key,
      label: t.types[key],
      count,
    })),
    rows: mostRecent(alerts).map((alert, index) => ({
      key: `${alert.createdAt}-${alert.employeeId}-${index}`,
      text:
        alert.excerpt ?? (alert.type === 'identification' ? t.hiddenExcerpt : t.noExcerpt),
      isPlaceholder: alert.excerpt === null,
      tag: t.types[alert.type],
      tagVariant: ALERT_TAG_VARIANT[alert.type],
      employeeId: alert.employeeId,
      createdAt: alert.createdAt,
    })),
  }
}

// Painel de acompanhamento do RH: indicadores, lacunas e alertas
export default function MonitoringPage() {
  const c = monitoring
  const { health, gaps, alerts, lastUpdatedAt, isRefreshing, refresh } = useMonitoringData()

  return (
    <>
      <Section>
        <ScreenHeader rotulo={c.eyebrow} titulo={c.title} subtitulo={c.subtitle} />

        <div className={styles.toolbar} role="group" aria-label={c.toolbar.label}>
          <p className={styles.updated}>
            <span className={styles.updatedTime}>
              {lastUpdatedAt ? c.toolbar.lastUpdated(formatTime(lastUpdatedAt)) : c.toolbar.neverUpdated}
            </span>
            <span className={styles.auto}>{c.toolbar.auto}</span>
          </p>
          <button
            type="button"
            className={styles.refresh}
            onClick={() => {
              if (!isRefreshing) refresh()
            }}
            aria-disabled={isRefreshing}
          >
            <RefreshCw
              size={16}
              aria-hidden="true"
              className={isRefreshing ? styles.spinning : undefined}
            />
            {isRefreshing ? c.toolbar.refreshing : c.toolbar.refresh}
          </button>
        </div>

        <section className={styles.health} aria-labelledby="monitoring-health-title">
          <h2 id="monitoring-health-title" className={styles.sectionTitle}>
            {c.health.title}
          </h2>
          <HealthSummary health={health} />
        </section>
      </Section>

      <Section variante="surface">
        <div className={styles.records}>
          <RecordsPanel
            id="monitoring-gaps"
            texts={c.gaps}
            countsTitle={c.gaps.byTopic}
            status={gaps.status}
            view={gaps.data ? toGapsView(gaps.data) : null}
          />
          <RecordsPanel
            id="monitoring-alerts"
            texts={c.alerts}
            countsTitle={c.alerts.byType}
            status={alerts.status}
            view={alerts.data ? toAlertsView(alerts.data) : null}
          />
        </div>
      </Section>
    </>
  )
}
