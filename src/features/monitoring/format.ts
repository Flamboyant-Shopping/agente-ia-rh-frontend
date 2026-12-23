// Formatação de valores para a tela (padrão brasileiro)

const usdFormat = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  // Gastos pequenos (frações de centavo) continuam visíveis
  maximumFractionDigits: 4,
})

const percentFormat = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 })

const timeFormat = new Intl.DateTimeFormat('pt-BR', {
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
})

const dateTimeFormat = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
})

/** "US$ 0,0123" */
export function formatUsd(value: number): string {
  return usdFormat.format(value)
}

/** 82.345 → "82,3%" */
export function formatPercent(percent: number): string {
  return `${percentFormat.format(percent)}%`
}

/** "14:03:22" */
export function formatTime(date: Date): string {
  return timeFormat.format(date)
}

/** "11/12, 14:03"; o texto original quando a data é inválida */
export function formatDateTime(iso: string): string {
  const date = new Date(iso)
  return Number.isNaN(date.getTime()) ? iso : dateTimeFormat.format(date)
}
