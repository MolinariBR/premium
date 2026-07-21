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

function normalize(value: string) {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

function Suporte() {
  useHead({ title: 'Suporte - Frontend Grupo Empresarial' })

  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('todos')

  const filteredTickets = useMemo(() => {
    const normalized = normalize(query.trim())
    return supportTickets.filter((ticket) => {
      const matchesQuery = !normalized || [
        ticket.id,
        ticket.title,
        ticket.requester,
        ticket.department,
        ticket.category,
        ticket.description,
        ticket.assignee,
        ticket.channel,
      ].map(normalize).join(' ').includes(normalized)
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
          <div className="flex min-w-0 items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <LifeBuoy className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="mb-1 text-sm font-semibold text-muted-foreground">Central operacional</div>
              <h1 className="text-2xl font-semibold tracking-tight">Suporte</h1>
              <p className="mt-1 max-w-3xl text-sm leading-relaxed text-muted-foreground">
                Monitore chamados, SLA, incidentes críticos e base de conhecimento para manter a operação fluindo.
              </p>
            </div>
          </div>
          <div className="grid gap-2 sm:grid-cols-2 xl:shrink-0">
            <Button variant="outline" className="gap-2 rounded-lg"><MessageSquare className="h-4 w-4" /> Chat interno</Button>
            <Button className="gap-2 rounded-lg"><Plus className="h-4 w-4" /> Novo chamado</Button>
          </div>
        </div>

        <div className="grid items-stretch gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <MetricCard label="Chamados abertos" value={String(totals.open)} icon={LifeBuoy} color="text-primary" />
          <MetricCard label="Críticos" value={String(totals.critical)} icon={AlertTriangle} color="text-rose-300" />
          <MetricCard label="Resolvidos" value={String(totals.resolved)} icon={CheckCircle2} color="text-emerald-300" />
          <MetricCard label="Artigos úteis" value={String(totals.articles)} icon={ShieldCheck} color="text-cyan-300" />
        </div>

        <div className="grid items-stretch gap-5 xl:grid-cols-[minmax(0,1.2fr)_minmax(340px,0.8fr)]">
          <Card className="h-full border-border/40 bg-card/80">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Volume de suporte</CardTitle>
            </CardHeader>
            <CardContent>
              <ChartContainer config={chartConfig} className="h-[280px] w-full sm:h-72">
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

          <Card className="h-full border-border/40 bg-card/80">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">SLA semanal</CardTitle>
            </CardHeader>
            <CardContent>
              <ChartContainer config={chartConfig} className="h-[280px] w-full sm:h-72">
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
            <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_220px]">
              <div className="relative min-w-0 flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar chamado, solicitante, categoria ou erro" className="h-10 rounded-lg bg-background/70 pl-9" />
              </div>
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger className="h-10 w-full rounded-lg bg-background/70"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="todos">Todos os status</SelectItem>
                  {Object.entries(supportStatusLabels).map(([value, label]) => <SelectItem key={value} value={value}>{label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.2fr)_minmax(340px,0.8fr)]">
          <Card className="border-border/40 bg-card/80">
            <CardHeader>
              <div className="flex items-center justify-between gap-3">
                <CardTitle className="text-base">Fila de atendimento</CardTitle>
                <Badge variant="secondary" className="shrink-0 rounded-md">{filteredTickets.length} chamados</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <ScrollArea className="w-full">
                <div className="min-w-[900px]">
                  {filteredTickets.length === 0 ? (
                    <div className="flex min-h-[260px] flex-col items-center justify-center rounded-xl border border-dashed border-border/50 bg-background/45 p-6 text-center">
                      <Search className="h-8 w-8 text-muted-foreground" />
                      <p className="mt-3 text-sm font-semibold">Nenhum chamado encontrado</p>
                      <p className="mt-1 max-w-md text-sm text-muted-foreground">
                        Ajuste a busca ou o status para ampliar a fila de atendimento.
                      </p>
                    </div>
                  ) : (
                    <>
                      <div className="grid grid-cols-[132px_minmax(260px,1fr)_160px_120px_132px_150px] gap-3 border-b border-border/40 px-3 pb-3 text-xs font-semibold uppercase text-muted-foreground">
                        <span>Chamado</span><span>Resumo</span><span>Solicitante</span><span>Prioridade</span><span>SLA</span><span>Status</span>
                      </div>
                      <div className="divide-y divide-border/40">
                        {filteredTickets.map((ticket) => (
                          <div key={ticket.id} className="grid min-h-[76px] grid-cols-[132px_minmax(260px,1fr)_160px_120px_132px_150px] items-center gap-3 px-3 py-3 text-sm transition-colors hover:bg-accent/20">
                            <span className="font-medium">{ticket.id}</span>
                            <span className="min-w-0">
                              <span className="block truncate font-medium">{ticket.title}</span>
                              <span className="line-clamp-1 text-xs text-muted-foreground">{ticket.category} • {ticket.channel} • {ticket.assignee}</span>
                            </span>
                            <span className="min-w-0">
                              <span className="block truncate text-muted-foreground">{ticket.requester}</span>
                              <span className="block truncate text-xs text-muted-foreground">{ticket.requesterRole}</span>
                            </span>
                            <span className={cn('font-semibold', priorityClass[ticket.priority])}>{supportPriorityLabels[ticket.priority]}</span>
                            <span className="flex items-center gap-1 text-muted-foreground"><Clock className="h-3.5 w-3.5 shrink-0" /> {ticket.sla}</span>
                            <span><Badge variant="outline" className={cn('rounded-md', statusClass[ticket.status])}>{supportStatusLabels[ticket.status]}</Badge></span>
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                </div>
                <ScrollBar orientation="horizontal" />
              </ScrollArea>
            </CardContent>
          </Card>

          <Card className="border-border/40 bg-card/80 xl:sticky xl:top-4">
            <CardHeader><CardTitle className="text-base">Base de conhecimento</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {supportArticles.map((article) => (
                <button key={article.id} type="button" className="min-h-[138px] w-full rounded-xl border border-border/40 bg-background/55 p-4 text-left transition-colors hover:bg-card">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="font-semibold leading-snug">{article.title}</div>
                      <div className="mt-1 line-clamp-2 text-sm leading-relaxed text-muted-foreground">{article.summary}</div>
                    </div>
                    <Badge variant="secondary" className="shrink-0 rounded-md">{article.category}</Badge>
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
