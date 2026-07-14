import { useMemo, useState } from 'react'
import { useHead } from '@unhead/react'
import {
  AlertTriangle,
  CalendarDays,
  CheckCircle2,
  Clock,
  Copy,
  Eye,
  FileArchive,
  FileText,
  MoreHorizontal,
  Printer,
  RefreshCcw,
  Search,
  Send,
  ShieldCheck,
  XCircle,
} from 'lucide-react'
import toast from 'react-hot-toast'

import Layout from '@/components/Layout'
import NfeDetail from '@/pages/NfeDetail'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { formatChave, formatCurrency, getInvoices, type InvoiceData } from '@/data/invoices'

const statusStyles: Record<string, string> = {
  Autorizada: 'bg-emerald-500/15 text-emerald-300',
  Pendente: 'bg-amber-500/15 text-amber-300',
  Rejeitada: 'bg-red-500/15 text-red-300',
  Cancelada: 'bg-rose-500/15 text-rose-300',
  Denegada: 'bg-purple-500/15 text-purple-300',
}

const statusIcons: Record<string, typeof CheckCircle2> = {
  Autorizada: CheckCircle2,
  Pendente: Clock,
  Rejeitada: AlertTriangle,
  Cancelada: XCircle,
  Denegada: ShieldCheck,
}

