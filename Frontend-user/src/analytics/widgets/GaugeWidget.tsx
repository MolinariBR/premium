import { useMemo } from 'react'

import EChart, { type AnalyticsChartOption } from '@/analytics/components/EChart'
import WidgetFrame from '@/analytics/components/WidgetFrame'
import type { AnalyticsWidgetProps } from '@/analytics/types'
import { formatMetricValue } from '@/analytics/utils/format'

function GaugeWidget({ widget, metric, isEditing, isActive, isSelected, onRemove, onDuplicate, onConfigure, onActivate, onToggleSelection, onCopilotAction }: AnalyticsWidgetProps) {
  const value = metric.value ?? 0
  const target = metric.target ?? 100
  const percent = target > 0 ? Math.min(Math.round((value / target) * 100), 140) : value

  const option = useMemo<AnalyticsChartOption>(() => ({
    backgroundColor: 'transparent',
    tooltip: {
      formatter: `${metric.title}: ${formatMetricValue(value, metric.format)}`,
    },
    series: [
      {
        type: 'gauge',
        min: 0,
        max: 140,
        progress: {
          show: true,
          width: 14,
          itemStyle: { color: '#10b981' },
        },
        axisLine: {
          lineStyle: {
            width: 14,
            color: [
              [0.7, 'rgba(244,63,94,0.32)'],
              [0.95, 'rgba(245,158,11,0.36)'],
              [1, 'rgba(16,185,129,0.32)'],
            ],
          },
        },
        splitLine: { distance: -18, length: 8, lineStyle: { color: 'rgba(255,255,255,0.22)' } },
        axisTick: { show: false },
        axisLabel: { color: 'rgba(255,255,255,0.55)', distance: 20, fontSize: 10 },
        pointer: { show: true, width: 4, itemStyle: { color: '#f8fafc' } },
        detail: {
          valueAnimation: true,
          formatter: `${percent}%`,
          color: '#f8fafc',
          fontSize: 28,
          offsetCenter: [0, '62%'],
        },
        data: [{ value: percent, name: metric.title }],
      },
    ],
  }), [metric.format, metric.title, percent, value])

  return (
    <WidgetFrame title={widget.title} description={widget.description ?? metric.description} metricId={widget.metricId} widget={widget} isEditing={isEditing} isActive={isActive} isSelected={isSelected} onRemove={onRemove} onDuplicate={onDuplicate} onConfigure={onConfigure} onActivate={onActivate} onToggleSelection={onToggleSelection} onCopilotAction={onCopilotAction}>
      <div className="h-full min-h-[180px]">
        <EChart option={option} />
      </div>
    </WidgetFrame>
  )
}

export default GaugeWidget
