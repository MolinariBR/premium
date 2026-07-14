import { useState } from 'react'
import { useHead } from '@unhead/react'
import Layout from '@/components/Layout'
import MetricCard from '@/components/MetricCard'
import InfoField from '@/components/InfoField'
import XmlViewer from '@/components/XmlViewer'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { getInvoice, formatCurrency, formatChave, type InvoiceData } from '@/data/invoices'
import {
  FileText, Share2, Printer, FileDown, Building2, User, Package,
  Banknote, Percent, Truck, CreditCard, Clock, Paperclip, Search,
  Receipt, Landmark, Info, ShieldCheck, Fingerprint, Copy, Download, Eye,
  ArrowLeft,
} from 'lucide-react'
import toast from 'react-hot-toast'

const statusColors: Record<string, string> = {
  Autorizada: 'bg-emerald-500/15 text-emerald-300',
  Cancelada: 'bg-rose-500/15 text-rose-300',
  Pendente: 'bg-amber-500/15 text-amber-300',
  Rejeitada: 'bg-red-500/15 text-red-300',
  Denegada: 'bg-rose-500/15 text-rose-300',
}

const timelineDotColors: Record<string, string> = {
  success: 'border-emerald-500 bg-emerald-500/20',
  info: 'border-sky-500 bg-sky-500/20',
  warning: 'border-amber-500 bg-amber-500/20',
  danger: 'border-rose-500 bg-rose-500/20',
}