function normalize(value: string) {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

function parseDate(value: string) {
  const [day, month, year] = value.split('/').map(Number)
  return new Date(year, month - 1, day)
}

function parseNaturalAmount(query: string) {
  const amountMatch = normalize(query).match(/(?:acima|maior|mais|>|superior)\s*(?:de)?\s*(\d+(?:[.,]\d+)?)(?:\s*(mil|k))?/)
  if (!amountMatch) return null
  const raw = Number(amountMatch[1].replace(',', '.'))
  return amountMatch[2] ? raw * 1000 : raw
}

function buildSearchText(invoice: InvoiceData) {
  return normalize([
    invoice.numero,
    invoice.serie,
    invoice.chave,
    invoice.status,
    invoice.filial,
    invoice.modelo,
    invoice.tipoMovimento,
    invoice.top,
    invoice.natureza,
    invoice.statusSefaz,
    invoice.motivoRejeicao,
    invoice.destinatario.nome,
    invoice.destinatario.fantasia,
    invoice.destinatario.cnpj,
    invoice.destinatario.municipio,
    invoice.destinatario.uf,
    invoice.usuario,
  ].filter(Boolean).join(' '))
}

function matchesNaturalQuery(invoice: InvoiceData, query: string) {
  const normalized = normalize(query)
  const checks: boolean[] = []
  let remaining = normalized

  const removeTerms = (patterns: RegExp[]) => {
    for (const pattern of patterns) remaining = remaining.replace(pattern, ' ')
  }

  if (/\b(rejeitada|rejeitadas|rejeicao|erro fiscal)\b/.test(normalized)) {
    checks.push(invoice.status === 'Rejeitada' || Boolean(invoice.motivoRejeicao))
    removeTerms([/\b(rejeitada|rejeitadas|rejeicao|erro fiscal)\b/g])
  }

  if (/\b(pendente|pendentes|aguardando|sefaz|contingencia)\b/.test(normalized)) {
    checks.push(invoice.status === 'Pendente' || normalize(invoice.statusSefaz ?? '').includes('aguardando') || normalize(invoice.statusSefaz ?? '').includes('contingencia'))
    removeTerms([/\b(pendente|pendentes|aguardando|sefaz|contingencia)\b/g])
  }

  if (/\b(autorizada|autorizadas|aprovada|aprovadas)\b/.test(normalized)) {
    checks.push(invoice.status === 'Autorizada')
    removeTerms([/\b(autorizada|autorizadas|aprovada|aprovadas)\b/g])
  }

  if (/\b(cancelada|canceladas|cancelamento)\b/.test(normalized)) {
    checks.push(invoice.status === 'Cancelada')
    removeTerms([/\b(cancelada|canceladas|cancelamento)\b/g])
  }

  if (/\b(denegada|denegadas)\b/.test(normalized)) {
    checks.push(invoice.status === 'Denegada')
    removeTerms([/\b(denegada|denegadas)\b/g])
  }

  const amount = parseNaturalAmount(query)
  if (amount !== null) {
    checks.push(invoice.totais.totalNota > amount)
    removeTerms([/(?:acima|maior|mais|>|superior)\s*(?:de)?\s*\d+(?:[.,]\d+)?(?:\s*(mil|k))?/g])
  }

  const text = buildSearchText(invoice)
  const residualTerms = remaining
    .replace(/\b(esse|este|mes|semana|notas|nota|nfe|nf-e|cliente|clientes|valor|de|do|da|das|dos|com|por)\b/g, ' ')
    .split(/\s+/)
    .filter((term) => term.length > 2)

  return checks.every(Boolean) && residualTerms.every((term) => text.includes(term))
}

function StatCard({
  label,
  value,
  description,
  icon: Icon,
  tone,
}: {
  label: string
  value: string
  description: string
  icon: typeof CheckCircle2
  tone: string
}) {
  return (
    <Card className="h-full border-border/40 bg-card/80 p-4">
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
    </Card>
  )
}

function StatusBadge({ status }: { status: string }) {
  const Icon = statusIcons[status] ?? FileText
  return (
    <Badge variant="secondary" className={`shrink-0 gap-1.5 rounded-md ${statusStyles[status] ?? 'bg-muted text-muted-foreground'}`}>
      <Icon className="h-3.5 w-3.5 shrink-0" />
      {status}
    </Badge>
  )
}

function Nfe() {
  useHead({ title: 'Notas Fiscais — Premium Lub' })

  const invoices = useMemo(() => getInvoices(), [])
  const [selectedInvoice, setSelectedInvoice] = useState<InvoiceData | null>(null)
  const [attentionOpen, setAttentionOpen] = useState(false)
  const [fiscalReadingOpen, setFiscalReadingOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [unit, setUnit] = useState('all')
  const [status, setStatus] = useState('all')
  const [movement, setMovement] = useState('all')
  const [startDate, setStartDate] = useState('2026-07-01')
  const [endDate, setEndDate] = useState('2026-07-14')

  const units = useMemo(() => Array.from(new Set(invoices.map((item) => item.filial))).sort(), [invoices])
  const movements = useMemo(() => Array.from(new Set(invoices.map((item) => item.tipoMovimento ?? 'NF-e'))).sort(), [invoices])

  const filteredInvoices = useMemo(() => {
    const start = new Date(`${startDate}T00:00:00`)
    const end = new Date(`${endDate}T23:59:59`)

    return invoices.filter((item) => {
      const date = parseDate(item.dataEmissao)
      const byUnit = unit === 'all' || item.filial === unit
      const byStatus = status === 'all' || item.status === status
      const byMovement = movement === 'all' || item.tipoMovimento === movement
      const byDate = date >= start && date <= end
      const byQuery = !query.trim() || matchesNaturalQuery(item, query)

      return byUnit && byStatus && byMovement && byDate && byQuery
    })
  }, [endDate, invoices, movement, query, startDate, status, unit])

  const summary = useMemo(() => {
    const totalValue = filteredInvoices.reduce((sum, item) => sum + item.totais.totalNota, 0)
    const authorized = filteredInvoices.filter((item) => item.status === 'Autorizada').length
    const pending = filteredInvoices.filter((item) => item.status === 'Pendente').length
    const rejected = filteredInvoices.filter((item) => item.status === 'Rejeitada' || item.status === 'Denegada').length
    const approvalRate = filteredInvoices.length ? Math.round((authorized / filteredInvoices.length) * 100) : 0

    return { totalValue, authorized, pending, rejected, approvalRate }
  }, [filteredInvoices])

  const attentionQueue = filteredInvoices.filter(
    (item) =>
      item.status === 'Pendente' ||
      item.status === 'Rejeitada' ||
      item.status === 'Denegada' ||
      Boolean(item.riscoCancelamentoHoras && item.riscoCancelamentoHoras < 24),
  )

  const copyInvoiceKey = async (invoice: InvoiceData) => {
    await navigator.clipboard.writeText(formatChave(invoice.chave))
    toast.success(`Chave da NF-e ${invoice.numero} copiada`)
  }

  if (selectedInvoice) {
    return (
      <Layout>
        <NfeDetail
          embedded
          invoice={selectedInvoice}
          onBack={() => setSelectedInvoice(null)}
        />
      </Layout>
    )
  }

  return (
    <Layout>
      <div className="w-full min-w-0 space-y-5 animate-in fade-in duration-500">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
          <div className="flex min-w-0 items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <FileText className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="mb-1 text-sm font-semibold text-muted-foreground">Portal fiscal</div>
              <h1 className="text-xl font-semibold">Notas Fiscais</h1>
              <p className="mt-1 max-w-3xl text-sm leading-relaxed text-muted-foreground">
                Acompanhe NF-e por unidade, status SEFAZ, movimento, período e pendências fiscais com leitura operacional.
              </p>
            </div>
          </div>
          <div className="grid gap-2 sm:grid-cols-[auto_auto] xl:shrink-0">
            <Badge variant="secondary" className="gap-1.5 bg-emerald-500/15 text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              Certificado OK
            </Badge>
            <Button variant="outline" size="sm" className="gap-2">
              <RefreshCcw className="h-4 w-4" />
              Sincronizar SEFAZ
            </Button>
          </div>
        </div>

        <Card className="border-border/40 bg-card/80 p-4">
          <div className="grid gap-3 lg:grid-cols-2 xl:grid-cols-[minmax(280px,1.4fr)_minmax(160px,0.8fr)_minmax(150px,0.75fr)_minmax(170px,0.8fr)_minmax(150px,0.7fr)_minmax(150px,0.7fr)]">
            <div className="relative lg:col-span-2 xl:col-span-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Buscar: notas rejeitadas acima de 5 mil, cliente Auto Mecânica, SEFAZ pendente..."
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

            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger className="h-10 rounded-lg border-border/40 bg-background">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os status</SelectItem>
                {Object.keys(statusStyles).map((item) => (
                  <SelectItem key={item} value={item}>{item}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={movement} onValueChange={setMovement}>
              <SelectTrigger className="h-10 rounded-lg border-border/40 bg-background">
                <SelectValue placeholder="Movimento" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos movimentos</SelectItem>
                {movements.map((item) => (
                  <SelectItem key={item} value={item}>{item}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <div className="relative">
              <CalendarDays className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="date"
                value={startDate}
                onChange={(event) => setStartDate(event.target.value)}
                className="h-10 rounded-lg border-border/40 bg-background pl-9"
              />
            </div>

            <div className="relative">
              <CalendarDays className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="date"
                value={endDate}
                onChange={(event) => setEndDate(event.target.value)}
                className="h-10 rounded-lg border-border/40 bg-background pl-9"
              />
            </div>
          </div>
        </Card>

        <div className="grid items-stretch gap-3 md:grid-cols-2 xl:grid-cols-5">
          <StatCard
            label="Total emitido"
            value={formatCurrency(summary.totalValue)}
            description={`${filteredInvoices.length} documentos no filtro`}
            icon={FileText}
            tone="bg-primary/10 text-primary"
          />
          <StatCard
            label="Aprovadas"
            value={String(summary.authorized)}
            description={`${summary.approvalRate}% de aprovação`}
            icon={CheckCircle2}
            tone="bg-emerald-500/10 text-emerald-300"
          />
          <StatCard
            label="Pendentes"
            value={String(summary.pending)}
            description="Aguardando SEFAZ/contingência"
            icon={Clock}
            tone="bg-amber-500/10 text-amber-300"
          />
          <StatCard
            label="Rejeições"
            value={String(summary.rejected)}
            description="Corrigir antes de reenviar"
            icon={AlertTriangle}
            tone="bg-red-500/10 text-red-300"
          />
          <StatCard
            label="Fila fiscal"
            value={String(attentionQueue.length)}
            description="Itens que exigem leitura"
            icon={AlertTriangle}
            tone="bg-sky-500/10 text-sky-300"
          />
        </div>

        <Card className="min-w-0 border-border/40 bg-card/80">
            <div className="grid gap-3 border-b border-border/40 px-4 py-3 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
              <div className="min-w-0">
                <p className="text-sm font-semibold">Resultado fiscal</p>
                <p className="line-clamp-2 text-xs text-muted-foreground">Selecione uma nota para abrir a visão completa.</p>
              </div>
              <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center sm:justify-end">
                <Button
                  variant="outline"
                  size="sm"
                  className="h-9 w-9 px-0 text-base font-semibold text-amber-300"
                  title="Fila de atenção"
                  onClick={() => setAttentionOpen(true)}
                >
                  !
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-9 w-9 px-0 text-base font-semibold text-sky-300"
                  title="Leitura fiscal"
                  onClick={() => setFiscalReadingOpen(true)}
                >
                  ?
                </Button>
                <Button variant="outline" size="sm" className="gap-2">
                  <Printer className="h-4 w-4" />
                  DANFE em lote
                </Button>
                <Button variant="outline" size="sm" className="gap-2">
                  <FileArchive className="h-4 w-4" />
                  XML em lote
                </Button>
              </div>
            </div>

            <div className="overflow-x-auto rounded-b-xl">
              <table className="w-full min-w-[1060px] text-sm">
                <thead>
                  <tr className="border-b border-border/30 bg-background/60 text-xs text-muted-foreground">
                    <th className="px-4 py-3 text-left font-medium">Status</th>
                    <th className="px-4 py-3 text-left font-medium">Nota</th>
                    <th className="px-4 py-3 text-left font-medium">Cliente</th>
                    <th className="px-4 py-3 text-left font-medium">Unidade</th>
                    <th className="px-4 py-3 text-left font-medium">TOP / Natureza</th>
                    <th className="px-4 py-3 text-right font-medium">Valor</th>
                    <th className="px-4 py-3 text-left font-medium">SEFAZ</th>
                    <th className="px-4 py-3 text-right font-medium">Detalhes</th>
                    <th className="px-4 py-3 text-right font-medium">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredInvoices.map((item) => (
                    <tr key={item.id} className="border-b border-border/10 transition-colors hover:bg-accent/30">
                      <td className="px-4 py-3">
                        <StatusBadge status={item.status} />
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-mono text-sm font-semibold text-primary">{item.numero}</div>
                        <div className="text-xs text-muted-foreground">Série {item.serie} · {item.dataEmissao}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="max-w-[210px] truncate font-medium">{item.destinatario.nome}</div>
                        <div className="max-w-[210px] truncate text-xs text-muted-foreground">{item.destinatario.cnpj}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium">{item.filial}</div>
                        <div className="text-xs text-muted-foreground">{item.destinatario.municipio}/{item.destinatario.uf}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="max-w-[220px] truncate font-medium">{item.top}</div>
                        <div className="max-w-[220px] truncate text-xs text-muted-foreground">{item.natureza}</div>
                      </td>
                      <td className="px-4 py-3 text-right font-mono font-semibold">{formatCurrency(item.totais.totalNota)}</td>
                      <td className="px-4 py-3">
                        <div className="max-w-[190px] truncate font-medium">{item.statusSefaz}</div>
                        <div className="text-xs text-muted-foreground">
                          {item.tempoAutorizacaoMin ? `${item.tempoAutorizacaoMin} min` : 'Sem tempo'} · {item.certificadoStatus}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Button size="sm" variant="outline" className="gap-2" onClick={() => setSelectedInvoice(item)}>
                          <Eye className="h-4 w-4" />
                          Abrir
                        </Button>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button size="icon" variant="outline" className="h-8 w-8">
                              <MoreHorizontal className="h-4 w-4" />
                              <span className="sr-only">Ações da NF-e {item.numero}</span>
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-52">
                            <DropdownMenuItem onSelect={() => toast.success(`DANFE da NF-e ${item.numero} preparado`)}>
                              <Printer className="h-4 w-4" />
                              Baixar DANFE
                            </DropdownMenuItem>
                            <DropdownMenuItem onSelect={() => toast.success(`XML da NF-e ${item.numero} preparado`)}>
                              <FileArchive className="h-4 w-4" />
                              Baixar XML
                            </DropdownMenuItem>
                            <DropdownMenuItem onSelect={() => toast.success(`Envio da NF-e ${item.numero} simulado`)}>
                              <Send className="h-4 w-4" />
                              Enviar por e-mail
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onSelect={() => copyInvoiceKey(item)}>
                              <Copy className="h-4 w-4" />
                              Copiar chave
                            </DropdownMenuItem>
                            <DropdownMenuItem onSelect={() => setSelectedInvoice(item)}>
                              <Eye className="h-4 w-4" />
                              Ver detalhe completo
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </td>
                    </tr>
                  ))}
                  {filteredInvoices.length === 0 && (
                    <tr>
                      <td colSpan={9} className="px-4 py-10 text-center text-sm text-muted-foreground">
                        <div className="flex min-h-[180px] flex-col items-center justify-center">
                          <Search className="mb-3 h-8 w-8 text-muted-foreground" />
                          <p className="font-semibold text-foreground">Nenhuma nota encontrada</p>
                          <p className="mt-1 max-w-md text-muted-foreground">Ajuste a busca, período, unidade, status ou movimento para ampliar a leitura fiscal.</p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
        </Card>

        <Sheet open={attentionOpen} onOpenChange={setAttentionOpen}>
          <SheetContent side="right" className="w-full overflow-y-auto border-border/40 bg-background/95 p-4 sm:max-w-md sm:p-6">
            <SheetHeader className="text-left">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/10 text-lg font-bold text-amber-300">
                !
              </div>
              <SheetTitle>Fila de atenção</SheetTitle>
              <SheetDescription className="leading-relaxed">Pendências, rejeições e prazos sensíveis no filtro atual.</SheetDescription>
            </SheetHeader>

            <div className="mt-6 space-y-3">
              {attentionQueue.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setAttentionOpen(false)
                    setSelectedInvoice(item)
                  }}
                  className="min-h-[132px] w-full rounded-xl border border-border/30 bg-card/80 p-3 text-left transition-colors hover:border-primary/50 hover:bg-accent/40"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-primary">NF-e {item.numero}</span>
                    <StatusBadge status={item.status} />
                  </div>
                  <p className="mt-2 line-clamp-1 text-sm font-medium">{item.destinatario.nome}</p>
                  <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{item.insight}</p>
                  <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
                    <span>{item.filial}</span>
                    <span>{formatCurrency(item.totais.totalNota)}</span>
                  </div>
                </button>
              ))}
              {attentionQueue.length === 0 && (
                <p className="rounded-xl border border-border/30 bg-card/80 p-4 text-sm text-muted-foreground">
                  Nenhuma nota exige atenção no filtro atual.
                </p>
              )}
            </div>
          </SheetContent>
        </Sheet>

        <Sheet open={fiscalReadingOpen} onOpenChange={setFiscalReadingOpen}>
          <SheetContent side="right" className="w-full overflow-y-auto border-border/40 bg-background/95 p-4 sm:max-w-md sm:p-6">
            <SheetHeader className="text-left">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500/10 text-lg font-bold text-sky-300">
                ?
              </div>
              <SheetTitle>Leitura fiscal</SheetTitle>
              <SheetDescription className="leading-relaxed">Resumo interpretado da situação fiscal do filtro atual.</SheetDescription>
            </SheetHeader>

            <div className="mt-6 space-y-3">
              <div className="min-h-[116px] rounded-xl border border-border/30 bg-card/80 p-4">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-emerald-300" />
                  <p className="text-sm font-semibold">Aprovação</p>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {summary.approvalRate >= 80
                    ? `Taxa de aprovação saudável: ${summary.approvalRate}% no filtro atual.`
                    : `Taxa de aprovação baixa: ${summary.approvalRate}%. Priorize rejeições e TOPs recorrentes.`}
                </p>
              </div>

              <div className="min-h-[116px] rounded-xl border border-border/30 bg-card/80 p-4">
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-amber-300" />
                  <p className="text-sm font-semibold">SEFAZ</p>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {summary.pending > 0
                    ? `${summary.pending} nota(s) ainda dependem de retorno SEFAZ ou contingência.`
                    : 'Sem notas aguardando autorização no filtro atual.'}
                </p>
              </div>

              <div className="min-h-[116px] rounded-xl border border-border/30 bg-card/80 p-4">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-red-300" />
                  <p className="text-sm font-semibold">Correções</p>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {summary.rejected > 0
                    ? 'Existem documentos que precisam de correção fiscal antes do reenvio.'
                    : 'Nenhuma rejeição ativa no filtro atual.'}
                </p>
              </div>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </Layout>
  )
}

export default Nfe
