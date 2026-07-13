import { useMemo, useState } from 'react'
import { useHead } from '@unhead/react'
import {
  ArrowDownLeft,
  ArrowUpRight,
  Banknote,
  CalendarClock,
  CheckCircle2,
  Clock,
  Eye,
  Landmark,
  MoreHorizontal,
  Paperclip,
  Receipt,
  Search,
  Wallet,
} from 'lucide-react'
import { Bar, BarChart, CartesianGrid, Line, LineChart, XAxis, YAxis } from 'recharts'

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
  cashFlowTrend,
  formatBusinessCurrency,
  transactions,
  transactionStatusLabels,
  type TransactionStatus,
  type TransactionType,
  type TransactionRecord,
} from '@/data/business-operations'
import { cn } from '@/lib/utils'

const flowConfig = {
  entradas: { label: 'Entradas', color: '#10b981' },
  saidas: { label: 'Saídas', color: '#f43f5e' },
  saldo: { label: 'Saldo', color: 'hsl(var(--primary))' },
} satisfies ChartConfig

const statusClass: Record<TransactionStatus, string> = {
  conciliada: 'border-emerald-400/40 bg-emerald-400/10 text-emerald-200',
  pendente: 'border-amber-400/40 bg-amber-400/10 text-amber-200',
  atrasada: 'border-rose-400/40 bg-rose-400/10 text-rose-200',
  agendada: 'border-sky-400/40 bg-sky-400/10 text-sky-200',
}

const typeClass: Record<TransactionType, string> = {
  entrada: 'text-emerald-300',
  saida: 'text-rose-300',
}

