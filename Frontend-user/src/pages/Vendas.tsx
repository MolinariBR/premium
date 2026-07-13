import { useMemo, useState } from 'react'
import { useHead } from '@unhead/react'
import {
  Banknote,
  Clock,
  Eye,
  FileText,
  MoreHorizontal,
  PackageCheck,
  Receipt,
  Search,
  ShoppingCart,
  TrendingUp,
  UserCheck,
} from 'lucide-react'
import { Area, AreaChart, Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts'

import Layout from '@/components/Layout'
import MetricCard from '@/components/MetricCard'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart'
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
import { cn } from '@/lib/utils'

const chartConfig = {
  receita: { label: 'Receita', color: 'hsl(var(--primary))' },
  pedidos: { label: 'Pedidos', color: '#38bdf8' },
  margem: { label: 'Margem', color: '#10b981' },
} satisfies ChartConfig

const statusClass: Record<SalesStatus, string> = {
  faturada: 'border-emerald-400/40 bg-emerald-400/10 text-emerald-200',
  em_separacao: 'border-sky-400/40 bg-sky-400/10 text-sky-200',
  pendente_financeiro: 'border-amber-400/40 bg-amber-400/10 text-amber-200',
  cancelada: 'border-rose-400/40 bg-rose-400/10 text-rose-200',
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
              <div className="grid gap-3 sm:grid-cols-3">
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

  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('todos')
  const [selectedSale, setSelectedSale] = useState<SaleRecord | undefined>()

  const filteredSales = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    return salesRecords.filter((sale) => {
      const matchesQuery = !normalized || [
        sale.id,
        sale.customer,
        sale.seller,
        sale.unit,
        sale.invoiceNumber,
        sale.receiptId,
      ].join(' ').toLowerCase().includes(normalized)
      const matchesStatus = status === 'todos' || sale.status === status
      return matchesQuery && matchesStatus
    })
  }, [query, status])

  const totals = useMemo(() => {
    const activeSales = salesRecords.filter((sale) => sale.status !== 'cancelada')
    const revenue = activeSales.reduce((sum, sale) => sum + sale.total, 0)
    const invoiced = activeSales.filter((sale) => sale.invoiceNumber).length
    const averageMargin = activeSales.reduce((sum, sale) => sum + sale.margin, 0) / Math.max(1, activeSales.length)

    return {
      revenue,
      count: activeSales.length,
      invoiced,
      averageMargin,
    }
  }, [])

  const channelData = useMemo(() => {
    return Object.entries(
      salesRecords.reduce<Record<string, number>>((acc, sale) => {
        if (sale.status !== 'cancelada') acc[sale.channel] = (acc[sale.channel] || 0) + sale.total
        return acc
      }, {}),
    ).map(([channel, total]) => ({ channel, total }))
  }, [])

  return (
    <Layout>
      <div className="w-full min-w-0 space-y-6 animate-in fade-in duration-500">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-muted-foreground">
              <ShoppingCart className="h-4 w-4" />
              Operação comercial
            </div>
            <h1 className="text-2xl font-semibold tracking-tight">Vendas</h1>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" className="gap-2 rounded-lg">
              <FileText className="h-4 w-4" />
              Emitir relatório
            </Button>
            <Button className="gap-2 rounded-lg">
              <ShoppingCart className="h-4 w-4" />
              Nova venda
            </Button>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <MetricCard label="Receita no período" value={formatBusinessCurrency(totals.revenue)} icon={Banknote} color="text-primary" />
          <MetricCard label="Vendas ativas" value={String(totals.count)} icon={ShoppingCart} color="text-cyan-300" />
          <MetricCard label="Notas vinculadas" value={String(totals.invoiced)} icon={FileText} color="text-emerald-300" />
          <MetricCard label="Margem média" value={`${totals.averageMargin.toFixed(1)}%`} icon={TrendingUp} color="text-amber-300" />
        </div>

        <div className="grid gap-5 xl:grid-cols-[minmax(0,1.4fr)_minmax(340px,0.8fr)]">
          <Card className="border-border/40 bg-card/80">
            <CardHeader>
              <CardTitle className="text-base">Receita e pedidos</CardTitle>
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
            </CardContent>
          </Card>

          <Card className="border-border/40 bg-card/80">
            <CardHeader>
              <CardTitle className="text-base">Canais</CardTitle>
            </CardHeader>
            <CardContent>
              <ChartContainer config={{ total: { label: 'Total', color: '#38bdf8' } }} className="h-72 w-full">
                <BarChart data={channelData} margin={{ left: 4, right: 4, top: 8, bottom: 0 }}>
                  <CartesianGrid vertical={false} strokeDasharray="3 3" />
                  <XAxis dataKey="channel" tickLine={false} axisLine={false} />
                  <YAxis tickLine={false} axisLine={false} tickFormatter={(value) => `${Number(value) / 1000}k`} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="total" fill="var(--color-total)" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ChartContainer>
            </CardContent>
          </Card>
        </div>

        <Card className="border-border/40 bg-card/80">
          <CardContent className="p-4">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
              <div className="relative min-w-0 flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Pesquisar venda, cliente, vendedor, NF-e ou recibo" className="h-10 bg-background/70 pl-9" />
              </div>
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger className="h-10 bg-background/70 lg:w-[210px]"><SelectValue /></SelectTrigger>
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
              <CardTitle className="text-base">Pipeline de vendas</CardTitle>
              <Badge variant="secondary" className="rounded-md">{filteredSales.length} registros</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <ScrollArea className="w-full">
              <div className="min-w-[1200px]">
                <div className="grid grid-cols-[140px_minmax(240px,1fr)_160px_150px_130px_130px_150px_150px_90px] gap-3 border-b border-border/40 px-3 pb-3 text-xs font-semibold uppercase text-muted-foreground">
                  <span>Venda</span>
                  <span>Cliente</span>
                  <span>Vendedor</span>
                  <span>Unidade</span>
                  <span>Valor</span>
                  <span>Margem</span>
                  <span>Documentos</span>
                  <span>Status</span>
                  <span>Ações</span>
                </div>
                <div className="divide-y divide-border/40">
                  {filteredSales.map((sale) => (
                    <div key={sale.id} className="grid grid-cols-[140px_minmax(240px,1fr)_160px_150px_130px_130px_150px_150px_90px] gap-3 px-3 py-3 text-sm">
                      <span>
                        <span className="block font-medium">{sale.id}</span>
                        <span className="text-xs text-muted-foreground">{sale.issuedAt} • {sale.channel}</span>
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate font-medium">{sale.customer}</span>
                        <span className="text-xs text-muted-foreground">{sale.items} item(ns)</span>
                      </span>
                      <span className="truncate text-muted-foreground">{sale.seller}</span>
                      <span className="truncate">{sale.unit}</span>
                      <span className="font-semibold">{formatBusinessCurrency(sale.total)}</span>
                      <span className={cn('font-semibold', sale.margin >= 28 ? 'text-emerald-300' : sale.margin > 0 ? 'text-amber-300' : 'text-muted-foreground')}>{sale.margin.toFixed(1)}%</span>
                      <span className="text-xs text-muted-foreground">
                        {sale.invoiceNumber ? `NF-e ${sale.invoiceNumber}` : 'Sem NF-e'}
                        <br />
                        {sale.receiptId || 'Sem recibo'}
                      </span>
                      <span>
                        <Badge variant="outline" className={cn('rounded-md', statusClass[sale.status])}>{salesStatusLabels[sale.status]}</Badge>
                      </span>
                      <span>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Ações</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onSelect={() => setSelectedSale(sale)}><Eye className="h-4 w-4" /> Ver detalhes</DropdownMenuItem>
                            <DropdownMenuItem><FileText className="h-4 w-4" /> Abrir NF-e</DropdownMenuItem>
                            <DropdownMenuItem><Receipt className="h-4 w-4" /> Ver recibo</DropdownMenuItem>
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

        <div className="grid gap-4 md:grid-cols-3">
          {[
            ['Separação', '2 vendas aguardam separação de estoque', PackageCheck],
            ['Financeiro', '2 vendas dependem de recibo ou conciliação', Banknote],
            ['Equipe', '5 vendedores com movimentação no período', UserCheck],
          ].map(([title, description, Icon]) => (
            <Card key={title as string} className="border-border/40 bg-card/70">
              <CardContent className="p-4">
                <Icon className="h-5 w-5 text-primary" />
                <div className="mt-3 font-semibold">{title as string}</div>
                <div className="mt-1 text-sm text-muted-foreground">{description as string}</div>
              </CardContent>
            </Card>
          ))}
        </div>
        <SaleDetailDrawer sale={selectedSale} onClose={(open) => !open && setSelectedSale(undefined)} />
      </div>
    </Layout>
  )
}

export default Vendas
