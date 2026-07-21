import type { AnalyticsDashboardPayload, AnalyticsWidgetDefinition } from '@/analytics/types'
import type { CopilotContext, CopilotScope } from '@/analytics/copilot/types'

interface BuildCopilotContextInput {
  data: AnalyticsDashboardPayload
  widgets: AnalyticsWidgetDefinition[]
  activeWidgetId: string | null
  selectedWidgetIds: string[]
  scope: CopilotScope
}

function resolveContextWidget(data: AnalyticsDashboardPayload, widget?: AnalyticsWidgetDefinition) {
  if (!widget) return undefined
  const metric = data.metrics.find((item) => item.id === widget.metricId)

  if (!metric) return undefined

  return { widget, metric }
}

export function buildCopilotContext({ data, widgets, activeWidgetId, selectedWidgetIds, scope }: BuildCopilotContextInput): CopilotContext {
  const activeWidget = resolveContextWidget(data, widgets.find((widget) => widget.id === activeWidgetId))
  const selectedWidgets = selectedWidgetIds
    .map((id) => resolveContextWidget(data, widgets.find((widget) => widget.id === id)))
    .filter((item): item is NonNullable<typeof item> => Boolean(item))

  return {
    scope,
    dashboard: {
      id: data.dashboard.id,
      title: data.dashboard.title,
      period: data.dashboard.period,
      lastUpdated: data.dashboard.lastUpdated,
    },
    activeWidget,
    selectedWidgets,
    filters: {
      period: data.dashboard.period,
      unit: 'Grupo Premium Lub',
      category: 'Todas as categorias',
      supplier: 'Todos os fornecedores',
    },
    module: 'Analytics',
    company: 'Grupo Premium Lub',
  }
}

export function summarizeCopilotContext(context: CopilotContext) {
  const active = context.activeWidget
  const selected = context.selectedWidgets

  if (context.scope === 'widget' && active) {
    const widgetTitle = active.widget.title.trim()
    const metricTitle = active.metric.title.trim()

    if (widgetTitle.toLowerCase() === metricTitle.toLowerCase()) {
      return widgetTitle
    }

    return `${widgetTitle} · ${metricTitle}`
  }

  if (context.scope === 'selection' && selected.length) {
    return `${selected.length} widgets selecionados`
  }

  if (context.scope === 'module') return context.module
  if (context.scope === 'company') return context.company

  return context.dashboard.title
}
