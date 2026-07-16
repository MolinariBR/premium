import { useEffect, useMemo, useState, type ComponentType } from 'react'
import {
  Activity,
  AlertTriangle,
  ArrowDownLeft,
  ArrowRightLeft,
  ArrowUpRight,
  Banknote,
  BarChart3,
  BrainCircuit,
  Building2,
  CheckCircle,
  Clock,
  CreditCard,
  FileText,
  Headphones,
  Landmark,
  MapPin,
  MoreHorizontal,
  Package,
  Receipt,
  ShoppingCart,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Truck,
  Users,
  Wallet,
} from 'lucide-react'
import EChart, { type AnalyticsChartOption } from '@/analytics/components/EChart'
import Layout from '@/components/Layout'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Progress } from '@/components/ui/progress'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import {
  COMPANIES,
  INTELLIGENCE_MODULES,
  PERIODS,
  getCompanyData,
  type AnalyticsTone,
  type DashboardCardId,
  type IntelligenceModule,
} from '@/data/analytics'
import { cn } from '@/lib/utils'

type AnalyticsData = ReturnType<typeof getCompanyData>
type IconComponent = ComponentType<{ className?: string }>

const MONTH_LABELS = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out']

const CHART_COLORS = {
  brand: '#D6B75A',
  info: '#60A5FA',
  success: '#34D399',
  warning: '#FBBF24',
  danger: '#F87171',
  teal: '#2DD4BF',
  violet: '#A78BFA',
  cyan: '#22D3EE',
  slate: '#94A3B8',
}

const MODULE_COLORS: Record<string, string> = {
  commercial: CHART_COLORS.brand,
  stock: CHART_COLORS.info,
  products: CHART_COLORS.violet,
  services: CHART_COLORS.cyan,
  customer: CHART_COLORS.teal,
  fleet: '#38BDF8',
  finance: CHART_COLORS.success,
  purchases: '#FB923C',
  employees: '#F472B6',
  logistics: CHART_COLORS.slate,
  geographic: '#84CC16',
  territorial: '#14B8A6',
  marketing: '#C084FC',
  predictive: CHART_COLORS.danger,
  prescriptive: CHART_COLORS.success,
  regulatory: '#E879F9',
  strategic: CHART_COLORS.brand,
}

const ICONS: Record<string, IconComponent> = {
  'trending-up': TrendingUp,
  'trending-down': TrendingDown,
  banknote: Banknote,
  wallet: Wallet,
  receipt: Receipt,
  'arrow-down-left': ArrowDownLeft,
  'arrow-up-right': ArrowUpRight,
  package: Package,
  'shopping-cart': ShoppingCart,
  users: Users,
  'alert-triangle': AlertTriangle,
  truck: Truck,
  landmark: Landmark,
  'file-text': FileText,
  'map-pin': MapPin,
  headphones: Headphones,
  'check-circle': CheckCircle,
  sparkles: Sparkles,
  'brain-circuit': BrainCircuit,
  'arrow-right-left': ArrowRightLeft,
  'credit-card': CreditCard,
}

const CARD_TITLES: Partial<Record<DashboardCardId, string>> = {
  kpis: 'Indicadores principais',
  decision: 'Camada de decisão',
  operations: 'Operação integrada',
  corporate: 'Unidades',
  timeline: 'Movimentos recentes',
}

const TONE_CLASS: Record<AnalyticsTone, string> = {
  default: 'border-border/70 bg-secondary/40 text-muted-foreground',
  brand: 'border-primary/35 bg-primary/10 text-primary',
  info: 'border-sky-400/30 bg-sky-400/10 text-sky-200',
  success: 'border-emerald-400/30 bg-emerald-400/10 text-emerald-200',
  warning: 'border-amber-400/30 bg-amber-400/10 text-amber-200',
  danger: 'border-red-400/30 bg-red-400/10 text-red-200',
  inflow: 'border-teal-400/30 bg-teal-400/10 text-teal-200',
  outflow: 'border-slate-400/30 bg-slate-400/10 text-slate-200',
  purchases: 'border-orange-400/30 bg-orange-400/10 text-orange-200',
  regulatory: 'border-fuchsia-400/30 bg-fuchsia-400/10 text-fuchsia-200',
}

