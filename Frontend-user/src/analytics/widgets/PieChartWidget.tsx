import { useMemo } from 'react'

import EChart, { type AnalyticsChartOption } from '@/analytics/components/EChart'
import WidgetFrame from '@/analytics/components/WidgetFrame'
import type { AnalyticsWidgetProps } from '@/analytics/types'

function PieChartWidget({ widget, metric, isEditing, isActive, isSelected, onRemove, onDuplicate, onConfigure, onActivate, onToggleSelection, onCopilotAction }: AnalyticsWidgetProps) {
  const option = useMemo<AnalyticsChartOption>(() => ({
    backgroundColor: 'transparent',
    color: ['#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#ec4899'],
    tooltip: { trigger: 'item', valueFormatter: (value) => `${Number(value).toLocaleString('pt-BR')}%` },
    legend: {
      bottom: 0,
      type: 'scroll',
      textStyle: { color: 'rgba(255,255,255,0.62)' },
    },
    series: [
      {
        name: metric.title,
        type: 'pie',
        radius: ['45%', '72%'],
        center: ['50%', '42%'],
        avoidLabelOverlap: true,
        label: { color: 'rgba(255,255,255,0.74)', formatter: '{d}%' },
        labelLine: { lineStyle: { color: 'rgba(255,255,255,0.18)' } },
        data: (metric.data ?? []).map((point) => ({ name: point.label, value: point.value })),
      },
    ],
  }), [metric.data, metric.title])

  return (
    <WidgetFrame title={widget.title} description={widget.description ?? metric.description} metricId={widget.metricId} widget={widget} isEditing={isEditing} isActive={isActive} isSelected={isSelected} onRemove={onRemove} onDuplicate={onDuplicate} onConfigure={onConfigure} onActivate={onActivate} onToggleSelection={onToggleSelection} onCopilotAction={onCopilotAction}>
      <EChart option={option} />
    </WidgetFrame>
  )
}

export default PieChartWidget
