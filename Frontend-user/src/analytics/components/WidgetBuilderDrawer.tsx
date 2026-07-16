import { useEffect, useMemo, useState } from 'react'
import { BarChart3, Gauge, Grid3X3, LineChart, PieChart, Plus, Table2, ThermometerSun } from 'lucide-react'

import type { AnalyticsMetric, AnalyticsWidgetDefinition, AnalyticsWidgetType } from '@/analytics/types'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'

const widgetTypes: Array<{
  type: AnalyticsWidgetType
  label: string
  description: string
  icon: typeof Plus
}> = [
  { type: 'kpi', label: 'KPI', description: 'Valor principal com tendência.', icon: Grid3X3 },
  { type: 'line', label: 'Linha', description: 'Séries históricas e comparativos.', icon: LineChart },
  { type: 'bar', label: 'Barras', description: 'Ranking ou volume por período.', icon: BarChart3 },
  { type: 'pie', label: 'Pizza', description: 'Participação por categoria.', icon: PieChart },
  { type: 'table', label: 'Tabela', description: 'Listas, rankings e eventos.', icon: Table2 },
  { type: 'gauge', label: 'Gauge', description: 'Meta, saúde ou score.', icon: Gauge },
  { type: 'heatmap', label: 'Heatmap', description: 'Intensidade entre dimensões.', icon: ThermometerSun },
]

interface WidgetBuilderDrawerProps {
  open: boolean
  metrics: AnalyticsMetric[]
  widget?: AnalyticsWidgetDefinition | null
  onOpenChange: (open: boolean) => void
  onSubmit: (widget: Omit<AnalyticsWidgetDefinition, 'layout'> & { layout?: AnalyticsWidgetDefinition['layout'] }) => void
}

function getRecommendedType(metric?: AnalyticsMetric): AnalyticsWidgetType {
  if (!metric) return 'kpi'
  if (metric.defaultWidget) return metric.defaultWidget
  if (metric.rows?.length) return 'table'
  if ((metric.series?.length ?? 0) > 1) return 'line'
  if (metric.data?.length) return 'bar'
  return 'kpi'
}

function WidgetBuilderDrawer({ open, metrics, widget, onOpenChange, onSubmit }: WidgetBuilderDrawerProps) {
  const [metricId, setMetricId] = useState(metrics[0]?.id ?? '')
  const [type, setType] = useState<AnalyticsWidgetType>('kpi')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [horizontal, setHorizontal] = useState(false)

  const selectedMetric = useMemo(() => metrics.find((metric) => metric.id === metricId), [metricId, metrics])
  const recommendedType = getRecommendedType(selectedMetric)

  useEffect(() => {
    if (!open) return

    const initialMetric = widget ? metrics.find((metric) => metric.id === widget.metricId) : metrics[0]
    const initialType = widget?.type ?? getRecommendedType(initialMetric)

    setMetricId(initialMetric?.id ?? '')
    setType(initialType)
    setTitle(widget?.title ?? initialMetric?.title ?? '')
    setDescription(widget?.description ?? initialMetric?.description ?? '')
    setHorizontal(Boolean(widget?.config?.horizontal ?? initialType === 'bar'))
  }, [metrics, open, widget])

  useEffect(() => {
    if (!selectedMetric || widget) return
    setTitle(selectedMetric.title)
    setDescription(selectedMetric.description)
    setType(getRecommendedType(selectedMetric))
  }, [selectedMetric, widget])

  const handleSubmit = () => {
    if (!selectedMetric) return

    onSubmit({
      id: widget?.id ?? `widget-${selectedMetric.id}-${Date.now()}`,
      title: title.trim() || selectedMetric.title,
      type,
      metricId: selectedMetric.id,
      description: description.trim() || selectedMetric.description,
      config: type === 'bar' ? { horizontal } : undefined,
      layout: widget?.layout,
    })
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="flex w-full flex-col overflow-hidden sm:max-w-xl">
        <SheetHeader>
          <SheetTitle>{widget ? 'Configurar widget' : 'Adicionar widget'}</SheetTitle>
          <SheetDescription>
            Escolha o indicador, o tipo visual e o texto que aparecerá no card.
          </SheetDescription>
        </SheetHeader>

        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto pr-1">
          <div className="space-y-2">
            <label className="text-xs font-medium text-muted-foreground">Indicador</label>
            <Select value={metricId} onValueChange={setMetricId}>
              <SelectTrigger className="bg-background/60">
                <SelectValue placeholder="Selecione um indicador" />
              </SelectTrigger>
              <SelectContent>
                {metrics.map((metric) => (
                  <SelectItem key={metric.id} value={metric.id}>
                    {metric.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {selectedMetric ? (
              <p className="text-xs leading-5 text-muted-foreground">{selectedMetric.description}</p>
            ) : null}
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-3">
              <label className="text-xs font-medium text-muted-foreground">Visualização</label>
              <Badge variant="outline" className="border-primary/20 bg-primary/10 text-primary">
                Recomendado: {widgetTypes.find((item) => item.type === recommendedType)?.label}
              </Badge>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              {widgetTypes.map(({ type: itemType, label, description: itemDescription, icon: Icon }) => (
                <button
                  key={itemType}
                  type="button"
                  onClick={() => setType(itemType)}
                  className={cn(
                    'rounded-2xl border border-border/40 bg-background/35 p-3 text-left transition-colors hover:bg-accent/60',
                    type === itemType && 'border-primary/40 bg-primary/10',
                  )}
                >
                  <div className="flex items-center gap-2 text-sm font-semibold">
                    <Icon className="h-4 w-4" />
                    {label}
                  </div>
                  <p className="mt-1 text-xs leading-5 text-muted-foreground">{itemDescription}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-3">
            <div className="space-y-2">
              <label className="text-xs font-medium text-muted-foreground">Título</label>
              <Input value={title} onChange={(event) => setTitle(event.target.value)} className="bg-background/60" />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-medium text-muted-foreground">Descrição</label>
              <Textarea value={description} onChange={(event) => setDescription(event.target.value)} className="min-h-24 bg-background/60" />
            </div>
          </div>

          {type === 'bar' ? (
            <button
              type="button"
              onClick={() => setHorizontal((value) => !value)}
              className="flex w-full items-center justify-between rounded-2xl border border-border/40 bg-background/35 p-3 text-left"
            >
              <span>
                <span className="block text-sm font-semibold">Barras horizontais</span>
                <span className="block text-xs text-muted-foreground">Útil para rankings com nomes longos.</span>
              </span>
              <span className={cn('h-6 w-11 rounded-full p-1 transition-colors', horizontal ? 'bg-primary' : 'bg-muted')}>
                <span className={cn('block h-4 w-4 rounded-full bg-background transition-transform', horizontal && 'translate-x-5')} />
              </span>
            </button>
          ) : null}
        </div>

        <SheetFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button onClick={handleSubmit} className="gap-2">
            <Plus className="h-4 w-4" />
            {widget ? 'Aplicar' : 'Adicionar'}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}

export default WidgetBuilderDrawer
