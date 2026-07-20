import { useMemo } from 'react'
import { useHead } from '@unhead/react'
import { ArrowLeft } from 'lucide-react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'

import Layout from '@/components/Layout'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area'
import {
  formatSalesCurrency,
  getSalesChannelLabel,
  salesCounterLabels,
  salesHubRecords,
  salesStateLabels,
  type Canal,
  type SalesCounterKey,
  type Venda,
} from '@/data/sales-hub'
import { cn } from '@/lib/utils'

const listGrid = 'grid-cols-[minmax(260px,1fr)_180px_140px_150px_150px_150px]'

function isChannel(value: string | undefined): value is Canal {
  return value === 'balcao' || value === 'atacado' || value === 'campo'
}

function isCounter(value: string | null): value is SalesCounterKey {
  return value === 'rejeitado'
    || value === 'aguardando_liberacao'
    || value === 'aguardando_fornecedor'
    || value === 'a_receber'
    || value === 'comissao_liberada'
    || value === 'pendente_sincronizacao'
}

function matchesCounter(record: Venda, counter: SalesCounterKey) {
  if (counter === 'rejeitado') return record.estado === 'rejeitado'
  if (counter === 'aguardando_liberacao') return record.estado === 'reservado' && Boolean(record.bloqueadoPorLimite)
  if (counter === 'aguardando_fornecedor') return record.estado === 'reservado_aguardando_fornecedor'
  if (counter === 'a_receber') return record.estado === 'a_receber'
  if (counter === 'comissao_liberada') return record.estado === 'comissao_liberada'
  if (counter === 'pendente_sincronizacao') return record.estado === 'pendente_sincronizacao'
  return false
}

function statusClass(record: Venda) {
  if (record.estado === 'rejeitado' || record.estado === 'cancelado') return 'border-rose-400/40 bg-rose-400/10 text-rose-200'
  if (record.bloqueadoPorLimite || record.estado === 'reservado_aguardando_fornecedor') return 'border-amber-400/40 bg-amber-400/10 text-amber-200'
  if (record.estado === 'pendente_sincronizacao') return 'border-sky-400/40 bg-sky-400/10 text-sky-200'
  if (record.estado === 'recebido' || record.estado === 'comissao_liberada' || record.estado === 'autorizado') return 'border-emerald-400/40 bg-emerald-400/10 text-emerald-200'
  return 'border-border/40 bg-secondary/60 text-muted-foreground'
}

function VendasLista() {
  const navigate = useNavigate()
  const { canal } = useParams()
  const [searchParams] = useSearchParams()
  const activeChannel = isChannel(canal) ? canal : 'balcao'
  const filter = searchParams.get('filtro')
  const activeFilter = isCounter(filter) ? filter : undefined

  useHead({ title: `${getSalesChannelLabel(activeChannel)} - Lista de vendas - Frontend Grupo Empresarial` })

  const records = useMemo(() => {
    return salesHubRecords.filter((record) => {
      if (record.canal !== activeChannel) return false
      if (!activeFilter) return true
      return matchesCounter(record, activeFilter)
    })
  }, [activeChannel, activeFilter])

  return (
    <Layout>
      <div className="w-full min-w-0 space-y-4 animate-in fade-in duration-500">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <Button type="button" variant="outline" className="mb-3 h-9 gap-2 rounded-lg" onClick={() => navigate('/vendas')}>
              <ArrowLeft className="h-4 w-4" />
              Vendas
            </Button>
            <h1 className="text-2xl font-semibold tracking-tight">{getSalesChannelLabel(activeChannel)}</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {activeFilter ? salesCounterLabels[activeFilter] : 'Todas as vendas do canal'}
            </p>
          </div>
          <Badge variant="secondary" className="w-fit rounded-md">{records.length} registros</Badge>
        </div>

        <ScrollArea className="w-full rounded-xl border border-border/30 bg-card/80">
          <div className="min-w-[1030px] p-2">
            <div className={cn('grid gap-2 rounded-lg bg-background/70 px-3 py-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground', listGrid)}>
              <span>Cliente</span>
              <span>Estado</span>
              <span className="text-right">Valor</span>
              <span>Vendedor</span>
              <span>Criada em</span>
              <span>Atualizada em</span>
            </div>
            <div className="mt-2 space-y-1">
              {records.map((record) => (
                <button
                  key={record.id}
                  type="button"
                  className={cn('grid w-full items-center gap-2 rounded-lg px-3 py-3 text-left text-sm transition-colors hover:bg-background/55', listGrid)}
                  onClick={() => navigate(record.canal === 'balcao' ? '/vendas/balcao' : `/vendas/${record.canal}`)}
                >
                  <span className="min-w-0">
                    <span className="block truncate font-medium">{record.cliente}</span>
                    <span className="mt-1 block truncate text-xs text-muted-foreground">{record.id}</span>
                  </span>
                  <span>
                    <Badge variant="outline" className={cn('rounded-md', statusClass(record))}>
                      {record.bloqueadoPorLimite ? 'Aguardando liberação' : salesStateLabels[record.estado]}
                    </Badge>
                  </span>
                  <span className="text-right font-mono font-semibold">{formatSalesCurrency(record.valor)}</span>
                  <span className="truncate text-muted-foreground">{record.vendedor}</span>
                  <span className="text-muted-foreground">{record.criadoEm}</span>
                  <span className="text-muted-foreground">{record.atualizadoEm}</span>
                </button>
              ))}
            </div>
          </div>
          <ScrollBar orientation="horizontal" />
        </ScrollArea>
      </div>
    </Layout>
  )
}

export default VendasLista
