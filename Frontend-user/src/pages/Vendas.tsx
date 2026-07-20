import { useMemo } from 'react'
import { useHead } from '@unhead/react'
import { ArrowRight, FileText, ReceiptText, Route, ShoppingCart } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

import Layout from '@/components/Layout'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  formatSalesCurrency,
  nextCommissionBatch,
  salesChannelDefinitions,
  salesHubRecords,
  type Canal,
  type SalesCounterKey,
  type Venda,
} from '@/data/sales-hub'
import { cn } from '@/lib/utils'

type ChannelMetric = {
  key: string
  label: string
  value: string | number
  valueClassName?: string
  detail?: string
  filter?: SalesCounterKey
  clickable?: boolean
}

const channelIcons: Record<Canal, typeof ShoppingCart> = {
  balcao: ShoppingCart,
  atacado: ReceiptText,
  campo: Route,
}

const channelSubtitles: Record<Canal, string> = {
  balcao: 'Cliente presente, pagamento no ato',
  atacado: 'Venda com prazo e análise de crédito',
  campo: 'Venda externa via representante',
}

function isToday(record: Venda) {
  return record.criadoEm.includes('18/07/2026')
}

function isIssuedOrAfter(record: Venda) {
  return ['emitido', 'autorizado', 'recebido', 'comissao_liberada'].includes(record.estado)
}

function getCounterRecords(channel: Canal, counter: SalesCounterKey) {
  return salesHubRecords.filter((record) => {
    if (record.canal !== channel) return false
    if (counter === 'rejeitado') return record.estado === 'rejeitado'
    if (counter === 'aguardando_liberacao') return record.estado === 'reservado' && Boolean(record.bloqueadoPorLimite)
    if (counter === 'aguardando_fornecedor') return record.estado === 'reservado_aguardando_fornecedor'
    if (counter === 'a_receber') return record.estado === 'a_receber'
    if (counter === 'comissao_liberada') return record.estado === 'comissao_liberada'
    if (counter === 'pendente_sincronizacao') return record.estado === 'pendente_sincronizacao'
    return false
  })
}

function getChannelMetrics(channel: Canal): ChannelMetric[] {
  if (channel === 'balcao') {
    const todayIssued = salesHubRecords.filter((record) => record.canal === channel && isToday(record) && isIssuedOrAfter(record)).length
    const rejected = getCounterRecords(channel, 'rejeitado').length

    return [
      { key: 'vendas-hoje', label: 'Vendas hoje', value: todayIssued, valueClassName: 'text-emerald-300' },
      {
        key: 'rejeitado',
        label: 'Rejeitado — corrigir',
        value: rejected,
        valueClassName: rejected > 0 ? 'text-rose-300' : 'text-emerald-300',
        filter: 'rejeitado',
        clickable: true,
      },
    ]
  }

  const baseMetrics: ChannelMetric[] = [
    {
      key: 'aguardando-liberacao',
      label: 'Aguardando liberação',
      value: getCounterRecords(channel, 'aguardando_liberacao').length,
      filter: 'aguardando_liberacao',
      clickable: true,
    },
    {
      key: 'aguardando-fornecedor',
      label: 'Aguardando fornecedor',
      value: getCounterRecords(channel, 'aguardando_fornecedor').length,
      filter: 'aguardando_fornecedor',
      clickable: true,
    },
    {
      key: 'a-receber',
      label: 'A receber',
      value: formatSalesCurrency(getCounterRecords(channel, 'a_receber').reduce((sum, record) => sum + record.valor, 0)),
      detail: (() => {
        const overdue = getCounterRecords(channel, 'a_receber').filter((record) => record.vencido).length
        return overdue > 0 ? `${overdue} vencido${overdue > 1 ? 's' : ''}` : undefined
      })(),
      filter: 'a_receber',
      clickable: true,
    },
    {
      key: 'comissao-liberada',
      label: 'Comissão liberada',
      value: (() => {
        const total = getCounterRecords(channel, 'comissao_liberada').reduce((sum, record) => sum + record.valor * 0.035, 0)
        return total > 0 ? formatSalesCurrency(total) : `Próx. cálculo: ${nextCommissionBatch}`
      })(),
    },
  ]

  const withColors = baseMetrics.map((metric) => {
    if (metric.key === 'a-receber') return { ...metric, valueClassName: metric.detail ? 'text-rose-300' : 'text-emerald-300' }
    if (metric.key === 'comissao-liberada') return { ...metric, valueClassName: 'text-primary' }
    const value = Number(metric.value)
    return { ...metric, valueClassName: value > 0 ? 'text-amber-300' : 'text-emerald-300' }
  })

  if (channel !== 'campo') return withColors

  const sync = getCounterRecords(channel, 'pendente_sincronizacao').length
  return [
    {
      key: 'pendente-sincronizacao',
      label: 'Pendente de sincronização',
      value: sync,
      valueClassName: sync > 0 ? 'text-sky-300' : 'text-emerald-300',
      filter: 'pendente_sincronizacao',
      clickable: true,
    },
    ...withColors,
  ]
}

