import { useMemo, useState } from 'react'
import { useHead } from '@unhead/react'
import {
  AlertTriangle,
  ArrowRightLeft,
  BarChart3,
  Boxes,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  ClipboardList,
  DollarSign,
  Clock,
  Download,
  FileSpreadsheet,
  PackageSearch,
  RefreshCcw,
  ScanLine,
  Search,
  ShieldAlert,
  SlidersHorizontal,
  TrendingDown,
  TrendingUp,
} from 'lucide-react'
import toast from 'react-hot-toast'

import Layout from '@/components/Layout'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Progress } from '@/components/ui/progress'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  formatInventoryCurrency,
  inventoryBlockRecords,
  inventoryCountLines,
  inventoryItems,
  inventoryOccurrences,
  inventoryReports,
  inventorySteps,
  type InventoryHealth,
  type InventoryItem,
  type InventoryOccurrenceSeverity,
  type InventoryShelfLifeStatus,
  type InventoryStepStatus,
} from '@/data/inventory'

type InventoryActionSheet = 'new-count' | 'barcode' | 'adjustments' | 'filters' | 'block' | null

const healthMeta: Record<InventoryHealth, { label: string; className: string; icon: typeof CheckCircle2 }> = {
  ok: { label: 'OK', className: 'border-emerald-400/40 bg-emerald-400/10 text-emerald-200', icon: CheckCircle2 },
  baixo: { label: 'Abaixo mínimo', className: 'border-amber-400/40 bg-amber-400/10 text-amber-200', icon: AlertTriangle },
  excesso: { label: 'Acima máximo', className: 'border-sky-400/40 bg-sky-400/10 text-sky-200', icon: TrendingUp },
  divergente: { label: 'Divergente', className: 'border-red-400/40 bg-red-400/10 text-red-200', icon: ShieldAlert },
  parado: { label: 'Parado', className: 'border-violet-400/40 bg-violet-400/10 text-violet-200', icon: Clock },
  ruptura: { label: 'Ruptura', className: 'border-rose-400/40 bg-rose-400/10 text-rose-200', icon: TrendingDown },
}

const severityMeta: Record<InventoryOccurrenceSeverity, string> = {
  alta: 'border-red-400/40 bg-red-400/10 text-red-200',
  media: 'border-amber-400/40 bg-amber-400/10 text-amber-200',
  baixa: 'border-sky-400/40 bg-sky-400/10 text-sky-200',
}

const stepMeta: Record<InventoryStepStatus, string> = {
  done: 'border-emerald-400/40 bg-emerald-400/10 text-emerald-200',
  active: 'border-primary/40 bg-primary/10 text-primary',
  pending: 'border-border/50 bg-background text-muted-foreground',
}

const shelfLifeMeta: Record<InventoryShelfLifeStatus, { label: string; className: string; icon: typeof CheckCircle2 }> = {
  ok: { label: 'Validade OK', className: 'border-emerald-400/40 bg-emerald-400/10 text-emerald-200', icon: CheckCircle2 },
  vencendo: { label: 'Vencendo', className: 'border-amber-400/40 bg-amber-400/10 text-amber-200', icon: CalendarClock },
  vencido: { label: 'Vencido', className: 'border-red-400/40 bg-red-400/10 text-red-200', icon: AlertTriangle },
  'sem-validade': { label: 'Sem validade', className: 'border-sky-400/40 bg-sky-400/10 text-sky-200', icon: Boxes },
  bloqueado: { label: 'Bloqueado', className: 'border-rose-400/40 bg-rose-400/10 text-rose-200', icon: ShieldAlert },
}