function TransactionDetailDrawer({
  transaction,
  onClose,
}: {
  transaction?: TransactionRecord
  onClose: (open: boolean) => void
}) {
  return (
    <Sheet open={Boolean(transaction)} onOpenChange={onClose}>
      <SheetContent className="w-full overflow-y-auto border-border bg-background p-0 sm:max-w-3xl">
        {transaction && (
          <>
            <div className="border-b border-border/40 bg-card/80 px-6 py-5">
              <SheetHeader>
                <div className="flex flex-wrap items-center gap-2 pr-8">
                  <SheetTitle>{transaction.id}</SheetTitle>
                  <Badge variant="outline" className={cn('rounded-md', statusClass[transaction.status])}>{transactionStatusLabels[transaction.status]}</Badge>
                  <Badge variant="secondary" className="rounded-md capitalize">{transaction.type}</Badge>
                </div>
                <SheetDescription>{transaction.description}</SheetDescription>
              </SheetHeader>
            </div>

            <div className="space-y-5 p-6">
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-lg border border-border/40 bg-card/80 p-4">
                  <div className="text-xs text-muted-foreground">Valor</div>
                  <div className={cn('mt-1 text-xl font-semibold', typeClass[transaction.type])}>{transaction.type === 'saida' ? '-' : '+'}{formatBusinessCurrency(transaction.value)}</div>
                </div>
                <div className="rounded-lg border border-border/40 bg-card/80 p-4">
                  <div className="text-xs text-muted-foreground">Vencimento</div>
                  <div className="mt-1 text-xl font-semibold">{transaction.dueDate}</div>
                </div>
                <div className="rounded-lg border border-border/40 bg-card/80 p-4">
                  <div className="text-xs text-muted-foreground">Baixa</div>
                  <div className="mt-1 text-xl font-semibold">{transaction.paidAt || 'Pendente'}</div>
                </div>
              </div>

              <Card className="border-border/40 bg-card/80">
                <CardHeader><CardTitle className="text-base">Classificação financeira</CardTitle></CardHeader>
                <CardContent className="grid gap-3 sm:grid-cols-2">
                  {[
                    ['Contraparte', transaction.counterparty],
                    ['Conta', transaction.account],
                    ['Categoria', transaction.category],
                    ['Centro de custo', transaction.costCenter],
                    ['Responsável', transaction.owner],
                    ['Documento', transaction.relatedDocument || 'Sem documento vinculado'],
                  ].map(([label, value]) => (
                    <div key={label} className="rounded-lg bg-background/55 p-3">
                      <div className="text-xs text-muted-foreground">{label}</div>
                      <div className="mt-1 font-medium">{value}</div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <div className="grid gap-5 lg:grid-cols-[1fr_0.8fr]">
                <Card className="border-border/40 bg-card/80">
                  <CardHeader><CardTitle className="text-base">Conciliação</CardTitle></CardHeader>
                  <CardContent className="space-y-3">
                    <div className="rounded-lg bg-background/55 p-3">
                      <div className="flex items-center gap-2 text-xs text-muted-foreground"><CheckCircle2 className="h-3.5 w-3.5" /> Método</div>
                      <div className="mt-1 font-medium">{transaction.reconciliation.method}</div>
                    </div>
                    <div className="rounded-lg bg-background/55 p-3">
                      <div className="text-xs text-muted-foreground">Referência bancária</div>
                      <div className="mt-1 font-medium">{transaction.reconciliation.bankReference || 'Ainda não informada'}</div>
                    </div>
                    <div className="rounded-lg bg-background/55 p-3 text-sm text-muted-foreground">{transaction.reconciliation.matchedBy}</div>
                  </CardContent>
                </Card>

                <Card className="border-border/40 bg-card/80">
                  <CardHeader><CardTitle className="text-base">Ações rápidas</CardTitle></CardHeader>
                  <CardContent className="space-y-2">
                    <Button variant="outline" className="w-full justify-start rounded-lg"><Paperclip className="h-4 w-4" /> Anexar comprovante</Button>
                    <Button variant="outline" className="w-full justify-start rounded-lg"><Receipt className="h-4 w-4" /> Emitir recibo</Button>
                    <Button className="w-full justify-start rounded-lg"><CheckCircle2 className="h-4 w-4" /> Conciliar lançamento</Button>
                  </CardContent>
                </Card>
              </div>

              <Card className="border-border/40 bg-card/80">
                <CardHeader><CardTitle className="text-base">Histórico</CardTitle></CardHeader>
                <CardContent className="space-y-3">
                  {transaction.timeline.map((event) => (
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
                <Button variant="outline" className="rounded-lg">Editar lançamento</Button>
                <Button variant="outline" className="rounded-lg">Duplicar</Button>
                <Button className="rounded-lg">Salvar revisão</Button>
              </div>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}

function Transacoes() {
  useHead({ title: 'Transações Financeiras - Frontend Grupo Empresarial' })

  const [query, setQuery] = useState('')
  const [type, setType] = useState('todos')
  const [status, setStatus] = useState('todos')
  const [selectedTransaction, setSelectedTransaction] = useState<TransactionRecord | undefined>()

  const filteredTransactions = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    return transactions.filter((transaction) => {
      const matchesQuery = !normalized || [
        transaction.id,
        transaction.description,
        transaction.category,
        transaction.account,
        transaction.relatedDocument,
        transaction.owner,
      ].join(' ').toLowerCase().includes(normalized)
      const matchesType = type === 'todos' || transaction.type === type
      const matchesStatus = status === 'todos' || transaction.status === status
      return matchesQuery && matchesType && matchesStatus
    })
  }, [query, status, type])

  const totals = useMemo(() => {
    const entradas = transactions.filter((item) => item.type === 'entrada').reduce((sum, item) => sum + item.value, 0)
    const saidas = transactions.filter((item) => item.type === 'saida').reduce((sum, item) => sum + item.value, 0)
    const pendentes = transactions.filter((item) => item.status === 'pendente' || item.status === 'agendada').reduce((sum, item) => sum + item.value, 0)
    const atrasadas = transactions.filter((item) => item.status === 'atrasada').length
    return { entradas, saidas, saldo: entradas - saidas, pendentes, atrasadas }
  }, [])

  const categoryData = useMemo(() => {
    return Object.entries(
      transactions.reduce<Record<string, { categoria: string; entrada: number; saida: number }>>((acc, transaction) => {
        acc[transaction.category] ||= { categoria: transaction.category, entrada: 0, saida: 0 }
        acc[transaction.category][transaction.type] += transaction.value
        return acc
      }, {}),
    ).map(([, value]) => value)
  }, [])

  return (
    <Layout>
      <div className="w-full min-w-0 space-y-6 animate-in fade-in duration-500">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-muted-foreground">
              <Wallet className="h-4 w-4" />
              Financeiro
            </div>
            <h1 className="text-2xl font-semibold tracking-tight">Transações</h1>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" className="gap-2 rounded-lg">
              <CalendarClock className="h-4 w-4" />
              Agendar
            </Button>
            <Button className="gap-2 rounded-lg">
              <Banknote className="h-4 w-4" />
              Nova transação
            </Button>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <MetricCard label="Entradas" value={formatBusinessCurrency(totals.entradas)} icon={ArrowDownLeft} color="text-emerald-300" />
          <MetricCard label="Saídas" value={formatBusinessCurrency(totals.saidas)} icon={ArrowUpRight} color="text-rose-300" />
          <MetricCard label="Saldo previsto" value={formatBusinessCurrency(totals.saldo)} icon={Wallet} color={totals.saldo >= 0 ? 'text-primary' : 'text-rose-300'} />
          <MetricCard label="Atrasadas" value={String(totals.atrasadas)} icon={Receipt} color="text-amber-300" />
        </div>

        <div className="grid gap-5 xl:grid-cols-[minmax(0,1.3fr)_minmax(360px,0.9fr)]">
          <Card className="border-border/40 bg-card/80">
            <CardHeader>
              <CardTitle className="text-base">Fluxo de caixa</CardTitle>
            </CardHeader>
            <CardContent>
              <ChartContainer config={flowConfig} className="h-72 w-full">
                <LineChart data={cashFlowTrend} margin={{ left: 8, right: 8, top: 8, bottom: 0 }}>
                  <CartesianGrid vertical={false} strokeDasharray="3 3" />
                  <XAxis dataKey="day" tickLine={false} axisLine={false} />
                  <YAxis tickLine={false} axisLine={false} tickFormatter={(value) => `${Number(value) / 1000}k`} />
                  <ChartTooltip content={<ChartTooltipContent indicator="line" />} />
                  <Line dataKey="entradas" stroke="var(--color-entradas)" strokeWidth={2} dot={false} />
                  <Line dataKey="saidas" stroke="var(--color-saidas)" strokeWidth={2} dot={false} />
                  <Line dataKey="saldo" stroke="var(--color-saldo)" strokeWidth={2} dot={false} />
                </LineChart>
              </ChartContainer>
            </CardContent>
          </Card>

          <Card className="border-border/40 bg-card/80">
            <CardHeader>
              <CardTitle className="text-base">Categorias</CardTitle>
            </CardHeader>
            <CardContent>
              <ChartContainer config={{ entrada: { label: 'Entrada', color: '#10b981' }, saida: { label: 'Saída', color: '#f43f5e' } }} className="h-72 w-full">
                <BarChart data={categoryData} margin={{ left: 4, right: 4, top: 8, bottom: 0 }}>
                  <CartesianGrid vertical={false} strokeDasharray="3 3" />
                  <XAxis dataKey="categoria" tickLine={false} axisLine={false} />
                  <YAxis tickLine={false} axisLine={false} tickFormatter={(value) => `${Number(value) / 1000}k`} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="entrada" fill="var(--color-entrada)" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="saida" fill="var(--color-saida)" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ChartContainer>
            </CardContent>
          </Card>
        </div>

        <Card className="border-border/40 bg-card/80">
          <CardContent className="p-4">
            <div className="flex flex-col gap-3 xl:flex-row xl:items-center">
              <div className="relative min-w-0 flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Pesquisar transação, documento, conta, categoria ou responsável" className="h-10 bg-background/70 pl-9" />
              </div>
              <Select value={type} onValueChange={setType}>
                <SelectTrigger className="h-10 bg-background/70 xl:w-[160px]"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="todos">Todos</SelectItem>
                  <SelectItem value="entrada">Entradas</SelectItem>
                  <SelectItem value="saida">Saídas</SelectItem>
                </SelectContent>
              </Select>
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger className="h-10 bg-background/70 xl:w-[190px]"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="todos">Todos os status</SelectItem>
                  {Object.entries(transactionStatusLabels).map(([value, label]) => <SelectItem key={value} value={value}>{label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/40 bg-card/80">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between gap-3">
              <CardTitle className="text-base">Livro financeiro</CardTitle>
              <Badge variant="secondary" className="rounded-md">{filteredTransactions.length} lançamentos</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <ScrollArea className="w-full">
              <div className="min-w-[1210px]">
                <div className="grid grid-cols-[150px_minmax(280px,1fr)_130px_160px_150px_140px_150px_140px_90px] gap-3 border-b border-border/40 px-3 pb-3 text-xs font-semibold uppercase text-muted-foreground">
                  <span>ID</span>
                  <span>Descrição</span>
                  <span>Tipo</span>
                  <span>Categoria</span>
                  <span>Conta</span>
                  <span>Vencimento</span>
                  <span>Valor</span>
                  <span>Status</span>
                  <span>Ações</span>
                </div>
                <div className="divide-y divide-border/40">
                  {filteredTransactions.map((transaction) => (
                    <div key={transaction.id} className="grid grid-cols-[150px_minmax(280px,1fr)_130px_160px_150px_140px_150px_140px_90px] gap-3 px-3 py-3 text-sm">
                      <span className="font-medium">{transaction.id}</span>
                      <span className="min-w-0">
                        <span className="block truncate font-medium">{transaction.description}</span>
                        <span className="text-xs text-muted-foreground">{transaction.relatedDocument || 'Sem documento'} • {transaction.owner}</span>
                      </span>
                      <span className={cn('font-semibold capitalize', typeClass[transaction.type])}>{transaction.type}</span>
                      <span className="truncate text-muted-foreground">{transaction.category}</span>
                      <span className="truncate">{transaction.account}</span>
                      <span className="text-muted-foreground">{transaction.dueDate}</span>
                      <span className={cn('font-semibold', typeClass[transaction.type])}>{transaction.type === 'saida' ? '-' : '+'}{formatBusinessCurrency(transaction.value)}</span>
                      <span>
                        <Badge variant="outline" className={cn('rounded-md', statusClass[transaction.status])}>{transactionStatusLabels[transaction.status]}</Badge>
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
                            <DropdownMenuItem onSelect={() => setSelectedTransaction(transaction)}><Eye className="h-4 w-4" /> Ver detalhes</DropdownMenuItem>
                            <DropdownMenuItem><CheckCircle2 className="h-4 w-4" /> Conciliar</DropdownMenuItem>
                            <DropdownMenuItem><Paperclip className="h-4 w-4" /> Anexar comprovante</DropdownMenuItem>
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
            ['Contas conectadas', 'Banco do Brasil, Itaú Empresas, Caixa Matriz', Landmark],
            ['Valor pendente', formatBusinessCurrency(totals.pendentes), CalendarClock],
            ['Conciliação', '5 lançamentos conciliados automaticamente', Receipt],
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
        <TransactionDetailDrawer transaction={selectedTransaction} onClose={(open) => !open && setSelectedTransaction(undefined)} />
      </div>
    </Layout>
  )
}

export default Transacoes
