import type { AnalyticsValueFormat } from '@/analytics/types'

export function formatMetricValue(value: number | string, format?: AnalyticsValueFormat) {
  if (typeof value === 'string') return value

  if (format === 'currency') {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      maximumFractionDigits: 0,
    }).format(value)
  }

  if (format === 'percent') {
    return `${value.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%`
  }

  return value.toLocaleString('pt-BR')
}

export function formatCompactCurrency(value: number) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(value)
}
