import { useMemo, useState } from 'react'
import { useHead } from '@unhead/react'
import {
  AlertTriangle,
  ArrowLeft,
  Award,
  Banknote,
  Barcode,
  Clock,
  Eye,
  FileText,
  Grid2X2,
  Lightbulb,
  List,
  Minus,
  MoreHorizontal,
  PackageCheck,
  PackageX,
  Percent,
  Plus,
  Receipt,
  Search,
  ShoppingCart,
  Target,
  Timer,
  Trash2,
  TrendingUp,
  UserCheck,
  Users,
  Wallet,
} from 'lucide-react'
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from 'recharts'

import Layout from '@/components/Layout'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import {
  formatBusinessCurrency,
  salesRecords,
  salesStatusLabels,
  salesTrend,
  type SaleRecord,
  type SalesStatus,
} from '@/data/business-operations'
import { initialProducts, type Product } from '@/data/pricing-engine'
import { cn } from '@/lib/utils'

type PosCartItem = {
  productId: string
  quantity: number
  discount: number
}

const chartConfig = {
  receita: { label: 'Realizado', color: 'hsl(var(--primary))' },
  margem: { label: 'Margem', color: '#10b981' },
} satisfies ChartConfig

const statusClass: Record<SalesStatus, string> = {
  faturada: 'border-emerald-400/40 bg-emerald-400/10 text-emerald-200',
  em_separacao: 'border-sky-400/40 bg-sky-400/10 text-sky-200',
  pendente_financeiro: 'border-amber-400/40 bg-amber-400/10 text-amber-200',
  cancelada: 'border-rose-400/40 bg-rose-400/10 text-rose-200',
}

const sellerCockpit = {
  seller: 'Carlos Silva',
  unit: 'Matriz',
  date: '14/07/2026',
  shift: '08:00 - 18:00',
  dailyGoal: 5000,
  hoursLeft: 4,
  rank: 2,
  leaderGap: 300,
  previousMonthVariation: 12,
}

const activeCustomerContext = {
  name: 'Auto Mecânica Central LTDA',
  document: '18.392.741/0001-23',
  lastPurchase: '05/06/2026',
  lastPurchaseValue: 890,
  averageTicket: 650,
  creditLimit: 5000,
  availableCredit: 3660,
  daysSinceLastPurchase: 39,
  frequency: 'Compra a cada 30-40 dias',
  risk: 'Oportunidade de reativação',
}

const productInventoryContext: Record<string, {
  location: string
  reserved: number
  incoming: number
  nextArrival?: string
  leadTime: string
  lastPurchaseCost: number
}> = {
  '1': { location: 'Rua A • Rack 03 • Coluna 2', reserved: 36, incoming: 240, nextArrival: '18/07/2026', leadTime: '4 dias', lastPurchaseCost: 184 },
  '2': { location: 'Rua B • Rack 01 • Coluna 5', reserved: 8, incoming: 120, nextArrival: '16/07/2026', leadTime: '2 dias', lastPurchaseCost: 31 },
  '3': { location: 'Rua C • Rack 06 • Coluna 1', reserved: 2, incoming: 48, nextArrival: '22/07/2026', leadTime: '8 dias', lastPurchaseCost: 287 },
  '4': { location: 'Ruptura • compra em aberto', reserved: 0, incoming: 18, nextArrival: '19/07/2026', leadTime: '5 dias', lastPurchaseCost: 418 },
  '5': { location: 'Box Oficina • Agenda técnica', reserved: 0, incoming: 0, leadTime: 'Serviço imediato', lastPurchaseCost: 42 },
  '6': { location: 'Box Oficina • Geometria', reserved: 0, incoming: 0, leadTime: 'Serviço por agenda', lastPurchaseCost: 56 },
}

const productImageThemes: Record<string, { accent: string; label: string }> = {
  '1': { accent: '#d6b75a', label: '5W30' },
  '2': { accent: '#38bdf8', label: 'Filtro' },
  '3': { accent: '#10b981', label: 'EP2' },
  '4': { accent: '#f43f5e', label: '60Ah' },
  '5': { accent: '#a78bfa', label: 'Óleo' },
  '6': { accent: '#f59e0b', label: 'Serviço' },
}

const salesTableGrid = 'grid-cols-[126px_minmax(240px,1.2fr)_148px_130px_108px_124px_112px_92px_138px_128px_104px_72px]'

function normalizeSearchTerm(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
}

function estimateSaleCommission(sale: SaleRecord) {
  if (sale.status === 'cancelada') return 0
  const rate = sale.margin >= 30 ? 0.045 : sale.margin >= 26 ? 0.037 : sale.margin > 0 ? 0.028 : 0
  return sale.total * rate
}

function getProductPrice(product: Product) {
  const markup = product.type === 'servico' ? 3.15 : product.category === 'Baterias' ? 1.78 : product.category === 'Filtros' ? 1.92 : 1.68
  return Math.round(product.cost.value * markup * 100) / 100
}

function getProductMargin(product: Product) {
  const price = getProductPrice(product)
  return ((price - product.cost.value) / Math.max(1, price)) * 100
}

function getCommissionRate(product: Product) {
  const margin = getProductMargin(product)
  if (margin >= 42) return 0.045
  if (margin >= 36) return 0.04
  if (margin >= 30) return 0.035
  return 0.025
}

function getInventoryContext(product: Product) {
  return productInventoryContext[product.id] || {
    location: 'Endereço não informado',
    reserved: 0,
    incoming: 0,
    leadTime: 'A confirmar',
    lastPurchaseCost: product.cost.value,
  }
}

function getAvailableStock(product: Product) {
  if (product.type === 'servico') return Number.POSITIVE_INFINITY
  const context = getInventoryContext(product)
  return Math.max(0, (product.stock || 0) - context.reserved)
}

function getStockStatus(product: Product) {
  if (product.type === 'servico') return { label: 'Agendável', className: 'border-sky-400/40 bg-sky-400/10 text-sky-200' }
  const available = getAvailableStock(product)
  if (available <= 0) return { label: 'Sem estoque', className: 'border-rose-400/40 bg-rose-400/10 text-rose-200' }
  if (available <= 10) return { label: 'Estoque baixo', className: 'border-amber-400/40 bg-amber-400/10 text-amber-200' }
  return { label: 'Disponível', className: 'border-emerald-400/40 bg-emerald-400/10 text-emerald-200' }
}

function getProductImage(product: Product) {
  const theme = productImageThemes[product.id] || { accent: '#d6b75a', label: product.category }
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360">
      <defs>
        <linearGradient id="bg" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stop-color="#101827"/>
          <stop offset="1" stop-color="#050814"/>
        </linearGradient>
        <radialGradient id="glow" cx="66%" cy="22%" r="56%">
          <stop offset="0" stop-color="${theme.accent}" stop-opacity="0.42"/>
          <stop offset="1" stop-color="${theme.accent}" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="640" height="360" fill="url(#bg)"/>
      <rect width="640" height="360" fill="url(#glow)"/>
      <path d="M44 288C142 238 196 240 294 274C394 309 474 308 596 246" fill="none" stroke="${theme.accent}" stroke-width="2" stroke-opacity=".35"/>
      <rect x="200" y="82" width="240" height="160" rx="24" fill="#111827" stroke="${theme.accent}" stroke-opacity=".6" stroke-width="2"/>
      <rect x="230" y="112" width="180" height="82" rx="18" fill="${theme.accent}" fill-opacity=".16"/>
      <circle cx="248" cy="258" r="26" fill="${theme.accent}" fill-opacity=".28"/>
      <circle cx="392" cy="258" r="26" fill="${theme.accent}" fill-opacity=".28"/>
      <text x="320" y="158" text-anchor="middle" fill="#f8fafc" font-family="Inter, Roboto, Arial" font-size="36" font-weight="800">${theme.label}</text>
      <text x="320" y="205" text-anchor="middle" fill="#cbd5e1" font-family="Inter, Roboto, Arial" font-size="20" font-weight="600">${product.brand}</text>
      <text x="320" y="306" text-anchor="middle" fill="#94a3b8" font-family="Inter, Roboto, Arial" font-size="18">${product.category}</text>
    </svg>
  `
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`
}

