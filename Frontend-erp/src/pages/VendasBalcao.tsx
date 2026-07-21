import { useMemo, useState } from 'react'
import { useHead } from '@unhead/react'
import {
  Barcode,
  Eye,
  FileText,
  Grid2X2,
  Lightbulb,
  List,
  Minus,
  PackageX,
  Percent,
  Plus,
  Search,
  ShoppingCart,
  Trash2,
  UserCheck,
  Wallet,
} from 'lucide-react'

import Layout from '@/components/Layout'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import {
  formatBusinessCurrency,
  salesCustomerContexts,
  salesStatusLabels,
  type SalesCustomerContext,
  type SalesStatus,
} from '@/data/business-operations'
import { initialProducts, type Product } from '@/data/pricing-engine'
import { cn } from '@/lib/utils'

type PosCartItem = {
  productId: string
  quantity: number
  discount: number
}

const statusClass: Record<SalesStatus, string> = {
  faturada: 'border-emerald-400/40 bg-emerald-400/10 text-emerald-200',
  em_separacao: 'border-sky-400/40 bg-sky-400/10 text-sky-200',
  pendente_financeiro: 'border-amber-400/40 bg-amber-400/10 text-amber-200',
  cancelada: 'border-rose-400/40 bg-rose-400/10 text-rose-200',
}

