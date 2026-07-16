import { useEffect, useState } from 'react'
import { useHead } from '@unhead/react'
import { AlertCircle, Bot } from 'lucide-react'
import toast from 'react-hot-toast'

import CopilotPanel from '@/analytics/copilot/components/CopilotPanel'
import { buildCopilotContext } from '@/analytics/copilot/context/contextManager'
import type { CopilotAction, CopilotScope } from '@/analytics/copilot/types'
import DashboardHeader from '@/analytics/components/DashboardHeader'
import WidgetBuilderDrawer from '@/analytics/components/WidgetBuilderDrawer'
import { useAnalyticsDashboard } from '@/analytics/hooks/useAnalyticsDashboard'
import { useAnalyticsStore } from '@/analytics/hooks/useAnalyticsStore'
import AnalyticsGridLayout from '@/analytics/layouts/AnalyticsGridLayout'
import { registerDefaultWidgets } from '@/analytics/registry/defaultWidgets'
import { renderWidget } from '@/analytics/registry/widgetRegistry'
import type { AnalyticsWidgetDefinition, AnalyticsWidgetLayout, AnalyticsWidgetType } from '@/analytics/types'
import Layout from '@/components/Layout'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'

registerDefaultWidgets()

const savedViewKey = 'premium-lub.analytics-engine.view'
const legacySavedLayoutKey = 'premium-lub.analytics-engine.layout'

function mergeSavedLayouts<T extends { i: string }>(savedLayouts: T[], defaultLayouts: T[]) {
  const savedById = new Map(savedLayouts.map((layout) => [layout.i, layout]))

  return defaultLayouts.map((layout) => savedById.get(layout.i) ?? layout)
}

function getDefaultSize(type: AnalyticsWidgetType) {
  const sizes: Record<AnalyticsWidgetType, { w: number; h: number; minW: number; minH: number }> = {
    kpi: { w: 3, h: 2, minW: 2, minH: 2 },
    line: { w: 7, h: 5, minW: 4, minH: 4 },
    bar: { w: 5, h: 5, minW: 4, minH: 4 },
    pie: { w: 3, h: 5, minW: 3, minH: 4 },
    table: { w: 4, h: 4, minW: 3, minH: 4 },
    gauge: { w: 3, h: 4, minW: 3, minH: 4 },
    heatmap: { w: 6, h: 4, minW: 4, minH: 4 },
  }

  return sizes[type]
}

function getNextLayout(widgets: AnalyticsWidgetDefinition[], layouts: AnalyticsWidgetLayout[], widget: AnalyticsWidgetDefinition): AnalyticsWidgetLayout {
  const size = getDefaultSize(widget.type)
  const bottom = Math.max(0, ...layouts.map((layout) => layout.y + layout.h), ...widgets.map((item) => item.layout.y + item.layout.h))

  return {
    i: widget.id,
    x: 0,
    y: bottom,
    ...size,
  }
}

