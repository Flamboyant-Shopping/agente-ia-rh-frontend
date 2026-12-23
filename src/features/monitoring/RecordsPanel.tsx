import { Esqueleto } from '../../components/Esqueleto'
import { Pill, type VariantePill } from '../../components/Pill'
import { monitoring } from '../../content/monitoring'
import { formatDateTime } from './format'
import styles from './RecordsPanel.module.css'

/** Textos de um bloco (lacunas ou alertas) */
export interface RecordsTexts {
  title: string
  description: string
  total: string
  recent: string
  showing: (shown: number, total: number) => string
  empty: string
  loading: string
  error: string
  stale: string
}

export interface RecordRow {
  key: string
  text: string
  /** Texto de aviso (ex.: trecho oculto), em cor secundária */
  isPlaceholder?: boolean
  tag: string
  tagVariant?: VariantePill
  employeeId: string
  createdAt: string
}

export interface RecordsView {
  total: number
  counts: { key: string; label: string; count: number }[]
  rows: RecordRow[]
}

interface Props {
  id: string
  texts: RecordsTexts
  countsTitle: string
  status: 'loading' | 'success' | 'error'
  /** Nulo enquanto carrega ou quando a primeira leitura falhou */
  view: RecordsView | null
}

// Bloco com total, contagem por categoria e lista dos registros mais recentes
export function RecordsPanel({ id, texts, countsTitle, status, view }: Props) {
  const headingId = `${id}-title`

  return (
    <section className={styles.panel} aria-labelledby={headingId}>
      <header>
        <h2 id={headingId} className={styles.title}>
          {texts.title}
        </h2>
        <p className={styles.description}>{texts.description}</p>
      </header>

      {status === 'loading' && <Esqueleto linhas={[30, 80, 95, 70, 90, 60]} rotulo={texts.loading} />}

      {status === 'error' && (
        <p className={styles.error} role="status">
          {texts.error} {view && texts.stale}
        </p>
      )}

      {view && view.total === 0 && <p className={styles.empty}>{texts.empty}</p>}

      {view && view.total > 0 && (
        <>
          <p className={styles.total}>
            <span className={styles.totalNumber}>{view.total}</span> {texts.total}
          </p>

          <h3 className={styles.subtitle}>{countsTitle}</h3>
          <ul className={styles.counts}>
            {view.counts.map((entry) => (
              <li key={entry.key} className={styles.count}>
                <span>{entry.label}</span>
                <span className={styles.countNumber}>{entry.count}</span>
              </li>
            ))}
          </ul>

          <h3 className={styles.subtitle}>{texts.recent}</h3>
          <ol className={styles.list}>
            {view.rows.map((row) => (
              <li key={row.key} className={styles.row}>
                <div className={styles.meta}>
                  <span className={styles.tag}>
                    <Pill variante={row.tagVariant}>{row.tag}</Pill>
                  </span>
                  <span className={styles.employee}>
                    {monitoring.record.employee}: <strong>{row.employeeId}</strong>
                  </span>
                  <time className={styles.time} dateTime={row.createdAt}>
                    {formatDateTime(row.createdAt)}
                  </time>
                </div>
                <p className={row.isPlaceholder ? styles.placeholder : styles.text}>{row.text}</p>
              </li>
            ))}
          </ol>
          {view.total > view.rows.length && (
            <p className={styles.showing}>{texts.showing(view.rows.length, view.total)}</p>
          )}
        </>
      )}
    </section>
  )
}
