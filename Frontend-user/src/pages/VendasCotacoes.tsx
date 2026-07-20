import { useMemo } from 'react'
import { useHead } from '@unhead/react'
import { ArrowLeft } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

import Layout from '@/components/Layout'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area'
import {
  formatSalesCurrency,
  getSalesChannelLabel,
  salesHubRecords,
} from '@/data/sales-hub'
import { cn } from '@/lib/utils'

const quotesGrid = 'grid-cols-[minmax(260px,1fr)_150px_150px_150px_180px]'

function VendasCotacoes() {
  const navigate = useNavigate()
  const quotes = useMemo(() => salesHubRecords.filter((record) => record.estado === 'cotado'), [])

  useHead({ title: 'Cotações - Vendas - Frontend Grupo Empresarial' })

  return (
    <Layout>
      <div className="w-full min-w-0 space-y-4 animate-in fade-in duration-500">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <Button type="button" variant="outline" className="mb-3 h-9 gap-2 rounded-lg" onClick={() => navigate('/vendas')}>
              <ArrowLeft className="h-4 w-4" />
              Vendas
            </Button>
            <h1 className="text-2xl font-semibold tracking-tight">Cotações em aberto</h1>
          </div>
          <Badge variant="secondary" className="w-fit rounded-md">{quotes.length} registros</Badge>
        </div>

        <ScrollArea className="w-full rounded-xl border border-border/30 bg-card/80">
          <div className="min-w-[890px] p-2">
            <div className={cn('grid gap-2 rounded-lg bg-background/70 px-3 py-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground', quotesGrid)}>
              <span>Cliente</span>
              <span>Canal de origem</span>
              <span className="text-right">Valor estimado</span>
              <span>Criada em</span>
              <span>Validade</span>
            </div>
            <div className="mt-2 space-y-1">
              {quotes.map((quote) => (
                <button
                  key={quote.id}
                  type="button"
                  className={cn('grid w-full items-center gap-2 rounded-lg px-3 py-3 text-left text-sm transition-colors hover:bg-background/55', quotesGrid)}
                  onClick={() => navigate(quote.canal === 'balcao' ? '/vendas/balcao' : `/vendas/${quote.canal}`)}
                >
                  <span className="min-w-0">
                    <span className="block truncate font-medium">{quote.cliente}</span>
                    <span className="mt-1 block truncate text-xs text-muted-foreground">{quote.id}</span>
                  </span>
                  <span>
                    <Badge variant="secondary" className="rounded-md">{getSalesChannelLabel(quote.canal)}</Badge>
                  </span>
                  <span className="text-right font-mono font-semibold">{formatSalesCurrency(quote.valor)}</span>
                  <span className="text-muted-foreground">{quote.criadoEm}</span>
                  <span className="text-muted-foreground">{quote.previsao || 'A confirmar'}</span>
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

export default VendasCotacoes