const TONE_SOFT_CLASS: Record<AnalyticsTone, string> = {
  default: 'border-l-border/70 text-muted-foreground',
  brand: 'border-l-primary text-primary',
  info: 'border-l-sky-400 text-sky-200',
  success: 'border-l-emerald-400 text-emerald-200',
  warning: 'border-l-amber-400 text-amber-200',
  danger: 'border-l-red-400 text-red-200',
  inflow: 'border-l-teal-400 text-teal-200',
  outflow: 'border-l-slate-400 text-slate-200',
  purchases: 'border-l-orange-400 text-orange-200',
  regulatory: 'border-l-fuchsia-400 text-fuchsia-200',
}

function iconFor(name?: string) {
  return name ? ICONS[name] || Activity : Activity
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0,
  }).format(value)
}

function formatCompact(value: number) {
  return new Intl.NumberFormat('pt-BR', {
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(value)
}

function formatKpiValue(kpi: { value: number; prefix: string }) {
  return kpi.prefix === 'R$ ' ? formatCurrency(kpi.value) : kpi.value.toLocaleString('pt-BR')
}

function toneFromTrend(label: string, trend: number): AnalyticsTone {
  const inverseIsGood = ['Contas a Pagar', 'Alertas'].includes(label)
  if (inverseIsGood) {
    if (trend > 2) return 'danger'
    if (trend > 0) return 'warning'
    return 'success'
  }

  if (label === 'Valor do Estoque') {
    if (Math.abs(trend) < 1) return 'info'
    return trend > 0 ? 'success' : 'warning'
  }

  if (trend < 0) return 'danger'
  if (trend < 2) return 'warning'
  return 'success'
}

function buildTrendOption(data: AnalyticsData['chartData']): AnalyticsChartOption {
  return {
    color: [CHART_COLORS.brand, CHART_COLORS.success, CHART_COLORS.info],
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(9, 12, 18, 0.94)',
      borderColor: 'rgba(214, 183, 90, 0.24)',
      textStyle: { color: '#E5E7EB' },
    },
    legend: {
      top: 0,
      right: 0,
      textStyle: { color: '#94A3B8' },
      itemWidth: 10,
      itemHeight: 10,
    },
    grid: { left: 8, right: 8, top: 34, bottom: 10, containLabel: true },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: MONTH_LABELS,
      axisLabel: { color: '#94A3B8', fontSize: 11 },
      axisLine: { lineStyle: { color: 'rgba(148, 163, 184, 0.18)' } },
      axisTick: { show: false },
    },
    yAxis: {
      type: 'value',
      axisLabel: { color: '#94A3B8', fontSize: 11, formatter: (value: number) => formatCompact(value) },
      splitLine: { lineStyle: { color: 'rgba(148, 163, 184, 0.12)' } },
    },
    series: [
      {
        name: 'Receita',
        type: 'line',
        smooth: true,
        symbolSize: 5,
        lineStyle: { width: 3 },
        areaStyle: { color: 'rgba(214, 183, 90, 0.12)' },
        data: data.receita,
      },
      {
        name: 'Lucro',
        type: 'line',
        smooth: true,
        symbolSize: 5,
        lineStyle: { width: 2 },
        data: data.lucro,
      },
      {
        name: 'Pedidos',
        type: 'line',
        smooth: true,
        symbolSize: 5,
        yAxisIndex: 0,
        lineStyle: { width: 2 },
        data: data.pedidos,
      },
    ],
  }
}

