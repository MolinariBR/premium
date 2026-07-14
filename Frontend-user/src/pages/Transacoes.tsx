import { useEffect, useMemo, useState } from 'react'
import { useHead } from '@unhead/react'
import {
  AlertTriangle,
  ArrowDownLeft,
  ArrowUpRight,
  Banknote,
  Building2,
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Clock,
  Download,
  Eye,
  FileText,
  Landmark,
  LayoutGrid,
  Maximize2,
  Minimize2,
  MoreHorizontal,
  Paperclip,
  Receipt,
  Search,
  Sparkles,
  Table2,
  TrendingUp,
} from 'lucide-react'
import { Bar, CartesianGrid, ComposedChart, Line, XAxis, YAxis } from 'recharts'

import Layout from '@/components/Layout'
import MetricCard from '@/components/MetricCard'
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
  transactions,
  transactionStatusLabels,
  type TransactionRecord,
  type TransactionStatus,
  type TransactionType,
} from '@/data/business-operations'
import { cn } from '@/lib/utils'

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

const transactionMethodLabels: Record<string, string> = {
  boleto: 'Boleto',
  pix: 'Pix',
  ted: 'Transferência',
  cartao: 'Cartão',
  arquivo_remessa: 'Arquivo remessa',
  cheque: 'Depósito / cheque',
  debito_automatico: 'Débito automático',
}

const flowConfig = {
  entradas: { label: 'Entradas', color: '#22c55e' },
  saidas: { label: 'Saídas', color: '#fb7185' },
  saldo: { label: 'Saldo', color: '#38bdf8' },
} satisfies ChartConfig

const TABLE_PAGE_SIZE = 8
const CARD_PAGE_SIZE = 6
const transactionTableGrid = 'grid-cols-[132px_minmax(190px,1.2fr)_minmax(170px,1fr)_200px_112px_116px_132px_126px_104px_72px]'

type ViewMode = 'table' | 'cards'

function signedCurrency(transaction: TransactionRecord, field: 'netValue' | 'transactionValue' = 'netValue') {
  return `${transaction.type === 'saida' ? '-' : '+'}${formatBusinessCurrency(transaction[field])}`
}

function transactionMethodLabel(transaction: TransactionRecord) {
  return transactionMethodLabels[transaction.reconciliation.method] || transaction.reconciliation.method
}

function parseBrazilianDate(value: string) {
  const [day, month, year] = value.split('/').map(Number)
  return new Date(year, month - 1, day)
}

function toDateInputValue(value: string) {
  const [day, month, year] = value.split('/')
  return `${year}-${month}-${day}`
}

