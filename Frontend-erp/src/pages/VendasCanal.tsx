import { useMemo, useState } from 'react'
import { useHead } from '@unhead/react'
import { ArrowLeft, Grid2X2, List, Search, ShieldAlert, UserCheck } from 'lucide-react'
import { useNavigate, useParams } from 'react-router-dom'

import Layout from '@/components/Layout'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import {
  formatSalesCurrency,
  getSalesChannelLabel,
  salesChannelDefinitions,
  salesHubRecords,
  salesStateLabels,
  type Canal,
  type EstadoVenda,
  type Venda,
} from '@/data/sales-hub'
import { cn } from '@/lib/utils'

type ProductView = 'cards' | 'table'

const itemTableGrid = 'grid-cols-[minmax(280px,1fr)_96px_132px_180px_150px]'

const stateClass: Partial<Record<EstadoVenda, string>> = {
  cotado: 'border-primary/35 bg-primary/10 text-primary',
  reservado: 'border-sky-400/40 bg-sky-400/10 text-sky-200',
  reservado_aguardando_fornecedor: 'border-amber-400/40 bg-amber-400/10 text-amber-200',
  faturado: 'border-sky-400/40 bg-sky-400/10 text-sky-200',
  emitido: 'border-sky-400/40 bg-sky-400/10 text-sky-200',
  autorizado: 'border-emerald-400/40 bg-emerald-400/10 text-emerald-200',
  a_receber: 'border-emerald-400/40 bg-emerald-400/10 text-emerald-200',
  recebido: 'border-emerald-400/40 bg-emerald-400/10 text-emerald-200',
  comissao_liberada: 'border-primary/35 bg-primary/10 text-primary',
  rejeitado: 'border-rose-400/40 bg-rose-400/10 text-rose-200',
  cancelado: 'border-rose-400/40 bg-rose-400/10 text-rose-200',
  pendente_sincronizacao: 'border-sky-400/40 bg-sky-400/10 text-sky-200',
}

function isSupportedChannel(value: string | undefined): value is Exclude<Canal, 'balcao'> {
  return value === 'atacado' || value === 'campo'
}

function getDueLabel(record: Venda) {
  if (record.estado === 'cotado') return '7 dias'
  if (record.estado === 'a_receber') return record.vencido ? 'vencido' : record.previsao || '28 dias'
  return record.canal === 'campo' ? '30 dias' : '28 dias'
}

function getActionContent(record: Venda) {
  if (record.canal === 'campo' && record.estado === 'pendente_sincronizacao') {
    return {
      status: 'Pendente de sincronização',
      primary: 'Aguardando conexão',
      disabled: true,
      secondary: [],
    }
  }

  if (record.bloqueadoPorLimite) {
    return {
      status: 'Aguardando aprovação do gestor',
      primary: 'Aguardando aprovação do gestor',
      disabled: true,
      secondary: ['Cancelar venda'],
    }
  }

  if (record.estado === 'cotado') return { primary: 'Converter em pedido', secondary: ['Enviar ao cliente', 'Gerar PDF'] }
  if (record.estado === 'reservado' || record.estado === 'reservado_aguardando_fornecedor') return { primary: 'Faturar', secondary: ['Cancelar venda'] }
  if (record.estado === 'faturado') return { primary: 'Emitir nota', secondary: ['Voltar para reserva'] }
  if (record.estado === 'emitido') return { status: 'Enviado à SEFAZ', primary: undefined, secondary: ['Solicitar devolução'] }
  if (record.estado === 'autorizado') return { status: `Autorizado em ${record.atualizadoEm}`, primary: undefined, secondary: ['Solicitar devolução'] }
  if (record.estado === 'a_receber') return { status: 'Títulos gerados', primary: undefined, secondary: [] }
  if (record.estado === 'recebido') return { status: 'Recebido', primary: undefined, secondary: ['Solicitar devolução'] }
  return { primary: undefined, secondary: [] }
}

function availabilityForItem(item: Venda['itens'][number]) {
  if (item.estoqueNoMomentoDaReserva === 'insuficiente') {
    return {
      label: `Aguardando fornecedor — ${item.prazoReposicaoEstimado || 'prazo a confirmar'}`,
      className: 'text-amber-300',
    }
  }
  return { label: 'Disponível', className: 'text-emerald-300' }
}

