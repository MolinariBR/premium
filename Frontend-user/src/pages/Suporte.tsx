import { useMemo, useState } from 'react'
import { useHead } from '@unhead/react'
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  LifeBuoy,
  MessageSquare,
  Plus,
  Search,
  ShieldCheck,
} from 'lucide-react'
import { Bar, BarChart, CartesianGrid, Line, LineChart, XAxis, YAxis } from 'recharts'

import Layout from '@/components/Layout'
import MetricCard from '@/components/MetricCard'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart'
import { Input } from '@/components/ui/input'
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  supportArticles,
  supportPriorityLabels,
  supportStatusLabels,
  supportTickets,
  supportTrend,
  type SupportPriority,
  type SupportStatus,
} from '@/data/service-center'
import { cn } from '@/lib/utils'

const chartConfig = {
  abertos: { label: 'Abertos', color: '#f59e0b' },
  resolvidos: { label: 'Resolvidos', color: '#10b981' },
  sla: { label: 'SLA', color: 'hsl(var(--primary))' },
} satisfies ChartConfig

const statusClass: Record<SupportStatus, string> = {
  aberto: 'border-amber-400/40 bg-amber-400/10 text-amber-200',
  em_atendimento: 'border-sky-400/40 bg-sky-400/10 text-sky-200',
  aguardando_cliente: 'border-violet-400/40 bg-violet-400/10 text-violet-200',
  resolvido: 'border-emerald-400/40 bg-emerald-400/10 text-emerald-200',
}

const priorityClass: Record<SupportPriority, string> = {
  baixa: 'text-muted-foreground',
  media: 'text-sky-300',
  alta: 'text-amber-300',
  critica: 'text-rose-300',
}

