import { useMemo } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useHead } from '@unhead/react'
import { AlertTriangle, ArrowLeft, Brain, Flame, LineChart, ListChecks, Sparkles, TrendingUp } from 'lucide-react'

import { useAnalyticsDashboard } from '@/analytics/hooks/useAnalyticsDashboard'
import { registerDefaultWidgets } from '@/analytics/registry/defaultWidgets'
import { renderWidget } from '@/analytics/registry/widgetRegistry'
import type { AnalyticsMetric, AnalyticsWidgetDefinition, AnalyticsWidgetType } from '@/analytics/types'
import { formatMetricValue } from '@/analytics/utils/format'
import Layout from '@/components/Layout'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'

registerDefaultWidgets()

function resolveWidgetType(metric: AnalyticsMetric): AnalyticsWidgetType {
  if (metric.defaultWidget) return metric.defaultWidget
  if (metric.rows?.length) return 'table'
  if ((metric.series?.length ?? 0) > 1) return 'line'
  if (metric.data?.length) return 'bar'
  return 'kpi'
}

function MetricAnalysisPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { data, metricsById, isLoading } = useAnalyticsDashboard()

  const metric = id ? metricsById.get(id) : undefined

  useHead({ title: `${metric?.title ?? 'Indicador'} - Analytics Engine` })

  const widget = useMemo<AnalyticsWidgetDefinition | null>(() => {
    if (!metric) return null

    return {
      id: `analysis-${metric.id}`,
      title: metric.title,
      type: resolveWidgetType(metric),
      metricId: metric.id,
      description: metric.description,
      layout: { i: `analysis-${metric.id}`, x: 0, y: 0, w: 12, h: 6 },
      config: { horizontal: true },
    }
  }, [metric])

  if (isLoading) {
    return (
      <Layout>
        <div className="space-y-5">
          <Skeleton className="h-24 rounded-2xl" />
          <Skeleton className="h-[420px] rounded-2xl" />
          <div className="grid gap-4 lg:grid-cols-3">
            <Skeleton className="h-40 rounded-2xl" />
            <Skeleton className="h-40 rounded-2xl" />
            <Skeleton className="h-40 rounded-2xl" />
          </div>
        </div>
      </Layout>
    )
  }

  if (!metric || !widget) {
    return (
      <Layout>
        <Card className="flex min-h-96 flex-col items-center justify-center border-border/40 bg-card/80 p-8 text-center">
          <AlertTriangle className="h-10 w-10 text-amber-300" />
          <h1 className="mt-4 text-lg font-semibold">Indicador não encontrado</h1>
          <p className="mt-2 text-sm text-muted-foreground">O indicador `{id}` não existe na visão atual.</p>
          <Button className="mt-5 gap-2" onClick={() => navigate('/analytics-engine')}>
            <ArrowLeft className="h-4 w-4" />
            Voltar ao dashboard
          </Button>
        </Card>
      </Layout>
    )
  }

  const heatmapItems = metric.data ?? metric.rows?.slice(0, 8).map((row, index) => ({
    label: String(row.name ?? row.customer ?? row.event ?? `Item ${index + 1}`),
    value: typeof row.value === 'number' ? row.value : index + 1,
  })) ?? []
  const maxValue = Math.max(...heatmapItems.map((item) => Number(item.value)), 1)

  return (
    <Layout>
      <div className="space-y-5">
        <div className="flex flex-col gap-3 rounded-2xl border border-border/40 bg-card/70 p-4 shadow-sm sm:p-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0">
            <Button variant="outline" className="mb-4 w-fit gap-2" onClick={() => navigate('/analytics-engine')}>
              <ArrowLeft className="h-4 w-4" />
              Dashboard
            </Button>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-semibold tracking-tight">{metric.title}</h1>
              <Badge variant="outline" className="border-primary/20 bg-primary/10 text-primary">
                Indicador
              </Badge>
            </div>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">{metric.description}</p>
          </div>
          {typeof metric.value === 'number' ? (
            <div className="rounded-2xl border border-border/40 bg-background/40 p-4 text-right">
              <p className="text-xs text-muted-foreground">Valor atual</p>
              <p className="mt-1 text-2xl font-semibold">{formatMetricValue(metric.value, metric.format)}</p>
              {typeof metric.trend === 'number' ? <p className="mt-1 text-xs text-emerald-300">+{metric.trend}% {metric.comparison}</p> : null}
            </div>
          ) : null}
        </div>

        <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_360px]">
          <div className="min-h-[420px]">{renderWidget(widget, metric)}</div>

          <div className="space-y-4">
            <Card className="border-border/40 bg-card/80 p-4">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <Sparkles className="h-4 w-4 text-primary" />
                Resumo executivo
              </div>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">{metric.insight ?? 'Indicador carregado na visão atual.'}</p>
            </Card>
            <Card className="border-border/40 bg-card/80 p-4">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <TrendingUp className="h-4 w-4 text-emerald-300" />
                Tendência
              </div>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">{metric.forecast ?? 'Tendência depende da série histórica cadastrada para este indicador.'}</p>
            </Card>
            <Card className="border-border/40 bg-card/80 p-4">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <Brain className="h-4 w-4 text-cyan-300" />
                Recomendação
              </div>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">{metric.recommendation ?? 'Recomendação disponível quando houver dados suficientes para análise.'}</p>
              {typeof metric.confidence === 'number' ? (
                <div className="mt-4 rounded-xl border border-border/30 bg-background/40 p-3">
                  <p className="text-xs text-muted-foreground">Confiança da previsão</p>
                  <p className="mt-1 text-lg font-semibold">{metric.confidence}%</p>
                </div>
              ) : null}
            </Card>
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          <Card className="border-border/40 bg-card/80 p-4">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <LineChart className="h-4 w-4 text-violet-300" />
              Comparativos
            </div>
            <div className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between gap-3"><span className="text-muted-foreground">Formato</span><span>{metric.format}</span></div>
              <div className="flex justify-between gap-3"><span className="text-muted-foreground">Séries</span><span>{metric.series?.length ?? 0}</span></div>
              <div className="flex justify-between gap-3"><span className="text-muted-foreground">Pontos</span><span>{metric.data?.length ?? metric.rows?.length ?? 0}</span></div>
            </div>
          </Card>

          <Card className="border-border/40 bg-card/80 p-4">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <Flame className="h-4 w-4 text-amber-300" />
              Heatmap
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2">
              {heatmapItems.slice(0, 8).map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl border border-border/30 p-3 text-xs"
                  style={{ backgroundColor: `hsl(var(--primary) / ${0.06 + (Number(item.value) / maxValue) * 0.16})` }}
                >
                  <p className="line-clamp-1 text-muted-foreground">{item.label}</p>
                  <p className="mt-1 font-semibold">{formatMetricValue(Number(item.value), metric.format)}</p>
                </div>
              ))}
            </div>
          </Card>

          <Card className="border-border/40 bg-card/80 p-4">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <ListChecks className="h-4 w-4 text-cyan-300" />
              Inteligência
            </div>
            <div className="mt-4 space-y-3 text-sm text-muted-foreground">
              <p><span className="text-foreground">Anomalia:</span> {metric.anomaly ?? 'Sem anomalia relevante no período atual.'}</p>
              <p><span className="text-foreground">Correlação:</span> {metric.correlation ?? 'Correlação aguardando dados cruzados do indicador.'}</p>
              <p><span className="text-foreground">Sazonalidade:</span> {metric.seasonality ?? 'Sazonalidade ainda não cadastrada para este indicador.'}</p>
              <p className="pt-1 text-xs">Fonte: {data?.dashboard.title} · {data?.dashboard.period}</p>
            </div>
          </Card>
        </div>
      </div>
    </Layout>
  )
}

export default MetricAnalysisPage