function VendasCanal() {
  const navigate = useNavigate()
  const { canal } = useParams()
  const activeChannel = isSupportedChannel(canal) ? canal : 'atacado'
  const channel = salesChannelDefinitions.find((definition) => definition.id === activeChannel)
  const [query, setQuery] = useState('')
  const [productView, setProductView] = useState<ProductView>('cards')

  useHead({ title: `${getSalesChannelLabel(activeChannel)} - Vendas - Frontend Grupo Empresarial` })

  const channelRecords = useMemo(() => salesHubRecords.filter((record) => record.canal === activeChannel), [activeChannel])
  const activeRecord = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    if (!normalized) return channelRecords[0]
    return channelRecords.find((record) => `${record.cliente} ${record.id} ${record.vendedor} ${record.itens.map((item) => item.nome).join(' ')}`.toLowerCase().includes(normalized)) || channelRecords[0]
  }, [channelRecords, query])

  const action = getActionContent(activeRecord)
  const isReadonlySync = activeChannel === 'campo' && activeRecord.estado === 'pendente_sincronizacao'
  const commission = activeRecord.valor * 0.035
  const itemsCount = activeRecord.itens.reduce((sum, item) => sum + item.quantidade, 0)

  return (
    <Layout>
      <div className="w-full min-w-0 space-y-4 animate-in fade-in duration-500">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
          <div className="min-w-0">
            <Button type="button" variant="outline" className="mb-3 h-9 gap-2 rounded-lg" onClick={() => navigate('/vendas')}>
              <ArrowLeft className="h-4 w-4" />
              Vendas
            </Button>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-semibold tracking-tight">{channel?.title}</h1>
              <Badge variant="outline" className={cn('rounded-md', stateClass[activeRecord.estado])}>
                {salesStateLabels[activeRecord.estado]}
              </Badge>
              {activeRecord.bloqueadoPorLimite && (
                <Badge variant="outline" className="rounded-md border-amber-400/40 bg-amber-400/10 text-amber-200">
                  Aguardando liberação de crédito
                </Badge>
              )}
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              {activeChannel === 'campo'
                ? `${channel?.context} · ${activeRecord.vendedor} · ${isReadonlySync ? 'Aguardando conexão' : `Sincronizado às ${activeRecord.atualizadoEm.slice(-5)}`}`
                : channel?.context}
            </p>
          </div>

          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4 xl:min-w-[620px]">
            {[
              ['Total', formatSalesCurrency(activeRecord.valor)],
              ['Comissão estimada', formatSalesCurrency(commission)],
              ['Itens', itemsCount],
              ['Prazo de pagamento', getDueLabel(activeRecord)],
            ].map(([label, value]) => (
              <div key={label} className="rounded-xl border border-border/40 bg-card/80 px-3 py-2">
                <div className="text-xs text-muted-foreground">{label}</div>
                <div className="mt-1 truncate font-semibold">{value}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(340px,380px)] 2xl:grid-cols-[minmax(0,1fr)_minmax(380px,420px)]">
          <div className={cn('min-w-0 space-y-4', isReadonlySync && 'opacity-70')}>
            <Card className="border-border/40 bg-card/80">
              <CardContent className="p-4">
                <div className="relative min-w-0">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Buscar cliente, produto, vendedor ou código da venda"
                    className="h-11 bg-background/70 pl-9"
                  />
                </div>

                <div className="mt-3 rounded-xl border border-border/40 bg-background/55 p-3">
                  <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                    <div className="flex min-w-0 items-start gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/15 text-primary">
                        <UserCheck className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="truncate text-sm font-semibold">{activeRecord.cliente}</div>
                        <div className="mt-1 text-xs text-muted-foreground">{activeRecord.id} · {activeRecord.unidade} · {activeRecord.vendedor}</div>
                      </div>
                    </div>
                    <Badge variant="secondary" className="w-fit rounded-md">{getSalesChannelLabel(activeRecord.canal)}</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="flex items-center justify-between gap-3">
              <div className="text-sm font-semibold">Itens da venda</div>
              <div className="grid grid-cols-2 rounded-lg border border-border/40 bg-background/60 p-1 lg:w-[220px]">
                <Button type="button" variant={productView === 'cards' ? 'secondary' : 'ghost'} className="h-9 gap-2 rounded-md" onClick={() => setProductView('cards')}>
                  <Grid2X2 className="h-4 w-4" />
                  Cards
                </Button>
                <Button type="button" variant={productView === 'table' ? 'secondary' : 'ghost'} className="h-9 gap-2 rounded-md" onClick={() => setProductView('table')}>
                  <List className="h-4 w-4" />
                  Tabela
                </Button>
              </div>
            </div>

            {productView === 'cards' ? (
              <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-3">
                {activeRecord.itens.map((item) => {
                  const availability = availabilityForItem(item)
                  const total = item.quantidade * item.precoUnitario * (1 - item.desconto)

                  return (
                    <Card key={`${activeRecord.id}-${item.produtoId}`} className="border-border/40 bg-card/80">
                      <CardContent className="space-y-3 p-3.5">
                        <div className="line-clamp-2 min-h-[2.5rem] font-semibold leading-5">{item.nome}</div>
                        <div className="grid grid-cols-2 gap-2 text-sm">
                          <div className="min-h-[58px] rounded-lg bg-background/55 p-2.5">
                            <div className="text-xs text-muted-foreground">Qtd</div>
                            <div className="mt-1 font-semibold">{item.quantidade}</div>
                          </div>
                          <div className="min-h-[58px] rounded-lg bg-background/55 p-2.5">
                            <div className="text-xs text-muted-foreground">Valor</div>
                            <div className="mt-1 font-semibold">{formatSalesCurrency(total)}</div>
                          </div>
                          <div className="col-span-2 min-h-[58px] rounded-lg bg-background/55 p-2.5">
                            <div className="text-xs text-muted-foreground">Disponibilidade</div>
                            <div className={cn('mt-1 truncate font-semibold', availability.className)}>{availability.label}</div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  )
                })}
              </div>
            ) : (
              <ScrollArea className="w-full rounded-xl border border-border/30">
                <div className="min-w-[920px] p-2">
                  <div className={cn('grid gap-2 rounded-lg bg-background/70 px-3 py-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground', itemTableGrid)}>
                    <span>Produto</span>
                    <span>Qtd</span>
                    <span className="text-right">Valor</span>
                    <span>Disponibilidade</span>
                    <span>Fornecedor</span>
                  </div>
                  <div className="mt-2 space-y-1">
                    {activeRecord.itens.map((item) => {
                      const availability = availabilityForItem(item)
                      return (
                        <div key={`${activeRecord.id}-${item.produtoId}`} className={cn('grid items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-background/55', itemTableGrid)}>
                          <span className="truncate font-medium">{item.nome}</span>
                          <span>{item.quantidade}</span>
                          <span className="text-right font-mono font-semibold">{formatSalesCurrency(item.quantidade * item.precoUnitario * (1 - item.desconto))}</span>
                          <span className={cn('truncate font-medium', availability.className)}>{availability.label}</span>
                          <span className="truncate text-muted-foreground">{item.fornecedor || 'Estoque próprio'}</span>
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
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="font-semibold">Resumo</div>
                    <div className="mt-1 text-xs text-muted-foreground">{activeRecord.proximoEvento || 'Sem pendência registrada'}</div>
                  </div>
                  {activeRecord.bloqueadoPorLimite && <ShieldAlert className="h-4 w-4 text-amber-300" />}
                </div>

                <Separator />

                <div className="space-y-2 text-sm">
                  <div className="flex justify-between gap-3">
                    <span className="text-muted-foreground">Estado</span>
                    <span className="font-medium">{salesStateLabels[activeRecord.estado]}</span>
                  </div>
                  <div className="flex justify-between gap-3">
                    <span className="text-muted-foreground">Total</span>
                    <span className="font-medium">{formatSalesCurrency(activeRecord.valor)}</span>
                  </div>
                  <div className="flex justify-between gap-3">
                    <span className="text-muted-foreground">Comissão</span>
                    <span className="font-medium text-primary">{formatSalesCurrency(commission)}</span>
                  </div>
                </div>

                {activeRecord.estado === 'a_receber' ? (
                  <div className="rounded-lg border border-border/40 bg-background/55 p-3 text-sm">
                    <div className="flex justify-between gap-3">
                      <span className="text-muted-foreground">Parcela 1</span>
                      <span className="font-medium">{formatSalesCurrency(activeRecord.valor)}</span>
                    </div>
                    <div className={cn('mt-1 text-xs', activeRecord.vencido ? 'text-rose-300' : 'text-muted-foreground')}>
                      Vencimento: {activeRecord.previsao || 'A confirmar'}
                    </div>
                  </div>
                ) : (
                  <div className="grid gap-2">
                    {action.status && <div className="rounded-lg bg-background/55 p-3 text-sm text-muted-foreground">{action.status}</div>}
                    {action.primary && (
                      <Button className="h-10 rounded-lg" disabled={action.disabled}>
                        {action.primary}
                      </Button>
                    )}
                    {action.secondary.length > 0 && (
                      <div className="grid grid-cols-2 gap-2">
                        {action.secondary.map((label) => (
                          <Button key={label} variant="outline" className="rounded-lg" disabled={isReadonlySync}>
                            {label}
                          </Button>
                        ))}
                      </div>
                    )}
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

export default VendasCanal