function getCartLineTotal(item: PosCartItem, product: Product) {
  return item.quantity * getProductPrice(product) * (1 - item.discount)
}

function getCartLineCommission(item: PosCartItem, product: Product) {
  return getCartLineTotal(item, product) * getCommissionRate(product)
}

function parseNaturalAmount(value: string) {
  const amountMatch = value.match(/(?:acima de|maior que|mais de|>=|a partir de|abaixo de|menor que|menos de|<=|ate)\s*(?:r\$)?\s*([\d.,]+)\s*(mil|k)?/)
  if (!amountMatch) return undefined

  const [, rawAmount, multiplier] = amountMatch
  const normalizedAmount = rawAmount.includes(',')
    ? rawAmount.replace(/\./g, '').replace(',', '.')
    : /^\d{1,3}(?:\.\d{3})+$/.test(rawAmount)
      ? rawAmount.replace(/\./g, '')
      : rawAmount.replace(/,/g, '')
  const amount = Number(normalizedAmount) * (multiplier ? 1000 : 1)
  if (!Number.isFinite(amount)) return undefined

  const operator = /(?:abaixo de|menor que|menos de|<=|ate)/.test(amountMatch[0]) ? 'lte' : 'gte'
  return { amount, operator }
}

function buildSaleSearchText(sale: SaleRecord) {
  return normalizeSearchTerm([
    sale.id,
    sale.customer,
    sale.customerDocument,
    sale.customerContact,
    sale.seller,
    sale.unit,
    sale.department,
    sale.channel,
    sale.invoiceNumber,
    sale.receiptId,
    salesStatusLabels[sale.status],
    ...sale.products.map((product) => `${product.name} ${product.sku}`),
    ...sale.notes,
  ].filter(Boolean).join(' '))
}

function matchesNaturalSaleQuery(sale: SaleRecord, query: string) {
  const normalized = normalizeSearchTerm(query.trim())
  if (!normalized) return true

  const searchText = buildSaleSearchText(sale)
  const conditions: boolean[] = []
  let residual = ` ${normalized} `

  const removeTerms = (patterns: RegExp[]) => {
    patterns.forEach((pattern) => {
      residual = residual.replace(pattern, ' ')
    })
  }

  if (/\b(atacado|balcao|oficina|e-commerce|ecommerce|loja virtual)\b/.test(normalized)) {
    const channel = normalized.includes('atacado')
      ? 'atacado'
      : normalized.includes('oficina')
        ? 'oficina'
        : normalized.includes('balcao')
          ? 'balcão'
          : 'e-commerce'
    conditions.push(normalizeSearchTerm(sale.channel) === normalizeSearchTerm(channel))
    removeTerms([/\b(atacado|balcao|oficina|e-commerce|ecommerce|loja virtual)\b/g])
  }

  if (/\b(pendente|pendentes|financeiro)\b/.test(normalized)) {
    conditions.push(sale.status === 'pendente_financeiro')
    removeTerms([/\b(pendente|pendentes|financeiro)\b/g])
  }

  if (/\b(separacao|separando|estoque)\b/.test(normalized)) {
    conditions.push(sale.status === 'em_separacao')
    removeTerms([/\b(separacao|separando|estoque)\b/g])
  }

  if (/\b(sem nota|sem nf-e|sem nfe)\b/.test(normalized)) {
    conditions.push(!sale.invoiceNumber)
    removeTerms([/\b(sem nota|sem nf-e|sem nfe)\b/g])
  } else if (/\b(faturada|faturadas|faturado|faturados|nota|nf-e|nfe)\b/.test(normalized)) {
    conditions.push(Boolean(sale.invoiceNumber))
    removeTerms([/\b(faturada|faturadas|faturado|faturados|nota|nf-e|nfe)\b/g])
  }

  if (/\b(sem recibo)\b/.test(normalized)) {
    conditions.push(!sale.receiptId)
    removeTerms([/\b(sem recibo)\b/g])
  }

  if (/\b(margem baixa|baixa margem)\b/.test(normalized)) {
    conditions.push(sale.margin > 0 && sale.margin < 26)
    removeTerms([/\b(margem baixa|baixa margem)\b/g])
  }

  const amountFilter = parseNaturalAmount(normalized)
  if (amountFilter) {
    conditions.push(amountFilter.operator === 'gte' ? sale.total >= amountFilter.amount : sale.total <= amountFilter.amount)
    removeTerms([/(?:acima de|maior que|mais de|>=|a partir de|abaixo de|menor que|menos de|<=|ate)\s*(?:r\$)?\s*[\d.,]+\s*(mil|k)?/g])
  }

  const residualTerms = residual
    .replace(/[^\w\s-]/g, ' ')
    .split(/\s+/)
    .map((term) => term.trim())
    .filter((term) => term.length > 2 && !['com', 'por', 'dos', 'das', 'para', 'esse', 'essa', 'venda', 'vendas'].includes(term))

  return conditions.every(Boolean) && residualTerms.every((term) => searchText.includes(term))
}

