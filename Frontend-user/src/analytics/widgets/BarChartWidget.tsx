import { useMemo } from 'react'

import EChart, { type AnalyticsChartOption } from '@/analytics/components/EChart'
import WidgetFrame from '@/analytics/components/WidgetFrame'
import type { AnalyticsWidgetProps } from '@/analytics/types'
import { formatMetricValue } from '@/analytics/utils/format'

function BarChartWidget({ widget, metric, isEditing, isActive, isSelected, onRemove, onDuplicate, onConfigure, onActivate, onToggleSelection, onCopilotAction }: AnalyticsWidgetProps) {
  const horizontal = Boolean(widget.config?.horizontal)
  const data = useMemo(() => metric.data ?? [], [metric.data])
  const series = useMemo(
    () => (metric.series?.length ? metric.series : [{ key: 'value', name: metric.title, format: metric.format, color: '#06b6d4' }]),
    [metric.format, metric.series, metric.title],
  )

  const option = useMemo<AnalyticsChartOption>(() => ({
    backgroundColor: 'transparent',
    color: series.map((item) => item.color ?? '#06b6d4'),
    tooltip: {
      trigger: 'axis',
      valueFormatter: (value) => formatMetricValue(Number(value), metric.format),
    },
    grid: { left: horizontal ? 4 : 8, right: 12, top: 18, bottom: horizontal ? 12 : 34, containLabel: true },
    xAxis: {
      type: horizontal ? 'value' : 'category',
      data: horizontal ? undefined : data.map((point) => point.label),
      axisLabel: { color: 'rgba(255,255,255,0.62)' },
      axisLine: { lineStyle: { color: 'rgba(255,255,255,0.12)' } },
      splitLine: { lineStyle: { color: 'rgba(255,255,255,0.08)' } },
    },
    yAxis: {
      type: horizontal ? 'category' : 'value',
      data: horizontal ? data.map((point) => point.label) : undefined,
      axisLabel: horizontal ? { show: false } : { color: 'rgba(255,255,255,0.62)' },
      axisTick: horizontal ? { show: false } : undefined,
      axisLine: { lineStyle: { color: 'rgba(255,255,255,0.12)' } },
      splitLine: { lineStyle: { color: 'rgba(255,255,255,0.08)' } },
    },
    series: series.map((item) => ({
      name: item.name,
      type: 'bar' as const,
      barMaxWidth: 28,
      borderRadius: horizontal ? [0, 8, 8, 0] : [8, 8, 0, 0],
      data: data.map((point) => Number(point[item.key] ?? 0)),
    })),
  }), [data, horizontal, metric.format, series])

  return (
    <WidgetFrame title={widget.title} description={widget.description ?? metric.description} metricId={widget.metricId} widget={widget} isEditing={isEditing} isActive={isActive} isSelected={isSelected} onRemove={onRemove} onDuplicate={onDuplicate} onConfigure={onConfigure} onActivate={onActivate} onToggleSelection={onToggleSelection} onCopilotAction={onCopilotAction}>
      {horizontal ? (
        <div className="grid h-full min-h-[180px] grid-cols-[max-content_minmax(0,1fr)] gap-2">
          <div className="flex min-h-0 flex-col justify-around py-[18px]">
            {data.map((point, index) => (
              <div key={`${point.label}-${index}`} className="flex min-h-0 items-center gap-1.5">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-primary/10 text-[10px] font-semibold text-primary">
                  {index + 1}
                </span>
                <span className="max-w-32 truncate text-left text-xs font-medium text-muted-foreground">
                  {point.label}
                </span>
              </div>
            ))}
          </div>
          <EChart option={option} />
        </div>
      ) : (
        <EChart option={option} />
      )}
    </WidgetFrame>
  )
}

export default BarChartWidget
