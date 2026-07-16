import { useMemo } from 'react'

import EChart, { type AnalyticsChartOption } from '@/analytics/components/EChart'
import WidgetFrame from '@/analytics/components/WidgetFrame'
import type { AnalyticsWidgetProps } from '@/analytics/types'
import { formatMetricValue } from '@/analytics/utils/format'

function HeatmapWidget({ widget, metric, isEditing, isActive, isSelected, onRemove, onDuplicate, onConfigure, onActivate, onToggleSelection, onCopilotAction }: AnalyticsWidgetProps) {
  const data = useMemo(() => metric.data ?? [], [metric.data])
  const groups = Array.from(new Set(data.map((point) => point.group ?? 'Grupo')))
  const labels = Array.from(new Set(data.map((point) => point.label)))
  const max = Math.max(...data.map((point) => point.value), 1)

  const option = useMemo<AnalyticsChartOption>(() => ({
    backgroundColor: 'transparent',
    tooltip: {
      position: 'top',
      formatter: (params) => {
        const value = Array.isArray(params.value) ? Number(params.value[2]) : 0
        return formatMetricValue(value, metric.format)
      },
    },
    grid: { left: 88, right: 18, top: 18, bottom: 42 },
    xAxis: {
      type: 'category',
      data: labels,
      splitArea: { show: true, areaStyle: { color: ['rgba(255,255,255,0.02)', 'rgba(255,255,255,0.04)'] } },
      axisLabel: { color: 'rgba(255,255,255,0.62)' },
      axisLine: { lineStyle: { color: 'rgba(255,255,255,0.12)' } },
    },
    yAxis: {
      type: 'category',
      data: groups,
      splitArea: { show: true, areaStyle: { color: ['rgba(255,255,255,0.02)', 'rgba(255,255,255,0.04)'] } },
      axisLabel: { color: 'rgba(255,255,255,0.62)' },
      axisLine: { lineStyle: { color: 'rgba(255,255,255,0.12)' } },
    },
    visualMap: {
      min: 0,
      max,
      calculable: false,
      orient: 'horizontal',
      left: 'center',
      bottom: 0,
      textStyle: { color: 'rgba(255,255,255,0.62)' },
      inRange: { color: ['#1f2937', '#06b6d4', '#8b5cf6'] },
    },
    series: [
      {
        name: metric.title,
        type: 'heatmap',
        data: data.map((point) => [labels.indexOf(point.label), groups.indexOf(point.group ?? 'Grupo'), point.value]),
        label: { show: false },
        emphasis: { itemStyle: { borderColor: '#f8fafc', borderWidth: 1 } },
      },
    ],
  }), [data, groups, labels, max, metric.format, metric.title])

  return (
    <WidgetFrame title={widget.title} description={widget.description ?? metric.description} metricId={widget.metricId} widget={widget} isEditing={isEditing} isActive={isActive} isSelected={isSelected} onRemove={onRemove} onDuplicate={onDuplicate} onConfigure={onConfigure} onActivate={onActivate} onToggleSelection={onToggleSelection} onCopilotAction={onCopilotAction}>
      <EChart option={option} />
    </WidgetFrame>
  )
}

export default HeatmapWidget