function buildModuleOption(module: IntelligenceModule): AnalyticsChartOption {
  const color = MODULE_COLORS[module.id] || CHART_COLORS.brand
  const labels = module.chartData.map((point) => String(point.name))
  const values = module.chartData.map((point) => Number(point.value))
  const isLine = module.chart === 'line' || module.chart === 'area'

  return {
    color: [color],
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(9, 12, 18, 0.94)',
      borderColor: 'rgba(148, 163, 184, 0.2)',
      textStyle: { color: '#E5E7EB' },
    },
    grid: { left: 4, right: 6, top: 14, bottom: 4, containLabel: true },
    xAxis: {
      type: 'category',
      data: labels,
      axisLabel: { color: '#94A3B8', fontSize: 10 },
      axisLine: { lineStyle: { color: 'rgba(148, 163, 184, 0.18)' } },
      axisTick: { show: false },
    },
    yAxis: {
      type: 'value',
      axisLabel: { color: '#94A3B8', fontSize: 10 },
      splitLine: { lineStyle: { color: 'rgba(148, 163, 184, 0.1)' } },
    },
    series: [
      {
        name: module.shortTitle,
        type: isLine ? 'line' : 'bar',
        data: values,
        smooth: isLine,
        symbolSize: isLine ? 5 : 0,
        barMaxWidth: 22,
        itemStyle: { borderRadius: module.chart === 'bar' ? [8, 8, 2, 2] : 0 },
        lineStyle: isLine ? { width: 3 } : undefined,
        areaStyle: module.chart === 'area' ? { color: `${color}24` } : undefined,
      },
    ],
  }
}

function MetricPill({ label, value, tone = 'default' }: { label: string; value: string; tone?: AnalyticsTone }) {
  return (
    <div className={cn('min-w-0 border-l-2 py-1.5 pl-3 pr-2', TONE_SOFT_CLASS[tone])}>
      <p className="truncate text-[11px] uppercase tracking-[0.16em] opacity-75">{label}</p>
      <p className="mt-1 truncate text-sm font-semibold">{value}</p>
    </div>
  )
}

function decisionTone(level: string): AnalyticsTone {
  if (level === 'Preditivo') return 'info'
  if (level === 'Prescritivo') return 'success'
  if (level === 'Analítico') return 'brand'
  return 'default'
}