function Vendas() {
  const navigate = useNavigate()
  const quotesCount = useMemo(() => salesHubRecords.filter((record) => record.estado === 'cotado').length, [])

  useHead({ title: 'Vendas - Frontend Grupo Empresarial' })

  const openChannel = (channel: Canal) => {
    navigate(channel === 'balcao' ? '/vendas/balcao' : `/vendas/${channel}`)
  }

  const openChannelList = (channel: Canal, filter?: SalesCounterKey) => {
    const search = filter ? `?filtro=${filter}` : ''
    navigate(`/vendas/${channel}/lista${search}`)
  }

  return (
    <Layout>
      <div className="w-full min-w-0 space-y-4 animate-in fade-in duration-500">
        <button
          type="button"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-primary"
          onClick={() => navigate('/vendas/cotacoes')}
        >
          <FileText className="h-4 w-4" />
          Cotações em aberto ({quotesCount})
        </button>

        <section className="grid gap-4 xl:grid-cols-3">
          {salesChannelDefinitions.map((channel) => {
            const ChannelIcon = channelIcons[channel.id]
            const metrics = getChannelMetrics(channel.id)

            return (
              <Card key={channel.id} className="flex h-full min-h-[310px] flex-col border-border/40 bg-card/80">
                <CardHeader className="pb-3">
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/15 text-primary">
                      <ChannelIcon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <CardTitle className="text-base font-semibold">{channel.title}</CardTitle>
                      <p className="mt-1 text-sm text-muted-foreground">{channelSubtitles[channel.id]}</p>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="flex flex-1 flex-col gap-4">
                  <div className={cn('grid gap-2 text-sm', channel.id === 'balcao' ? 'grid-cols-2' : 'grid-cols-2')}>
                    {metrics.map((metric) => {
                      const content = (
                        <>
                          <div className="text-xs text-muted-foreground">{metric.label}</div>
                          <div className={cn('mt-1 truncate font-semibold', metric.valueClassName)}>{metric.value}</div>
                          {metric.detail && <div className="mt-1 text-xs text-rose-300">{metric.detail}</div>}
                        </>
                      )

                      if (!metric.clickable || !metric.filter) {
                        return (
                          <div key={metric.key} className="min-h-[58px] rounded-lg bg-background/55 p-2.5">
                            {content}
                          </div>
                        )
                      }

                      return (
                        <button
                          key={metric.key}
                          type="button"
                          className="min-h-[58px] rounded-lg border border-transparent bg-background/55 p-2.5 text-left transition-colors hover:border-primary/45 hover:bg-background/65"
                          onClick={() => openChannelList(channel.id, metric.filter)}
                        >
                          {content}
                        </button>
                      )
                    })}
                  </div>

                  <div className="mt-auto grid grid-cols-2 gap-2">
                    <Button type="button" className="h-10 gap-2 rounded-lg" onClick={() => openChannel(channel.id)}>
                      Nova venda
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                    <Button type="button" variant="outline" className="h-10 rounded-lg" onClick={() => openChannelList(channel.id)}>
                      Ver todas
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </section>
      </div>
    </Layout>
  )
}

export default Vendas