const salesPolicy = {
  flexBalance: 740,
  maxFlexDiscountRate: 0.06,
  aboveTableRate: 0.08,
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

const productTableGrid = 'grid-cols-[84px_72px_minmax(220px,1fr)_120px_150px_96px_104px_112px_132px]'

function normalizeSearchTerm(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
}

function getCustomerStatusClass(status: string) {
  const normalized = normalizeSearchTerm(status)
  if (normalized.includes('validar') || normalized.includes('limite')) return 'border-amber-400/40 bg-amber-400/10 text-amber-200'
  if (normalized.includes('pendencia') || normalized.includes('bloqueado')) return 'border-rose-400/40 bg-rose-400/10 text-rose-200'
  if (normalized.includes('vip')) return 'border-sky-400/40 bg-sky-400/10 text-sky-200'
  return 'border-emerald-400/40 bg-emerald-400/10 text-emerald-200'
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

function CustomerDetailDrawer({
  customer,
  open,
  onOpenChange,
}: {
  customer: SalesCustomerContext
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const creditAvailablePercent = (customer.availableCredit / Math.max(1, customer.creditLimit)) * 100
  const historyTotal = customer.purchaseHistory.reduce((sum, purchase) => sum + purchase.total, 0)
  const historyAverage = historyTotal / Math.max(1, customer.purchaseHistory.length)

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full overflow-y-auto border-border/40 bg-background/95 p-4 sm:max-w-3xl sm:p-6">
        <SheetHeader className="space-y-4 text-left">
          <div className="flex flex-col gap-4 pr-8 sm:flex-row sm:items-start">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-primary/25 bg-primary/10 text-primary">
              <UserCheck className="h-7 w-7" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <SheetTitle className="text-xl leading-tight">{customer.name}</SheetTitle>
                <Badge variant="outline" className={cn('rounded-md', getCustomerStatusClass(customer.status))}>
                  {customer.status}
                </Badge>
                <Badge variant="secondary" className="rounded-md">{customer.type}</Badge>
              </div>
              <SheetDescription className="mt-1 leading-relaxed">
                {customer.document} · {customer.segment} · {customer.city}
              </SheetDescription>
              <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm">
                <span className="text-muted-foreground">{customer.contact}</span>
                <span className="text-muted-foreground">{customer.phone}</span>
                <span className="min-w-0 truncate text-primary">{customer.email}</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <div className="min-h-[78px] rounded-xl border border-border/30 bg-card/80 p-3">
              <p className="text-xs text-muted-foreground">Histórico total</p>
              <p className="mt-1 truncate font-mono text-lg font-semibold">{formatBusinessCurrency(historyTotal)}</p>
            </div>
            <div className="min-h-[78px] rounded-xl border border-border/30 bg-card/80 p-3">
              <p className="text-xs text-muted-foreground">Ticket histórico</p>
              <p className="mt-1 truncate font-mono text-lg font-semibold text-emerald-300">{formatBusinessCurrency(historyAverage)}</p>
            </div>
            <div className="min-h-[78px] rounded-xl border border-border/30 bg-card/80 p-3">
              <p className="text-xs text-muted-foreground">Crédito livre</p>
              <p className="mt-1 truncate font-mono text-lg font-semibold">{formatBusinessCurrency(customer.availableCredit)}</p>
            </div>
            <div className="min-h-[78px] rounded-xl border border-border/30 bg-card/80 p-3">
              <p className="text-xs text-muted-foreground">Saldo Flex</p>
              <p className="mt-1 truncate font-mono text-lg font-semibold text-sky-300">{formatBusinessCurrency(customer.flexBalance)}</p>
            </div>
          </div>
        </SheetHeader>

        <div className="mt-6 space-y-4">
          <Card className="border-border/40 bg-card/80">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center justify-between gap-3 text-base">
                <span>Histórico de compras</span>
                <Badge variant="secondary" className="rounded-md">{customer.purchaseHistory.length} compras</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {customer.purchaseHistory.map((purchase) => (
                <div key={purchase.id} className="rounded-xl border border-border/30 bg-background/70 p-3">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold">{purchase.id}</span>
                        <Badge variant="outline" className={cn('rounded-md', statusClass[purchase.status])}>
                          {salesStatusLabels[purchase.status]}
                        </Badge>
                      </div>
                      <div className="mt-1 text-sm text-muted-foreground">{purchase.summary}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-mono font-semibold">{formatBusinessCurrency(purchase.total)}</div>
                      <div className="text-xs text-muted-foreground">{purchase.date}</div>
                    </div>
                  </div>
                  <div className="mt-3 grid gap-2 text-xs text-muted-foreground sm:grid-cols-4">
                    <span>{purchase.channel}</span>
                    <span>{purchase.items} itens</span>
                    <span>Margem {purchase.margin.toFixed(1)}%</span>
                    <span className="truncate">{purchase.invoice || 'Sem documento'}</span>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(260px,0.8fr)]">
            <Card className="border-border/40 bg-card/80">
              <CardHeader><CardTitle className="text-base">Condição comercial</CardTitle></CardHeader>
              <CardContent className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl bg-background/70 p-3">
                  <p className="text-xs text-muted-foreground">Tabela</p>
                  <p className="mt-1 font-semibold">{customer.priceTable}</p>
                </div>
                <div className="rounded-xl bg-background/70 p-3">
                  <p className="text-xs text-muted-foreground">Canal preferido</p>
                  <p className="mt-1 font-semibold">{customer.preferredChannel}</p>
                </div>
                <div className="rounded-xl bg-background/70 p-3">
                  <p className="text-xs text-muted-foreground">Limite disponível</p>
                  <p className="mt-1 font-mono font-semibold">{formatBusinessCurrency(customer.availableCredit)}</p>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
                    <div className="h-full rounded-full bg-primary" style={{ width: `${Math.min(100, creditAvailablePercent)}%` }} />
                  </div>
                </div>
                <div className="rounded-xl bg-background/70 p-3">
                  <p className="text-xs text-muted-foreground">Atrasos</p>
                  <p className={cn('mt-1 font-mono font-semibold', customer.overdueAmount > 0 ? 'text-amber-300' : 'text-emerald-300')}>
                    {formatBusinessCurrency(customer.overdueAmount)}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">{customer.overdueAmount > 0 ? 'validar financeiro' : 'sem vencidos'}</p>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/40 bg-card/80">
              <CardHeader><CardTitle className="text-base">Perfil de uso</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                <div className="flex flex-wrap gap-2">
                  {customer.vehicles.map((vehicle) => (
                    <Badge key={vehicle} variant="secondary" className="rounded-md">{vehicle}</Badge>
                  ))}
                </div>
                <Separator />
                <div>
                  <p className="text-xs text-muted-foreground">Recorrência</p>
                  <p className="mt-1 font-medium">{customer.frequency}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{customer.daysSinceLastPurchase} dias sem compra</p>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="border-primary/25 bg-primary/10">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 text-sm font-medium text-primary">
                <Lightbulb className="h-4 w-4" />
                {customer.risk}
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/40 bg-card/80">
            <CardHeader><CardTitle className="text-base">Notas para venda</CardTitle></CardHeader>
            <CardContent className="grid gap-2 sm:grid-cols-2">
              {customer.notes.map((note) => (
                <div key={note} className="rounded-xl bg-background/70 p-3 text-sm text-muted-foreground">{note}</div>
              ))}
            </CardContent>
          </Card>
        </div>
      </SheetContent>
    </Sheet>
  )
}

function VendasBalcao() {
  useHead({ title: 'Balcão - Vendas - Frontend Grupo Empresarial' })

  const [mode, setMode] = useState<'pdv' | 'orcamento'>('pdv')
  const [productQuery, setProductQuery] = useState('')
  const [productView, setProductView] = useState<'cards' | 'table'>('cards')
  const [selectedCustomerId, setSelectedCustomerId] = useState(salesCustomerContexts[0].id)
  const [customerDetailsOpen, setCustomerDetailsOpen] = useState(false)
  const [quoteValidity, setQuoteValidity] = useState('7 dias')
  const [quoteCondition, setQuoteCondition] = useState('À vista ou Pix')
  const [quoteDelivery, setQuoteDelivery] = useState('Retirada na unidade')
  const [quoteNotes, setQuoteNotes] = useState('Preços sujeitos à disponibilidade no fechamento.')
  const [stockDecisionProduct, setStockDecisionProduct] = useState<Product | null>(null)
  const [supplierWaitingProductIds, setSupplierWaitingProductIds] = useState<string[]>([])
  const [cart, setCart] = useState<PosCartItem[]>([
    { productId: '1', quantity: 2, discount: 0 },
    { productId: '2', quantity: 1, discount: 0 },
  ])

  const activeCustomerContext = useMemo(() => {
    return salesCustomerContexts.find((customer) => customer.id === selectedCustomerId) || salesCustomerContexts[0]
  }, [selectedCustomerId])

  const productsById = useMemo(() => new Map(initialProducts.map((product) => [product.id, product])), [])

  const filteredCustomers = useMemo(() => {
    const normalized = normalizeSearchTerm(productQuery.trim())
    if (normalized.length < 2) return []

    return salesCustomerContexts.filter((customer) => {
      const searchable = normalizeSearchTerm([
        customer.name,
        customer.document,
        customer.type,
        customer.city,
        customer.status,
        customer.priceTable,
      ].join(' '))
      return searchable.includes(normalized)
    })
  }, [productQuery])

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

  const selectCustomerForSale = (customerId: string) => {
    setSelectedCustomerId(customerId)
    setProductQuery('')
  }

  const cartRows = useMemo(() => {
    return cart
      .map((item) => {
        const product = productsById.get(item.productId)
        if (!product) return undefined
        const tableTotal = item.quantity * getProductPrice(product)
        return {
          item,
          product,
          tableTotal,
          total: getCartLineTotal(item, product),
          commission: getCartLineCommission(item, product),
          margin: getProductMargin(product),
          aboveTableAllowance: tableTotal * salesPolicy.aboveTableRate,
        }
      })
      .filter(Boolean) as {
        item: PosCartItem
        product: Product
        tableTotal: number
        total: number
        commission: number
        margin: number
        aboveTableAllowance: number
      }[]
  }, [cart, productsById])

  const cartTotals = useMemo(() => {
    const subtotal = cartRows.reduce((sum, row) => sum + row.tableTotal, 0)
    const total = cartRows.reduce((sum, row) => sum + row.total, 0)
    const commission = cartRows.reduce((sum, row) => sum + row.commission, 0)
    const items = cartRows.reduce((sum, row) => sum + row.item.quantity, 0)
    const averageMargin = cartRows.reduce((sum, row) => sum + row.margin, 0) / Math.max(1, cartRows.length)
    const aboveTableAllowance = cartRows.reduce((sum, row) => sum + row.aboveTableAllowance, 0)
    const discount = subtotal - total
    const flexAvailableForSale = Math.min(salesPolicy.flexBalance, subtotal * salesPolicy.maxFlexDiscountRate)

    return {
      subtotal,
      total,
      discount,
      commission,
      items,
      averageMargin,
      flexAvailableForSale,
      aboveTableAllowance,
    }
  }, [cartRows])

  const applyFlexToCart = () => {
    if (!cartRows.length || cartTotals.flexAvailableForSale <= 0 || cartTotals.subtotal <= 0) return
    const discountRate = cartTotals.flexAvailableForSale / cartTotals.subtotal
    setCart((current) => current.map((item) => ({ ...item, discount: discountRate })))
  }

  const applyAboveTableToCart = () => {
    if (!cartRows.length || cartTotals.aboveTableAllowance <= 0) return
    setCart((current) => current.map((item) => ({ ...item, discount: -salesPolicy.aboveTableRate })))
  }

  const clearCartDiscounts = () => {
    setCart((current) => current.map((item) => ({ ...item, discount: 0 })))
  }

  const addProductToCart = (product: Product, allowSupplierWait = false) => {
    const available = getAvailableStock(product)
    const canReserveBySupplier = supplierWaitingProductIds.includes(product.id) || allowSupplierWait
    if (product.type === 'produto' && available <= 0 && !canReserveBySupplier) {
      setStockDecisionProduct(product)
      return
    }

    setCart((current) => {
      const existing = current.find((item) => item.productId === product.id)
      if (existing) {
        return current.map((item) => {
          if (item.productId !== product.id) return item
          const nextQuantity = product.type === 'servico'
            ? item.quantity + 1
            : canReserveBySupplier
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
    const maxQuantity = product.type === 'servico' || supplierWaitingProductIds.includes(productId) ? 99 : getAvailableStock(product)
    const quantity = Math.max(0, Math.min(nextQuantity, maxQuantity))

    setCart((current) => {
      if (quantity <= 0) return current.filter((item) => item.productId !== productId)
      return current.map((item) => item.productId === productId ? { ...item, quantity } : item)
    })
  }

  const removeCartItem = (productId: string) => {
    setCart((current) => current.filter((item) => item.productId !== productId))
  }

  const confirmSupplierWait = () => {
    if (!stockDecisionProduct) return
    setSupplierWaitingProductIds((current) => current.includes(stockDecisionProduct.id) ? current : [...current, stockDecisionProduct.id])
    addProductToCart(stockDecisionProduct, true)
    setStockDecisionProduct(null)
  }

  const getCartQuantity = (productId: string) => cart.find((item) => item.productId === productId)?.quantity || 0

  const isQuote = mode === 'orcamento'
  const hasFlexAdjustment = cartTotals.discount > 0
  const hasAboveTableAdjustment = cartTotals.discount < 0

  return (
    <>
      <Layout>
        <div className="w-full min-w-0 space-y-4 animate-in fade-in duration-500 sm:space-y-5">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
            <div className="flex min-w-0 flex-col gap-2 sm:flex-row sm:items-center">
              <div className="grid grid-cols-2 rounded-lg border border-border/40 bg-background/60 p-1 sm:w-[220px]">
                <Button
                  type="button"
                  variant={!isQuote ? 'secondary' : 'ghost'}
                  className="h-8 gap-2 rounded-md"
                  onClick={() => setMode('pdv')}
                >
                  <ShoppingCart className="h-4 w-4" />
                  Venda
                </Button>
                <Button
                  type="button"
                  variant={isQuote ? 'secondary' : 'ghost'}
                  className="h-8 gap-2 rounded-md"
                  onClick={() => setMode('orcamento')}
                >
                  <FileText className="h-4 w-4" />
                  Cotado
                </Button>
              </div>
            </div>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5 xl:min-w-[640px] xl:max-w-[820px] 2xl:min-w-[780px] 2xl:max-w-[900px]">
              <div className="rounded-xl border border-border/40 bg-card/80 px-3 py-2">
                <div className="text-xs text-muted-foreground">{isQuote ? 'Total estimado' : 'Total'}</div>
                <div className="font-semibold">{formatBusinessCurrency(cartTotals.total)}</div>
              </div>
              <div className="rounded-xl border border-border/40 bg-card/80 px-3 py-2">
                <div className="text-xs text-muted-foreground">{isQuote ? 'Comissão estimada' : 'Comissão'}</div>
                <div className="font-semibold text-primary">{formatBusinessCurrency(cartTotals.commission)}</div>
              </div>
              <div className="rounded-xl border border-border/40 bg-card/80 px-3 py-2">
                <div className="text-xs text-muted-foreground">{isQuote ? 'Validade' : 'Itens'}</div>
                <div className="font-semibold">{isQuote ? quoteValidity : cartTotals.items}</div>
              </div>
              <Button
                type="button"
                variant="secondary"
                className={cn(
                  'h-auto min-h-[58px] flex-col items-start justify-center gap-1 rounded-xl border px-3 py-2 text-left',
                  hasFlexAdjustment
                    ? 'border-sky-400/45 bg-sky-400/15 text-sky-100 hover:bg-sky-400/20'
                    : 'border-sky-400/20 bg-sky-400/10 text-sky-100 hover:bg-sky-400/15',
                )}
                disabled={cartTotals.flexAvailableForSale <= 0}
                onClick={hasFlexAdjustment ? clearCartDiscounts : applyFlexToCart}
              >
                <span className="flex items-center gap-1.5 text-xs font-normal text-sky-200">
                  <Wallet className="h-4 w-4" />
                  {hasFlexAdjustment ? 'Flex aplicado' : 'Flex liberado'}
                </span>
                <span className="font-semibold">{formatBusinessCurrency(cartTotals.flexAvailableForSale)}</span>
              </Button>
              <Button
                type="button"
                variant="outline"
                className={cn(
                  'h-auto min-h-[58px] flex-col items-start justify-center gap-1 rounded-xl border px-3 py-2 text-left',
                  hasAboveTableAdjustment
                    ? 'border-amber-400/50 bg-amber-400/15 text-amber-100 hover:bg-amber-400/20'
                    : 'border-amber-400/30 bg-amber-400/10 text-amber-100 hover:bg-amber-400/15',
                )}
                disabled={cartTotals.aboveTableAllowance <= 0}
                onClick={hasAboveTableAdjustment ? clearCartDiscounts : applyAboveTableToCart}
              >
                <span className="flex items-center gap-1.5 text-xs font-normal text-amber-200">
                  <Percent className="h-4 w-4" />
                  {hasAboveTableAdjustment ? 'Tabela aplicada' : 'Acima da tabela'}
                </span>
                <span className="font-semibold">+{formatBusinessCurrency(cartTotals.aboveTableAllowance)}</span>
              </Button>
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
                        placeholder="Buscar cliente, CPF/CNPJ, produto, SKU, marca ou fornecedor"
                        className="h-11 bg-background/70 pl-9"
                      />
                      {filteredCustomers.length > 0 && (
                        <div className="absolute left-0 right-0 top-[calc(100%+8px)] z-50 overflow-hidden rounded-xl border border-border/50 bg-popover shadow-2xl shadow-background/40">
                          <div className="border-b border-border/40 px-3 py-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                            Clientes encontrados
                          </div>
                          <div className="max-h-[320px] space-y-1 overflow-y-auto p-2">
                            {filteredCustomers.slice(0, 4).map((customer) => (
                              <button
                                key={customer.id}
                                type="button"
                                className={cn(
                                  'flex w-full items-center justify-between gap-3 rounded-lg border p-3 text-left transition-colors hover:border-primary/45 hover:bg-primary/10',
                                  customer.id === activeCustomerContext.id
                                    ? 'border-primary/40 bg-primary/10'
                                    : 'border-border/35 bg-card/90',
                                )}
                                onClick={() => selectCustomerForSale(customer.id)}
                              >
                                <div className="min-w-0">
                                  <div className="truncate text-sm font-semibold">{customer.name}</div>
                                  <div className="mt-1 text-xs text-muted-foreground">{customer.document} • {customer.type}</div>
                                </div>
                                <Badge variant="outline" className={cn('shrink-0 rounded-md text-[10px]', getCustomerStatusClass(customer.status))}>
                                  {customer.status}
                                </Badge>
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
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

                  <div className="mt-3 rounded-xl border border-border/40 bg-background/55 p-3">
                    <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                      <div className="flex min-w-0 items-start gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/15 text-primary">
                          <UserCheck className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="truncate text-sm font-semibold">{activeCustomerContext.name}</div>
                          <div className="mt-1 text-xs text-muted-foreground">
                            {activeCustomerContext.document} • {activeCustomerContext.type} • {activeCustomerContext.priceTable}
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-2 md:justify-end">
                        <Badge variant="outline" className={cn('rounded-md', getCustomerStatusClass(activeCustomerContext.status))}>
                          {activeCustomerContext.status}
                        </Badge>
                        <Badge variant="secondary" className="rounded-md">
                          {activeCustomerContext.city}
                        </Badge>
                        <Button
                          type="button"
                          variant="outline"
                          className="h-8 gap-1.5 rounded-md px-3 text-xs"
                          onClick={() => setCustomerDetailsOpen(true)}
                        >
                          <Eye className="h-4 w-4" />
                          Detalhes
                        </Button>
                      </div>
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
                    const canSell = product.type === 'servico' || available > 0 || supplierWaitingProductIds.includes(product.id)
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
                          <CardContent className="flex flex-1 flex-col gap-3 p-3.5">
                            <div className="min-w-0">
                              <div className="line-clamp-2 min-h-[2.5rem] font-semibold leading-5">{product.name}</div>
                            </div>

                            <div className="grid grid-cols-2 gap-2 text-sm">
                              <div className="min-h-[58px] rounded-lg bg-background/55 p-2.5">
                                <div className="text-xs text-muted-foreground">Preço</div>
                                <div className="mt-1 font-semibold">{formatBusinessCurrency(price)}</div>
                              </div>
                              <div className="min-h-[58px] rounded-lg bg-background/55 p-2.5">
                                <div className="text-xs text-muted-foreground">Estoque</div>
                                <div className={cn('mt-1 font-semibold', available <= 0 && product.type === 'produto' ? 'text-rose-300' : available <= 10 && product.type === 'produto' ? 'text-amber-300' : 'text-emerald-300')}>
                                  {product.type === 'servico' ? 'Agenda' : available}
                                </div>
                              </div>
                              <div className="min-h-[58px] rounded-lg bg-background/55 p-2.5">
                                <div className="text-xs text-muted-foreground">Margem</div>
                                <div className="mt-1 font-semibold text-emerald-300">{margin.toFixed(1)}%</div>
                              </div>
                              <div className="min-h-[58px] rounded-lg bg-background/55 p-2.5">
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
                                <div className="text-xs text-muted-foreground">{isQuote ? 'Na cotação' : 'No carrinho'}</div>
                                <div className="font-semibold tabular-nums">{cartQuantity}</div>
                              </div>
                              <Button
                                size="icon"
                                className="h-8 w-8 rounded-md"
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
                  <div className="min-w-[1180px] p-2">
                    <div className={cn('grid gap-2 rounded-lg bg-background/70 px-3 py-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground', productTableGrid)}>
                      <span>Código</span>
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
                        const canSell = product.type === 'servico' || available > 0 || supplierWaitingProductIds.includes(product.id)
                        const cartQuantity = getCartQuantity(product.id)

                        return (
                          <div key={product.id} className={cn('grid items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-background/55', productTableGrid)}>
                            <span className="font-medium tabular-nums text-muted-foreground">{product.code}</span>
                            <span className="h-12 overflow-hidden rounded-lg bg-muted">
                              <img src={getProductImage(product)} alt={product.name} className="h-full w-full object-cover" loading="lazy" />
                            </span>
                            <span className="min-w-0">
                              <span className="block truncate font-medium">{product.name}</span>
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
                              <Button variant="outline" size="icon" className="h-8 w-8 rounded-md" disabled={cartQuantity <= 0} onClick={() => updateCartQuantity(product.id, cartQuantity - 1)}>
                                <Minus className="h-4 w-4" />
                              </Button>
                              <span className="w-8 text-center font-semibold tabular-nums">{cartQuantity}</span>
                              <Button size="icon" className="h-8 w-8 rounded-md" onClick={() => addProductToCart(product)}>
                                {canSell ? <Plus className="h-4 w-4" /> : <PackageX className="h-4 w-4" />}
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
                <CardContent className="space-y-3 px-4 pb-4 pt-4">
                  {cartRows.length ? (
                    <div className="space-y-2">
                      {cartRows.map((row) => (
                        <div key={row.product.id} className="rounded-xl border border-border/40 bg-background/55 p-3">
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <div className="line-clamp-2 font-medium leading-5">{row.product.name}</div>
                            </div>
                            <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0 rounded-md" onClick={() => removeCartItem(row.product.id)}>
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                          <div className="mt-3 flex items-center justify-between gap-3">
                            <div className="flex items-center gap-1">
                              <Button variant="outline" size="icon" className="h-8 w-8 rounded-md" onClick={() => updateCartQuantity(row.product.id, row.item.quantity - 1)}>
                                <Minus className="h-4 w-4" />
                              </Button>
                              <span className="w-8 text-center text-sm font-semibold tabular-nums">{row.item.quantity}</span>
                              <Button variant="outline" size="icon" className="h-8 w-8 rounded-md" onClick={() => updateCartQuantity(row.product.id, row.item.quantity + 1)}>
                                <Plus className="h-4 w-4" />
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
                      {isQuote ? 'Nenhum produto na cotação.' : 'Nenhum produto no carrinho.'}
                    </div>
                  )}

                  {isQuote && (
                    <div className="space-y-3 rounded-lg border border-border/40 bg-background/55 p-3">
                      <div className="flex items-center gap-2 text-sm font-medium">
                        <FileText className="h-4 w-4 text-primary" />
                        Dados da cotação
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
                      <span className="text-muted-foreground">{cartTotals.discount < 0 ? 'Acréscimo tabela' : 'Desconto'}</span>
                      <span className={cn('font-medium', cartTotals.discount < 0 ? 'text-amber-300' : undefined)}>
                        {cartTotals.discount < 0 ? `+${formatBusinessCurrency(Math.abs(cartTotals.discount))}` : formatBusinessCurrency(cartTotals.discount)}
                      </span>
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
                      <Button className="h-10 rounded-lg" disabled={!cartRows.length}>Salvar cotação</Button>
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
                        <Button variant="outline" className="rounded-lg" disabled={!cartRows.length} onClick={() => setMode('orcamento')}>Cotado</Button>
                        <Button variant="outline" className="rounded-lg" disabled={!cartRows.length}>Emitir</Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
          </div>
        </Layout>
        <CustomerDetailDrawer
          customer={activeCustomerContext}
          open={customerDetailsOpen}
          onOpenChange={setCustomerDetailsOpen}
        />
        <Sheet open={Boolean(stockDecisionProduct)} onOpenChange={(open) => !open && setStockDecisionProduct(null)}>
          <SheetContent side="right" className="w-full border-border/40 bg-background/95 p-4 sm:max-w-md sm:p-6">
            <SheetHeader className="text-left">
              <SheetTitle>Estoque insuficiente</SheetTitle>
              <SheetDescription>
                {stockDecisionProduct?.name} não tem saldo físico disponível para reserva imediata.
              </SheetDescription>
            </SheetHeader>
            <div className="mt-6 space-y-3">
              <Button className="h-10 w-full rounded-lg" onClick={confirmSupplierWait}>
                Vender mesmo assim (aguardar fornecedor)
              </Button>
              <Button variant="outline" className="h-10 w-full rounded-lg" onClick={() => setStockDecisionProduct(null)}>
                Cancelar item
              </Button>
            </div>
          </SheetContent>
        </Sheet>
      </>
    )
}

export default VendasBalcao