function IntelligenceDetails({ module }: { module: IntelligenceModule }) {
  return (
    <Popover>
      <TooltipProvider delayDuration={120}>
        <Tooltip>
          <TooltipTrigger asChild>
            <PopoverTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-8 w-8 shrink-0 rounded-xl text-muted-foreground hover:bg-secondary/70 hover:text-foreground"
                aria-label={`Ver leitura de inteligência de ${module.shortTitle}`}
              >
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </PopoverTrigger>
          </TooltipTrigger>
          <TooltipContent side="bottom">Análise</TooltipContent>
        </Tooltip>
      </TooltipProvider>

      <PopoverContent align="end" className="w-[340px] rounded-2xl border-border/70 bg-popover/95 p-3 shadow-2xl backdrop-blur">
        <div className="mb-3 min-w-0">
          <p className="truncate text-sm font-semibold text-foreground">{module.title}</p>
        </div>

        <div className="divide-y divide-border/45">
          {module.decisionLevels.map(([level, text]) => (
            <div key={level} className="py-3 first:pt-0 last:pb-0">
              <Badge variant="outline" className={cn('mb-2 text-[10px] uppercase tracking-[0.14em]', TONE_CLASS[decisionTone(level)])}>
                {level}
              </Badge>
              <p className="text-sm leading-relaxed text-foreground/90">{text}</p>
            </div>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  )
}

function PageHeader({
  companyId,
  periodId,
  onCompanyChange,
  onPeriodChange,
}: {
  companyId: string
  periodId: string
  onCompanyChange: (value: string) => void
  onPeriodChange: (value: string) => void
}) {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const interval = window.setInterval(() => setNow(new Date()), 1000)
    return () => window.clearInterval(interval)
  }, [])

  return (
    <div className="grid gap-3 xl:grid-cols-[minmax(0,1fr)_auto]">
      <Card className="overflow-hidden border-border/60 bg-card/80 shadow-[0_20px_80px_rgba(0,0,0,0.22)] backdrop-blur">
        <CardContent className="grid gap-4 p-4 sm:p-5 lg:grid-cols-[minmax(0,1fr)_minmax(320px,420px)] lg:items-center">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-primary/25 bg-primary/10 text-primary">
                <BarChart3 className="h-5 w-5" />
              </div>
              <h1 className="min-w-0 text-2xl font-semibold tracking-tight text-foreground">
                Painel executivo Premium Lub
              </h1>
            </div>
          </div>

          <div className="grid gap-2 sm:grid-cols-2">
            <Select value={companyId} onValueChange={onCompanyChange}>
              <SelectTrigger className="h-11 rounded-xl border-border/70 bg-secondary/50">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {COMPANIES.map((company) => (
                  <SelectItem key={company.id} value={company.id}>
                    {company.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={periodId} onValueChange={onPeriodChange}>
              <SelectTrigger className="h-11 rounded-xl border-border/70 bg-secondary/50">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PERIODS.map((period) => (
                  <SelectItem key={period.id} value={period.id}>
                    {period.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card className="border-border/60 bg-card/80 backdrop-blur">
        <CardContent className="flex h-full min-h-[92px] items-center gap-3 p-4">
          <div className="relative flex h-11 w-11 items-center justify-center rounded-2xl border border-primary/20 bg-primary/10 text-primary">
            <Clock className="h-5 w-5" />
            <span className="absolute right-2 top-2 h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
          </div>
          <div className="min-w-0">
            <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
              {now.toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })}
            </p>
            <p className="font-mono text-xl font-semibold text-foreground">
              {now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function KpiCard({ data }: { data: AnalyticsData }) {
  return (
    <section aria-label={CARD_TITLES.kpis} className="grid min-w-0 gap-3 sm:grid-cols-2 lg:grid-cols-5">
      {data.kpis.map((kpi) => {
        const Icon = iconFor(kpi.icon)
        const tone = toneFromTrend(kpi.label, kpi.trend)
        return (
          <Card key={kpi.label} className="min-w-0 border-border/60 bg-card/80 backdrop-blur transition-colors hover:bg-card">
            <CardContent className="p-4">
              <div className="flex h-full min-h-[116px] flex-col justify-between">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-secondary/35">
                    <Icon className="h-4 w-4 text-primary" />
                  </div>
                  <span className={cn('rounded-full border px-2 py-1 text-xs font-medium', TONE_CLASS[tone])}>
                    {kpi.trend > 0 ? '+' : ''}
                    {kpi.trend}%
                  </span>
                </div>
                <div className="min-w-0">
                  <p className="truncate text-xs uppercase tracking-[0.16em] text-muted-foreground">{kpi.label}</p>
                  <p className="mt-1 truncate text-xl font-semibold tracking-tight text-foreground">
                    {formatKpiValue(kpi)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )
      })}
    </section>
  )
}

function DecisionCard({ data }: { data: AnalyticsData }) {
  const chartOption = useMemo(() => buildTrendOption(data.chartData), [data.chartData])

  return (
    <Card className="border-border/60 bg-card/80 backdrop-blur">
      <CardHeader className="p-4 pb-2 sm:p-5 sm:pb-2">
        <CardTitle className="text-base font-semibold">{CARD_TITLES.decision}</CardTitle>
      </CardHeader>
      <CardContent className="grid items-stretch gap-4 p-4 pt-2 sm:p-5 sm:pt-2 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="min-h-[360px] rounded-xl bg-background/25 p-2">
          <EChart option={chartOption} className="min-h-0" />
        </div>
        <div className="grid min-w-0 content-start gap-3">
          <div className="overflow-hidden rounded-xl bg-secondary/25 p-3">
            <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Saúde por área</p>
            <div className="mt-2 space-y-2">
              {data.health.slice(0, 4).map((item) => (
                <div key={item.name} className="space-y-1">
                  <div className="flex items-center justify-between gap-3 text-xs">
                    <span className="truncate text-muted-foreground">{item.name}</span>
                    <span className="font-medium text-foreground">{item.value}%</span>
                  </div>
                  <Progress value={item.value} className="h-2 bg-secondary" />
                </div>
              ))}
            </div>
          </div>

          <div className="overflow-hidden rounded-xl bg-secondary/25 p-3">
            <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Fila de inteligência</p>
            <div className="mt-2 divide-y divide-border/40">
              {data.ai.slice(0, 2).map((item) => (
                <div key={item.text} className="py-2.5 first:pt-0 last:pb-2">
                  <p className="text-sm leading-relaxed text-foreground">{item.text}</p>
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <Badge
                      variant="outline"
                      className={cn(
                        item.urgency === 'high' && 'border-red-400/30 bg-red-400/10 text-red-200',
                        item.urgency === 'medium' && 'border-amber-400/30 bg-amber-400/10 text-amber-200',
                        item.urgency === 'low' && 'border-emerald-400/30 bg-emerald-400/10 text-emerald-200',
                      )}
                    >
                      {item.urgency === 'high' ? 'Alta' : item.urgency === 'medium' ? 'Média' : 'Baixa'}
                    </Badge>
                    <span className="truncate text-xs text-muted-foreground">{item.action}</span>
                  </div>
                </div>
              ))}
              <div className="flex items-center justify-between gap-3 pt-2.5 text-xs text-muted-foreground">
                <span>Outros sinais em monitoramento</span>
                <span className="font-medium text-foreground">{Math.max(0, data.ai.length - 2)}</span>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function ModuleCard({ module }: { module: IntelligenceModule }) {
  const Icon = iconFor(module.icon)
  const chartOption = useMemo(() => buildModuleOption(module), [module])
  const accent = MODULE_COLORS[module.id] || CHART_COLORS.brand

  return (
    <Card className="min-w-0 border-border/60 bg-card/80 backdrop-blur">
      <CardHeader className="p-4 pb-2 sm:p-5 sm:pb-2">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <div
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-background/40"
              style={{ color: accent }}
            >
              <Icon className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <CardTitle className="truncate text-base font-semibold">{module.title}</CardTitle>
            </div>
          </div>
          <IntelligenceDetails module={module} />
        </div>
      </CardHeader>
      <CardContent className="space-y-3 p-4 pt-2 sm:p-5 sm:pt-2">
        <div className="grid grid-cols-2 gap-x-3 gap-y-3">
          {module.metrics.map((metric) => (
            <MetricPill key={metric.label} label={metric.label} value={metric.value} tone={metric.tone} />
          ))}
        </div>

        {module.chart !== 'none' && (
          <div className="min-h-[160px] pt-1">
            <EChart option={chartOption} className="min-h-[160px]" />
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function OperationsCard({ data }: { data: AnalyticsData }) {
  const operations = Object.entries(data.operations)

  return (
    <Card className="border-border/60 bg-card/80 backdrop-blur">
      <CardHeader className="p-4 pb-2 sm:p-5 sm:pb-2">
        <CardTitle className="text-base font-semibold">{CARD_TITLES.operations}</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-3 p-4 pt-2 sm:p-5 sm:pt-2 md:grid-cols-2 xl:grid-cols-3">
        {operations.map(([key, operation]) => {
          const Icon = iconFor(operation.icon)
          return (
            <div key={key} className="rounded-xl bg-secondary/25 p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Icon className="h-4 w-4" />
                </div>
                <p className="font-semibold text-foreground">{operation.label}</p>
              </div>
              <div className="mt-4 divide-y divide-border/40">
                {operation.items.map((item) => (
                  <div key={item.name} className="flex items-center justify-between gap-3 py-2 first:pt-0 last:pb-0">
                    <span className="min-w-0 truncate text-sm text-muted-foreground">{item.name}</span>
                    <span className={cn('shrink-0 text-sm font-semibold text-foreground', item.tone === 'danger' && 'text-red-200', item.tone === 'warning' && 'text-amber-200', item.tone === 'success' && 'text-emerald-200')}>
                      {item.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )
        })}
      </CardContent>
    </Card>
  )
}

function CorporateCard({ data }: { data: AnalyticsData }) {
  return (
    <Card className="border-border/60 bg-card/80 backdrop-blur">
      <CardHeader className="p-4 pb-2 sm:p-5 sm:pb-2">
        <div className="flex items-center justify-between gap-3">
          <CardTitle className="text-base font-semibold">{CARD_TITLES.corporate}</CardTitle>
          <Badge variant="outline" className="border-primary/25 bg-primary/10 text-primary">
            {data.corporate.length} unidades
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="p-4 pt-2 sm:p-5 sm:pt-2">
        <div className="overflow-x-auto rounded-2xl border border-border/55">
          <div className="min-w-[640px]">
            <div className="grid grid-cols-[minmax(170px,1fr)_120px_110px_110px] gap-3 bg-secondary/45 px-4 py-3 text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
              <span>Unidade</span>
              <span className="text-right">Receita</span>
              <span className="text-right">Margem</span>
              <span className="text-right">Saúde</span>
            </div>
            <div className="divide-y divide-border/50">
              {data.corporate.slice(0, 8).map((unit) => (
                <div key={unit.id} className="grid grid-cols-[minmax(170px,1fr)_120px_110px_110px] items-center gap-3 px-4 py-3 text-sm">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-background/45">
                      <Building2 className="h-4 w-4 text-primary" />
                    </div>
                    <span className="truncate font-medium text-foreground">{unit.name}</span>
                  </div>
                  <span className="text-right font-medium text-foreground">{formatCompact(unit.receita)}</span>
                  <span className="text-right text-muted-foreground">{unit.margem}%</span>
                  <span className="text-right text-muted-foreground">{unit.health}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function TimelineCard({ data }: { data: AnalyticsData }) {
  return (
    <Card className="border-border/60 bg-card/80 backdrop-blur">
      <CardHeader className="p-4 pb-2 sm:p-5 sm:pb-2">
        <CardTitle className="text-base font-semibold">{CARD_TITLES.timeline}</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-3 p-4 pt-2 sm:p-5 sm:pt-2">
        {data.timeline.map((item) => {
          const Icon = iconFor(item.type)
          return (
            <div key={`${item.time}-${item.event}`} className="grid grid-cols-[58px_minmax(0,1fr)] gap-3 rounded-xl bg-secondary/25 p-3">
              <div className="flex flex-col items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Icon className="h-4 w-4" />
                </div>
                <span className="font-mono text-xs text-muted-foreground">{item.time}</span>
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-foreground">{item.event}</p>
                <p className="mt-1 truncate text-xs text-muted-foreground">{item.company}</p>
              </div>
            </div>
          )
        })}
      </CardContent>
    </Card>
  )
}

export default function Analytics() {
  const [companyId, setCompanyId] = useState('grupo')
  const [periodId, setPeriodId] = useState('30dias')
  const data = useMemo(() => getCompanyData(companyId, periodId), [companyId, periodId])

  return (
    <Layout>
      <main className="mx-auto flex w-full max-w-[1740px] flex-col gap-4 overflow-x-hidden py-4 sm:gap-5 sm:py-5">
        <PageHeader
          companyId={companyId}
          periodId={periodId}
          onCompanyChange={setCompanyId}
          onPeriodChange={setPeriodId}
        />

        <section className="grid min-w-0 gap-4">
          <KpiCard data={data} />
          <DecisionCard data={data} />
        </section>

        <section className="min-w-0 columns-1 gap-4 xl:columns-2 2xl:columns-3">
          {INTELLIGENCE_MODULES.map((module) => (
            <div key={module.id} className="mb-4 break-inside-avoid">
              <ModuleCard module={module} />
            </div>
          ))}
        </section>

        <section className="grid min-w-0 gap-4">
          <OperationsCard data={data} />
          <div className="grid min-w-0 gap-4 xl:grid-cols-2">
            <CorporateCard data={data} />
            <TimelineCard data={data} />
          </div>
        </section>
      </main>
    </Layout>
  )
}