function NfeDetail({
  invoice: selectedInvoice,
  embedded = false,
  onBack,
}: {
  invoice?: InvoiceData
  embedded?: boolean
  onBack?: () => void
}) {
  const invoice = selectedInvoice ?? getInvoice()
  const [query, setQuery] = useState('')

  useHead({ title: `NFe ${invoice.numero} - Premium Lub` })

  const handleCopyChave = async () => {
    try {
      await navigator.clipboard.writeText(invoice.chave)
      toast.success('Chave de acesso copiada')
    } catch {
      toast.error('Erro ao copiar')
    }
  }

  const totalTributos = invoice.impostos.reduce((s, t) => s + t.valor, 0)
  const cargaTributaria = ((totalTributos / invoice.totais.totalNota) * 100).toFixed(1)

  const maxImposto = Math.max(...invoice.impostos.map((t) => t.valor), 1)

  const filteredItems = invoice.itens.filter(
    (item) =>
      item.codigo.toLowerCase().includes(query.toLowerCase()) ||
      item.descricao.toLowerCase().includes(query.toLowerCase()),
  )

  const content = (
      <div className="w-full min-w-0 space-y-5">
        {onBack && (
          <Button variant="outline" size="sm" className="gap-2" onClick={onBack}>
            <ArrowLeft className="h-4 w-4" />
            Voltar para notas
          </Button>
        )}

        <Card className="border-border/40 bg-card/80 p-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <FileText className="h-6 w-6" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-xl font-semibold">NFe {invoice.numero}</h1>
                  <Badge variant="secondary" className={`capitalize ${statusColors[invoice.status] || ''}`}>
                    <span className="mr-1.5 inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-current" />
                    {invoice.status}
                  </Badge>
                  <span className="rounded bg-primary/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary">
                    {invoice.filial}
                  </span>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">{invoice.modelo} — Emitida em {invoice.dataHora}</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button variant="outline" size="sm" className="gap-1.5">
                <Share2 className="h-3.5 w-3.5" /> Compartilhar
              </Button>
              <Button variant="outline" size="sm" className="gap-1.5">
                <Printer className="h-3.5 w-3.5" /> Imprimir
              </Button>
              <Button variant="default" size="sm" className="gap-1.5">
                <FileDown className="h-3.5 w-3.5" /> DANFE
              </Button>
            </div>
          </div>

          <div className="mt-4">
            <button
              type="button"
              onClick={handleCopyChave}
              className="inline-flex w-full items-center justify-between gap-2.5 rounded-lg border border-border/40 bg-background px-3.5 py-2 font-mono text-[10px] tracking-widest text-muted-foreground transition-all hover:border-primary/40 hover:text-foreground sm:w-auto sm:text-xs"
              title="Clique para copiar"
            >
              <span className="truncate">{formatChave(invoice.chave)}</span>
              <Copy className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
            </button>
          </div>
        </Card>

        <Tabs defaultValue="resumo" className="w-full min-w-0">
          <TabsList className="flex w-full overflow-x-auto border-border/40 bg-card/50">
            <TabsTrigger value="resumo" className="flex-1 shrink-0 gap-1 px-2 sm:gap-1.5 sm:px-3">
              <FileText className="h-4 w-4 shrink-0" />
              <span className="hidden sm:inline">Resumo</span>
            </TabsTrigger>
            <TabsTrigger value="partes" className="flex-1 shrink-0 gap-1 px-2 sm:gap-1.5 sm:px-3">
              <User className="h-4 w-4 shrink-0" />
              <span className="hidden sm:inline">Partes</span>
            </TabsTrigger>
            <TabsTrigger value="itens" className="flex-1 shrink-0 gap-1 px-2 sm:gap-1.5 sm:px-3">
              <Package className="h-4 w-4 shrink-0" />
              <span className="hidden sm:inline">Itens</span>
            </TabsTrigger>
            <TabsTrigger value="financeiro" className="flex-1 shrink-0 gap-1 px-2 sm:gap-1.5 sm:px-3">
              <Receipt className="h-4 w-4 shrink-0" />
              <span className="hidden sm:inline">Financeiro</span>
            </TabsTrigger>
            <TabsTrigger value="logistica" className="flex-1 shrink-0 gap-1 px-2 sm:gap-1.5 sm:px-3">
              <Truck className="h-4 w-4 shrink-0" />
              <span className="hidden sm:inline">Logística</span>
            </TabsTrigger>
            <TabsTrigger value="historico" className="flex-1 shrink-0 gap-1 px-2 sm:gap-1.5 sm:px-3">
              <Clock className="h-4 w-4 shrink-0" />
              <span className="hidden sm:inline">Histórico</span>
            </TabsTrigger>
            <TabsTrigger value="anexos" className="flex-1 shrink-0 gap-1 px-2 sm:gap-1.5 sm:px-3">
              <Paperclip className="h-4 w-4 shrink-0" />
              <span className="hidden sm:inline">Anexos</span>
            </TabsTrigger>
          </TabsList>

          {/* ===== RESUMO ===== */}
          <TabsContent value="resumo" className="mt-5 w-full min-w-0 space-y-5">
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <MetricCard label="Valor Total" value={formatCurrency(invoice.totais.totalNota)} icon={Banknote} color="text-primary" />
              <MetricCard label="Tributos" value={formatCurrency(totalTributos)} icon={Percent} color="text-amber-400" />
              <MetricCard label="Frete" value={formatCurrency(invoice.totais.frete)} icon={Truck} color="text-sky-400" />
              <MetricCard label="Pagamento" value={invoice.pagamento.forma.split(' — ')[1] || invoice.pagamento.forma} icon={CreditCard} color="text-emerald-400" />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <Card className="border-border/40 bg-card/80 p-5">
                <div className="mb-4 flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-primary" />
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Emitente</span>
                </div>
                <p className="text-base font-semibold">{invoice.emitente.nome}</p>
                <p className="mt-1 text-sm text-muted-foreground">CNPJ {invoice.emitente.cnpj}</p>
                <p className="mt-1 text-xs text-muted-foreground/60">{invoice.emitente.endereco}</p>
                <p className="text-xs text-muted-foreground/60">IE: {invoice.emitente.ie} — IM: {invoice.emitente.im}</p>
              </Card>
              <Card className="border-border/40 bg-card/80 p-5">
                <div className="mb-4 flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-sky-400" />
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Destinatário</span>
                </div>
                <p className="text-base font-semibold">{invoice.destinatario.nome}</p>
                <p className="mt-1 text-sm text-muted-foreground">CNPJ {invoice.destinatario.cnpj}</p>
                <p className="mt-1 text-xs text-muted-foreground/60">{invoice.destinatario.endereco}</p>
                <p className="text-xs text-muted-foreground/60">IE: {invoice.destinatario.ie}</p>
              </Card>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <Card className="border-border/40 bg-card/80 md:col-span-2">
                <div className="flex items-center justify-between border-b border-border/40 px-5 py-3">
                  <span className="text-sm font-semibold">Produtos</span>
                  <span className="text-xs text-muted-foreground">{invoice.itens.length} itens</span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border/20 text-xs text-muted-foreground/60">
                        <th className="px-5 py-3 text-left font-medium">Código</th>
                        <th className="px-5 py-3 text-left font-medium">Descrição</th>
                        <th className="px-5 py-3 text-right font-medium">Qtd</th>
                        <th className="px-5 py-3 text-right font-medium">Unit.</th>
                        <th className="px-5 py-3 text-right font-medium">Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {invoice.itens.map((item) => (
                        <tr key={item.num} className="border-b border-border/10 transition-colors hover:bg-accent/30">
                          <td className="px-5 py-3 font-mono text-xs font-semibold text-primary">{item.codigo}</td>
                          <td className="px-5 py-3">{item.descricao}</td>
                          <td className="px-5 py-3 text-right font-mono text-sm">{item.qtd}</td>
                          <td className="px-5 py-3 text-right font-mono text-sm">{formatCurrency(item.unitario)}</td>
                          <td className="px-5 py-3 text-right font-semibold">{formatCurrency(item.total)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>

              <Card className="border-border/40 bg-card/80 p-5">
                <h3 className="mb-4 text-sm font-semibold">Eventos Recentes</h3>
                <div className="space-y-0">
                  {invoice.historico.slice(0, 4).map((evt, i) => (
                    <div key={i} className="relative pb-5 pl-6 last:pb-0">
                      <div className={`absolute left-0 top-1.5 h-3.5 w-3.5 rounded-full border-2 ${timelineDotColors[evt.tipo]}`} />
                      <p className="text-sm font-medium">{evt.titulo}</p>
                      <p className="text-xs text-muted-foreground">{evt.dataHora}</p>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          </TabsContent>

          {/* ===== PARTES ===== */}
          <TabsContent value="partes" className="mt-5 w-full min-w-0">
            <div className="grid w-full gap-5 md:grid-cols-2">
              <Card className="border-border/40 bg-card/80 p-6">
                <div className="mb-6 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Building2 className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold">Emitente</p>
                    <p className="text-xs text-muted-foreground">Dados do remetente da nota</p>
                  </div>
                </div>
                <div className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
                  <InfoField label="Razão Social">{invoice.emitente.nome}</InfoField>
                  <InfoField label="Nome Fantasia">{invoice.emitente.fantasia}</InfoField>
                  <InfoField label="CNPJ" mono>{invoice.emitente.cnpj}</InfoField>
                  <InfoField label="Inscrição Estadual" mono>{invoice.emitente.ie}</InfoField>
                  <InfoField label="Inscrição Municipal" mono>{invoice.emitente.im}</InfoField>
                  <InfoField label="CNAE Principal" mono>{invoice.emitente.cnae}</InfoField>
                  <InfoField label="Endereço" className="sm:col-span-2">{invoice.emitente.endereco}</InfoField>
                  <InfoField label="Município / UF">{invoice.emitente.municipio} — {invoice.emitente.uf}</InfoField>
                  <InfoField label="CEP" mono>{invoice.emitente.cep}</InfoField>
                  <InfoField label="Telefone">{invoice.emitente.telefone}</InfoField>
                  <InfoField label="E-mail"><span className="text-primary">{invoice.emitente.email}</span></InfoField>
                  <InfoField label="Regime Tributário">{invoice.emitente.regime}</InfoField>
                  <InfoField label="CRT">{invoice.emitente.crt}</InfoField>
                </div>
              </Card>
              <Card className="border-border/40 bg-card/80 p-6">
                <div className="mb-6 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-sky-500/10 text-sky-400">
                    <User className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold">Destinatário</p>
                    <p className="text-xs text-muted-foreground">Dados do destinatário da nota</p>
                  </div>
                </div>
                <div className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
                  <InfoField label="Razão Social">{invoice.destinatario.nome}</InfoField>
                  <InfoField label="Nome Fantasia">{invoice.destinatario.fantasia}</InfoField>
                  <InfoField label="CNPJ" mono>{invoice.destinatario.cnpj}</InfoField>
                  <InfoField label="Inscrição Estadual" mono>{invoice.destinatario.ie}</InfoField>
                  <InfoField label="Indicador IE">{invoice.destinatario.indicadorIE}</InfoField>
                  <InfoField label="Suframa">{invoice.destinatario.suframa}</InfoField>
                  <InfoField label="Endereço" className="sm:col-span-2">{invoice.destinatario.endereco}</InfoField>
                  <InfoField label="Município / UF">{invoice.destinatario.municipio} — {invoice.destinatario.uf}</InfoField>
                  <InfoField label="CEP" mono>{invoice.destinatario.cep}</InfoField>
                  <InfoField label="Telefone">{invoice.destinatario.telefone}</InfoField>
                  <InfoField label="E-mail"><span className="text-primary">{invoice.destinatario.email}</span></InfoField>
                </div>
              </Card>
            </div>
          </TabsContent>

          {/* ===== ITENS ===== */}
          <TabsContent value="itens" className="mt-5 w-full min-w-0">
            <Card className="w-full border-border/40 bg-card/80">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/40 px-5 py-3">
                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold">Lista de Itens</span>
                  <span className="rounded-full bg-background px-2.5 py-0.5 text-xs text-muted-foreground">{invoice.itens.length} itens</span>
                </div>
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type="text"
                    placeholder="Buscar item..."
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    className="h-9 rounded-lg border border-border/40 bg-background py-1.5 pl-9 pr-3 text-xs outline-none transition-colors placeholder:text-muted-foreground/60 focus:border-primary/60"
                  />
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border/20 text-xs text-muted-foreground/60">
                      <th className="px-5 py-3 text-left font-medium">#</th>
                      <th className="px-5 py-3 text-left font-medium">Código</th>
                      <th className="px-5 py-3 text-left font-medium">Descrição</th>
                      <th className="px-5 py-3 text-left font-medium">NCM</th>
                      <th className="px-5 py-3 text-left font-medium">CFOP</th>
                      <th className="px-5 py-3 text-center font-medium">Un.</th>
                      <th className="px-5 py-3 text-right font-medium">Qtd</th>
                      <th className="px-5 py-3 text-right font-medium">Valor Unit.</th>
                      <th className="px-5 py-3 text-right font-medium">Desconto</th>
                      <th className="px-5 py-3 text-right font-medium">Valor Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredItems.map((item) => (
                      <tr key={item.num} className="border-b border-border/10 transition-colors hover:bg-accent/30">
                        <td className="px-5 py-3 text-xs text-muted-foreground/60">{item.num}</td>
                        <td className="px-5 py-3 font-mono text-xs font-semibold text-primary">{item.codigo}</td>
                        <td className="px-5 py-3">
                          <p className="font-medium">{item.descricao}</p>
                          <p className="mt-0.5 text-xs text-muted-foreground/60">NCM {item.ncm} — CSOSN {item.csosn}</p>
                        </td>
                        <td className="px-5 py-3 text-xs text-muted-foreground">{item.ncm}</td>
                        <td className="px-5 py-3 font-mono text-sm text-sky-400">{item.cfop}</td>
                        <td className="px-5 py-3 text-center text-xs text-muted-foreground">{item.un}</td>
                        <td className="px-5 py-3 text-right font-mono text-sm">{item.qtd}</td>
                        <td className="px-5 py-3 text-right font-mono text-sm">{formatCurrency(item.unitario)}</td>
                        <td className={`px-5 py-3 text-right font-mono text-sm ${item.desconto > 0 ? 'text-rose-400' : 'text-muted-foreground/60'}`}>
                          {item.desconto > 0 ? `- ${formatCurrency(item.desconto)}` : '—'}
                        </td>
                        <td className="px-5 py-3 text-right font-semibold">{formatCurrency(item.total)}</td>
                      </tr>
                    ))}
                    {filteredItems.length === 0 && (
                      <tr>
                        <td colSpan={10} className="px-5 py-8 text-center text-sm text-muted-foreground">
                          Nenhum item encontrado
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </Card>
          </TabsContent>

          {/* ===== FINANCEIRO ===== */}
          <TabsContent value="financeiro" className="mt-5 w-full min-w-0">
            <div className="grid w-full gap-5 md:grid-cols-2">
              <Card className="border-border/40 bg-card/80 p-6">
                <div className="mb-5 flex items-center gap-2">
                  <Receipt className="h-4 w-4 text-primary" />
                  <span className="text-sm font-semibold">Totais do Documento</span>
                </div>
                <div className="space-y-0">
                  {[
                    { label: 'Valor dos Produtos', valor: invoice.totais.produtos },
                    { label: 'Frete', valor: invoice.totais.frete },
                    { label: 'Seguro', valor: invoice.totais.seguro },
                    { label: 'Desconto', valor: -invoice.totais.desconto },
                    { label: 'Outras Despesas', valor: invoice.totais.outrasDespesas },
                    { label: 'IPI', valor: invoice.totais.ipi },
                  ].map((row) => (
                    <div key={row.label} className="flex items-center justify-between border-b border-border/10 py-2.5 last:border-0">
                      <span className="text-sm text-muted-foreground">{row.label}</span>
                      <span className={`font-mono text-sm font-medium ${row.valor < 0 ? 'text-rose-400' : ''}`}>
                        {row.valor < 0 ? '- ' : ''}{formatCurrency(Math.abs(row.valor))}
                      </span>
                    </div>
                  ))}
                  <div className="mt-2 flex items-center justify-between border-t-2 border-primary py-3">
                    <span className="text-base font-bold">Total da Nota</span>
                    <span className="font-mono text-lg font-bold text-primary">{formatCurrency(invoice.totais.totalNota)}</span>
                  </div>
                </div>
              </Card>

              <Card className="border-border/40 bg-card/80 p-6">
                <div className="mb-5 flex items-center gap-2">
                  <Landmark className="h-4 w-4 text-amber-400" />
                  <span className="text-sm font-semibold">Tributos Incidentes</span>
                </div>
                <div className="space-y-4">
                  {invoice.impostos.map((tax) => (
                    <div key={tax.nome}>
                      <div className="mb-1.5 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="h-2 w-2 rounded-sm" style={{ backgroundColor: tax.cor }} />
                          <span className="text-sm font-medium">{tax.nome}</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-xs text-muted-foreground/60">{tax.aliquota}%</span>
                          <span className="min-w-[80px] text-right font-mono text-sm font-semibold">
                            {tax.valor > 0 ? formatCurrency(tax.valor) : '—'}
                          </span>
                        </div>
                      </div>
                      <div className="h-1.5 overflow-hidden rounded-full bg-background">
                        <div
                          className="h-full rounded-full transition-all duration-1000"
                          style={{ width: `${(tax.valor / maxImposto) * 100}%`, backgroundColor: tax.cor }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-5 flex items-center justify-between border-t border-border/40 pt-4">
                  <span className="text-sm text-muted-foreground">Total de Tributos</span>
                  <span className="font-mono text-base font-bold text-amber-400">{formatCurrency(totalTributos)}</span>
                </div>
                <div className="mt-1 flex items-center justify-between">
                  <span className="text-xs text-muted-foreground/60">Carga tributária efetiva</span>
                  <span className="font-mono text-sm font-semibold">{cargaTributaria}%</span>
                </div>
              </Card>

              <Card className="border-border/40 bg-card/80 p-6 md:col-span-2">
                <div className="mb-5 flex items-center gap-2">
                  <CreditCard className="h-4 w-4 text-emerald-400" />
                  <span className="text-sm font-semibold">Condições de Pagamento</span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border/20 text-xs text-muted-foreground/60">
                        <th className="px-4 py-3 text-left font-medium">Forma</th>
                        <th className="px-4 py-3 text-left font-medium">Meio</th>
                        <th className="px-4 py-3 text-left font-medium">Parcela</th>
                        <th className="px-4 py-3 text-right font-medium">Valor</th>
                        <th className="px-4 py-3 text-left font-medium">Vencimento</th>
                        <th className="px-4 py-3 text-left font-medium">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-b border-border/10">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-sky-500/10 text-sky-400">
                              <CreditCard className="h-3.5 w-3.5" />
                            </div>
                            <span>{invoice.pagamento.forma}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3">{invoice.pagamento.meio}</td>
                        <td className="px-4 py-3">{invoice.pagamento.parcelas}/{invoice.pagamento.parcelas}</td>
                        <td className="px-4 py-3 text-right font-semibold">{formatCurrency(invoice.pagamento.valor)}</td>
                        <td className="px-4 py-3 font-mono">{invoice.pagamento.vencimento}</td>
                        <td className="px-4 py-3">
                          <Badge variant="secondary" className="bg-amber-500/15 text-amber-300">
                            <span className="mr-1.5 inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-current" />
                            {invoice.pagamento.status}
                          </Badge>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <div className="mt-4 flex items-start gap-2.5 rounded-lg bg-background p-3">
                  <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-400" />
                  <p className="text-xs text-muted-foreground/60">
                    Boleto gerado automaticamente. O documento será enviado para o e-mail cadastrado do destinatário.
                  </p>
                </div>
              </Card>
            </div>
          </TabsContent>

          {/* ===== LOGÍSTICA ===== */}
          <TabsContent value="logistica" className="mt-5 w-full min-w-0">
            <div className="grid w-full gap-5 md:grid-cols-2">
              <Card className="border-border/40 bg-card/80 p-6">
                <div className="mb-5 flex items-center gap-2">
                  <Truck className="h-4 w-4 text-sky-400" />
                  <span className="text-sm font-semibold">Transportador</span>
                </div>
                <div className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
                  <InfoField label="Razão Social">{invoice.transporte.nome}</InfoField>
                  <InfoField label="CNPJ/CPF" mono>{invoice.transporte.cnpj}</InfoField>
                  <InfoField label="Inscrição Estadual" mono>{invoice.transporte.ie}</InfoField>
                  <InfoField label="Frete por Conta">{invoice.transporte.freteConta}</InfoField>
                  <InfoField label="Modal">{invoice.transporte.modal}</InfoField>
                  <InfoField label="UF Início">{invoice.transporte.uf}</InfoField>
                  <InfoField label="UF Fim">{invoice.destinatario.uf}</InfoField>
                  <InfoField label="Placa do Veículo">
                    <span className="font-mono text-base font-semibold tracking-wider">{invoice.transporte.placa}</span>
                  </InfoField>
                  <InfoField label="RNTC" mono>{invoice.transporte.rntc}</InfoField>
                  <InfoField label="CPF do Motorista" mono>{invoice.transporte.cpfMotorista}</InfoField>
                </div>
              </Card>
              <Card className="border-border/40 bg-card/80 p-6">
                <div className="mb-5 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Package className="h-4 w-4 text-primary" />
                    <span className="text-sm font-semibold">Volumes Transportados</span>
                  </div>
                  <span className="rounded-full bg-background px-2.5 py-0.5 text-xs text-muted-foreground">
                    {invoice.volumes.length} volumes
                  </span>
                </div>
                <div className="space-y-3">
                  {invoice.volumes.map((vol) => (
                    <div key={vol.numero} className="rounded-lg border border-border/20 bg-background p-4">
                      <div className="mb-3 flex items-center justify-between">
                        <span className="text-sm font-semibold">Volume {vol.numero}</span>
                        <span className="text-xs text-muted-foreground/60">{vol.tipo}</span>
                      </div>
                      <div className="grid gap-3 sm:grid-cols-3">
                        <InfoField label="Quantidade">{vol.qtdVolumes}</InfoField>
                        <InfoField label="Peso Bruto">{vol.pesoBruto.toFixed(3)} kg</InfoField>
                        <InfoField label="Peso Líquido">{vol.pesoLiquido.toFixed(3)} kg</InfoField>
                        <InfoField label="Comprimento">{vol.comprimento.toFixed(2)} m</InfoField>
                        <InfoField label="Largura">{vol.largura.toFixed(2)} m</InfoField>
                        <InfoField label="Altura">{vol.altura.toFixed(2)} m</InfoField>
                      </div>
                      <div className="mt-3">
                        <InfoField label="Marcas / Numeração" mono>{vol.marcas}</InfoField>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          </TabsContent>

          {/* ===== HISTÓRICO ===== */}
          <TabsContent value="historico" className="mt-5 w-full min-w-0">
            <div className="grid w-full gap-5 md:grid-cols-3">
              <Card className="border-border/40 bg-card/80 p-6 md:col-span-2">
                <div className="mb-6 flex items-center gap-2">
                  <Clock className="h-4 w-4 text-primary" />
                  <span className="text-sm font-semibold">Linha do Tempo</span>
                </div>
                <div className="space-y-0">
                  {invoice.historico.map((evt, i) => (
                    <div key={i} className="relative pb-6 pl-7 last:pb-0">
                      <div className={`absolute left-0 top-1.5 h-4 w-4 rounded-full border-2 ${timelineDotColors[evt.tipo]}`} />
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-semibold">{evt.titulo}</p>
                          {i === 0 && (
                            <Badge variant="secondary" className="bg-emerald-500/15 px-1.5 py-0 text-[10px] text-emerald-300">
                              Final
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground">{evt.dataHora}</p>
                        {evt.detalhes && (
                          <pre className="mt-1 rounded-lg bg-background p-2.5 text-xs text-muted-foreground">{evt.detalhes}</pre>
                        )}
                        {evt.descricao && !evt.detalhes && (
                          <p className="text-xs text-muted-foreground/80">{evt.descricao}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </Card>

              <div className="space-y-4">
                <Card className="border-border/40 bg-card/80 p-6">
                  <div className="mb-4 flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-emerald-400" />
                    <span className="text-sm font-semibold">Protocolo</span>
                  </div>
                  <div className="space-y-4">
                    <InfoField label="Número do Protocolo" mono className="break-all text-[11px]">
                      {invoice.protocolo}
                    </InfoField>
                    <InfoField label="Data de Autorização">{invoice.historico[0].dataHora}</InfoField>
                    <InfoField label="Motivo"><span className="text-emerald-400">Autorizado o uso da NF-e</span></InfoField>
                    <InfoField label="Versão do XML" mono>4.00</InfoField>
                  </div>
                </Card>
                <Card className="border-border/40 bg-card/80 p-6">
                  <div className="mb-4 flex items-center gap-2">
                    <Fingerprint className="h-4 w-4 text-muted-foreground/60" />
                    <span className="text-sm font-semibold">Auditoria</span>
                  </div>
                  <div className="space-y-4">
                    <InfoField label="Usuário Responsável">{invoice.usuario}</InfoField>
                    <InfoField label="E-mail"><span className="text-primary">{invoice.emailUsuario}</span></InfoField>
                    <InfoField label="IP de Origem" mono>{invoice.ipOrigem}</InfoField>
                    <InfoField label="Sistema">{invoice.sistema}</InfoField>
                    <InfoField label="Ambiente">
                      <Badge variant="secondary" className="bg-sky-500/15 px-1.5 py-0 text-[10px] text-sky-300">
                        {invoice.ambiente}
                      </Badge>
                    </InfoField>
                  </div>
                </Card>
              </div>
            </div>
          </TabsContent>

          {/* ===== ANEXOS ===== */}
          <TabsContent value="anexos" className="mt-5 w-full min-w-0">
            <div className="grid w-full gap-5 md:grid-cols-2">
              <Card className="border-border/40 bg-card/80 p-6">
                <div className="mb-5 flex items-center gap-2">
                  <FileText className="h-4 w-4 text-primary" />
                  <span className="text-sm font-semibold">DANFE — Documento Auxiliar</span>
                </div>
                <div className="flex flex-col items-center gap-4 rounded-lg border border-border/20 bg-background p-8">
                  <div className="w-full max-w-[300px] rounded-md bg-white p-4 text-[#111]">
                    <div className="mb-3 flex items-start justify-between border-b-2 border-black pb-2">
                      <div>
                        <p className="text-[8px] font-bold text-gray-400">DANFE</p>
                        <p className="text-[6px] text-gray-400">Documento Auxiliar da Nota Fiscal Eletrônica</p>
                      </div>
                      <div className="text-right">
                        <p className="text-[7px] font-bold">NFe {invoice.numero}</p>
                        <p className="text-[6px] text-gray-500">Série {invoice.serie}</p>
                      </div>
                    </div>
                    <div className="mb-2">
                      <p className="text-[5px] text-gray-400">EMITENTE</p>
                      <p className="text-[7px] font-bold">{invoice.emitente.nome}</p>
                      <p className="text-[5px] text-gray-500">{invoice.emitente.cnpj}</p>
                    </div>
                    <div className="mb-2">
                      <p className="text-[5px] text-gray-400">DESTINATÁRIO</p>
                      <p className="text-[7px] font-bold">{invoice.destinatario.nome}</p>
                      <p className="text-[5px] text-gray-500">{invoice.destinatario.cnpj}</p>
                    </div>
                    <div className="border-t border-gray-300 pt-1">
                      <div className="mb-1 flex gap-1 text-[5px] text-gray-400">
                        <span className="w-10">ITEM</span>
                        <span className="flex-1">DESCRIÇÃO</span>
                        <span className="w-6 text-right">QTD</span>
                        <span className="w-10 text-right">TOTAL</span>
                      </div>
                      {invoice.itens.slice(0, 2).map((item) => (
                        <div key={item.num} className="mb-0.5 flex gap-1 text-[5px]">
                          <span className="w-10">{item.num}</span>
                          <span className="flex-1 truncate">{item.descricao}</span>
                          <span className="w-6 text-right">{item.qtd}</span>
                          <span className="w-10 text-right">{item.total.toFixed(2)}</span>
                        </div>
                      ))}
                      <p className="mt-1 text-center text-[5px] text-gray-400">... mais {invoice.itens.length - 2} itens ...</p>
                    </div>
                    <div className="mt-2 flex items-center justify-between border-t-2 border-black pt-2">
                      <div>
                        <p className="text-[5px] text-gray-400">TOTAL DA NOTA</p>
                        <p className="text-xs font-black">{formatCurrency(invoice.totais.totalNota)}</p>
                      </div>
                      <div className="flex h-12 w-12 items-center justify-center rounded border border-gray-300">
                        <div className="h-10 w-10 rounded-sm opacity-70" style={{ background: 'repeating-conic-gradient(#000 0% 25%, #fff 0% 50%) 50%/8px 8px' }} />
                      </div>
                    </div>
                  </div>
                </div>
                <div className="mt-4 flex gap-2">
                  <Button className="flex-1 gap-1.5">
                    <Download className="h-4 w-4" /> Baixar PDF
                  </Button>
                  <Button variant="outline" className="gap-1.5">
                    <Eye className="h-4 w-4" /> Visualizar
                  </Button>
                </div>
              </Card>

              <Card className="border-border/40 bg-card/80 p-6">
                <div className="mb-5 flex items-center gap-2">
                  <FileText className="h-4 w-4 text-amber-400" />
                  <span className="text-sm font-semibold">XML — Fonte Oficial</span>
                </div>
                <XmlViewer xml={invoice.xml} />
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
  )

  if (embedded) return content

  return <Layout>{content}</Layout>
}

export default NfeDetail