function normalizeSearchTerm(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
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

function buildTransactionSearchText(transaction: TransactionRecord) {
  return normalizeSearchTerm([
    transaction.id,
    transaction.nature,
    transaction.description,
    transaction.invoiceNumber,
    transaction.company,
    transaction.counterparty,
    transaction.bankAccount,
    transaction.account,
    transaction.category,
    transaction.reconciliation.method,
    transactionMethodLabel(transaction),
    transaction.uniqueNumber,
    transaction.resultCenter,
    transaction.operationType,
    transaction.origin,
    transaction.relatedDocument,
    transaction.owner,
    transaction.unit,
  ].filter(Boolean).join(' '))
}

function matchesNaturalTransactionQuery(transaction: TransactionRecord, query: string) {
  const normalized = normalizeSearchTerm(query.trim())
  if (!normalized) return true

  const searchText = buildTransactionSearchText(transaction)
  const conditions: boolean[] = []
  let residual = ` ${normalized} `

  const removeTerms = (patterns: RegExp[]) => {
    patterns.forEach((pattern) => {
      residual = residual.replace(pattern, ' ')
    })
  }

  if (/\b(despesa|despesas|pagamento|pagamentos|saida|saidas|pagar|contas a pagar)\b/.test(normalized)) {
    conditions.push(transaction.type === 'saida')
    removeTerms([/\b(despesa|despesas|pagamento|pagamentos|saida|saidas|pagar|contas a pagar)\b/g])
  }

  if (/\b(receita|receitas|recebimento|recebimentos|entrada|entradas|receber|contas a receber)\b/.test(normalized)) {
    conditions.push(transaction.type === 'entrada')
    removeTerms([/\b(receita|receitas|recebimento|recebimentos|entrada|entradas|receber|contas a receber)\b/g])
  }

  if (/\b(fornecedor|fornecedores)\b/.test(normalized)) {
    conditions.push(transaction.type === 'saida' || /fornecedor|compra|compras|tribut|fiscal/i.test(transaction.nature + transaction.category + transaction.operationType))
    removeTerms([/\b(fornecedor|fornecedores)\b/g])
  }

  if (/\b(cliente|clientes)\b/.test(normalized)) {
    conditions.push(transaction.type === 'entrada')
    removeTerms([/\b(cliente|clientes)\b/g])
  }

  if (/\b(pendente|pendentes)\b/.test(normalized)) {
    conditions.push(transaction.status === 'pendente')
    removeTerms([/\b(pendente|pendentes)\b/g])
  }

  if (/\b(atrasada|atrasadas|atrasado|atrasados|vencida|vencidas|vencido|vencidos)\b/.test(normalized)) {
    conditions.push(transaction.status === 'atrasada')
    removeTerms([/\b(atrasada|atrasadas|atrasado|atrasados|vencida|vencidas|vencido|vencidos)\b/g])
  }

  if (/\b(conciliada|conciliadas|conciliado|conciliados)\b/.test(normalized)) {
    conditions.push(transaction.status === 'conciliada')
    removeTerms([/\b(conciliada|conciliadas|conciliado|conciliados)\b/g])
  }

  if (/\b(agendada|agendadas|agendado|agendados)\b/.test(normalized)) {
    conditions.push(transaction.status === 'agendada')
    removeTerms([/\b(agendada|agendadas|agendado|agendados)\b/g])
  }

  if (/\b(este mes|esse mes|neste mes|mes atual|no mes)\b/.test(normalized)) {
    const dueDate = parseBrazilianDate(transaction.dueDate)
    conditions.push(dueDate.getMonth() === 6 && dueDate.getFullYear() === 2026)
    removeTerms([/\b(este mes|esse mes|neste mes|mes atual|no mes)\b/g])
  }

  if (/\b(esta semana|semana atual)\b/.test(normalized)) {
    const dueDate = parseBrazilianDate(transaction.dueDate)
    conditions.push(dueDate >= new Date(2026, 6, 14) && dueDate <= new Date(2026, 6, 20))
    removeTerms([/\b(esta semana|semana atual)\b/g])
  }

  Object.entries(transactionMethodLabels).forEach(([method, label]) => {
    const methodTerm = normalizeSearchTerm(label)
    if (normalized.includes(method.replace('_', ' ')) || normalized.includes(methodTerm)) {
      conditions.push(transaction.reconciliation.method === method)
      removeTerms([new RegExp(`\\b${method.replace('_', ' ')}\\b`, 'g'), new RegExp(`\\b${methodTerm}\\b`, 'g')])
    }
  })

  const amountFilter = parseNaturalAmount(normalized)
  if (amountFilter) {
    conditions.push(amountFilter.operator === 'gte' ? transaction.netValue >= amountFilter.amount : transaction.netValue <= amountFilter.amount)
    removeTerms([/(?:acima de|maior que|mais de|>=|a partir de|abaixo de|menor que|menos de|<=|ate)\s*(?:r\$)?\s*[\d.,]+\s*(mil|k)?/g])
  }

  const residualTerms = residual
    .replace(/[^\w\s-]/g, ' ')
    .split(/\s+/)
    .map((term) => term.trim())
    .filter((term) => term.length > 2 && !['com', 'por', 'dos', 'das', 'para', 'esse', 'essa'].includes(term))

  const matchesResidual = residualTerms.every((term) => searchText.includes(term))
  return conditions.every(Boolean) && matchesResidual
}

function DetailField({ label, value }: { label: string; value: string | number | undefined }) {
  return (
    <div className="rounded-lg border border-border/40 bg-background/55 p-3">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="mt-1 break-words font-medium">{value || 'Não informado'}</div>
    </div>
  )
}

function TransactionCard({
  transaction,
  onDetails,
}: {
  transaction: TransactionRecord
  onDetails: (transaction: TransactionRecord) => void
}) {
  const isLate = transaction.status === 'atrasada'
  const isPending = transaction.status === 'pendente' || transaction.status === 'agendada'

  return (
    <Card className={cn('border-border/40 bg-card/80 transition-colors hover:bg-card', isLate && 'border-rose-400/30', isPending && 'border-amber-400/25')}>
      <CardContent className="p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="outline" className={cn('rounded-md', statusClass[transaction.status])}>
                {transactionStatusLabels[transaction.status]}
              </Badge>
              <Badge variant="secondary" className="rounded-md">{transaction.unit}</Badge>
            </div>
            <h3 className="mt-3 truncate font-semibold">{transaction.nature}</h3>
            <p className="mt-1 truncate text-sm text-muted-foreground">{transaction.company}</p>
          </div>
          <div className="text-right">
            <div className={cn('text-lg font-semibold', typeClass[transaction.type])}>{signedCurrency(transaction)}</div>
            <div className="mt-1 text-xs text-muted-foreground">{transactionMethodLabel(transaction)}</div>
          </div>
        </div>

        <div className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
          <div className="rounded-lg bg-background/55 p-3">
            <div className="text-xs text-muted-foreground">Vencimento</div>
            <div className="mt-1 font-medium">{transaction.dueDate}</div>
          </div>
          <div className="rounded-lg bg-background/55 p-3">
            <div className="text-xs text-muted-foreground">Conta bancária</div>
            <div className="mt-1 truncate font-medium">{transaction.bankAccount}</div>
          </div>
          <div className="rounded-lg bg-background/55 p-3">
            <div className="text-xs text-muted-foreground">Nota</div>
            <div className="mt-1 truncate font-medium">{transaction.invoiceNumber}</div>
          </div>
          <div className="rounded-lg bg-background/55 p-3">
            <div className="text-xs text-muted-foreground">Juros / multa</div>
            <div className="mt-1 font-medium">{formatBusinessCurrency(transaction.interestValue + transaction.fineValue)}</div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap justify-between gap-2">
          <Button variant="outline" size="sm" className="rounded-lg">
            {transaction.type === 'saida' ? 'Agendar pagamento' : 'Cobrar cliente'}
          </Button>
          <Button size="sm" className="rounded-lg" onClick={() => onDetails(transaction)}>
            <Eye className="h-4 w-4" />
            Ver detalhes
          </Button>
        </div>
      </CardContent>
    </Card>
  )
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
                  <Badge variant="outline" className={cn('rounded-md', statusClass[transaction.status])}>
                    {transactionStatusLabels[transaction.status]}
                  </Badge>
                  <Badge variant="secondary" className="rounded-md">{transaction.unit}</Badge>
                  <Badge variant="secondary" className="rounded-md">{transactionMethodLabel(transaction)}</Badge>
                </div>
                <SheetDescription>{transaction.nature} · {transaction.company}</SheetDescription>
              </SheetHeader>
            </div>

            <div className="space-y-5 p-6">
              <div className="grid gap-3 sm:grid-cols-4">
                <div className="rounded-lg border border-border/40 bg-card/80 p-4">
                  <div className="text-xs text-muted-foreground">Valor transação</div>
                  <div className={cn('mt-1 text-lg font-semibold', typeClass[transaction.type])}>{signedCurrency(transaction, 'transactionValue')}</div>
                </div>
                <div className="rounded-lg border border-border/40 bg-card/80 p-4">
                  <div className="text-xs text-muted-foreground">Valor líquido</div>
                  <div className={cn('mt-1 text-lg font-semibold', typeClass[transaction.type])}>{signedCurrency(transaction)}</div>
                </div>
                <div className="rounded-lg border border-border/40 bg-card/80 p-4">
                  <div className="text-xs text-muted-foreground">Vencimento</div>
                  <div className="mt-1 text-lg font-semibold">{transaction.dueDate}</div>
                </div>
                <div className="rounded-lg border border-border/40 bg-card/80 p-4">
                  <div className="text-xs text-muted-foreground">Baixa</div>
                  <div className="mt-1 text-lg font-semibold">{transaction.paidAt || 'Pendente'}</div>
                </div>
              </div>

              <Card className="border-border/40 bg-card/80">
                <CardHeader><CardTitle className="text-base">Identificação</CardTitle></CardHeader>
                <CardContent className="grid gap-3 sm:grid-cols-2">
                  <DetailField label="ID da transação" value={transaction.id} />
                  <DetailField label="N° Único" value={transaction.uniqueNumber} />
                  <DetailField label="Natureza" value={transaction.nature} />
                  <DetailField label="N° da nota" value={transaction.invoiceNumber} />
                  <DetailField label="Empresa" value={transaction.company} />
                  <DetailField label="Origem" value={transaction.origin} />
                  <DetailField label="Conta bancária" value={transaction.bankAccount} />
                  <DetailField label="Tipo" value={transactionMethodLabel(transaction)} />
                </CardContent>
              </Card>

              <div className="grid gap-5 lg:grid-cols-2">
                <Card className="border-border/40 bg-card/80">
                  <CardHeader><CardTitle className="text-base">Datas</CardTitle></CardHeader>
                  <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
                    <DetailField label="Data de vencimento" value={transaction.dueDate} />
                    <DetailField label="Data de entrada" value={transaction.entryDate} />
                    <DetailField label="Data negociação" value={transaction.negotiationDate} />
                    <DetailField label="Data de baixa" value={transaction.paidAt || 'Pendente'} />
                  </CardContent>
                </Card>

                <Card className="border-border/40 bg-card/80">
                  <CardHeader><CardTitle className="text-base">Valores</CardTitle></CardHeader>
                  <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
                    <DetailField label="Valor da transação" value={formatBusinessCurrency(transaction.transactionValue)} />
                    <DetailField label="Valor líquido" value={formatBusinessCurrency(transaction.netValue)} />
                    <DetailField label="Valor dos juros" value={formatBusinessCurrency(transaction.interestValue)} />
                    <DetailField label="Valor da multa" value={formatBusinessCurrency(transaction.fineValue)} />
                    <DetailField label="Valor do desconto" value={formatBusinessCurrency(transaction.discountValue)} />
                  </CardContent>
                </Card>
              </div>

              <Card className="border-border/40 bg-card/80">
                <CardHeader><CardTitle className="text-base">Classificação operacional</CardTitle></CardHeader>
                <CardContent className="grid gap-3 sm:grid-cols-2">
                  <DetailField label="Tipo de operação" value={transaction.operationType} />
                  <DetailField label="Centro resultado" value={transaction.resultCenter} />
                  <DetailField label="Centro de custo" value={transaction.costCenter} />
                  <DetailField label="Responsável" value={transaction.owner} />
                  <DetailField label="Contraparte" value={transaction.counterparty} />
                  <DetailField label="Documento vinculado" value={transaction.relatedDocument} />
                </CardContent>
              </Card>

              <div className="grid gap-5 lg:grid-cols-[1fr_0.8fr]">
                <Card className="border-border/40 bg-card/80">
                  <CardHeader><CardTitle className="text-base">Conciliação</CardTitle></CardHeader>
                  <CardContent className="space-y-3">
                    <DetailField label="Método" value={transaction.reconciliation.method} />
                    <DetailField label="Referência bancária" value={transaction.reconciliation.bankReference || 'Ainda não informada'} />
                    <div className="rounded-lg border border-border/40 bg-background/55 p-3 text-sm text-muted-foreground">
                      {transaction.reconciliation.matchedBy}
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-border/40 bg-card/80">
                  <CardHeader><CardTitle className="text-base">Ações rápidas</CardTitle></CardHeader>
                  <CardContent className="space-y-2">
                    <Button variant="outline" className="w-full justify-start rounded-lg"><Paperclip className="h-4 w-4" /> Anexar comprovante</Button>
                    <Button variant="outline" className="w-full justify-start rounded-lg"><Receipt className="h-4 w-4" /> Gerar recibo</Button>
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
  useHead({ title: 'Transações - Frontend Grupo Empresarial' })

  const [query, setQuery] = useState('')
  const [unit, setUnit] = useState('todas')
  const [type, setType] = useState('todos')
  const [status, setStatus] = useState('todos')
  const [dueDateStartFilter, setDueDateStartFilter] = useState('')
  const [dueDateEndFilter, setDueDateEndFilter] = useState('')
  const [viewMode, setViewMode] = useState<ViewMode>('table')
  const [showOverview, setShowOverview] = useState(true)
  const [currentPage, setCurrentPage] = useState(1)
  const [attentionDrawerOpen, setAttentionDrawerOpen] = useState(false)
  const [tableGuideOpen, setTableGuideOpen] = useState(false)
  const [selectedTransaction, setSelectedTransaction] = useState<TransactionRecord | undefined>()

  const units = useMemo(() => ['todas', ...Array.from(new Set(transactions.map((transaction) => transaction.unit)))], [])

  const filteredTransactions = useMemo(() => {
    return transactions.filter((transaction) => {
      const matchesQuery = matchesNaturalTransactionQuery(transaction, query)
      const matchesUnit = unit === 'todas' || transaction.unit === unit
      const matchesType = type === 'todos' || transaction.type === type
      const matchesStatus = status === 'todos' || transaction.status === status
      const transactionDueDate = toDateInputValue(transaction.dueDate)
      const matchesDueDateStart = !dueDateStartFilter || transactionDueDate >= dueDateStartFilter
      const matchesDueDateEnd = !dueDateEndFilter || transactionDueDate <= dueDateEndFilter
      const matchesDueDate = matchesDueDateStart && matchesDueDateEnd
      return matchesQuery && matchesUnit && matchesType && matchesStatus && matchesDueDate
    })
  }, [dueDateEndFilter, dueDateStartFilter, query, status, type, unit])

  const pageSize = viewMode === 'cards' ? CARD_PAGE_SIZE : TABLE_PAGE_SIZE
  const pageCount = Math.max(1, Math.ceil(filteredTransactions.length / pageSize))
  const pageStart = (currentPage - 1) * pageSize
  const pageEnd = Math.min(pageStart + pageSize, filteredTransactions.length)
  const paginatedTransactions = filteredTransactions.slice(pageStart, pageEnd)

  useEffect(() => {
    setCurrentPage(1)
  }, [dueDateEndFilter, dueDateStartFilter, query, status, type, unit, viewMode])

  useEffect(() => {
    setCurrentPage((page) => Math.min(page, pageCount))
  }, [pageCount])

  const totals = useMemo(() => {
    const scoped = unit === 'todas' ? transactions : transactions.filter((transaction) => transaction.unit === unit)
    const entradasTotal = scoped.filter((item) => item.type === 'entrada').reduce((sum, item) => sum + item.netValue, 0)
    const saidasTotal = scoped.filter((item) => item.type === 'saida').reduce((sum, item) => sum + item.netValue, 0)
    const conciliadas = scoped.filter((item) => item.status === 'conciliada')
    const naConta = conciliadas.reduce((sum, item) => sum + (item.type === 'entrada' ? item.netValue : -item.netValue), 0)
    const aReceber = scoped
      .filter((item) => item.type === 'entrada' && item.status !== 'conciliada')
      .reduce((sum, item) => sum + item.netValue, 0)
    const aPagar = scoped
      .filter((item) => item.type === 'saida' && item.status !== 'conciliada')
      .reduce((sum, item) => sum + item.netValue, 0)
    const saldoProjetado = naConta + aReceber - aPagar
    const pendentes = scoped.filter((item) => item.status !== 'conciliada').length
    return {
      entradasTotal,
      saidasTotal,
      aReceber,
      aPagar,
      saldoProjetado,
      conciliadas: conciliadas.length,
      total: scoped.length,
      naConta,
      pendentes,
    }
  }, [unit])

  const operationalSummary = useMemo(() => {
    const scoped = unit === 'todas' ? transactions : transactions.filter((transaction) => transaction.unit === unit)
    const alerts = scoped.filter((transaction) => (
      transaction.status === 'atrasada'
      || transaction.fineValue > 0
      || transaction.interestValue > 0
    )).length

    return { alerts }
  }, [unit])

  const cashFlowProjection = useMemo(() => {
    const scoped = unit === 'todas' ? transactions : transactions.filter((transaction) => transaction.unit === unit)
    const projectedByDate = scoped
      .filter((transaction) => transaction.status !== 'conciliada')
      .reduce<Record<string, { entradas: number; saidas: number }>>((acc, transaction) => {
        acc[transaction.dueDate] ||= { entradas: 0, saidas: 0 }
        acc[transaction.dueDate][transaction.type === 'entrada' ? 'entradas' : 'saidas'] += transaction.netValue
        return acc
      }, {})

    let runningBalance = totals.naConta
    const projection = Object.entries(projectedByDate)
      .sort(([dateA], [dateB]) => parseBrazilianDate(dateA).getTime() - parseBrazilianDate(dateB).getTime())
      .map(([date, values]) => {
        runningBalance += values.entradas - values.saidas
        return {
          day: date.slice(0, 5),
          entradas: values.entradas,
          saidas: values.saidas,
          saldo: runningBalance,
        }
      })

    return projection.length ? projection : [{ day: 'Hoje', entradas: 0, saidas: 0, saldo: totals.naConta }]
  }, [totals.naConta, unit])

  const attentionItems = useMemo(() => {
    return filteredTransactions.filter((transaction) => transaction.status === 'atrasada' || transaction.status === 'pendente')
  }, [filteredTransactions])

  const attentionTotals = useMemo(() => {
    return filteredTransactions.reduce(
      (acc, transaction) => {
        if (transaction.status === 'pendente') {
          acc.pending += transaction.netValue
        }
        if (transaction.status === 'atrasada') {
          acc.overdue += transaction.netValue
        }
        return acc
      },
      { pending: 0, overdue: 0 },
    )
  }, [filteredTransactions])

  return (
    <Layout>
      <div className="w-full min-w-0 space-y-6 animate-in fade-in duration-500">
        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="outline" className="gap-2 rounded-lg">
            <CalendarClock className="h-4 w-4" />
            Agendar
          </Button>
          <Button className="gap-2 rounded-lg">
            <Banknote className="h-4 w-4" />
            Nova transação
          </Button>
          <Button
            type="button"
            variant="outline"
            className="gap-2 rounded-lg"
            onClick={() => setShowOverview((current) => !current)}
          >
            {showOverview ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            {showOverview ? 'Minimizar painel' : 'Mostrar painel'}
          </Button>
        </div>

        {showOverview && (
          <>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <MetricCard label="Saldo na conta" value={formatBusinessCurrency(totals.naConta)} icon={Landmark} color={totals.naConta >= 0 ? 'text-emerald-300' : 'text-rose-300'} />
              <MetricCard label="A receber" value={formatBusinessCurrency(totals.aReceber)} icon={ArrowDownLeft} color="text-emerald-300" />
              <MetricCard label="A pagar" value={formatBusinessCurrency(totals.aPagar)} icon={ArrowUpRight} color="text-rose-300" />
              <MetricCard label="Saldo projetado" value={formatBusinessCurrency(totals.saldoProjetado)} icon={TrendingUp} color={totals.saldoProjetado >= 0 ? 'text-primary' : 'text-rose-300'} />
            </div>

            <Card className="border-border/40 bg-card/80">
              <CardContent className="grid gap-4 p-4 xl:grid-cols-[1.1fr_1fr_1fr]">
                <div>
                  <div className="flex items-center gap-2 text-sm font-semibold text-muted-foreground">
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                    Resumo operacional
                  </div>
                  <div className="mt-2 text-2xl font-semibold">
                    {totals.conciliadas}/{totals.total}
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Transações conciliadas na unidade selecionada.
                  </p>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-lg border border-border/40 bg-background/55 p-3">
                    <div className="text-xs text-muted-foreground">Entradas totais</div>
                    <div className="mt-1 font-semibold text-emerald-300">{formatBusinessCurrency(totals.entradasTotal)}</div>
                  </div>
                  <div className="rounded-lg border border-border/40 bg-background/55 p-3">
                    <div className="text-xs text-muted-foreground">Saídas totais</div>
                    <div className="mt-1 font-semibold text-rose-300">{formatBusinessCurrency(totals.saidasTotal)}</div>
                  </div>
                  <div className="rounded-lg border border-border/40 bg-background/55 p-3">
                    <div className="text-xs text-muted-foreground">Pendentes</div>
                    <div className={cn('mt-1 font-semibold', totals.pendentes ? 'text-amber-300' : 'text-emerald-300')}>
                      {totals.pendentes} transações
                    </div>
                  </div>
                  <div className="rounded-lg border border-border/40 bg-background/55 p-3">
                    <div className="text-xs text-muted-foreground">Alertas</div>
                    <div className={cn('mt-1 font-semibold', operationalSummary.alerts ? 'text-amber-300' : 'text-emerald-300')}>
                      {operationalSummary.alerts} exceções
                    </div>
                  </div>
                </div>

                <div className="rounded-lg border border-primary/20 bg-primary/10 p-4">
                  <div className="flex items-center gap-2 text-sm font-semibold text-primary">
                    <Sparkles className="h-4 w-4" />
                    Insight operacional
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {operationalSummary.alerts
                      ? 'Priorize exceções com juros, multa ou vencimento pendente antes de novas saídas.'
                      : 'Fluxo sem exceções críticas para a unidade selecionada.'}
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/40 bg-card/80">
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Fluxo de caixa por vencimento</CardTitle>
              </CardHeader>
              <CardContent>
                <ChartContainer config={flowConfig} className="h-64 w-full">
                  <ComposedChart data={cashFlowProjection} margin={{ left: 6, right: 8, top: 10, bottom: 0 }}>
                    <CartesianGrid vertical={false} strokeDasharray="3 3" />
                    <XAxis dataKey="day" tickLine={false} axisLine={false} />
                    <YAxis tickLine={false} axisLine={false} tickFormatter={(value) => `${Number(value) / 1000}k`} />
                    <ChartTooltip content={<ChartTooltipContent indicator="line" />} />
                    <Bar dataKey="entradas" fill="var(--color-entradas)" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="saidas" fill="var(--color-saidas)" radius={[6, 6, 0, 0]} />
                    <Line type="monotone" dataKey="saldo" stroke="var(--color-saldo)" strokeWidth={2.5} dot={{ r: 3 }} />
                  </ComposedChart>
                </ChartContainer>
              </CardContent>
            </Card>
          </>
        )}

        <Card className="border-border/40 bg-card/80">
          <CardContent className="p-4">
            <div className="flex flex-col gap-3 xl:flex-row xl:items-center">
              <div className="relative min-w-0 flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Busque por ID, nota ou frase: despesas de fornecedor acima de 5 mil este mês"
                  className="h-10 bg-background/70 pl-9"
                />
              </div>
              <div className="grid min-w-0 gap-2 sm:grid-cols-2 xl:w-[360px]">
                <div className="relative min-w-0">
                  <CalendarClock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    type="date"
                    value={dueDateStartFilter}
                    onChange={(event) => setDueDateStartFilter(event.target.value)}
                    aria-label="Data inicial"
                    className="h-10 bg-background/70 pl-9"
                  />
                </div>
                <div className="relative min-w-0">
                  <CalendarClock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    type="date"
                    value={dueDateEndFilter}
                    onChange={(event) => setDueDateEndFilter(event.target.value)}
                    aria-label="Data final"
                    className="h-10 bg-background/70 pl-9"
                  />
                </div>
              </div>
              <Select value={unit} onValueChange={setUnit}>
                <SelectTrigger className="h-10 bg-background/70 xl:w-[190px]"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {units.map((value) => (
                    <SelectItem key={value} value={value}>{value === 'todas' ? 'Todas as unidades' : value}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={type} onValueChange={setType}>
                <SelectTrigger className="h-10 bg-background/70 xl:w-[150px]"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="todos">Movimento</SelectItem>
                  <SelectItem value="entrada">Entrada</SelectItem>
                  <SelectItem value="saida">Saída</SelectItem>
                </SelectContent>
              </Select>
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger className="h-10 bg-background/70 xl:w-[180px]"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="todos">Todos os status</SelectItem>
                  {Object.entries(transactionStatusLabels).map(([value, label]) => (
                    <SelectItem key={value} value={value}>{label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-5">
          <Card className="border-border/40 bg-card/80">
            <CardHeader className="pb-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <CardTitle className="text-base">Lançamentos financeiros</CardTitle>
                  <Badge variant="secondary" className="rounded-md">{filteredTransactions.length} transações</Badge>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex rounded-lg border border-border/40 bg-background/60 p-1">
                    <Button
                      type="button"
                      variant={viewMode === 'table' ? 'secondary' : 'ghost'}
                      size="sm"
                      className="h-8 gap-1 rounded-md px-2"
                      onClick={() => setViewMode('table')}
                    >
                      <Table2 className="h-4 w-4" />
                      Tabela
                    </Button>
                    <Button
                      type="button"
                      variant={viewMode === 'cards' ? 'secondary' : 'ghost'}
                      size="sm"
                      className="h-8 gap-1 rounded-md px-2"
                      onClick={() => setViewMode('cards')}
                    >
                      <LayoutGrid className="h-4 w-4" />
                      Cards
                    </Button>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-9 gap-2 rounded-lg px-3"
                    aria-label="Abrir fila de atenção"
                    title="Fila de atenção"
                    onClick={() => setAttentionDrawerOpen(true)}
                  >
                    <span className="text-base font-semibold leading-none text-amber-300">!</span>
                    <span className="hidden sm:inline">Fila</span>
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-9 gap-2 rounded-lg px-3"
                    aria-label="Abrir leitura de tabela"
                    title="Leitura de tabela"
                    onClick={() => setTableGuideOpen(true)}
                  >
                    <span className="text-base font-semibold leading-none text-primary">?</span>
                    <span className="hidden sm:inline">Leitura de tabela</span>
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {!filteredTransactions.length ? (
                <div className="rounded-lg border border-border/40 bg-background/55 p-8 text-center text-sm text-muted-foreground">
                  Nenhuma transação encontrada para os filtros atuais.
                </div>
              ) : viewMode === 'table' ? (
                <ScrollArea className="w-full rounded-xl border border-border/30">
                  <div className="min-w-[1460px] p-2">
                    <div className={cn('sticky top-0 z-10 grid gap-2 rounded-lg border border-border/30 bg-background/80 px-3 py-2.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground backdrop-blur', transactionTableGrid)}>
                      <span>ID</span>
                      <span>Natureza / Nota</span>
                      <span>Empresa</span>
                      <span>Conta bancária</span>
                      <span>Tipo</span>
                      <span>Vencimento</span>
                      <span className="text-right">Valor líquido</span>
                      <span className="text-center">Status</span>
                      <span className="text-center">Detalhes</span>
                      <span className="text-center">Ações</span>
                    </div>
                    <div className="mt-2 space-y-1">
                      {paginatedTransactions.map((transaction) => (
                        <div key={transaction.id} className={cn('grid items-center gap-2 rounded-lg border border-transparent px-3 py-3 text-sm transition-colors hover:border-border/40 hover:bg-background/55', transactionTableGrid)}>
                          <span className="font-medium tabular-nums">{transaction.id}</span>
                          <span className="min-w-0">
                            <span className="block truncate font-medium">{transaction.nature}</span>
                            <span className="flex items-center gap-1 truncate text-xs text-muted-foreground"><FileText className="h-3 w-3" /> {transaction.invoiceNumber}</span>
                          </span>
                          <span className="min-w-0">
                            <span className="block truncate">{transaction.company}</span>
                            <span className="truncate text-xs text-muted-foreground">{transaction.unit}</span>
                          </span>
                          <span className="truncate text-muted-foreground">{transaction.bankAccount}</span>
                          <span className="font-medium">{transactionMethodLabel(transaction)}</span>
                          <span className="text-muted-foreground tabular-nums">{transaction.dueDate}</span>
                          <span className={cn('text-right font-semibold tabular-nums', typeClass[transaction.type])}>{signedCurrency(transaction)}</span>
                          <span className="flex justify-center">
                            <Badge variant="outline" className={cn('rounded-md', statusClass[transaction.status])}>
                              {transactionStatusLabels[transaction.status]}
                            </Badge>
                          </span>
                          <span className="flex justify-center">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              className="h-8 rounded-lg"
                              onClick={() => setSelectedTransaction(transaction)}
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
                                <DropdownMenuItem><Download className="h-4 w-4" /> Baixar</DropdownMenuItem>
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
              ) : (
                <div className="grid gap-3 2xl:grid-cols-2">
                  {paginatedTransactions.map((transaction) => (
                    <TransactionCard
                      key={transaction.id}
                      transaction={transaction}
                      onDetails={setSelectedTransaction}
                    />
                  ))}
                </div>
              )}
              {filteredTransactions.length > pageSize && (
                <div className="flex flex-col gap-3 border-t border-border/40 pt-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="text-sm text-muted-foreground">
                    Exibindo {pageStart + 1}-{pageEnd} de {filteredTransactions.length} transações
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="rounded-lg"
                      disabled={currentPage === 1}
                      onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                    >
                      <ChevronLeft className="h-4 w-4" />
                      Anterior
                    </Button>
                    {Array.from({ length: pageCount }).map((_, index) => {
                      const page = index + 1
                      return (
                        <Button
                          key={page}
                          type="button"
                          variant={currentPage === page ? 'secondary' : 'ghost'}
                          size="sm"
                          className="h-8 min-w-8 rounded-lg px-2"
                          onClick={() => setCurrentPage(page)}
                        >
                          {page}
                        </Button>
                      )
                    })}
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="rounded-lg"
                      disabled={currentPage === pageCount}
                      onClick={() => setCurrentPage((page) => Math.min(pageCount, page + 1))}
                    >
                      Próxima
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <TransactionDetailDrawer transaction={selectedTransaction} onClose={(open) => !open && setSelectedTransaction(undefined)} />

        <Sheet open={attentionDrawerOpen} onOpenChange={setAttentionDrawerOpen}>
          <SheetContent className="w-full overflow-y-auto border-border bg-background sm:max-w-xl">
            <SheetHeader>
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-amber-300" />
                <SheetTitle>Fila de atenção</SheetTitle>
              </div>
              <SheetDescription>
                Transações pendentes ou atrasadas dentro dos filtros atuais.
              </SheetDescription>
            </SheetHeader>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <div className="rounded-lg border border-amber-400/25 bg-amber-400/10 p-4">
                <div className="flex items-center gap-2 text-sm font-medium text-amber-200">
                  <Clock className="h-4 w-4" />
                  Valor total pendente
                </div>
                <div className="mt-2 text-xl font-semibold text-amber-100">
                  {formatBusinessCurrency(attentionTotals.pending)}
                </div>
              </div>
              <div className="rounded-lg border border-rose-400/25 bg-rose-400/10 p-4">
                <div className="flex items-center gap-2 text-sm font-medium text-rose-200">
                  <AlertTriangle className="h-4 w-4" />
                  Valor total atrasado
                </div>
                <div className="mt-2 text-xl font-semibold text-rose-100">
                  {formatBusinessCurrency(attentionTotals.overdue)}
                </div>
              </div>
            </div>

            <div className="mt-6 space-y-3">
              {attentionItems.length ? attentionItems.map((transaction) => (
                <button
                  key={transaction.id}
                  type="button"
                  onClick={() => {
                    setAttentionDrawerOpen(false)
                    setSelectedTransaction(transaction)
                  }}
                  className="w-full rounded-lg border border-border/40 bg-card/80 p-4 text-left transition-colors hover:bg-card"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="truncate font-medium">{transaction.company}</div>
                      <div className="mt-1 truncate text-sm text-muted-foreground">{transaction.nature}</div>
                    </div>
                    <Badge variant="outline" className={cn('rounded-md', statusClass[transaction.status])}>
                      {transactionStatusLabels[transaction.status]}
                    </Badge>
                  </div>
                  <div className="mt-3 grid gap-2 text-sm sm:grid-cols-3">
                    <div className="rounded-lg bg-background/55 p-2">
                      <div className="text-xs text-muted-foreground">Vencimento</div>
                      <div className="mt-1 font-medium">{transaction.dueDate}</div>
                    </div>
                    <div className="rounded-lg bg-background/55 p-2">
                      <div className="text-xs text-muted-foreground">Unidade</div>
                      <div className="mt-1 truncate font-medium">{transaction.unit}</div>
                    </div>
                    <div className="rounded-lg bg-background/55 p-2">
                      <div className="text-xs text-muted-foreground">Valor</div>
                      <div className={cn('mt-1 font-medium', typeClass[transaction.type])}>{signedCurrency(transaction)}</div>
                    </div>
                  </div>
                </button>
              )) : (
                <div className="rounded-lg border border-emerald-400/20 bg-emerald-400/10 p-4 text-sm text-emerald-200">
                  Nenhuma pendência crítica para o filtro atual.
                </div>
              )}
            </div>
          </SheetContent>
        </Sheet>

        <Sheet open={tableGuideOpen} onOpenChange={setTableGuideOpen}>
          <SheetContent className="w-full overflow-y-auto border-border bg-background sm:max-w-lg">
            <SheetHeader>
              <div className="flex items-center gap-2">
                <span className="flex h-5 w-5 items-center justify-center rounded-full border border-primary/40 text-sm font-semibold text-primary">?</span>
                <SheetTitle>Leitura de tabela</SheetTitle>
              </div>
              <SheetDescription>
                Como interpretar a visão principal sem poluir a tabela com todas as colunas.
              </SheetDescription>
            </SheetHeader>

            <div className="mt-6 space-y-3 text-sm text-muted-foreground">
              <div className="flex gap-3 rounded-lg border border-border/40 bg-card/80 p-4">
                <Building2 className="mt-0.5 h-4 w-4 text-primary" />
                <span>Colunas visíveis priorizam identificação, empresa, conta, tipo, vencimento, valor líquido, status e acesso rápido aos detalhes.</span>
              </div>
              <div className="flex gap-3 rounded-lg border border-border/40 bg-card/80 p-4">
                <Eye className="mt-0.5 h-4 w-4 text-primary" />
                <span>Número único, datas, juros, multa, desconto, baixa, origem e classificação ficam no drawer.</span>
              </div>
              <div className="flex gap-3 rounded-lg border border-border/40 bg-card/80 p-4">
                <CheckCircle2 className="mt-0.5 h-4 w-4 text-primary" />
                <span>A coluna de ações concentra baixa, conciliação e anexos sem deslocar o usuário para outra página.</span>
              </div>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </Layout>
  )
}

export default Transacoes
