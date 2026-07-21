import type { ComponentType, ReactNode } from 'react'

import type { AnalyticsMetric, AnalyticsWidgetDefinition, AnalyticsWidgetProps, AnalyticsWidgetType } from '@/analytics/types'

const widgets = new Map<AnalyticsWidgetType, ComponentType<AnalyticsWidgetProps>>()

export function registerWidget(type: AnalyticsWidgetType, component: ComponentType<AnalyticsWidgetProps>) {
  widgets.set(type, component)
}

export function getWidget(type: AnalyticsWidgetType) {
  return widgets.get(type)
}

export function renderWidget(widget: AnalyticsWidgetDefinition, metric: AnalyticsMetric, controls?: Omit<AnalyticsWidgetProps, 'widget' | 'metric'>): ReactNode {
  const Widget = getWidget(widget.type)

  if (!Widget) {
    return (
      <div className="flex h-full items-center justify-center rounded-xl border border-dashed border-border/60 text-sm text-muted-foreground">
        Visualização indisponível: {widget.type}
      </div>
    )
  }

  return <Widget widget={widget} metric={metric} {...controls} />
}