function Suporte() {
  useHead({ title: 'Suporte - Frontend Grupo Empresarial' })

  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('todos')

  const filteredTickets = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    return supportTickets.filter((ticket) => {
      const matchesQuery = !normalized || [
        ticket.id,
        ticket.title,
        ticket.requester,
        ticket.department,
        ticket.category,
        ticket.description,
      ].join(' ').toLowerCase().includes(normalized)
      const matchesStatus = status === 'todos' || ticket.status === status
      return matchesQuery && matchesStatus
    })
  }, [query, status])

  const totals = useMemo(() => ({
    open: supportTickets.filter((ticket) => ticket.status !== 'resolvido').length,
    critical: supportTickets.filter((ticket) => ticket.priority === 'critica').length,
    resolved: supportTickets.filter((ticket) => ticket.status === 'resolvido').length,
    articles: supportArticles.length,
  }), [])

  return (
    <Layout>
      <div className="w-full min-w-0 space-y-6 animate-in fade-in duration-500">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-muted-foreground">
              <LifeBuoy className="h-4 w-4" />
              Central operacional
            </div>
            <h1 className="text-2xl font-semibold tracking-tight">Suporte</h1>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" className="gap-2 rounded-lg"><MessageSquare className="h-4 w-4" /> Chat interno</Button>
            <Button className="gap-2 rounded-lg"><Plus className="h-4 w-4" /> Novo chamado</Button>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <MetricCard label="Chamados abertos" value={String(totals.open)} icon={LifeBuoy} color="text-primary" />
          <MetricCard label="Críticos" value={String(totals.critical)} icon={AlertTriangle} color="text-rose-300" />
          <MetricCard label="Resolvidos" value={String(totals.resolved)} icon={CheckCircle2} color="text-emerald-300" />
          <MetricCard label="Artigos úteis" value={String(totals.articles)} icon={ShieldCheck} color="text-cyan-300" />
        </div>

        <div className="grid gap-5 xl:grid-cols-[minmax(0,1.2fr)_minmax(360px,0.8fr)]">
          <Card className="border-border/40 bg-card/80">
            <CardHeader><CardTitle className="text-base">Volume de suporte</CardTitle></CardHeader>
            <CardContent>
              <ChartContainer config={chartConfig} className="h-72 w-full">
                <BarChart data={supportTrend} margin={{ left: 8, right: 8, top: 8, bottom: 0 }}>
                  <CartesianGrid vertical={false} strokeDasharray="3 3" />
                  <XAxis dataKey="day" tickLine={false} axisLine={false} />
                  <YAxis tickLine={false} axisLine={false} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="abertos" fill="var(--color-abertos)" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="resolvidos" fill="var(--color-resolvidos)" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ChartContainer>
            </CardContent>
          </Card>

          <Card className="border-border/40 bg-card/80">
            <CardHeader><CardTitle className="text-base">SLA semanal</CardTitle></CardHeader>
            <CardContent>
              <ChartContainer config={chartConfig} className="h-72 w-full">
                <LineChart data={supportTrend} margin={{ left: 8, right: 8, top: 8, bottom: 0 }}>
                  <CartesianGrid vertical={false} strokeDasharray="3 3" />
                  <XAxis dataKey="day" tickLine={false} axisLine={false} />
                  <YAxis tickLine={false} axisLine={false} domain={[80, 100]} />
                  <ChartTooltip content={<ChartTooltipContent indicator="line" />} />
                  <Line dataKey="sla" stroke="var(--color-sla)" strokeWidth={2} dot={false} />
                </LineChart>
              </ChartContainer>
            </CardContent>
          </Card>
        </div>

        <Card className="border-border/40 bg-card/80">
          <CardContent className="p-4">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
              <div className="relative min-w-0 flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar chamado, solicitante, categoria ou erro" className="h-10 bg-background/70 pl-9" />
              </div>
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger className="h-10 bg-background/70 lg:w-[220px]"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="todos">Todos os status</SelectItem>
                  {Object.entries(supportStatusLabels).map(([value, label]) => <SelectItem key={value} value={value}>{label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-5 xl:grid-cols-[minmax(0,1.2fr)_minmax(360px,0.8fr)]">
          <Card className="border-border/40 bg-card/80">
            <CardHeader><CardTitle className="text-base">Fila de atendimento</CardTitle></CardHeader>
            <CardContent>
              <ScrollArea className="w-full">
                <div className="min-w-[920px]">
                  <div className="grid grid-cols-[140px_minmax(260px,1fr)_150px_130px_160px_130px] gap-3 border-b border-border/40 px-3 pb-3 text-xs font-semibold uppercase text-muted-foreground">
                    <span>Chamado</span><span>Resumo</span><span>Solicitante</span><span>Prioridade</span><span>SLA</span><span>Status</span>
                  </div>
                  <div className="divide-y divide-border/40">
                    {filteredTickets.map((ticket) => (
                      <div key={ticket.id} className="grid grid-cols-[140px_minmax(260px,1fr)_150px_130px_160px_130px] gap-3 px-3 py-3 text-sm">
                        <span className="font-medium">{ticket.id}</span>
                        <span className="min-w-0">
                          <span className="block truncate font-medium">{ticket.title}</span>
                          <span className="text-xs text-muted-foreground">{ticket.category} • {ticket.channel}</span>
                        </span>
                        <span className="truncate text-muted-foreground">{ticket.requester}</span>
                        <span className={cn('font-semibold', priorityClass[ticket.priority])}>{supportPriorityLabels[ticket.priority]}</span>
                        <span className="flex items-center gap-1 text-muted-foreground"><Clock className="h-3.5 w-3.5" /> {ticket.sla}</span>
                        <span><Badge variant="outline" className={cn('rounded-md', statusClass[ticket.status])}>{supportStatusLabels[ticket.status]}</Badge></span>
                      </div>
                    ))}
                  </div>
                </div>
                <ScrollBar orientation="horizontal" />
              </ScrollArea>
            </CardContent>
          </Card>

          <Card className="border-border/40 bg-card/80">
            <CardHeader><CardTitle className="text-base">Base de conhecimento</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {supportArticles.map((article) => (
                <button key={article.id} type="button" className="w-full rounded-lg border border-border/40 bg-background/55 p-4 text-left transition-colors hover:bg-card">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="font-semibold">{article.title}</div>
                      <div className="mt-1 text-sm text-muted-foreground">{article.summary}</div>
                    </div>
                    <Badge variant="secondary" className="rounded-md">{article.category}</Badge>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-3 text-xs text-muted-foreground">
                    <span>{article.views} visualizações</span>
                    <span>{article.helpful}% útil</span>
                    <span>Atualizado {article.updatedAt}</span>
                  </div>
                </button>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  )
}

export default Suporte