function AnalyticsDashboardPage() {
  const { data, metricsById, isLoading, error, refresh } = useAnalyticsDashboard()
  const { isEditing, layouts, setEditing, setLayouts } = useAnalyticsStore()
  const [widgets, setWidgets] = useState<AnalyticsWidgetDefinition[]>([])
  const [builderOpen, setBuilderOpen] = useState(false)
  const [editingWidget, setEditingWidget] = useState<AnalyticsWidgetDefinition | null>(null)
  const [copilotOpen, setCopilotOpen] = useState(false)
  const [copilotScope, setCopilotScope] = useState<CopilotScope>('dashboard')
  const [activeWidgetId, setActiveWidgetId] = useState<string | null>(null)
  const [selectedWidgetIds, setSelectedWidgetIds] = useState<string[]>([])
  const [pendingPrompt, setPendingPrompt] = useState<{ prompt: string; action: CopilotAction } | null>(null)
  const [savedAt, setSavedAt] = useState<string | null>(null)

  useHead({ title: 'Analytics Engine - Premium Lub' })

  useEffect(() => {
    if (!data || widgets.length > 0) return

    const savedView = window.localStorage.getItem(savedViewKey)
    const legacySavedLayout = window.localStorage.getItem(legacySavedLayoutKey)

    if (savedView) {
      try {
        const parsed = JSON.parse(savedView) as { widgets?: AnalyticsWidgetDefinition[]; layouts?: AnalyticsWidgetLayout[] }
        const savedWidgets = parsed.widgets?.length ? parsed.widgets : data.dashboard.widgets
        const defaultLayouts = savedWidgets.map((widget) => widget.layout)

        setWidgets(savedWidgets)
        setLayouts(mergeSavedLayouts(parsed.layouts ?? [], defaultLayouts))
        setSavedAt('nesta sessão')
        return
      } catch {
        window.localStorage.removeItem(savedViewKey)
      }
    }

    setWidgets(data.dashboard.widgets)

    if (legacySavedLayout) {
      try {
        setLayouts(mergeSavedLayouts(JSON.parse(legacySavedLayout), data.dashboard.widgets.map((widget) => widget.layout)))
        setSavedAt('nesta sessão')
        return
      } catch {
        window.localStorage.removeItem(legacySavedLayoutKey)
      }
    }

    setLayouts(data.dashboard.widgets.map((widget) => widget.layout))
  }, [data, setLayouts, widgets.length])

  const handleRefresh = () => {
    refresh()
    toast.success('Dados recarregados')
  }

  const handleSave = () => {
    const widgetsToSave = widgets.length ? widgets : data?.dashboard.widgets ?? []
    window.localStorage.setItem(savedViewKey, JSON.stringify({ widgets: widgetsToSave, layouts }))
    setSavedAt(new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }))
    toast.success('Visão salva neste dispositivo')
  }

  const handleAddWidget = () => {
    setEditingWidget(null)
    setBuilderOpen(true)
  }

  const handleConfigureWidget = (widget: AnalyticsWidgetDefinition) => {
    setEditingWidget(widget)
    setBuilderOpen(true)
  }

  const handleSubmitWidget = (widget: Omit<AnalyticsWidgetDefinition, 'layout'> & { layout?: AnalyticsWidgetDefinition['layout'] }) => {
    if (editingWidget) {
      const updatedWidget: AnalyticsWidgetDefinition = {
        ...editingWidget,
        ...widget,
        layout: editingWidget.layout,
      }

      setWidgets((current) => current.map((item) => (item.id === editingWidget.id ? updatedWidget : item)))
      toast.success('Widget atualizado')
    } else {
      const newWidget: AnalyticsWidgetDefinition = {
        ...widget,
        layout: getNextLayout(widgets, layouts, widget as AnalyticsWidgetDefinition),
      }

      setWidgets((current) => [...current, newWidget])
      setLayouts([...layouts, newWidget.layout])
      setEditing(true)
      toast.success('Widget adicionado')
    }

    setBuilderOpen(false)
    setEditingWidget(null)
  }

  const handleRemoveWidget = (widgetId: string) => {
    setWidgets((current) => current.filter((widget) => widget.id !== widgetId))
    setLayouts(layouts.filter((layout) => layout.i !== widgetId))
    setSelectedWidgetIds((current) => current.filter((id) => id !== widgetId))
    setActiveWidgetId((current) => (current === widgetId ? null : current))
    toast.success('Widget removido')
  }

  const handleDuplicateWidget = (widget: AnalyticsWidgetDefinition) => {
    const duplicated: AnalyticsWidgetDefinition = {
      ...widget,
      id: `${widget.id}-copy-${Date.now()}`,
      title: `${widget.title} cópia`,
    }
    duplicated.layout = getNextLayout(widgets, layouts, duplicated)

    setWidgets((current) => [...current, duplicated])
    setLayouts([...layouts, duplicated.layout])
    setEditing(true)
    toast.success('Widget duplicado')
  }

  const handleActivateWidget = (widget: AnalyticsWidgetDefinition) => {
    setActiveWidgetId(widget.id)
    if (copilotScope === 'dashboard') setCopilotScope('widget')
  }

  const handleToggleSelection = (widget: AnalyticsWidgetDefinition) => {
    setSelectedWidgetIds((current) => {
      if (current.includes(widget.id)) return current.filter((id) => id !== widget.id)
      return [...current, widget.id]
    })
    setCopilotScope('selection')
  }

  const handleCopilotAction = (action: CopilotAction, widget: AnalyticsWidgetDefinition) => {
    const actionPrompt: Record<CopilotAction, string> = {
      analyze: `Analise o widget ${widget.title} e destaque os pontos mais importantes.`,
      explain: `Explique o comportamento de ${widget.title}.`,
      compare: `Compare ${widget.title} com os outros indicadores selecionados.`,
      predict: `Faça uma previsão para ${widget.title} e sugira uma ação.`,
      export: `Prepare ${widget.title} para exportação.`,
      share: `Crie um resumo compartilhável de ${widget.title}.`,
    }

    setActiveWidgetId(widget.id)
    setCopilotScope(action === 'compare' && selectedWidgetIds.length > 1 ? 'selection' : 'widget')
    setPendingPrompt({ prompt: actionPrompt[action], action })
    setCopilotOpen(true)
  }

  if (isLoading && !data) {
    return (
      <Layout>
        <div className="space-y-5">
          <Skeleton className="h-40 rounded-2xl" />
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-36 rounded-2xl" />
            ))}
          </div>
          <Skeleton className="h-[520px] rounded-2xl" />
        </div>
      </Layout>
    )
  }

  if (error || !data) {
    return (
      <Layout>
        <Card className="flex min-h-96 flex-col items-center justify-center border-border/40 bg-card/80 p-8 text-center">
          <AlertCircle className="h-10 w-10 text-rose-300" />
          <h1 className="mt-4 text-lg font-semibold">Não foi possível carregar o Analytics Engine</h1>
          <p className="mt-2 max-w-md text-sm text-muted-foreground">{error ?? 'Payload de dashboard indisponível.'}</p>
          <Button className="mt-5" onClick={() => window.location.reload()}>
            Recarregar
          </Button>
        </Card>
      </Layout>
    )
  }

  const activeWidgets = widgets.length ? widgets : data.dashboard.widgets
  const copilotContext = buildCopilotContext({
    data,
    widgets: activeWidgets,
    activeWidgetId,
    selectedWidgetIds,
    scope: copilotScope,
  })

  return (
    <Layout>
      <div className={cn('grid gap-5', copilotOpen && 'xl:grid-cols-[minmax(0,1fr)_390px]')}>
        <div className="min-w-0 space-y-5">
          <DashboardHeader
            dashboard={data.dashboard}
            isEditing={isEditing}
            isRefreshing={isLoading}
            savedAt={savedAt}
            onToggleEditing={() => setEditing(!isEditing)}
            onRefresh={handleRefresh}
            onSave={handleSave}
            onAddWidget={handleAddWidget}
          />

          {!copilotOpen ? (
            <button
              type="button"
              onClick={() => setCopilotOpen(true)}
              className="fixed right-4 top-1/2 z-30 flex -translate-y-1/2 items-center gap-2 rounded-full border border-border/50 bg-card/90 px-3 py-2 text-sm shadow-lg backdrop-blur-xl transition-colors hover:bg-accent"
            >
              <Bot className="h-4 w-4" />
              Copiloto
              {selectedWidgetIds.length ? <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] text-primary-foreground">{selectedWidgetIds.length}</span> : null}
            </button>
          ) : null}

          <AnalyticsGridLayout
            widgets={activeWidgets}
            layouts={layouts}
            isEditing={isEditing}
            onLayoutChange={setLayouts}
          >
            {(widget) => {
              const metric = metricsById.get(widget.metricId)

              if (!metric) {
                return (
                  <Card className="flex h-full items-center justify-center border-dashed border-border/60 bg-card/60 p-4 text-sm text-muted-foreground">
                    Indicador não encontrado: {widget.metricId}
                  </Card>
                )
              }

              return renderWidget(widget, metric, {
                isEditing,
                isActive: activeWidgetId === widget.id,
                isSelected: selectedWidgetIds.includes(widget.id),
                onRemove: handleRemoveWidget,
                onDuplicate: handleDuplicateWidget,
                onConfigure: handleConfigureWidget,
                onActivate: handleActivateWidget,
                onToggleSelection: handleToggleSelection,
                onCopilotAction: handleCopilotAction,
              })
            }}
          </AnalyticsGridLayout>
        </div>

        {copilotOpen ? (
          <CopilotPanel
            context={copilotContext}
            scope={copilotScope}
            pendingPrompt={pendingPrompt}
            onScopeChange={setCopilotScope}
            onClose={() => setCopilotOpen(false)}
            onPromptConsumed={() => setPendingPrompt(null)}
          />
        ) : (
          <div className="hidden xl:block" />
        )}

        <WidgetBuilderDrawer
          open={builderOpen}
          metrics={data.metrics}
          widget={editingWidget}
          onOpenChange={(open) => {
            setBuilderOpen(open)
            if (!open) setEditingWidget(null)
          }}
          onSubmit={handleSubmitWidget}
        />
      </div>
    </Layout>
  )
}

export default AnalyticsDashboardPage