function normalize(value: string) {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

function parseNaturalAmount(value: string) {
  const amountMatch = normalize(value).match(/(?:acima|maior|mais|>|superior)\s*(?:de)?\s*(\d+(?:[.,]\d+)?)(?:\s*(mil|k))?/)
  if (!amountMatch) return null
  const amount = Number(amountMatch[1].replace(',', '.'))
  return amountMatch[2] ? amount * 1000 : amount
}

function formatPercent(value: number) {
  return `${value.toFixed(1).replace('.', ',')}%`
}

function getAdjustedUnitCost(item: InventoryItem) {
  return item.averageCost + item.occurrenceImpact / Math.max(item.sellableQty, 1)
}

function getCurrentMargin(item: InventoryItem) {
  return item.salePrice ? ((item.salePrice - item.averageCost) / item.salePrice) * 100 : 0
}

function getAdjustedMargin(item: InventoryItem) {
  const adjustedCost = getAdjustedUnitCost(item)
  return item.salePrice ? ((item.salePrice - adjustedCost) / item.salePrice) * 100 : 0
}

function getSuggestedSalePrice(item: InventoryItem) {
  return getAdjustedUnitCost(item) / (1 - item.targetMargin / 100)
}

function getMarginStatus(item: InventoryItem) {
  const adjustedMargin = getAdjustedMargin(item)
  if (adjustedMargin < item.targetMargin - 8) return 'critica'
  if (adjustedMargin < item.targetMargin) return 'pressionada'
  return 'saudavel'
}

function getShelfLifeProgress(item: InventoryItem) {
  if (item.daysToExpire === null) return item.shelfLifeStatus === 'bloqueado' ? 0 : 100
  if (item.daysToExpire <= 0) return 100
  return Math.min(100, Math.max(4, 100 - (item.daysToExpire / 1095) * 100))
}

function matchesNaturalInventoryQuery(item: InventoryItem, query: string) {
  const normalized = normalize(query.trim())
  if (!normalized) return true

  const conditions: boolean[] = []
  let residual = ` ${normalized} `
  const removeTerms = (patterns: RegExp[]) => {
    patterns.forEach((pattern) => {
      residual = residual.replace(pattern, ' ')
    })
  }

  if (/\b(baixo|abaixo|minimo|ruptura|zerado|falta)\b/.test(normalized)) {
    conditions.push(item.wmsStock < item.minStock || item.health === 'ruptura')
    removeTerms([/\b(baixo|abaixo|minimo|ruptura|zerado|falta)\b/g])
  }

  if (/\b(excesso|acima|maximo|sobrando)\b/.test(normalized)) {
    conditions.push(item.wmsStock > item.maxStock || item.health === 'excesso')
    removeTerms([/\b(excesso|acima|maximo|sobrando)\b/g])
  }

  if (/\b(divergente|divergencia|erp|wms|diferenca)\b/.test(normalized)) {
    conditions.push(item.erpStock !== item.wmsStock || item.health === 'divergente')
    removeTerms([/\b(divergente|divergencia|erp|wms|diferenca)\b/g])
  }

  if (/\b(parado|parados|obsoleto|sem movimento|baixo giro)\b/.test(normalized)) {
    conditions.push(item.daysWithoutSale >= 15 || item.health === 'parado' || item.turnover < 1)
    removeTerms([/\b(parado|parados|obsoleto|sem movimento|baixo giro)\b/g])
  }

  if (/\b(cobertura|dias)\b/.test(normalized)) {
    const amount = parseNaturalAmount(normalized)
    conditions.push(amount ? item.coverageDays >= amount : item.coverageDays >= 45)
    removeTerms([/\b(cobertura|dias|acima|maior|mais|superior|de|mil|k)\b/g, /\d+(?:[.,]\d+)?/g])
  }

  if (/\b(validade|vencendo|vencido|lote|fefo)\b/.test(normalized)) {
    conditions.push(
      item.shelfLifeStatus !== 'sem-validade' ||
        item.shelfLifeStatus === 'vencendo' ||
        item.shelfLifeStatus === 'vencido' ||
        normalized.includes(normalize(item.lot)) ||
        /\b(lote|fefo)\b/.test(normalized),
    )
    removeTerms([/\b(validade|vencendo|vencido|lote|fefo)\b/g])
  }

  if (/\b(margem|preco|preço|compra|venda|reposicao|reposição)\b/.test(normalized)) {
    const amount = parseNaturalAmount(normalized)
    const marginStatus = getMarginStatus(item)
    conditions.push(
      marginStatus !== 'saudavel' ||
        (amount ? item.salePrice >= amount || item.purchasePrice >= amount || item.replacementCost >= amount : true),
    )
    removeTerms([/\b(margem|preco|preço|compra|venda|reposicao|reposição|acima|maior|mais|superior|de|mil|k)\b/g, /\d+(?:[.,]\d+)?/g])
  }

  const amount = parseNaturalAmount(normalized)
  if (amount && /\b(valor|impacto|custo|estoque)\b/.test(normalized)) {
    conditions.push(item.wmsStock * item.averageCost >= amount)
    removeTerms([/\b(valor|impacto|custo|estoque|acima|maior|mais|superior|de|mil|k)\b/g, /\d+(?:[.,]\d+)?/g])
  }

  const searchText = normalize([
    item.sku,
    item.product,
    item.category,
    item.unit,
    item.address,
    item.lot,
    item.expiresAt,
    item.shelfLifeStatus,
    item.priceImpactReason,
    item.health,
    item.recommendation,
  ].join(' '))

  const residualTerms = residual
    .replace(/\b(produto|produtos|item|itens|com|por|para|em|no|na|do|da|dos|das)\b/g, ' ')
    .split(/\s+/)
    .filter((term) => term.length > 2)

  return conditions.every(Boolean) && residualTerms.every((term) => searchText.includes(term))
}

function HealthBadge({ health }: { health: InventoryHealth }) {
  const meta = healthMeta[health]
  const Icon = meta.icon
  return (
    <Badge variant="outline" className={`gap-1.5 ${meta.className}`}>
      <Icon className="h-3.5 w-3.5" />
      {meta.label}
    </Badge>
  )
}

function ShelfLifeBadge({ status }: { status: InventoryShelfLifeStatus }) {
  const meta = shelfLifeMeta[status]
  const Icon = meta.icon
  return (
    <Badge variant="outline" className={`gap-1.5 ${meta.className}`}>
      <Icon className="h-3.5 w-3.5" />
      {meta.label}
    </Badge>
  )
}

function MarginBadge({ item }: { item: InventoryItem }) {
  const status = getMarginStatus(item)
  const className =
    status === 'critica'
      ? 'border-red-400/40 bg-red-400/10 text-red-200'
      : status === 'pressionada'
        ? 'border-amber-400/40 bg-amber-400/10 text-amber-200'
        : 'border-emerald-400/40 bg-emerald-400/10 text-emerald-200'

  return (
    <Badge variant="outline" className={className}>
      {status === 'critica' ? 'Margem crítica' : status === 'pressionada' ? 'Margem pressionada' : 'Margem saudável'}
    </Badge>
  )
}

function InventoryMetric({
  label,
  value,
  description,
  icon: Icon,
  tone,
}: {
  label: string
  value: string
  description: string
  icon: typeof Boxes
  tone: string
}) {
  return (
    <Card className="h-full border-border/40 bg-card/80">
      <CardContent className="p-4">
        <div className="flex min-h-[96px] items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-muted-foreground">{label}</p>
            <p className="mt-2 truncate text-2xl font-semibold tracking-tight">{value}</p>
            <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{description}</p>
          </div>
          <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${tone}`}>
            <Icon className="h-5 w-5" />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function difference(line: { systemQty: number; secondCount: number | null; firstCount: number | null }) {
  return (line.secondCount ?? line.firstCount ?? 0) - line.systemQty
}

function Inventario() {
  useHead({ title: 'Inventário — Premium Lub' })

  const [query, setQuery] = useState('')
  const [unit, setUnit] = useState('all')
  const [health, setHealth] = useState('all')
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null)
  const [attentionOpen, setAttentionOpen] = useState(false)
  const [readingOpen, setReadingOpen] = useState(false)
  const [actionSheet, setActionSheet] = useState<InventoryActionSheet>(null)
  const [reportCostType, setReportCostType] = useState('medio-icms')
  const [reportFormat, setReportFormat] = useState('grade')
  const [reportCloseDate, setReportCloseDate] = useState('2026-07-14')

  const units = useMemo(() => Array.from(new Set(inventoryItems.map((item) => item.unit))).sort(), [])

  const filteredItems = useMemo(() => {
    const normalized = normalize(query.trim())

    return inventoryItems.filter((item) => {
      const byUnit = unit === 'all' || item.unit === unit
      const byHealth = health === 'all' || item.health === health
      const byQuery = !normalized || matchesNaturalInventoryQuery(item, query)

      return byUnit && byHealth && byQuery
    })
  }, [health, query, unit])

  const metrics = useMemo(() => {
    const totalValue = filteredItems.reduce((sum, item) => sum + item.wmsStock * item.averageCost, 0)
    const belowMin = filteredItems.filter((item) => item.wmsStock < item.minStock).length
    const aboveMax = filteredItems.filter((item) => item.wmsStock > item.maxStock).length
    const divergent = filteredItems.filter((item) => item.erpStock !== item.wmsStock).length
    const slow = filteredItems.filter((item) => item.daysWithoutSale >= 15 || item.health === 'parado').length
    const expiring = filteredItems.filter((item) => ['vencendo', 'vencido', 'bloqueado'].includes(item.shelfLifeStatus)).length
    const marginRisk = filteredItems.filter((item) => getMarginStatus(item) !== 'saudavel').length
    const averageAccuracy = filteredItems.length
      ? Math.round(filteredItems.reduce((sum, item) => sum + item.accuracy, 0) / filteredItems.length)
      : 0
    const filteredOccurrences = inventoryOccurrences.filter((occurrence) => unit === 'all' || occurrence.unit === unit)
    const lossValue = filteredOccurrences.reduce((sum, occurrence) => sum + occurrence.valueImpact, 0)

    return { totalValue, belowMin, aboveMax, divergent, slow, expiring, marginRisk, averageAccuracy, lossValue }
  }, [filteredItems, unit])

  const divergentCountLines = inventoryCountLines.filter((line) => line.firstCount !== null && line.firstCount !== line.systemQty)
  const secondCountPending = divergentCountLines.filter((line) => line.secondCount === null).length
  const countWorkTotal = inventoryCountLines.length + divergentCountLines.length
  const countWorkDone = inventoryCountLines.filter((line) => line.firstCount !== null).length + divergentCountLines.filter((line) => line.secondCount !== null).length
  const countProgress = countWorkTotal ? Math.round((countWorkDone / countWorkTotal) * 100) : 0
  const divergenceValue = inventoryCountLines.reduce((sum, line) => sum + Math.abs(difference(line) * line.averageCost), 0)
  const attentionItems = filteredItems.filter((item) => ['baixo', 'ruptura', 'divergente', 'parado', 'excesso'].includes(item.health))
  const topValueItems = [...filteredItems].sort((a, b) => b.wmsStock * b.averageCost - a.wmsStock * a.averageCost).slice(0, 5)
  const lowestCoverageItems = [...filteredItems].sort((a, b) => a.coverageDays - b.coverageDays).slice(0, 5)

  return (
    <Layout>
      <div className="w-full min-w-0 space-y-5">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <ClipboardList className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h1 className="text-xl font-semibold">Inventário</h1>
              <p className="text-sm leading-relaxed text-muted-foreground">Gestão de saldo, contagem, divergências, ocorrências e registro fiscal.</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 xl:justify-end">
            <Button variant="outline" size="sm" className="h-9 w-9 px-0 text-base font-semibold text-amber-300" title="Fila de atenção" onClick={() => setAttentionOpen(true)}>
              !
            </Button>
            <Button variant="outline" size="sm" className="h-9 w-9 px-0 text-base font-semibold text-sky-300" title="Leitura do inventário" onClick={() => setReadingOpen(true)}>
              ?
            </Button>
            <Button variant="outline" size="sm" className="gap-2">
              <RefreshCcw className="h-4 w-4" />
              Atualizar saldos
            </Button>
            <Button size="sm" className="gap-2" onClick={() => setActionSheet('new-count')}>
              <ScanLine className="h-4 w-4" />
              Nova contagem
            </Button>
          </div>
        </div>

        <Card className="border-border/40 bg-card/80 p-4">
          <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_220px_220px]">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Buscar: vencendo, lote Q2505, margem crítica, compra acima de 200, cobertura acima de 45 dias..."
                className="h-10 rounded-lg border-border/40 bg-background pl-9"
              />
            </div>
            <Select value={unit} onValueChange={setUnit}>
              <SelectTrigger className="h-10 rounded-lg border-border/40 bg-background">
                <SelectValue placeholder="Unidade" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas as unidades</SelectItem>
                {units.map((item) => (
                  <SelectItem key={item} value={item}>{item}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={health} onValueChange={setHealth}>
              <SelectTrigger className="h-10 rounded-lg border-border/40 bg-background">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os status</SelectItem>
                {Object.entries(healthMeta).map(([key, meta]) => (
                  <SelectItem key={key} value={key}>{meta.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </Card>

        <div className="grid items-stretch gap-3 md:grid-cols-2 xl:grid-cols-4 2xl:grid-cols-7">
          <InventoryMetric label="Valor em estoque" value={formatInventoryCurrency(metrics.totalValue)} description={`${filteredItems.length} SKUs no filtro`} icon={Boxes} tone="bg-primary/10 text-primary" />
          <InventoryMetric label="Acurácia" value={`${metrics.averageAccuracy}%`} description="ERP x WMS" icon={ClipboardCheck} tone="bg-emerald-500/10 text-emerald-300" />
          <InventoryMetric label="Divergências" value={String(metrics.divergent)} description={formatInventoryCurrency(divergenceValue)} icon={ShieldAlert} tone="bg-red-500/10 text-red-300" />
          <InventoryMetric label="Abaixo mínimo" value={String(metrics.belowMin)} description="Risco de ruptura" icon={AlertTriangle} tone="bg-amber-500/10 text-amber-300" />
          <InventoryMetric label="Acima máximo" value={String(metrics.aboveMax)} description="Capital empatado" icon={TrendingUp} tone="bg-sky-500/10 text-sky-300" />
          <InventoryMetric label="Parados" value={String(metrics.slow)} description="Baixo giro" icon={Clock} tone="bg-violet-500/10 text-violet-300" />
          <InventoryMetric label="Perdas/Avarias" value={formatInventoryCurrency(metrics.lossValue)} description="Ocorrências abertas" icon={TrendingDown} tone="bg-rose-500/10 text-rose-300" />
        </div>

        <div className="grid items-stretch gap-3 lg:grid-cols-2">
          <Card className="h-full border-border/40 bg-card/80 p-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold">Controle FEFO e validade</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {metrics.expiring} produto(s) exigem ação por validade curta, lote bloqueado ou ruptura com lote indisponível.
                </p>
              </div>
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/10 text-amber-300">
                <CalendarClock className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-4 grid gap-2 sm:grid-cols-3">
              {filteredItems
                .filter((item) => item.shelfLifeStatus !== 'ok' && item.shelfLifeStatus !== 'sem-validade')
                .slice(0, 3)
                .map((item) => (
                  <button key={item.id} type="button" className="min-h-[118px] rounded-xl border border-border/30 bg-background/70 p-3 text-left transition-colors hover:border-primary/50" onClick={() => setSelectedItem(item)}>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs text-primary">{item.lot}</span>
                      <ShelfLifeBadge status={item.shelfLifeStatus} />
                    </div>
                    <p className="mt-2 truncate text-xs font-medium">{item.product}</p>
                    <p className="mt-1 truncate text-xs text-muted-foreground">{item.expiresAt}</p>
                  </button>
                ))}
            </div>
          </Card>

          <Card className="h-full border-border/40 bg-card/80 p-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold">Preço, custo e margem</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {metrics.marginRisk} produto(s) têm margem ajustada abaixo do alvo por custo, divergência ou ocorrência no período.
                </p>
              </div>
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-300">
                <DollarSign className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-4 grid gap-2 sm:grid-cols-3">
              {filteredItems
                .filter((item) => getMarginStatus(item) !== 'saudavel')
                .slice(0, 3)
                .map((item) => (
                  <button key={item.id} type="button" className="min-h-[118px] rounded-xl border border-border/30 bg-background/70 p-3 text-left transition-colors hover:border-primary/50" onClick={() => setSelectedItem(item)}>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs text-primary">{formatPercent(getAdjustedMargin(item))}</span>
                      <MarginBadge item={item} />
                    </div>
                    <p className="mt-2 truncate text-xs font-medium">{item.product}</p>
                    <p className="mt-1 truncate text-xs text-muted-foreground">Sugerido {formatInventoryCurrency(getSuggestedSalePrice(item))}</p>
                  </button>
                ))}
            </div>
          </Card>
        </div>

        <Tabs defaultValue="consulta" className="space-y-4">
          <TabsList className="flex h-auto w-full justify-start overflow-x-auto border-border/40 bg-card/50 p-1">
            <TabsTrigger value="consulta" className="min-w-[150px] flex-none gap-2 md:flex-1">
              <PackageSearch className="h-4 w-4" />
              Consulta
            </TabsTrigger>
            <TabsTrigger value="inventario" className="min-w-[150px] flex-none gap-2 md:flex-1">
              <ClipboardList className="h-4 w-4" />
              Inventário
            </TabsTrigger>
            <TabsTrigger value="ocorrencias" className="min-w-[150px] flex-none gap-2 md:flex-1">
              <AlertTriangle className="h-4 w-4" />
              Ocorrências
            </TabsTrigger>
            <TabsTrigger value="relatorios" className="min-w-[150px] flex-none gap-2 md:flex-1">
              <BarChart3 className="h-4 w-4" />
              Relatórios
            </TabsTrigger>
          </TabsList>

          <TabsContent value="consulta" className="space-y-4">
            <Card className="border-border/40 bg-card/80">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/40 px-4 py-3">
                <div>
                  <p className="text-sm font-semibold">Consulta consolidada</p>
                  <p className="text-xs text-muted-foreground">Saldo lógico ERP, saldo físico WMS, giro, cobertura e recomendação.</p>
                </div>
                <Button variant="outline" size="sm" className="gap-2" onClick={() => setActionSheet('filters')}>
                  <SlidersHorizontal className="h-4 w-4" />
                  Filtros avançados
                </Button>
              </div>
              <div className="overflow-x-auto rounded-b-xl">
                <table className="w-full min-w-[1380px] text-sm">
                  <thead>
                    <tr className="border-b border-border/30 bg-background/60 text-xs text-muted-foreground">
                      <th className="px-4 py-3 text-left font-medium">Produto</th>
                      <th className="px-4 py-3 text-left font-medium">Unidade / Endereço</th>
                      <th className="px-4 py-3 text-left font-medium">Lote / Validade</th>
                      <th className="px-4 py-3 text-right font-medium">ERP</th>
                      <th className="px-4 py-3 text-right font-medium">WMS</th>
                      <th className="px-4 py-3 text-right font-medium">Reservado</th>
                      <th className="px-4 py-3 text-right font-medium">Mín/Máx</th>
                      <th className="px-4 py-3 text-right font-medium">Giro</th>
                      <th className="px-4 py-3 text-right font-medium">Cobertura</th>
                      <th className="px-4 py-3 text-right font-medium">Compra / Venda</th>
                      <th className="px-4 py-3 text-right font-medium">Margem</th>
                      <th className="px-4 py-3 text-left font-medium">Status</th>
                      <th className="px-4 py-3 text-right font-medium">Detalhes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredItems.map((item) => {
                      const adjustedMargin = getAdjustedMargin(item)

                      return (
                        <tr key={item.id} className="border-b border-border/10 transition-colors hover:bg-accent/30">
                          <td className="px-4 py-3">
                            <div className="font-medium">{item.product}</div>
                            <div className="text-xs text-muted-foreground">{item.sku} · {item.category}</div>
                          </td>
                          <td className="px-4 py-3">
                            <div className="font-medium">{item.unit}</div>
                            <div className="text-xs text-muted-foreground">{item.address} · últ. mov. {item.lastMove}</div>
                          </td>
                          <td className="px-4 py-3">
                            <div className="font-mono text-xs text-primary">{item.lot}</div>
                            <div className="mt-1 flex flex-wrap items-center gap-2">
                              <ShelfLifeBadge status={item.shelfLifeStatus} />
                              <span className="text-xs text-muted-foreground">{item.expiresAt}</span>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-right font-mono">{item.erpStock}</td>
                          <td className="px-4 py-3 text-right font-mono font-semibold">{item.wmsStock}</td>
                          <td className="px-4 py-3 text-right font-mono">{item.reserved}</td>
                          <td className="px-4 py-3 text-right font-mono">{item.minStock}/{item.maxStock}</td>
                          <td className="px-4 py-3 text-right font-mono">{item.turnover.toFixed(1)}</td>
                          <td className="px-4 py-3 text-right font-mono">{item.coverageDays}d</td>
                          <td className="px-4 py-3 text-right">
                            <div className="font-mono text-xs">{formatInventoryCurrency(item.purchasePrice)}</div>
                            <div className="font-mono text-xs text-muted-foreground">{formatInventoryCurrency(item.salePrice)}</div>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div className={`font-mono text-sm font-semibold ${adjustedMargin < item.targetMargin ? 'text-amber-200' : 'text-emerald-200'}`}>
                              {formatPercent(adjustedMargin)}
                            </div>
                            <div className="text-xs text-muted-foreground">alvo {formatPercent(item.targetMargin)}</div>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex flex-wrap gap-2">
                              <HealthBadge health={item.health} />
                              <MarginBadge item={item} />
                            </div>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <Button size="sm" variant="outline" onClick={() => setSelectedItem(item)}>Abrir</Button>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </Card>

            <div className="grid items-stretch gap-4 lg:grid-cols-2">
              <Card className="h-full border-border/40 bg-card/80 p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold">Top 5 por valor em estoque</p>
                    <p className="text-xs text-muted-foreground">Produtos que mais prendem capital no filtro.</p>
                  </div>
                  <Boxes className="h-4 w-4 text-primary" />
                </div>
                <div className="mt-4 space-y-3">
                  {topValueItems.map((item, index) => (
                    <button key={item.id} type="button" className="flex min-h-[72px] w-full items-center gap-3 rounded-xl border border-border/30 bg-background/70 p-3 text-left transition-colors hover:border-primary/50" onClick={() => setSelectedItem(item)}>
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/10 text-xs font-semibold text-primary">{index + 1}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium">{item.product}</span>
                        <span className="block text-xs text-muted-foreground">{item.unit} · {item.wmsStock} un.</span>
                      </span>
                      <span className="shrink-0 font-mono text-sm font-semibold">{formatInventoryCurrency(item.wmsStock * item.averageCost)}</span>
                    </button>
                  ))}
                </div>
              </Card>

              <Card className="h-full border-border/40 bg-card/80 p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold">Top 5 menor cobertura</p>
                    <p className="text-xs text-muted-foreground">Fila natural para reposição, transferência ou compra.</p>
                  </div>
                  <TrendingDown className="h-4 w-4 text-amber-300" />
                </div>
                <div className="mt-4 space-y-3">
                  {lowestCoverageItems.map((item, index) => (
                    <button key={item.id} type="button" className="flex min-h-[72px] w-full items-center gap-3 rounded-xl border border-border/30 bg-background/70 p-3 text-left transition-colors hover:border-primary/50" onClick={() => setSelectedItem(item)}>
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-500/10 text-xs font-semibold text-amber-300">{index + 1}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium">{item.product}</span>
                        <span className="block text-xs text-muted-foreground">{item.unit} · mín. {item.minStock}</span>
                      </span>
                      <span className="shrink-0 font-mono text-sm font-semibold">{item.coverageDays}d</span>
                    </button>
                  ))}
                </div>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="inventario" className="grid gap-4 xl:grid-cols-[minmax(300px,360px)_minmax(0,1fr)]">
            <Card className="h-fit border-border/40 bg-card/80 p-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold">Inventário físico</p>
                  <p className="text-xs text-muted-foreground">Processo único: cópia, contagem, ajuste e registro.</p>
                </div>
                <Badge variant="secondary" className="bg-primary/10 text-primary">{countProgress}%</Badge>
              </div>
              <Progress value={countProgress} className="mt-4 h-2" />
              <div className="mt-5 space-y-3">
                {inventorySteps.map((step, index) => (
                  <div key={step.id} className="relative flex gap-3">
                    <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-xs font-semibold ${stepMeta[step.status]}`}>
                      {index + 1}
                    </div>
                    <div className="pb-3">
                      <p className="text-sm font-semibold">{step.label}</p>
                      <p className="text-xs text-muted-foreground">
                        {step.id === 'count'
                          ? `${countProgress}% do trabalho conferido; ${secondCountPending} segunda(s) contagem(ns) pendente(s).`
                          : step.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2">
                <Button variant="outline" size="sm" className="gap-2" onClick={() => setActionSheet('barcode')}>
                  <ScanLine className="h-4 w-4" />
                  Cód. barras
                </Button>
                <Button size="sm" className="gap-2" onClick={() => setActionSheet('adjustments')}>
                  <ClipboardCheck className="h-4 w-4" />
                  Ajustes
                </Button>
              </div>
            </Card>

            <Card className="border-border/40 bg-card/80">
              <div className="border-b border-border/40 px-4 py-3">
                <p className="text-sm font-semibold">Contagem e divergências</p>
                <p className="text-xs text-muted-foreground">Ajuste calculado em tempo real pela última contagem válida.</p>
              </div>
              <div className="overflow-x-auto rounded-b-xl">
                <table className="w-full min-w-[820px] text-sm">
                  <thead>
                    <tr className="border-b border-border/30 bg-background/60 text-xs text-muted-foreground">
                      <th className="px-4 py-3 text-left font-medium">Produto</th>
                      <th className="px-4 py-3 text-left font-medium">Endereço</th>
                      <th className="px-4 py-3 text-right font-medium">Sistema</th>
                      <th className="px-4 py-3 text-right font-medium">1ª cont.</th>
                      <th className="px-4 py-3 text-right font-medium">2ª cont.</th>
                      <th className="px-4 py-3 text-right font-medium">Ajuste</th>
                      <th className="px-4 py-3 text-right font-medium">Impacto</th>
                    </tr>
                  </thead>
                  <tbody>
                    {inventoryCountLines.map((line) => {
                      const diff = difference(line)
                      return (
                        <tr key={line.id} className="border-b border-border/10">
                          <td className="px-4 py-3">
                            <div className="font-medium">{line.product}</div>
                            <div className="text-xs text-muted-foreground">{line.sku}</div>
                          </td>
                          <td className="px-4 py-3 text-muted-foreground">{line.address}</td>
                          <td className="px-4 py-3 text-right font-mono">{line.systemQty}</td>
                          <td className="px-4 py-3 text-right font-mono">{line.firstCount ?? '—'}</td>
                          <td className="px-4 py-3 text-right font-mono">{line.secondCount ?? '—'}</td>
                          <td className={`px-4 py-3 text-right font-mono font-semibold ${diff < 0 ? 'text-red-300' : diff > 0 ? 'text-emerald-300' : ''}`}>
                            {diff > 0 ? '+' : ''}{diff}
                          </td>
                          <td className="px-4 py-3 text-right font-mono">{formatInventoryCurrency(Math.abs(diff * line.averageCost))}</td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="ocorrencias" className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold">Ocorrências operacionais</p>
                <p className="text-xs text-muted-foreground">Avaria, perda, sobra, validade, reserva duplicada e bloqueios.</p>
              </div>
              <Button variant="outline" size="sm" className="gap-2" onClick={() => setActionSheet('block')}>
                <ShieldAlert className="h-4 w-4" />
                Bloquear / desbloquear
              </Button>
            </div>

            <div className="grid items-stretch gap-3 md:grid-cols-2 xl:grid-cols-4">
              {inventoryOccurrences.map((occurrence) => (
                <Card key={occurrence.id} className="flex h-full flex-col border-border/40 bg-card/80 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <Badge variant="outline" className={severityMeta[occurrence.severity]}>{occurrence.severity}</Badge>
                    <span className="text-xs text-muted-foreground">{occurrence.id}</span>
                  </div>
                  <p className="mt-4 text-sm font-semibold">{occurrence.product}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{occurrence.unit} · {occurrence.address}</p>
                  <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
                    <div className="rounded-lg bg-background p-2">
                      <p className="text-muted-foreground">Qtd</p>
                      <p className="mt-1 font-mono font-semibold">{occurrence.quantity}</p>
                    </div>
                    <div className="rounded-lg bg-background p-2">
                      <p className="text-muted-foreground">Impacto</p>
                      <p className="mt-1 font-mono font-semibold">{formatInventoryCurrency(occurrence.valueImpact)}</p>
                    </div>
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-2">
                    <Button variant="outline" size="sm" className="h-8 text-xs">Retorno</Button>
                    <Button variant="outline" size="sm" className="h-8 text-xs">Transferir</Button>
                    <Button variant="outline" size="sm" className="col-span-2 h-8 text-xs">Nota ajuste</Button>
                  </div>
                  <p className="mt-4 line-clamp-3 text-xs text-muted-foreground">{occurrence.action}</p>
                </Card>
              ))}
            </div>

            <Card className="border-border/40 bg-card/80 p-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold">Bloqueio e desbloqueio</p>
                  <p className="text-xs text-muted-foreground">Controle por contrato, produto, quantidade e motivo.</p>
                </div>
                <ShieldAlert className="h-4 w-4 text-amber-300" />
              </div>
              <div className="mt-4 grid items-stretch gap-3 md:grid-cols-3">
                {inventoryBlockRecords.map((record) => (
                  <div key={record.id} className="min-h-[136px] rounded-xl border border-border/30 bg-background/70 p-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs text-primary">{record.id}</span>
                      <Badge variant="secondary">{record.status}</Badge>
                    </div>
                    <p className="mt-2 text-sm font-semibold">{record.product}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{record.unit} · {record.contract}</p>
                    <p className="mt-2 line-clamp-2 text-xs text-muted-foreground">{record.quantity} un. · {record.reason}</p>
                  </div>
                ))}
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="relatorios" className="space-y-4">
            <Card className="border-border/40 bg-card/80 p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold">Parâmetros fiscais e gerenciais</p>
                  <p className="text-xs text-muted-foreground">Registro de Inventário, Kardex, custo, fechamento e formato de saída.</p>
                </div>
                <Button size="sm" className="gap-2" onClick={() => toast.success('Relatório de inventário gerado com parâmetros mockados')}>
                  <FileSpreadsheet className="h-4 w-4" />
                  Gerar relatório
                </Button>
              </div>
              <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
                <Select value={unit} onValueChange={setUnit}>
                  <SelectTrigger className="rounded-lg border-border/40 bg-background"><SelectValue placeholder="Empresa" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todas as empresas</SelectItem>
                    {units.map((item) => <SelectItem key={item} value={item}>{item}</SelectItem>)}
                  </SelectContent>
                </Select>
                <Select value={reportCostType} onValueChange={setReportCostType}>
                  <SelectTrigger className="rounded-lg border-border/40 bg-background"><SelectValue placeholder="Tipo de custo" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="medio-icms">Médio com ICMS</SelectItem>
                    <SelectItem value="medio-sem-icms">Médio sem ICMS</SelectItem>
                    <SelectItem value="reposicao">Reposição</SelectItem>
                    <SelectItem value="ultima-compra">Última compra</SelectItem>
                  </SelectContent>
                </Select>
                <Input type="date" value={reportCloseDate} onChange={(event) => setReportCloseDate(event.target.value)} className="rounded-lg border-border/40 bg-background" />
                <Select value={reportFormat} onValueChange={setReportFormat}>
                  <SelectTrigger className="rounded-lg border-border/40 bg-background"><SelectValue placeholder="Formato" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="grade">Visualizar na grade</SelectItem>
                    <SelectItem value="pdf">PDF fiscal</SelectItem>
                    <SelectItem value="xlsx">Excel</SelectItem>
                    <SelectItem value="sped">SPED Bloco H</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </Card>

            <div className="grid gap-3 md:grid-cols-2">
              {inventoryReports.map((report) => (
                <Card key={report.id} className="h-full border-border/40 bg-card/80 p-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <FileSpreadsheet className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold">{report.title}</p>
                      <p className="mt-1 text-xs text-muted-foreground">{report.description}</p>
                    </div>
                  </div>
                  <Button variant="outline" size="sm" className="shrink-0 gap-2">
                    <Download className="h-4 w-4" />
                    Gerar
                  </Button>
                </div>
                <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                  <Badge variant="secondary">{report.period}</Badge>
                  <span>{report.owner}</span>
                  <span>·</span>
                  <span>{report.status}</span>
                </div>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>

        <Sheet open={Boolean(selectedItem)} onOpenChange={(open) => !open && setSelectedItem(null)}>
          <SheetContent side="right" className="w-full overflow-y-auto border-border/40 bg-background/95 p-4 sm:max-w-3xl sm:p-6">
            {selectedItem && (
              (() => {
                const adjustedCost = getAdjustedUnitCost(selectedItem)
                const currentMargin = getCurrentMargin(selectedItem)
                const adjustedMargin = getAdjustedMargin(selectedItem)
                const suggestedPrice = getSuggestedSalePrice(selectedItem)
                const marginDelta = adjustedMargin - currentMargin
                const suggestedDelta = suggestedPrice - selectedItem.salePrice
                const availableQty = Math.max(selectedItem.wmsStock - selectedItem.reserved, 0)
                const validityProgress = getShelfLifeProgress(selectedItem)

                return (
                  <>
                    <SheetHeader className="space-y-4 text-left">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0">
                          <SheetTitle className="text-xl leading-tight">{selectedItem.product}</SheetTitle>
                          <SheetDescription className="mt-1 leading-relaxed">
                            {selectedItem.sku} · {selectedItem.category} · {selectedItem.unit} · {selectedItem.address}
                          </SheetDescription>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <HealthBadge health={selectedItem.health} />
                          <ShelfLifeBadge status={selectedItem.shelfLifeStatus} />
                          <MarginBadge item={selectedItem} />
                        </div>
                      </div>
                      <div className="rounded-2xl border border-border/40 bg-card/80 p-4">
                        <div className="grid gap-3 sm:grid-cols-3">
                          <div>
                            <p className="text-xs text-muted-foreground">Disponível para venda</p>
                            <p className="mt-1 truncate text-2xl font-semibold">{availableQty}</p>
                            <p className="text-xs text-muted-foreground">{selectedItem.reserved} reservado(s)</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">Margem ajustada</p>
                            <p className={`mt-1 text-2xl font-semibold ${adjustedMargin < selectedItem.targetMargin ? 'text-amber-200' : 'text-emerald-200'}`}>
                              <span className="block truncate">{formatPercent(adjustedMargin)}</span>
                            </p>
                            <p className="text-xs text-muted-foreground">alvo {formatPercent(selectedItem.targetMargin)}</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">Preço sugerido</p>
                            <p className="mt-1 truncate text-2xl font-semibold">{formatInventoryCurrency(suggestedPrice)}</p>
                            <p className={`text-xs ${suggestedDelta > 0 ? 'text-amber-200' : 'text-muted-foreground'}`}>
                              {suggestedDelta > 0 ? '+' : ''}{formatInventoryCurrency(suggestedDelta)} vs atual
                            </p>
                          </div>
                        </div>
                      </div>
                    </SheetHeader>

                    <div className="mt-6 grid gap-4 lg:grid-cols-2">
                      <Card className="border-border/40 bg-card/80 p-4">
                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <p className="text-sm font-semibold">Saldo e cobertura</p>
                            <p className="text-xs text-muted-foreground">ERP, WMS e disponibilidade real.</p>
                          </div>
                          <Boxes className="h-4 w-4 text-primary" />
                        </div>
                        <div className="mt-4 grid grid-cols-2 gap-3">
                          {[
                            ['ERP', selectedItem.erpStock],
                            ['WMS', selectedItem.wmsStock],
                            ['Reservado', selectedItem.reserved],
                            ['Vendável', availableQty],
                            ['Mín/Máx', `${selectedItem.minStock}/${selectedItem.maxStock}`],
                            ['Cobertura', `${selectedItem.coverageDays} dias`],
                          ].map(([label, value]) => (
                            <div key={label} className="min-h-[72px] rounded-xl border border-border/30 bg-background/70 p-3">
                              <p className="truncate text-xs text-muted-foreground">{label}</p>
                              <p className="mt-1 truncate font-mono font-semibold">{value}</p>
                            </div>
                          ))}
                        </div>
                      </Card>

                      <Card className="border-border/40 bg-card/80 p-4">
                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <p className="text-sm font-semibold">Validade e lote</p>
                            <p className="text-xs text-muted-foreground">Leitura FEFO para separação e campanha.</p>
                          </div>
                          <CalendarClock className="h-4 w-4 text-amber-300" />
                        </div>
                        <div className="mt-4 space-y-4">
                          <div className="grid grid-cols-2 gap-3">
                            <div className="min-h-[72px] rounded-xl border border-border/30 bg-background/70 p-3">
                              <p className="text-xs text-muted-foreground">Lote</p>
                              <p className="mt-1 font-mono text-sm font-semibold">{selectedItem.lot}</p>
                            </div>
                            <div className="min-h-[72px] rounded-xl border border-border/30 bg-background/70 p-3">
                              <p className="text-xs text-muted-foreground">Fabricação</p>
                              <p className="mt-1 font-mono text-sm font-semibold">{selectedItem.manufacturedAt}</p>
                            </div>
                            <div className="min-h-[72px] rounded-xl border border-border/30 bg-background/70 p-3">
                              <p className="text-xs text-muted-foreground">Validade</p>
                              <p className="mt-1 font-mono text-sm font-semibold">{selectedItem.expiresAt}</p>
                            </div>
                            <div className="min-h-[72px] rounded-xl border border-border/30 bg-background/70 p-3">
                              <p className="text-xs text-muted-foreground">Dias restantes</p>
                              <p className="mt-1 font-mono text-sm font-semibold">
                                {selectedItem.daysToExpire === null ? 'N/A' : `${selectedItem.daysToExpire}d`}
                              </p>
                            </div>
                          </div>
                          <div>
                            <div className="mb-2 flex items-center justify-between text-xs text-muted-foreground">
                              <span>Pressão de validade</span>
                              <span>{selectedItem.shelfLifeStatus === 'sem-validade' ? 'Não aplicável' : `${Math.round(validityProgress)}%`}</span>
                            </div>
                            <Progress value={validityProgress} className="h-2" />
                          </div>
                        </div>
                      </Card>

                      <Card className="border-border/40 bg-card/80 p-4 lg:col-span-2">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <p className="text-sm font-semibold">Preço, compra e margem</p>
                            <p className="text-xs text-muted-foreground">Impacto do custo e ocorrências no preço mínimo estimado.</p>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            <Badge variant="secondary">Custo {selectedItem.costTrend}</Badge>
                            <Badge variant="secondary">Alvo {formatPercent(selectedItem.targetMargin)}</Badge>
                          </div>
                        </div>
                        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                          {[
                            ['Última compra', formatInventoryCurrency(selectedItem.purchasePrice)],
                            ['Custo médio anterior', formatInventoryCurrency(selectedItem.previousAverageCost)],
                            ['Custo médio atual', formatInventoryCurrency(selectedItem.averageCost)],
                            ['Custo reposição', formatInventoryCurrency(selectedItem.replacementCost)],
                            ['Preço venda atual', formatInventoryCurrency(selectedItem.salePrice)],
                            ['Custo ajustado', formatInventoryCurrency(adjustedCost)],
                            ['Margem atual', formatPercent(currentMargin)],
                            ['Margem ajustada', formatPercent(adjustedMargin)],
                          ].map(([label, value]) => (
                            <div key={label} className="min-h-[74px] rounded-xl border border-border/30 bg-background/70 p-3">
                              <p className="truncate text-xs text-muted-foreground">{label}</p>
                              <p className="mt-1 truncate font-mono text-sm font-semibold">{value}</p>
                            </div>
                          ))}
                        </div>
                        <div className="mt-4 rounded-xl border border-border/30 bg-background/70 p-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="text-sm font-semibold">Impacto no período</p>
                            <span className={`font-mono text-sm font-semibold ${marginDelta < 0 ? 'text-amber-200' : 'text-emerald-200'}`}>
                              {marginDelta > 0 ? '+' : ''}{formatPercent(marginDelta)}
                            </span>
                          </div>
                          <p className="mt-2 text-sm text-muted-foreground">{selectedItem.priceImpactReason}</p>
                          <p className="mt-2 text-xs text-muted-foreground">
                            Ocorrências rateadas: {formatInventoryCurrency(selectedItem.occurrenceImpact)} em {selectedItem.sellableQty} unidade(s) vendável(is).
                          </p>
                        </div>
                      </Card>

                      <Card className="border-border/40 bg-card/80 p-4 lg:col-span-2">
                        <div className="flex items-start gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                            <ArrowRightLeft className="h-5 w-5" />
                          </div>
                          <div>
                            <p className="text-sm font-semibold">Ação recomendada</p>
                            <p className="mt-2 text-sm text-muted-foreground">{selectedItem.recommendation}</p>
                          </div>
                        </div>
                        <div className="mt-4 grid gap-2 sm:grid-cols-3">
                          <Button size="sm" variant="outline">Abrir contagem</Button>
                          <Button size="sm" variant="outline">Gerar transferência</Button>
                          <Button size="sm">Revisar preço</Button>
                        </div>
                      </Card>
                    </div>
                  </>
                )
              })()
            )}
          </SheetContent>
        </Sheet>

        <Sheet open={attentionOpen} onOpenChange={setAttentionOpen}>
          <SheetContent side="right" className="w-full overflow-y-auto border-border/40 bg-background/95 p-4 sm:max-w-md sm:p-6">
            <SheetHeader className="text-left">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/10 text-lg font-bold text-amber-300">!</div>
              <SheetTitle>Fila de atenção</SheetTitle>
              <SheetDescription>Produtos com risco, divergência, ruptura, excesso ou baixo giro.</SheetDescription>
            </SheetHeader>
            <div className="mt-6 space-y-3">
              {attentionItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="min-h-[112px] w-full rounded-xl border border-border/30 bg-card/80 p-3 text-left transition-colors hover:border-primary/50 hover:bg-accent/40"
                  onClick={() => {
                    setAttentionOpen(false)
                    setSelectedItem(item)
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs text-primary">{item.sku}</span>
                    <HealthBadge health={item.health} />
                  </div>
                  <p className="mt-2 line-clamp-1 text-sm font-semibold">{item.product}</p>
                  <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{item.recommendation}</p>
                </button>
              ))}
            </div>
          </SheetContent>
        </Sheet>

        <Sheet open={readingOpen} onOpenChange={setReadingOpen}>
          <SheetContent side="right" className="w-full overflow-y-auto border-border/40 bg-background/95 p-4 sm:max-w-md sm:p-6">
            <SheetHeader className="text-left">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500/10 text-lg font-bold text-sky-300">?</div>
              <SheetTitle>Leitura do inventário</SheetTitle>
              <SheetDescription>Interpretação rápida do filtro atual.</SheetDescription>
            </SheetHeader>
            <div className="mt-6 space-y-3">
              <Card className="border-border/40 bg-card/80 p-4">
                <div className="flex items-center gap-2">
                  <ClipboardCheck className="h-4 w-4 text-emerald-300" />
                  <p className="text-sm font-semibold">Acurácia</p>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">
                  A acurácia média está em {metrics.averageAccuracy}%. A prioridade é recontar itens com diferença entre ERP e WMS.
                </p>
              </Card>
              <Card className="border-border/40 bg-card/80 p-4">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-amber-300" />
                  <p className="text-sm font-semibold">Risco operacional</p>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">
                  Existem {metrics.belowMin} produtos abaixo do mínimo e {metrics.divergent} divergências ativas no filtro.
                </p>
              </Card>
              <Card className="border-border/40 bg-card/80 p-4">
                <div className="flex items-center gap-2">
                  <ArrowRightLeft className="h-4 w-4 text-sky-300" />
                  <p className="text-sm font-semibold">Ação sugerida</p>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">
                  Priorize segunda contagem dos itens divergentes, depois gere ajustes e use transferência entre unidades para reduzir excesso.
                </p>
              </Card>
            </div>
          </SheetContent>
        </Sheet>

        <Sheet open={Boolean(actionSheet)} onOpenChange={(open) => !open && setActionSheet(null)}>
          <SheetContent side="right" className="w-full overflow-y-auto border-border/40 bg-background/95 p-4 sm:max-w-lg sm:p-6">
            <SheetHeader className="text-left">
              <SheetTitle>
                {actionSheet === 'new-count' && 'Nova contagem'}
                {actionSheet === 'barcode' && 'Leitura por código de barras'}
                {actionSheet === 'adjustments' && 'Gerar ajustes'}
                {actionSheet === 'filters' && 'Filtros avançados'}
                {actionSheet === 'block' && 'Bloqueio / desbloqueio'}
              </SheetTitle>
              <SheetDescription>
                {actionSheet === 'new-count' && 'Simulação do início de um novo ciclo de inventário físico.'}
                {actionSheet === 'barcode' && 'Simulação de coleta rápida por SKU, código de barras ou endereço.'}
                {actionSheet === 'adjustments' && 'Prévia das notas de ajuste que seriam geradas pelas divergências.'}
                {actionSheet === 'filters' && 'Filtros operacionais adicionais para consulta de estoque.'}
                {actionSheet === 'block' && 'Rotina de bloqueio, desbloqueio e análise de saldo.'}
              </SheetDescription>
            </SheetHeader>

            {actionSheet === 'new-count' && (
              <div className="mt-6 space-y-4">
                <div className="grid gap-3 sm:grid-cols-2">
                  <Select defaultValue="contagem">
                    <SelectTrigger className="rounded-lg border-border/40 bg-background"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="contagem">Realizar nova contagem</SelectItem>
                      <SelectItem value="alterar">Alterar contagem existente</SelectItem>
                      <SelectItem value="implantacao">Implantação de saldo</SelectItem>
                    </SelectContent>
                  </Select>
                  <Input type="date" defaultValue="2026-07-14" className="rounded-lg border-border/40 bg-background" />
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Select defaultValue="all">
                    <SelectTrigger className="rounded-lg border-border/40 bg-background"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todos os grupos</SelectItem>
                      <SelectItem value="lubrificantes">Lubrificantes</SelectItem>
                      <SelectItem value="filtros">Filtros</SelectItem>
                      <SelectItem value="quimicos">Químicos</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select defaultValue="positivo">
                    <SelectTrigger className="rounded-lg border-border/40 bg-background"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="positivo">Somente estoque maior que zero</SelectItem>
                      <SelectItem value="todos">Todos os saldos</SelectItem>
                      <SelectItem value="divergentes">Somente divergentes</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Card className="border-border/40 bg-card/80 p-4">
                  <p className="text-sm font-semibold">Prévia da cópia</p>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {filteredItems.length} SKUs seriam congelados para contagem. Divergências e saldos críticos entram primeiro na fila.
                  </p>
                </Card>
                <Button className="w-full gap-2" onClick={() => toast.success('Nova contagem simulada a partir da cópia de estoque')}>
                  <ClipboardList className="h-4 w-4" />
                  Iniciar contagem
                </Button>
              </div>
            )}

            {actionSheet === 'barcode' && (
              <div className="mt-6 space-y-4">
                <div className="relative">
                  <ScanLine className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input placeholder="Bipe ou digite SKU/código de barras/endereço" className="rounded-lg border-border/40 bg-background pl-9" />
                </div>
                <div className="space-y-3">
                  {inventoryCountLines.slice(0, 3).map((line) => (
                    <div key={line.id} className="rounded-xl border border-border/30 bg-card/80 p-3">
                      <div className="flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold">{line.product}</p>
                          <p className="text-xs text-muted-foreground">{line.sku} · {line.address}</p>
                        </div>
                        <Badge variant="secondary" className="shrink-0">{line.firstCount ?? 0} cont.</Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {actionSheet === 'adjustments' && (
              <div className="mt-6 space-y-3">
                {inventoryCountLines.filter((line) => difference(line) !== 0).map((line) => {
                  const diff = difference(line)
                  return (
                    <div key={line.id} className="rounded-xl border border-border/30 bg-card/80 p-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold">{line.product}</p>
                          <p className="text-xs text-muted-foreground">{line.sku} · {line.address}</p>
                        </div>
                        <Badge variant="outline" className={`shrink-0 ${diff < 0 ? 'border-red-400/40 bg-red-400/10 text-red-200' : 'border-emerald-400/40 bg-emerald-400/10 text-emerald-200'}`}>
                          {diff < 0 ? 'Saída' : 'Entrada'} {Math.abs(diff)}
                        </Badge>
                      </div>
                      <p className="mt-2 text-xs text-muted-foreground">Impacto: {formatInventoryCurrency(Math.abs(diff * line.averageCost))}</p>
                    </div>
                  )
                })}
                <Button className="w-full gap-2" onClick={() => toast.success('Notas de ajuste simuladas para conferência fiscal')}>
                  <ClipboardCheck className="h-4 w-4" />
                  Gerar notas de ajuste
                </Button>
              </div>
            )}

            {actionSheet === 'filters' && (
              <div className="mt-6 grid gap-3">
                <Select defaultValue="todos">
                  <SelectTrigger className="rounded-lg border-border/40 bg-background"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="todos">Todos os estoques</SelectItem>
                    <SelectItem value="proprio">Estoque próprio</SelectItem>
                    <SelectItem value="terceiros">Estoque de terceiros</SelectItem>
                    <SelectItem value="consignado">Consignação</SelectItem>
                    <SelectItem value="sem-lancamento">Estoque sem lançamento</SelectItem>
                  </SelectContent>
                </Select>
                <Select defaultValue="validade">
                  <SelectTrigger className="rounded-lg border-border/40 bg-background"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="validade">Com controle de validade</SelectItem>
                    <SelectItem value="lote">Com lote</SelectItem>
                    <SelectItem value="palete">Com ID palete</SelectItem>
                    <SelectItem value="ocorrencia">Com ocorrência WMS</SelectItem>
                  </SelectContent>
                </Select>
                <Input placeholder="Endereço, local, contrato ou parceiro" className="rounded-lg border-border/40 bg-background" />
              </div>
            )}

            {actionSheet === 'block' && (
              <div className="mt-6 space-y-4">
                <div className="grid gap-3 sm:grid-cols-2">
                  <Select defaultValue="bloquear">
                    <SelectTrigger className="rounded-lg border-border/40 bg-background"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="bloquear">Bloquear saldo</SelectItem>
                      <SelectItem value="desbloquear">Desbloquear saldo</SelectItem>
                      <SelectItem value="analise">Enviar para análise</SelectItem>
                    </SelectContent>
                  </Select>
                  <Input placeholder="Quantidade" className="rounded-lg border-border/40 bg-background" />
                </div>
                <Input placeholder="Código, contrato ou produto" className="rounded-lg border-border/40 bg-background" />
                <Input placeholder="Motivo / observação" className="rounded-lg border-border/40 bg-background" />
                <Button className="w-full gap-2" onClick={() => toast.success('Rotina de bloqueio simulada')}>
                  <ShieldAlert className="h-4 w-4" />
                  Registrar ação
                </Button>
              </div>
            )}
          </SheetContent>
        </Sheet>
      </div>
    </Layout>
  )
}

export default Inventario