function SaleDetailDrawer({
  sale,
  onClose,
}: {
  sale?: SaleRecord
  onClose: (open: boolean) => void
}) {
  const received = sale?.receiptId ? sale.total * 0.56 : 0
  const pending = sale ? Math.max(0, sale.total - received) : 0
  const commission = sale ? estimateSaleCommission(sale) : 0

  return (
    <Sheet open={Boolean(sale)} onOpenChange={onClose}>
      <SheetContent className="w-full overflow-y-auto border-border bg-background p-0 sm:max-w-3xl">
        {sale && (
          <>
            <div className="border-b border-border/40 bg-card/80 px-6 py-5">
              <SheetHeader>
                <div className="flex flex-wrap items-center gap-2 pr-8">
                  <SheetTitle>{sale.id}</SheetTitle>
                  <Badge variant="outline" className={cn('rounded-md', statusClass[sale.status])}>{salesStatusLabels[sale.status]}</Badge>
                </div>
                <SheetDescription>{sale.customer} • {sale.channel} • {sale.issuedAt}</SheetDescription>
              </SheetHeader>
            </div>

            <div className="space-y-5 p-6">
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <div className="rounded-lg border border-border/40 bg-card/80 p-4">
                  <div className="text-xs text-muted-foreground">Total da venda</div>
                  <div className="mt-1 text-xl font-semibold">{formatBusinessCurrency(sale.total)}</div>
                </div>
                <div className="rounded-lg border border-border/40 bg-card/80 p-4">
                  <div className="text-xs text-muted-foreground">Margem</div>
                  <div className={cn('mt-1 text-xl font-semibold', sale.margin >= 28 ? 'text-emerald-300' : sale.margin > 0 ? 'text-amber-300' : 'text-muted-foreground')}>{sale.margin.toFixed(1)}%</div>
                </div>
                <div className="rounded-lg border border-border/40 bg-card/80 p-4">
                  <div className="text-xs text-muted-foreground">Pendente financeiro</div>
                  <div className="mt-1 text-xl font-semibold">{formatBusinessCurrency(pending)}</div>
                </div>
                <div className="rounded-lg border border-border/40 bg-card/80 p-4">
                  <div className="text-xs text-muted-foreground">Comissão estimada</div>
                  <div className="mt-1 text-xl font-semibold text-primary">{formatBusinessCurrency(commission)}</div>
                </div>
              </div>

              <Card className="border-border/40 bg-card/80">
                <CardHeader><CardTitle className="text-base">Cliente e operação</CardTitle></CardHeader>
                <CardContent className="grid gap-3 sm:grid-cols-2">
                  {[
                    ['Cliente', sale.customer],
                    ['Documento', sale.customerDocument],
                    ['Contato', sale.customerContact],
                    ['Vendedor', sale.seller],
                    ['Unidade', sale.unit],
                    ['Departamento', sale.department],
                  ].map(([label, value]) => (
                    <div key={label} className="rounded-lg bg-background/55 p-3">
                      <div className="text-xs text-muted-foreground">{label}</div>
                      <div className="mt-1 font-medium">{value}</div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card className="border-border/40 bg-card/80">
                <CardHeader><CardTitle className="text-base">Itens vendidos</CardTitle></CardHeader>
                <CardContent className="space-y-2">
                  {sale.products.map((product) => (
                    <div key={`${sale.id}-${product.sku}`} className="grid gap-3 rounded-lg bg-background/55 p-3 text-sm sm:grid-cols-[1fr_80px_120px_120px]">
                      <div>
                        <div className="font-medium">{product.name}</div>
                        <div className="text-xs text-muted-foreground">{product.sku}</div>
                      </div>
                      <div><span className="text-muted-foreground">Qtd.</span><div className="font-medium">{product.quantity}</div></div>
                      <div><span className="text-muted-foreground">Unitário</span><div className="font-medium">{formatBusinessCurrency(product.unitPrice)}</div></div>
                      <div><span className="text-muted-foreground">Total</span><div className="font-semibold">{formatBusinessCurrency(product.total)}</div></div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <div className="grid gap-5 lg:grid-cols-[1fr_0.8fr]">
                <Card className="border-border/40 bg-card/80">
                  <CardHeader><CardTitle className="text-base">Documentos e financeiro</CardTitle></CardHeader>
                  <CardContent className="space-y-3">
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="rounded-lg bg-background/55 p-3">
                        <div className="flex items-center gap-2 text-xs text-muted-foreground"><FileText className="h-3.5 w-3.5" /> NF-e</div>
                        <div className="mt-1 font-medium">{sale.invoiceNumber || 'Não emitida'}</div>
                      </div>
                      <div className="rounded-lg bg-background/55 p-3">
                        <div className="flex items-center gap-2 text-xs text-muted-foreground"><Receipt className="h-3.5 w-3.5" /> Recibo</div>
                        <div className="mt-1 font-medium">{sale.receiptId || 'Não gerado'}</div>
                      </div>
                    </div>
                    <div className="rounded-lg bg-background/55 p-3">
                      <div className="text-xs text-muted-foreground">Recebido estimado</div>
                      <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
                        <div className="h-full rounded-full bg-primary" style={{ width: `${Math.min(100, (received / Math.max(1, sale.total)) * 100)}%` }} />
                      </div>
                      <div className="mt-2 text-sm">{formatBusinessCurrency(received)} recebido • {formatBusinessCurrency(pending)} pendente</div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-border/40 bg-card/80">
                  <CardHeader><CardTitle className="text-base">Observações</CardTitle></CardHeader>
                  <CardContent className="space-y-2">
                    {sale.notes.map((note) => (
                      <div key={note} className="rounded-lg bg-background/55 p-3 text-sm text-muted-foreground">{note}</div>
                    ))}
                  </CardContent>
                </Card>
              </div>

              <Card className="border-border/40 bg-card/80">
                <CardHeader><CardTitle className="text-base">Linha do tempo</CardTitle></CardHeader>
                <CardContent className="space-y-3">
                  {sale.timeline.map((event) => (
                    <div key={`${event.label}-${event.time}`} className="flex gap-3">
                      <div className={cn('mt-1 h-2.5 w-2.5 rounded-full', event.status === 'success' ? 'bg-emerald-400' : event.status === 'warning' ? 'bg-amber-400' : 'bg-sky-400')} />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="font-medium">{event.label}</div>
                          <div className="flex items-center gap-1 text-xs text-muted-foreground"><Clock className="h-3 w-3" /> {event.time}</div>
                        </div>
                        <div className="text-sm text-muted-foreground">{event.description}</div>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Separator />

              <div className="flex flex-wrap justify-end gap-2">
                <Button variant="outline" className="rounded-lg">Enviar documentos</Button>
                <Button variant="outline" className="rounded-lg">Gerar cobrança</Button>
                <Button className="rounded-lg">Atualizar venda</Button>
              </div>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}

function Vendas() {
  useHead({ title: 'Vendas - Frontend Grupo Empresarial' })

  const [mode, setMode] = useState<'overview' | 'pdv' | 'orcamento'>('overview')
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('todos')
  const [selectedSale, setSelectedSale] = useState<SaleRecord | undefined>()
  const [productQuery, setProductQuery] = useState('')
  const [productView, setProductView] = useState<'cards' | 'table'>('cards')
  const [quoteValidity, setQuoteValidity] = useState('7 dias')
  const [quoteCondition, setQuoteCondition] = useState('À vista ou Pix')
  const [quoteDelivery, setQuoteDelivery] = useState('Retirada na unidade')
  const [quoteNotes, setQuoteNotes] = useState('Preços sujeitos à disponibilidade no fechamento.')
  const [cart, setCart] = useState<PosCartItem[]>([
    { productId: '1', quantity: 2, discount: 0 },
    { productId: '2', quantity: 1, discount: 0 },
  ])

  const filteredSales = useMemo(() => {
    return salesRecords.filter((sale) => {
      const matchesQuery = matchesNaturalSaleQuery(sale, query)
      const matchesStatus = status === 'todos' || sale.status === status
      return matchesQuery && matchesStatus
    })
  }, [query, status])

  const cockpit = useMemo(() => {
    const activeSales = salesRecords.filter((sale) => sale.status !== 'cancelada')
    const sellerSales = activeSales.filter((sale) => sale.seller === sellerCockpit.seller)
    const sellerRevenue = sellerSales.reduce((sum, sale) => sum + sale.total, 0)
    const sellerCommission = sellerSales.reduce((sum, sale) => sum + estimateSaleCommission(sale), 0)
    const goalProgress = Math.min(100, (sellerRevenue / sellerCockpit.dailyGoal) * 100)
    const projectedRevenue = sellerRevenue + sellerCockpit.hoursLeft * 245
    const averageTicket = sellerRevenue / Math.max(1, sellerSales.length)
    const averageMargin = sellerSales.reduce((sum, sale) => sum + sale.margin, 0) / Math.max(1, sellerSales.length)
    const pendingFinancial = activeSales.filter((sale) => sale.status === 'pendente_financeiro')
    const separationQueue = activeSales.filter((sale) => sale.status === 'em_separacao')
    const lowMargin = activeSales.filter((sale) => sale.margin > 0 && sale.margin < 26)

    return {
      activeSales,
      sellerSales,
      sellerRevenue,
      sellerCommission,
      goalProgress,
      projectedRevenue,
      missingGoal: Math.max(0, sellerCockpit.dailyGoal - sellerRevenue),
      averageTicket,
      averageMargin,
      pendingFinancial,
      separationQueue,
      lowMargin,
    }
  }, [])

  const sellerRanking = useMemo(() => {
    return Object.entries(
      salesRecords.reduce<Record<string, number>>((acc, sale) => {
        if (sale.status !== 'cancelada') acc[sale.seller] = (acc[sale.seller] || 0) + sale.total
        return acc
      }, {}),
    )
      .map(([seller, total]) => ({ seller, total }))
      .sort((a, b) => b.total - a.total)
  }, [])

  const sellerRank = sellerRanking.findIndex((item) => item.seller === sellerCockpit.seller) + 1 || sellerCockpit.rank

  const productsById = useMemo(() => new Map(initialProducts.map((product) => [product.id, product])), [])

  const filteredProducts = useMemo(() => {
    const normalized = normalizeSearchTerm(productQuery.trim())
    return initialProducts.filter((product) => {
      if (!normalized) return true
      const searchable = normalizeSearchTerm([
        product.name,
        product.code,
        product.sku,
        product.ean,
        product.category,
        product.brand,
        product.supplier,
      ].filter(Boolean).join(' '))
      return searchable.includes(normalized)
    })
  }, [productQuery])

  const cartRows = useMemo(() => {
    return cart
      .map((item) => {
        const product = productsById.get(item.productId)
        if (!product) return undefined
        return {
          item,
          product,
          total: getCartLineTotal(item, product),
          commission: getCartLineCommission(item, product),
          margin: getProductMargin(product),
        }
      })
      .filter(Boolean) as { item: PosCartItem; product: Product; total: number; commission: number; margin: number }[]
  }, [cart, productsById])

  const cartTotals = useMemo(() => {
    const subtotal = cartRows.reduce((sum, row) => sum + row.item.quantity * getProductPrice(row.product), 0)
    const total = cartRows.reduce((sum, row) => sum + row.total, 0)
    const commission = cartRows.reduce((sum, row) => sum + row.commission, 0)
    const items = cartRows.reduce((sum, row) => sum + row.item.quantity, 0)
    const averageMargin = cartRows.reduce((sum, row) => sum + row.margin, 0) / Math.max(1, cartRows.length)
    return {
      subtotal,
      total,
      discount: subtotal - total,
      commission,
      items,
      averageMargin,
    }
  }, [cartRows])

  const addProductToCart = (product: Product) => {
    const available = getAvailableStock(product)
    if (product.type === 'produto' && available <= 0) return

    setCart((current) => {
      const existing = current.find((item) => item.productId === product.id)
      if (existing) {
        return current.map((item) => {
          if (item.productId !== product.id) return item
          const nextQuantity = product.type === 'servico'
            ? item.quantity + 1
            : Math.min(item.quantity + 1, available)
          return { ...item, quantity: nextQuantity }
        })
      }
      return [...current, { productId: product.id, quantity: 1, discount: 0 }]
    })
  }

  const updateCartQuantity = (productId: string, nextQuantity: number) => {
    const product = productsById.get(productId)
    if (!product) return
    const maxQuantity = product.type === 'servico' ? 99 : getAvailableStock(product)
    const quantity = Math.max(0, Math.min(nextQuantity, maxQuantity))

    setCart((current) => {
      if (quantity <= 0) return current.filter((item) => item.productId !== productId)
      return current.map((item) => item.productId === productId ? { ...item, quantity } : item)
    })
  }

  const removeCartItem = (productId: string) => {
    setCart((current) => current.filter((item) => item.productId !== productId))
  }

  const getCartQuantity = (productId: string) => cart.find((item) => item.productId === productId)?.quantity || 0

  const predictiveInsights = useMemo(() => [
    {
      icon: TrendingUp,
      tone: 'text-emerald-300',
      title: cockpit.projectedRevenue >= sellerCockpit.dailyGoal ? 'Meta no alcance' : 'Atenção ao ritmo',
      description: cockpit.projectedRevenue >= sellerCockpit.dailyGoal
        ? `Com o ritmo atual, ${sellerCockpit.seller.split(' ')[0]} fecha o dia em ${formatBusinessCurrency(cockpit.projectedRevenue)}.`
        : `Faltam ${formatBusinessCurrency(cockpit.missingGoal)}. Priorize clientes de maior ticket nas próximas ${sellerCockpit.hoursLeft}h.`,
    },
    {
      icon: UserCheck,
      tone: 'text-sky-300',
      title: 'Cliente com janela de recompra',
      description: `${activeCustomerContext.name} não compra há ${activeCustomerContext.daysSinceLastPurchase} dias e costuma recomprar nessa faixa.`,
    },
    {
      icon: Award,
      tone: 'text-primary',
      title: 'Ranking da filial',
      description: `Você está em ${sellerRank}º lugar. Faltam ${formatBusinessCurrency(sellerCockpit.leaderGap)} para ultrapassar o líder.`,
    },
    {
      icon: Percent,
      tone: 'text-amber-300',
      title: 'Upsell de alta margem',
      description: 'Aditivo Radiador Premium está com margem de 45%. Ofereça como complemento antes de receber.',
    },
  ], [cockpit.missingGoal, cockpit.projectedRevenue, sellerRank])

  if (mode !== 'overview') {
    const isQuote = mode === 'orcamento'

    return (
      <Layout>
        <div className="w-full min-w-0 space-y-4 animate-in fade-in duration-500 sm:space-y-5">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
            <div className="flex min-w-0 items-start gap-3">
              <Button variant="outline" size="icon" className="mt-1 h-9 w-9 rounded-lg" onClick={() => setMode('overview')}>
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <div className="min-w-0">
                <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-muted-foreground">
                  {isQuote ? <FileText className="h-4 w-4" /> : <ShoppingCart className="h-4 w-4" />}
                  {isQuote ? 'Orçamento comercial' : 'PDV inteligente'}
                </div>
                <h1 className="text-2xl font-semibold tracking-tight">{isQuote ? 'Novo orçamento' : 'Nova venda'}</h1>
                <div className="mt-1 text-sm text-muted-foreground">
                  {sellerCockpit.seller} • {sellerCockpit.unit} • {isQuote ? 'cliente do orçamento' : 'cliente em atendimento'}: {activeCustomerContext.name}
                </div>
              </div>
            </div>
            <div className="grid gap-2 sm:grid-cols-3 xl:w-auto xl:min-w-[500px] xl:max-w-[560px]">
              <div className="rounded-xl border border-border/40 bg-card/80 px-3 py-2.5">
                <div className="text-xs text-muted-foreground">{isQuote ? 'Total estimado' : 'Total'}</div>
                <div className="font-semibold">{formatBusinessCurrency(cartTotals.total)}</div>
              </div>
              <div className="rounded-xl border border-border/40 bg-card/80 px-3 py-2.5">
                <div className="text-xs text-muted-foreground">{isQuote ? 'Comissão estimada' : 'Comissão'}</div>
                <div className="font-semibold text-primary">{formatBusinessCurrency(cartTotals.commission)}</div>
              </div>
              <div className="rounded-xl border border-border/40 bg-card/80 px-3 py-2.5">
                <div className="text-xs text-muted-foreground">{isQuote ? 'Validade' : 'Itens'}</div>
                <div className="font-semibold">{isQuote ? quoteValidity : cartTotals.items}</div>
              </div>
            </div>
          </div>

          <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(340px,380px)] 2xl:grid-cols-[minmax(0,1fr)_minmax(380px,420px)]">
            <div className="min-w-0 space-y-4">
              <Card className="border-border/40 bg-card/80">
                <CardContent className="p-4">
                  <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_auto_auto] lg:items-center">
                    <div className="relative min-w-0 flex-1">
                      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        value={productQuery}
                        onChange={(event) => setProductQuery(event.target.value)}
                        placeholder="Buscar produto por nome, SKU, EAN, marca ou fornecedor"
                        className="h-11 bg-background/70 pl-9"
                      />
                    </div>
                    <Button variant="outline" className="h-11 gap-2 rounded-lg lg:min-w-[136px]">
                      <Barcode className="h-4 w-4" />
                      Ler código
                    </Button>
                    <div className="grid grid-cols-2 rounded-lg border border-border/40 bg-background/60 p-1 lg:w-[220px]">
                      <Button
                        type="button"
                        variant={productView === 'cards' ? 'secondary' : 'ghost'}
                        className="h-9 gap-2 rounded-md"
                        onClick={() => setProductView('cards')}
                      >
                        <Grid2X2 className="h-4 w-4" />
                        Cards
                      </Button>
                      <Button
                        type="button"
                        variant={productView === 'table' ? 'secondary' : 'ghost'}
                        className="h-9 gap-2 rounded-md"
                        onClick={() => setProductView('table')}
                      >
                        <List className="h-4 w-4" />
                        Tabela
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {productView === 'cards' ? (
                <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-3">
                  {filteredProducts.map((product) => {
                    const inventory = getInventoryContext(product)
                    const available = getAvailableStock(product)
                    const stockStatus = getStockStatus(product)
                    const price = getProductPrice(product)
                    const margin = getProductMargin(product)
                    const canSell = product.type === 'servico' || available > 0
                    const cartQuantity = getCartQuantity(product.id)

                    return (
                      <Card key={product.id} className="flex h-full overflow-hidden border-border/40 bg-card/80 transition-colors hover:border-primary/45">
                        <div className="flex w-full flex-col">
                          <div className="relative aspect-[4/3] shrink-0 overflow-hidden bg-muted sm:aspect-[16/10]">
                            <img
                              src={getProductImage(product)}
                              alt={product.name}
                              className="h-full w-full object-cover"
                              loading="lazy"
                            />
                            <div className="absolute left-3 top-3 flex flex-wrap gap-2">
                              <Badge variant="outline" className={cn('rounded-md backdrop-blur', stockStatus.className)}>{stockStatus.label}</Badge>
                              <Badge variant="secondary" className="rounded-md bg-background/80 backdrop-blur">{product.category}</Badge>
                            </div>
                          </div>
                          <CardContent className="flex flex-1 flex-col gap-3 p-4">
                            <div className="min-w-0">
                              <div className="line-clamp-2 min-h-[2.5rem] font-semibold leading-5">{product.name}</div>
                              <div className="mt-1 text-xs text-muted-foreground">{product.sku} • {product.brand}</div>
                            </div>

                            <div className="grid grid-cols-2 gap-2 text-sm">
                              <div className="min-h-[64px] rounded-lg bg-background/55 p-2.5">
                                <div className="text-xs text-muted-foreground">Preço</div>
                                <div className="mt-1 font-semibold">{formatBusinessCurrency(price)}</div>
                              </div>
                              <div className="min-h-[64px] rounded-lg bg-background/55 p-2.5">
                                <div className="text-xs text-muted-foreground">Estoque</div>
                                <div className={cn('mt-1 font-semibold', available <= 0 && product.type === 'produto' ? 'text-rose-300' : available <= 10 && product.type === 'produto' ? 'text-amber-300' : 'text-emerald-300')}>
                                  {product.type === 'servico' ? 'Agenda' : available}
                                </div>
                              </div>
                              <div className="min-h-[64px] rounded-lg bg-background/55 p-2.5">
                                <div className="text-xs text-muted-foreground">Margem</div>
                                <div className="mt-1 font-semibold text-emerald-300">{margin.toFixed(1)}%</div>
                              </div>
                              <div className="min-h-[64px] rounded-lg bg-background/55 p-2.5">
                                <div className="text-xs text-muted-foreground">Chegada</div>
                                <div className="mt-1 truncate font-semibold">{inventory.nextArrival || 'Imediato'}</div>
                              </div>
                            </div>

                            <div className="line-clamp-2 min-h-8 text-xs text-muted-foreground">
                              {product.supplier} • {inventory.location}
                            </div>

                            <div className="mt-auto flex items-center justify-between gap-3 rounded-xl border border-border/40 bg-background/55 p-2">
                              <Button
                                variant="outline"
                                size="icon"
                                className="h-8 w-8 rounded-md"
                                disabled={cartQuantity <= 0}
                                onClick={() => updateCartQuantity(product.id, cartQuantity - 1)}
                              >
                                <Minus className="h-4 w-4" />
                              </Button>
                              <div className="text-center">
                                <div className="text-xs text-muted-foreground">{isQuote ? 'No orçamento' : 'No carrinho'}</div>
                                <div className="font-semibold tabular-nums">{cartQuantity}</div>
                              </div>
                              <Button
                                size="icon"
                                className="h-8 w-8 rounded-md"
                                disabled={!canSell}
                                onClick={() => addProductToCart(product)}
                              >
                                {canSell ? <Plus className="h-4 w-4" /> : <PackageX className="h-4 w-4" />}
                              </Button>
                            </div>
                          </CardContent>
                        </div>
                      </Card>
                    )
                  })}
                </div>
              ) : (
                <ScrollArea className="w-full rounded-xl border border-border/30">
                  <div className="min-w-[1120px] p-2">
                    <div className="grid grid-cols-[84px_minmax(260px,1fr)_138px_170px_104px_114px_118px_140px] gap-2 rounded-lg bg-background/70 px-3 py-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                      <span>Foto</span>
                      <span>Produto</span>
                      <span>Marca</span>
                      <span>Fornecedor</span>
                      <span className="text-right">Estoque</span>
                      <span>Chegada</span>
                      <span className="text-right">Preço</span>
                      <span className="text-center">Qtd</span>
                    </div>
                    <div className="mt-2 space-y-1">
                      {filteredProducts.map((product) => {
                        const inventory = getInventoryContext(product)
                        const available = getAvailableStock(product)
                        const stockStatus = getStockStatus(product)
                        const price = getProductPrice(product)
                        const canSell = product.type === 'servico' || available > 0
                        const cartQuantity = getCartQuantity(product.id)

                        return (
                          <div key={product.id} className="grid grid-cols-[84px_minmax(260px,1fr)_138px_170px_104px_114px_118px_140px] items-center gap-2 rounded-lg px-3 py-2.5 text-sm hover:bg-background/55">
                            <span className="h-14 overflow-hidden rounded-lg bg-muted">
                              <img src={getProductImage(product)} alt={product.name} className="h-full w-full object-cover" loading="lazy" />
                            </span>
                            <span className="min-w-0">
                              <span className="block truncate font-medium">{product.name}</span>
                              <span className="text-xs text-muted-foreground">{product.sku} • {product.category}</span>
                            </span>
                            <span className="truncate">{product.brand}</span>
                            <span className="truncate text-muted-foreground">{product.supplier}</span>
                            <span className="text-right">
                              <Badge variant="outline" className={cn('rounded-md', stockStatus.className)}>
                                {product.type === 'servico' ? 'Agenda' : available}
                              </Badge>
                            </span>
                            <span className="truncate">{inventory.nextArrival || 'Imediato'}</span>
                            <span className="text-right font-semibold tabular-nums">{formatBusinessCurrency(price)}</span>
                            <span className="flex items-center justify-center gap-1">
                              <Button variant="outline" size="icon" className="h-7 w-7 rounded-md" disabled={cartQuantity <= 0} onClick={() => updateCartQuantity(product.id, cartQuantity - 1)}>
                                <Minus className="h-3.5 w-3.5" />
                              </Button>
                              <span className="w-8 text-center font-semibold tabular-nums">{cartQuantity}</span>
                              <Button size="icon" className="h-7 w-7 rounded-md" disabled={!canSell} onClick={() => addProductToCart(product)}>
                                {canSell ? <Plus className="h-3.5 w-3.5" /> : <PackageX className="h-3.5 w-3.5" />}
                              </Button>
                            </span>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                  <ScrollBar orientation="horizontal" />
                </ScrollArea>
              )}
            </div>

            <div className="space-y-4 xl:sticky xl:top-4 xl:self-start">
              <Card className="border-border/40 bg-card/85">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between gap-3">
                    <CardTitle className="text-base">{isQuote ? 'Itens do orçamento' : 'Carrinho'}</CardTitle>
                    <Badge variant="secondary" className="rounded-md">{cartTotals.items} itens</Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  {cartRows.length ? (
                    <div className="space-y-2">
                      {cartRows.map((row) => (
                        <div key={row.product.id} className="rounded-xl border border-border/40 bg-background/55 p-3">
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <div className="line-clamp-2 font-medium leading-5">{row.product.name}</div>
                              <div className="text-xs text-muted-foreground">{row.product.sku} • {formatBusinessCurrency(getProductPrice(row.product))}</div>
                            </div>
                            <Button variant="ghost" size="icon" className="h-7 w-7 shrink-0" onClick={() => removeCartItem(row.product.id)}>
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                          <div className="mt-3 flex items-center justify-between gap-3">
                            <div className="flex items-center gap-1">
                              <Button variant="outline" size="icon" className="h-7 w-7 rounded-md" onClick={() => updateCartQuantity(row.product.id, row.item.quantity - 1)}>
                                <Minus className="h-3.5 w-3.5" />
                              </Button>
                              <span className="w-8 text-center text-sm font-semibold tabular-nums">{row.item.quantity}</span>
                              <Button variant="outline" size="icon" className="h-7 w-7 rounded-md" onClick={() => updateCartQuantity(row.product.id, row.item.quantity + 1)}>
                                <Plus className="h-3.5 w-3.5" />
                              </Button>
                            </div>
                            <div className="text-right">
                              <div className="font-semibold">{formatBusinessCurrency(row.total)}</div>
                              <div className="text-xs text-primary">Comissão {formatBusinessCurrency(row.commission)}</div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="rounded-lg border border-dashed border-border/50 p-6 text-center text-sm text-muted-foreground">
                      {isQuote ? 'Nenhum produto no orçamento.' : 'Nenhum produto no carrinho.'}
                    </div>
                  )}

                  {isQuote && (
                    <div className="space-y-3 rounded-lg border border-border/40 bg-background/55 p-3">
                      <div className="flex items-center gap-2 text-sm font-medium">
                        <FileText className="h-4 w-4 text-primary" />
                        Dados do orçamento
                      </div>
                      <div className="grid gap-2">
                        <div>
                          <div className="mb-1 text-xs text-muted-foreground">Validade</div>
                          <Input value={quoteValidity} onChange={(event) => setQuoteValidity(event.target.value)} className="h-9 bg-background/70" />
                        </div>
                        <div>
                          <div className="mb-1 text-xs text-muted-foreground">Condição comercial</div>
                          <Input value={quoteCondition} onChange={(event) => setQuoteCondition(event.target.value)} className="h-9 bg-background/70" />
                        </div>
                        <div>
                          <div className="mb-1 text-xs text-muted-foreground">Prazo / entrega</div>
                          <Input value={quoteDelivery} onChange={(event) => setQuoteDelivery(event.target.value)} className="h-9 bg-background/70" />
                        </div>
                        <div>
                          <div className="mb-1 text-xs text-muted-foreground">Observações</div>
                          <Input value={quoteNotes} onChange={(event) => setQuoteNotes(event.target.value)} className="h-9 bg-background/70" />
                        </div>
                      </div>
                    </div>
                  )}

                  <Separator />

                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between gap-3">
                      <span className="text-muted-foreground">Subtotal</span>
                      <span className="font-medium">{formatBusinessCurrency(cartTotals.subtotal)}</span>
                    </div>
                    <div className="flex justify-between gap-3">
                      <span className="text-muted-foreground">Desconto</span>
                      <span className="font-medium">{formatBusinessCurrency(cartTotals.discount)}</span>
                    </div>
                    <div className="flex justify-between gap-3">
                      <span className="text-muted-foreground">Margem média</span>
                      <span className="font-medium text-emerald-300">{cartTotals.averageMargin.toFixed(1)}%</span>
                    </div>
                    <div className="flex justify-between gap-3 text-base">
                      <span className="font-semibold">Total</span>
                      <span className="font-semibold">{formatBusinessCurrency(cartTotals.total)}</span>
                    </div>
                  </div>

                  {isQuote ? (
                    <div className="grid gap-2">
                      <Button className="h-10 rounded-lg" disabled={!cartRows.length}>Salvar orçamento</Button>
                      <div className="grid grid-cols-2 gap-2">
                        <Button variant="outline" className="rounded-lg" disabled={!cartRows.length}>Enviar ao cliente</Button>
                        <Button variant="outline" className="rounded-lg" disabled={!cartRows.length}>Gerar PDF</Button>
                      </div>
                      <Button variant="secondary" className="rounded-lg" disabled={!cartRows.length} onClick={() => setMode('pdv')}>
                        Converter em venda
                      </Button>
                    </div>
                  ) : (
                    <div className="grid gap-2">
                      <Button className="h-10 rounded-lg bg-emerald-600 text-white hover:bg-emerald-500" disabled={!cartRows.length}>Receber</Button>
                      <div className="grid grid-cols-2 gap-2">
                        <Button variant="outline" className="rounded-lg" disabled={!cartRows.length} onClick={() => setMode('orcamento')}>Orçamento</Button>
                        <Button variant="outline" className="rounded-lg" disabled={!cartRows.length}>Nota</Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </Layout>
    )
  }

  return (
    <Layout>
      <div className="w-full min-w-0 space-y-5 animate-in fade-in duration-500">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-start xl:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-muted-foreground">
              <ShoppingCart className="h-4 w-4" />
              Tela única do vendedor
            </div>
            <h1 className="text-2xl font-semibold tracking-tight">Vendas</h1>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" className="gap-2 rounded-lg" onClick={() => setMode('orcamento')}>
              <FileText className="h-4 w-4" />
              Orçamento
            </Button>
            <Button className="gap-2 rounded-lg" onClick={() => setMode('pdv')}>
              <ShoppingCart className="h-4 w-4" />
              PDV
            </Button>
          </div>
        </div>

        <Card className="overflow-hidden border-border/40 bg-card/85">
          <CardContent className="p-0">
            <div className="grid gap-0 lg:grid-cols-[minmax(260px,0.85fr)_minmax(360px,1.15fr)] 2xl:grid-cols-[minmax(280px,0.9fr)_minmax(390px,1.15fr)_minmax(280px,0.85fr)]">
              <div className="border-b border-border/40 p-5 lg:border-b-0 lg:border-r">
                <div className="flex items-start gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/15 text-primary">
                    <UserCheck className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm text-muted-foreground">Vendedor</div>
                    <div className="truncate text-lg font-semibold">{sellerCockpit.seller}</div>
                    <div className="mt-1 text-xs text-muted-foreground">{sellerCockpit.unit} • {sellerCockpit.date} • {sellerCockpit.shift}</div>
                  </div>
                </div>
                <div className="mt-5 grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-border/40 bg-background/55 p-3">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground"><Timer className="h-3.5 w-3.5" /> Faltam</div>
                    <div className="mt-1 text-lg font-semibold">{sellerCockpit.hoursLeft}h</div>
                  </div>
                  <div className="rounded-xl border border-border/40 bg-background/55 p-3">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground"><Award className="h-3.5 w-3.5" /> Ranking</div>
                    <div className="mt-1 text-lg font-semibold">{sellerRank}º lugar</div>
                  </div>
                </div>
              </div>

              <div className="border-b border-border/40 p-5 lg:border-b-0 2xl:border-r">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 text-sm font-semibold text-muted-foreground">
                      <Target className="h-4 w-4 text-primary" />
                      Meta do dia
                    </div>
                    <div className="mt-2 text-2xl font-semibold">{formatBusinessCurrency(cockpit.sellerRevenue)}</div>
                    <div className="mt-1 text-sm text-muted-foreground">
                      Faltam {formatBusinessCurrency(cockpit.missingGoal)} para {formatBusinessCurrency(sellerCockpit.dailyGoal)}.
                    </div>
                  </div>
                  <Badge variant="outline" className={cn('rounded-md', cockpit.projectedRevenue >= sellerCockpit.dailyGoal ? 'border-emerald-400/40 bg-emerald-400/10 text-emerald-200' : 'border-amber-400/40 bg-amber-400/10 text-amber-200')}>
                    Projeção {formatBusinessCurrency(cockpit.projectedRevenue)}
                  </Badge>
                </div>
                <div className="mt-4 h-2 overflow-hidden rounded-full bg-muted">
                  <div className="h-full rounded-full bg-primary" style={{ width: `${cockpit.goalProgress}%` }} />
                </div>
                <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
                  <span>{cockpit.goalProgress.toFixed(0)}% realizado</span>
                  <span>{cockpit.projectedRevenue >= sellerCockpit.dailyGoal ? 'No ritmo para bater a meta' : 'Precisa acelerar'}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 border-border/40 p-5 lg:col-span-2 lg:border-t sm:grid-cols-4 2xl:col-span-1 2xl:grid-cols-2 2xl:border-t-0">
                <div className="rounded-xl border border-border/40 bg-background/55 p-3">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground"><Wallet className="h-3.5 w-3.5" /> Comissão acumulada</div>
                  <div className="mt-1 text-lg font-semibold text-primary">{formatBusinessCurrency(cockpit.sellerCommission)}</div>
                </div>
                <div className="rounded-xl border border-border/40 bg-background/55 p-3">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground"><Banknote className="h-3.5 w-3.5" /> Ticket médio</div>
                  <div className="mt-1 text-lg font-semibold">{formatBusinessCurrency(cockpit.averageTicket)}</div>
                </div>
                <div className="rounded-xl border border-border/40 bg-background/55 p-3">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground"><Percent className="h-3.5 w-3.5" /> Margem média</div>
                  <div className={cn('mt-1 text-lg font-semibold', cockpit.averageMargin >= 28 ? 'text-emerald-300' : 'text-amber-300')}>{cockpit.averageMargin.toFixed(1)}%</div>
                </div>
                <div className="rounded-xl border border-border/40 bg-background/55 p-3">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground"><TrendingUp className="h-3.5 w-3.5" /> Vs. mês passado</div>
                  <div className="mt-1 text-lg font-semibold text-emerald-300">+{sellerCockpit.previousMonthVariation}%</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-4 xl:grid-cols-[minmax(0,1.25fr)_minmax(320px,0.75fr)] 2xl:grid-cols-[minmax(0,1.35fr)_minmax(360px,0.65fr)]">
          <Card className="border-border/40 bg-card/80">
            <CardHeader className="pb-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <ShoppingCart className="h-4 w-4 text-primary" />
                    PDV em andamento
                  </CardTitle>
                  <div className="mt-1 text-sm text-muted-foreground">Venda funcional com busca de produto, estoque, fornecedor, chegada e carrinho.</div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button variant="outline" className="gap-2 rounded-lg" onClick={() => setMode('orcamento')}>
                    <FileText className="h-4 w-4" />
                    Orçamento
                  </Button>
                  <Button className="gap-2 rounded-lg" onClick={() => setMode('pdv')}>
                    <ShoppingCart className="h-4 w-4" />
                    Abrir PDV
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-3 lg:grid-cols-[1fr_180px]">
                <div className="rounded-lg border border-border/40 bg-background/60 px-3 py-2.5">
                  <div className="text-xs text-muted-foreground">Cliente</div>
                  <div className="mt-1 flex min-w-0 items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="truncate font-medium">{activeCustomerContext.name}</div>
                      <div className="text-xs text-muted-foreground">{activeCustomerContext.document}</div>
                    </div>
                    <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
                  </div>
                </div>
                <div className="rounded-lg border border-border/40 bg-background/60 px-3 py-2.5">
                  <div className="text-xs text-muted-foreground">Sua comissão nesta venda</div>
                  <div className="mt-1 text-xl font-semibold text-primary">{formatBusinessCurrency(cartTotals.commission)}</div>
                </div>
              </div>

              <ScrollArea className="w-full rounded-xl border border-border/30">
                <div className="min-w-[820px] p-2">
                  <div className="grid grid-cols-[minmax(260px,1fr)_76px_120px_92px_124px_98px] gap-2 rounded-lg bg-background/70 px-3 py-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                    <span>Produto</span>
                    <span className="text-center">Qtd</span>
                    <span className="text-right">Valor</span>
                    <span className="text-right">Desc.</span>
                    <span className="text-right">Comissão</span>
                    <span className="text-right">Margem</span>
                  </div>
                  <div className="mt-2 space-y-1">
                    {cartRows.map((row) => (
                      <div key={row.product.id} className="grid grid-cols-[minmax(260px,1fr)_76px_120px_92px_124px_98px] items-center gap-2 rounded-lg px-3 py-3 text-sm hover:bg-background/55">
                        <span className="min-w-0">
                          <span className="block truncate font-medium">{row.product.name}</span>
                          <span className="text-xs text-muted-foreground">{row.product.sku} • {row.product.brand}</span>
                        </span>
                        <span className="flex items-center justify-center gap-1">
                          <Button variant="outline" size="icon" className="h-6 w-6 rounded-md" onClick={() => updateCartQuantity(row.product.id, row.item.quantity - 1)}>-</Button>
                          <span className="w-6 text-center tabular-nums">{row.item.quantity}</span>
                          <Button variant="outline" size="icon" className="h-6 w-6 rounded-md" onClick={() => updateCartQuantity(row.product.id, row.item.quantity + 1)}>+</Button>
                        </span>
                        <span className="text-right font-medium tabular-nums">{formatBusinessCurrency(getProductPrice(row.product))}</span>
                        <span className="text-right tabular-nums">{(row.item.discount * 100).toFixed(0)}%</span>
                        <span className="text-right font-semibold text-primary tabular-nums">{formatBusinessCurrency(row.commission)}</span>
                        <span className="text-right font-semibold text-emerald-300 tabular-nums">{row.margin.toFixed(0)}%</span>
                      </div>
                    ))}
                  </div>
                </div>
                <ScrollBar orientation="horizontal" />
              </ScrollArea>

              <div className="grid gap-3 lg:grid-cols-[1fr_auto] lg:items-end">
                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="rounded-lg border border-border/40 bg-background/55 p-3">
                    <div className="text-xs text-muted-foreground">Itens</div>
                    <div className="mt-1 font-semibold">{cartTotals.items}</div>
                  </div>
                  <div className="rounded-lg border border-border/40 bg-background/55 p-3">
                    <div className="text-xs text-muted-foreground">Total</div>
                    <div className="mt-1 font-semibold">{formatBusinessCurrency(cartTotals.total)}</div>
                  </div>
                  <div className="rounded-lg border border-border/40 bg-background/55 p-3">
                    <div className="text-xs text-muted-foreground">Pós-venda</div>
                    <div className="mt-1 font-semibold text-emerald-300">NF-e + recibo</div>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 lg:justify-end">
                  <Button className="rounded-lg bg-emerald-600 text-white hover:bg-emerald-500" onClick={() => setMode('pdv')}>Receber</Button>
                  <Button variant="outline" className="rounded-lg" onClick={() => setMode('pdv')}>Orçamento</Button>
                  <Button variant="outline" className="rounded-lg" onClick={() => setMode('pdv')}>Nota</Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/40 bg-card/80">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Users className="h-4 w-4 text-primary" />
                Contexto do cliente
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="rounded-lg border border-border/40 bg-background/55 p-3">
                <div className="text-xs text-muted-foreground">Última compra</div>
                <div className="mt-1 font-semibold">{activeCustomerContext.lastPurchase}</div>
                <div className="mt-1 text-sm text-muted-foreground">{formatBusinessCurrency(activeCustomerContext.lastPurchaseValue)}</div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
                <div className="rounded-lg border border-border/40 bg-background/55 p-3">
                  <div className="text-xs text-muted-foreground">Ticket médio</div>
                  <div className="mt-1 font-semibold text-emerald-300">{formatBusinessCurrency(activeCustomerContext.averageTicket)}</div>
                </div>
                <div className="rounded-lg border border-border/40 bg-background/55 p-3">
                  <div className="text-xs text-muted-foreground">Limite disponível</div>
                  <div className="mt-1 font-semibold">{formatBusinessCurrency(activeCustomerContext.availableCredit)}</div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
                    <div className="h-full rounded-full bg-primary" style={{ width: `${(activeCustomerContext.availableCredit / activeCustomerContext.creditLimit) * 100}%` }} />
                  </div>
                </div>
              </div>
              <div className="rounded-lg border border-primary/25 bg-primary/10 p-3">
                <div className="flex items-center gap-2 text-xs font-medium text-primary">
                  <Lightbulb className="h-3.5 w-3.5" />
                  {activeCustomerContext.risk}
                </div>
                <div className="mt-2 text-sm text-muted-foreground">
                  {activeCustomerContext.frequency}. Ofereça filtro diesel ou aditivo junto aos lubrificantes de maior margem.
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-4 xl:grid-cols-[minmax(0,1.05fr)_minmax(360px,0.95fr)]">
          <Card className="border-border/40 bg-card/80">
            <CardHeader>
              <CardTitle className="text-base">Meu desempenho</CardTitle>
            </CardHeader>
            <CardContent>
              <ChartContainer config={chartConfig} className="h-72 w-full">
                <AreaChart data={salesTrend} margin={{ left: 8, right: 8, top: 8, bottom: 0 }}>
                  <defs>
                    <linearGradient id="receitaFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--color-receita)" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="var(--color-receita)" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid vertical={false} strokeDasharray="3 3" />
                  <XAxis dataKey="day" tickLine={false} axisLine={false} />
                  <YAxis tickLine={false} axisLine={false} tickFormatter={(value) => `${Number(value) / 1000}k`} />
                  <ChartTooltip content={<ChartTooltipContent indicator="line" />} />
                  <Area type="monotone" dataKey="receita" stroke="var(--color-receita)" fill="url(#receitaFill)" strokeWidth={2} />
                </AreaChart>
              </ChartContainer>
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-border/40 bg-background/55 p-3">
                  <div className="text-xs text-muted-foreground">Vendas ativas</div>
                  <div className="mt-1 font-semibold">{cockpit.activeSales.length}</div>
                </div>
                <div className="rounded-xl border border-border/40 bg-background/55 p-3">
                  <div className="text-xs text-muted-foreground">Pendências</div>
                  <div className="mt-1 font-semibold text-amber-300">{cockpit.pendingFinancial.length}</div>
                </div>
                <div className="rounded-xl border border-border/40 bg-background/55 p-3">
                  <div className="text-xs text-muted-foreground">Separação</div>
                  <div className="mt-1 font-semibold text-sky-300">{cockpit.separationQueue.length}</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/40 bg-card/80">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Lightbulb className="h-4 w-4 text-primary" />
                Insights preditivos
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {predictiveInsights.map((insight) => {
                const Icon = insight.icon
                return (
                  <div key={insight.title} className="rounded-xl border border-border/40 bg-background/55 p-3">
                    <div className="flex gap-3">
                      <div className={cn('mt-0.5', insight.tone)}>
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="font-medium">{insight.title}</div>
                        <div className="mt-1 text-sm text-muted-foreground">{insight.description}</div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </CardContent>
          </Card>
        </div>

        <Card className="border-border/40 bg-card/80">
          <CardContent className="p-4">
            <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_210px] lg:items-center">
              <div className="relative min-w-0 flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Busque por cliente, vendedor ou frase: atacado acima de 5 mil com margem baixa"
                  className="h-10 bg-background/70 pl-9"
                />
              </div>
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger className="h-10 bg-background/70"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="todos">Todos os status</SelectItem>
                  {Object.entries(salesStatusLabels).map(([value, label]) => <SelectItem key={value} value={value}>{label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/40 bg-card/80">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between gap-3">
              <CardTitle className="text-base">Histórico e pipeline</CardTitle>
              <Badge variant="secondary" className="rounded-md">{filteredSales.length} registros</Badge>
            </div>
          </CardHeader>
          <CardContent className="p-3 sm:p-4">
            <ScrollArea className="w-full rounded-xl border border-border/30">
              <div className="min-w-[1420px] p-2">
                <div className={cn('sticky top-0 z-10 grid gap-2 rounded-lg border border-border/30 bg-background/80 px-3 py-2.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground backdrop-blur', salesTableGrid)}>
                  <span>Venda</span>
                  <span>Cliente</span>
                  <span>Vendedor</span>
                  <span>Unidade</span>
                  <span>Canal</span>
                  <span>Valor</span>
                  <span>Comissão</span>
                  <span>Margem</span>
                  <span>Documentos</span>
                  <span className="text-center">Status</span>
                  <span className="text-center">Detalhes</span>
                  <span className="text-center">Ações</span>
                </div>
                <div className="mt-2 space-y-1">
                  {filteredSales.map((sale) => (
                    <div key={sale.id} className={cn('grid items-center gap-2 rounded-lg border border-transparent px-3 py-3 text-sm transition-colors hover:border-border/40 hover:bg-background/55', salesTableGrid)}>
                      <span>
                        <span className="block font-medium">{sale.id}</span>
                        <span className="text-xs text-muted-foreground">{sale.issuedAt}</span>
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate font-medium">{sale.customer}</span>
                        <span className="text-xs text-muted-foreground">{sale.items} item(ns)</span>
                      </span>
                      <span className="truncate text-muted-foreground">{sale.seller}</span>
                      <span className="truncate">{sale.unit}</span>
                      <span className="truncate text-muted-foreground">{sale.channel}</span>
                      <span className="text-right font-semibold tabular-nums">{formatBusinessCurrency(sale.total)}</span>
                      <span className="text-right font-semibold text-primary tabular-nums">{formatBusinessCurrency(estimateSaleCommission(sale))}</span>
                      <span className={cn('text-right font-semibold tabular-nums', sale.margin >= 28 ? 'text-emerald-300' : sale.margin > 0 ? 'text-amber-300' : 'text-muted-foreground')}>{sale.margin.toFixed(1)}%</span>
                      <span className="text-xs text-muted-foreground">
                        {sale.invoiceNumber ? `NF-e ${sale.invoiceNumber}` : 'Sem NF-e'}
                        <br />
                        {sale.receiptId || 'Sem recibo'}
                      </span>
                      <span className="flex justify-center">
                        <Badge variant="outline" className={cn('rounded-md', statusClass[sale.status])}>{salesStatusLabels[sale.status]}</Badge>
                      </span>
                      <span className="flex justify-center">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="h-8 rounded-lg"
                          onClick={() => setSelectedSale(sale)}
                        >
                          <Eye className="h-4 w-4" />
                          Detalhes
                        </Button>
                      </span>
                      <span className="flex justify-center">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Ações</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem><FileText className="h-4 w-4" /> Abrir NF-e</DropdownMenuItem>
                            <DropdownMenuItem><Receipt className="h-4 w-4" /> Ver recibo</DropdownMenuItem>
                            <DropdownMenuItem><Banknote className="h-4 w-4" /> Gerar cobrança</DropdownMenuItem>
                            <DropdownMenuItem><PackageCheck className="h-4 w-4" /> Separação</DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              <ScrollBar orientation="horizontal" />
            </ScrollArea>
          </CardContent>
        </Card>

        <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-4">
          <Card className="h-full border-border/40 bg-card/70">
            <CardContent className="h-full p-4">
              <PackageCheck className="h-5 w-5 text-sky-300" />
              <div className="mt-3 font-semibold">Separação</div>
              <div className="mt-1 text-sm text-muted-foreground">{cockpit.separationQueue.length} vendas aguardam estoque ou execução.</div>
            </CardContent>
          </Card>
          <Card className="h-full border-border/40 bg-card/70">
            <CardContent className="h-full p-4">
              <Banknote className="h-5 w-5 text-amber-300" />
              <div className="mt-3 font-semibold">Financeiro</div>
              <div className="mt-1 text-sm text-muted-foreground">{cockpit.pendingFinancial.length} vendas dependem de recibo, cobrança ou conciliação.</div>
            </CardContent>
          </Card>
          <Card className="h-full border-border/40 bg-card/70">
            <CardContent className="h-full p-4">
              <AlertTriangle className="h-5 w-5 text-rose-300" />
              <div className="mt-3 font-semibold">Margem baixa</div>
              <div className="mt-1 text-sm text-muted-foreground">{cockpit.lowMargin.length} vendas pedem revisão de desconto ou oferta complementar.</div>
            </CardContent>
          </Card>
          <Card className="h-full border-border/40 bg-card/70">
            <CardContent className="h-full p-4">
              <Users className="h-5 w-5 text-primary" />
              <div className="mt-3 font-semibold">Ranking</div>
              <div className="mt-1 text-sm text-muted-foreground">
                {sellerRanking[0]?.seller || 'Equipe'} lidera com {formatBusinessCurrency(sellerRanking[0]?.total || 0)}.
              </div>
            </CardContent>
          </Card>
        </div>

        <SaleDetailDrawer sale={selectedSale} onClose={(open) => !open && setSelectedSale(undefined)} />
      </div>
    </Layout>
  )
}

export default Vendas
