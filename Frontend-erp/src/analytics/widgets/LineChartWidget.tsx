import { useMemo } from 'react'

import EChart, { type AnalyticsChartOption } from '@/analytics/components/EChart'
import WidgetFrame from '@/analytics/components/WidgetFrame'
import type { AnalyticsWidgetProps } from '@/analytics/types'
import { formatCompactCurrency, formatMetricValue } from '@/analytics/utils/format'

function LineChartWidget({ widget, metric, isEditing, isActive, isSelected, onRemove, onDuplicate, onConfigure, onActivate, onToggleSelection, onCopilotAction }: AnalyticsWidgetProps) {
  const option = useMemo<AnalyticsChartOption>(() => ({
    backgroundColor: 'transparent',
    color: (metric.series ?? []).map((series) => series.color ?? '#8b5cf6'),
    tooltip: {
      trigger: 'axis',
      valueFormatter: (value) => formatMetricValue(Number(value), metric.format),
    },
    legend: {
      bottom: 0,
      textStyle: { color: 'rgba(255,255,255,0.62)' },
    },
    grid: { left: 8, right: 12, top: 18, bottom: 42, containLabel: true },
    xAxis: {
      type: 'category',
      data: (metric.data ?? []).map((point) => point.label),
      axisLine: { lineStyle: { color: 'rgba(255,255,255,0.12)' } },
      axisLabel: { color: 'rgba(255,255,255,0.62)' },
    },
    yAxis: {
      type: 'value',
      axisLabel: {
        color: 'rgba(255,255,255,0.62)',
        formatter: (value: number) => formatCompactCurrency(value),
      },
      splitLine: { lineStyle: { color: 'rgba(255,255,255,0.08)' } },
    },
    series: [
      ...(metric.series?.length ? metric.series : [{ key: 'value', name: metric.title, format: metric.format }]).map((series, index) => ({
        name: series.name,
        type: 'line' as const,
        smooth: true,
        symbolSize: 7,
        areaStyle: index === 0 ? { opacity: 0.14 } : undefined,
        data: (metric.data ?? []).map((point) => Number(point[series.key] ?? 0)),
      })),
    ],
  }), [metric.data, metric.format, metric.series, metric.title])

  return (
    <WidgetFrame title={widget.title} description={widget.description ?? metric.description} metricId={widget.metricId} widget={widget} isEditing={isEditing} isActive={isActive} isSelected={isSelected} onRemove={onRemove} onDuplicate={onDuplicate} onConfigure={onConfigure} onActivate={onActivate} onToggleSelection={onToggleSelection} onCopilotAction={onCopilotAction}>
      <EChart option={option} />
    </WidgetFrame>
  )
}

export default LineChartWidget
