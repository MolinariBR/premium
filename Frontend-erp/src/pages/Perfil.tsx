import { useMemo } from 'react'
import { useHead } from '@unhead/react'
import {
  Award,
  BadgeCheck,
  Building2,
  CalendarDays,
  CheckCircle2,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  Target,
  TrendingUp,
  UserRound,
  Users,
  Wallet,
} from 'lucide-react'
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from 'recharts'

import Layout from '@/components/Layout'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart'
import { Progress } from '@/components/ui/progress'
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  formatBusinessCurrency,
  salesRecords,
  users,
  type SaleRecord,
  type UserRecord,
} from '@/data/business-operations'
import { cn } from '@/lib/utils'

const performanceConfig = {
  realizado: { label: 'Realizado', color: 'hsl(var(--primary))' },
  meta: { label: 'Meta', color: '#38bdf8' },
} satisfies ChartConfig

const profileTrend = [
  { day: 'Seg', realizado: 11800, meta: 11200 },
  { day: 'Ter', realizado: 16400, meta: 14200 },
  { day: 'Qua', realizado: 18200, meta: 16200 },
  { day: 'Qui', realizado: 24400, meta: 20500 },
  { day: 'Sex', realizado: 31200, meta: 24500 },
  { day: 'Sáb', realizado: 12600, meta: 9400 },
]

const profileStats = {
  username: '@carlos.silva',
  city: 'Imperatriz, MA',
  since: 'Desde 2024',
  level: 'Vendedor Senior',
  monthRevenue: 142400,
  monthGoal: 112000,
  ticket: 4200,
  commission: 3280,
  rank: 2,
  variation: 12,
  clientsAtRisk: 0,
  reactivatedClients: 6,
}

const profileBadges = [
  'Meta batida 4 semanas seguidas',
  'Top 3 da filial',
  'Especialista em lubrificantes',
]

const predictiveCards = [
  {
    title: 'Próxima ação sugerida',
    text: 'Auto Mecânica Central está na janela de recompra. Priorize contato antes das 16h.',
    tone: 'border-primary/25 bg-primary/10',
  },
  {
    title: 'Ritmo comercial',
    text: 'Mantendo o ticket médio atual, a projeção fecha 18% acima da meta do mês.',
    tone: 'border-emerald-400/25 bg-emerald-400/10',
  },
  {
    title: 'Comissão',
    text: 'Itens com margem acima de 40% representam a melhor oportunidade de comissão hoje.',
    tone: 'border-amber-400/25 bg-amber-400/10',
  },
]

function initials(name: string) {
  return name.split(' ').slice(0, 2).map((part) => part[0]).join('').toUpperCase()
}

function formatShortCurrency(value: number) {
  if (value >= 1000) return `R$ ${(value / 1000).toFixed(value >= 100000 ? 0 : 1)}k`
  return formatBusinessCurrency(value)
}

function relativeSaleTime(index: number) {
  return ['há 20min', 'há 2h', 'ontem'][index] || 'esta semana'
}

function SaleActivityItem({ sale, index }: { sale: SaleRecord; index: number }) {
  return (
    <div className="flex min-h-[72px] items-center gap-3 rounded-lg border border-border/40 bg-background/55 p-3">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
        <ShoppingCart className="h-4 w-4" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="truncate font-medium">{sale.customer}</div>
        <div className="truncate text-sm text-muted-foreground">
          {sale.products[0]?.name || 'Venda comercial'} · {formatBusinessCurrency(sale.total)}
        </div>
      </div>
      <div className="shrink-0 text-right text-xs text-muted-foreground">{relativeSaleTime(index)}</div>
    </div>
  )
}

function ConnectionCard({ user }: { user: UserRecord }) {
  return (
    <div className="flex min-h-[72px] items-center gap-3 rounded-lg border border-border/40 bg-background/55 p-3">
      <Avatar className="h-10 w-10 rounded-lg">
        <AvatarFallback className="rounded-lg bg-primary/10 text-primary">{initials(user.name)}</AvatarFallback>
      </Avatar>
      <div className="min-w-0 flex-1">
        <div className="truncate font-medium">{user.name}</div>
        <div className="truncate text-xs text-muted-foreground">{user.role}</div>
      </div>
    </div>
  )
}

function Perfil() {
  useHead({ title: 'Perfil - Frontend Grupo Empresarial' })

  const profileUser = useMemo(() => users.find((user) => user.name === 'Carlos Silva') || users[0], [])
  const sellerSales = useMemo(
    () => salesRecords.filter((sale) => sale.seller === profileUser.name && sale.status !== 'cancelada'),
    [profileUser.name],
  )
  const connections = useMemo(
    () => users.filter((user) => user.id !== profileUser.id).slice(0, 5),
    [profileUser.id],
  )
  const monthProgress = Math.min(100, (profileStats.monthRevenue / profileStats.monthGoal) * 100)

  return (
    <Layout>
      <div className="w-full min-w-0 space-y-6 animate-in fade-in duration-500">
        <Card className="overflow-hidden border-border/40 bg-card/85">
          <div className="h-28 bg-[radial-gradient(circle_at_top_left,hsl(var(--primary)/0.35),transparent_38%),linear-gradient(135deg,hsl(var(--card)),hsl(var(--background)))] sm:h-32" />
          <CardContent className="-mt-12 p-4 sm:p-5">
            <div className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
              <div className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-end">
                <Avatar className="h-20 w-20 rounded-2xl border-4 border-background shadow-lg sm:h-24 sm:w-24">
                  <AvatarFallback className="rounded-2xl bg-primary text-2xl font-semibold text-primary-foreground">
                    {initials(profileUser.name)}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 pb-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="min-w-0 text-2xl font-semibold tracking-tight">{profileUser.name}</h1>
                    <Badge variant="secondary" className="shrink-0 rounded-md"><BadgeCheck className="h-3.5 w-3.5" /> Perfil verificado</Badge>
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1.5"><Sparkles className="h-4 w-4 shrink-0 text-primary" /> {profileStats.level} • {profileUser.unit}</span>
                    <span className="flex items-center gap-1.5"><MapPin className="h-4 w-4 shrink-0" /> {profileStats.city}</span>
                    <span className="flex items-center gap-1.5"><Building2 className="h-4 w-4 shrink-0" /> {profileStats.since}</span>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
                    <span className="flex min-w-0 items-center gap-1.5"><Mail className="h-4 w-4 shrink-0 text-muted-foreground" /> <span className="truncate">{profileUser.email}</span></span>
                    <span className="flex items-center gap-1.5"><Phone className="h-4 w-4 shrink-0 text-muted-foreground" /> {profileUser.phone}</span>
                    <span className="flex items-center gap-1.5 text-primary"><UserRound className="h-4 w-4 shrink-0" /> {profileStats.username}</span>
                  </div>
                </div>
              </div>
              <div className="grid gap-2 sm:grid-cols-2 xl:shrink-0">
                <Button variant="outline" className="rounded-lg">Mensagem</Button>
                <Button className="rounded-lg">Ver desempenho</Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <Tabs defaultValue="sobre" className="space-y-5">
          <ScrollArea className="w-full">
            <TabsList className="flex h-auto w-full justify-start gap-1 bg-card/70 p-1">
              <TabsTrigger value="sobre" className="min-w-[128px] flex-none">Sobre</TabsTrigger>
              <TabsTrigger value="atividade" className="min-w-[128px] flex-none">Atividade</TabsTrigger>
              <TabsTrigger value="metas" className="min-w-[128px] flex-none">Metas</TabsTrigger>
              <TabsTrigger value="comissoes" className="min-w-[128px] flex-none">Comissões</TabsTrigger>
              <TabsTrigger value="equipe" className="min-w-[128px] flex-none">Equipe</TabsTrigger>
            </TabsList>
            <ScrollBar orientation="horizontal" />
          </ScrollArea>

          <TabsContent value="sobre" className="mt-0 space-y-5">
            <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.35fr)_360px]">
              <Card className="border-border/40 bg-card/80">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between gap-3">
                    <CardTitle className="text-base">Resumo do mês</CardTitle>
                    <Badge variant="outline" className="rounded-md border-emerald-400/30 bg-emerald-400/10 text-emerald-200">14/07</Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-5">
                  <div className="grid items-stretch gap-3 sm:grid-cols-2 xl:grid-cols-5">
                    {[
                      ['Vendas', formatShortCurrency(profileStats.monthRevenue), Wallet, 'text-primary'],
                      ['Meta', formatShortCurrency(profileStats.monthGoal), Target, 'text-sky-300'],
                      ['Meta batida', `${monthProgress.toFixed(0)}%`, CheckCircle2, 'text-emerald-300'],
                      ['Ticket', formatShortCurrency(profileStats.ticket), ShoppingCart, 'text-amber-300'],
                      ['Comissão', formatShortCurrency(profileStats.commission), Award, 'text-primary'],
                    ].map(([label, value, Icon, tone]) => (
                      <div key={label as string} className="min-h-[112px] rounded-lg border border-border/40 bg-background/55 p-3">
                        <Icon className={cn('h-4 w-4', tone as string)} />
                        <div className="mt-3 truncate text-xl font-semibold">{value as string}</div>
                        <div className="text-xs text-muted-foreground">{label as string}</div>
                      </div>
                    ))}
                  </div>

                  <div>
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-sm">
                      <span className="text-muted-foreground">Progresso da meta</span>
                      <span className="font-medium">{formatBusinessCurrency(profileStats.monthRevenue)} / {formatBusinessCurrency(profileStats.monthGoal)}</span>
                    </div>
                    <Progress value={monthProgress} className="h-2" indicatorClassName="bg-primary" />
                  </div>

                  <div className="grid items-stretch gap-3 md:grid-cols-3">
                    <div className="min-h-[92px] rounded-lg border border-border/40 bg-background/55 p-3">
                      <div className="flex items-center gap-2 text-sm font-medium"><Award className="h-4 w-4 shrink-0 text-primary" /> Rank #{profileStats.rank}</div>
                      <div className="mt-1 text-sm text-muted-foreground">na filial • +{profileStats.variation}% vs mês passado</div>
                    </div>
                    <div className="min-h-[92px] rounded-lg border border-border/40 bg-background/55 p-3">
                      <div className="flex items-center gap-2 text-sm font-medium"><ShieldCheck className="h-4 w-4 shrink-0 text-emerald-300" /> {profileStats.clientsAtRisk} clientes em risco</div>
                      <div className="mt-1 text-sm text-muted-foreground">sem alerta crítico de inatividade</div>
                    </div>
                    <div className="min-h-[92px] rounded-lg border border-border/40 bg-background/55 p-3">
                      <div className="flex items-center gap-2 text-sm font-medium"><TrendingUp className="h-4 w-4 shrink-0 text-sky-300" /> {profileStats.reactivatedClients} reativações</div>
                      <div className="mt-1 text-sm text-muted-foreground">clientes retomaram compra no mês</div>
                    </div>
                  </div>

                  <div>
                    <div className="mb-3 text-sm font-semibold">Últimas vendas</div>
                    <div className="space-y-2">
                      {sellerSales.slice(0, 3).map((sale, index) => <SaleActivityItem key={sale.id} sale={sale} index={index} />)}
                    </div>
                  </div>
                </CardContent>
              </Card>

              <div className="space-y-5 xl:sticky xl:top-4">
                <Card className="border-border/40 bg-card/80">
                  <CardHeader><CardTitle className="text-base">Identidade</CardTitle></CardHeader>
                  <CardContent className="space-y-3">
                    {[
                      ['Cargo', profileUser.role],
                      ['Departamento', profileUser.department],
                      ['Gestor', profileUser.manager],
                      ['Último acesso', profileUser.lastAccess],
                    ].map(([label, value]) => (
                      <div key={label} className="grid min-h-[52px] grid-cols-[120px_minmax(0,1fr)] items-center gap-3 rounded-lg bg-background/55 p-3 text-sm">
                        <span className="text-muted-foreground">{label}</span>
                        <span className="truncate text-right font-medium">{value}</span>
                      </div>
                    ))}
                  </CardContent>
                </Card>

                <Card className="border-border/40 bg-card/80">
                  <CardHeader><CardTitle className="text-base">Reconhecimentos</CardTitle></CardHeader>
                  <CardContent className="flex flex-wrap gap-2">
                    {profileBadges.map((badge) => <Badge key={badge} variant="secondary" className="rounded-md">{badge}</Badge>)}
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="atividade" className="mt-0">
            <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
              <Card className="border-border/40 bg-card/80">
                <CardHeader><CardTitle className="text-base">Atividade recente</CardTitle></CardHeader>
                <CardContent className="space-y-3">
                  {[...profileUser.recentActivity, ...sellerSales.slice(0, 3).map((sale) => ({
                    label: 'Venda registrada',
                    description: `${sale.customer} • ${formatBusinessCurrency(sale.total)}`,
                    time: sale.issuedAt,
                  }))].map((activity) => (
                    <div key={`${activity.label}-${activity.time}`} className="flex min-h-[76px] gap-3 rounded-lg border border-border/40 bg-background/55 p-3">
                      <div className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-primary" />
                      <div className="min-w-0 flex-1">
                        <div className="font-medium leading-snug">{activity.label}</div>
                        <div className="line-clamp-2 text-sm text-muted-foreground">{activity.description}</div>
                      </div>
                      <div className="shrink-0 text-right text-xs text-muted-foreground">{activity.time}</div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card className="border-border/40 bg-card/80 xl:sticky xl:top-4">
                <CardHeader><CardTitle className="text-base">Sinais preditivos</CardTitle></CardHeader>
                <CardContent className="space-y-3">
                  {predictiveCards.map((card) => (
                    <div key={card.title} className={cn('min-h-[104px] rounded-lg border p-3', card.tone)}>
                      <div className="font-medium leading-snug">{card.title}</div>
                      <div className="mt-1 line-clamp-3 text-sm text-muted-foreground">{card.text}</div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="metas" className="mt-0">
            <Card className="border-border/40 bg-card/80">
              <CardHeader className="pb-3"><CardTitle className="text-base">Meta x realizado</CardTitle></CardHeader>
              <CardContent>
                <ChartContainer config={performanceConfig} className="h-[300px] w-full sm:h-80">
                  <AreaChart data={profileTrend} margin={{ left: 8, right: 8, top: 8, bottom: 0 }}>
                    <defs>
                      <linearGradient id="profileRealizado" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="var(--color-realizado)" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="var(--color-realizado)" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid vertical={false} strokeDasharray="3 3" />
                    <XAxis dataKey="day" tickLine={false} axisLine={false} />
                    <YAxis tickLine={false} axisLine={false} tickFormatter={(value) => `${Number(value) / 1000}k`} />
                    <ChartTooltip content={<ChartTooltipContent indicator="line" />} />
                    <Area type="monotone" dataKey="realizado" stroke="var(--color-realizado)" fill="url(#profileRealizado)" strokeWidth={2} />
                    <Area type="monotone" dataKey="meta" stroke="var(--color-meta)" fill="transparent" strokeWidth={2} strokeDasharray="4 4" />
                  </AreaChart>
                </ChartContainer>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="comissoes" className="mt-0">
            <div className="grid items-stretch gap-5 md:grid-cols-3">
              {[
                ['Comissão acumulada', formatBusinessCurrency(profileStats.commission), Wallet, 'text-primary'],
                ['Ticket médio', formatBusinessCurrency(profileStats.ticket), ShoppingCart, 'text-sky-300'],
                ['Margem protegida', '31,8%', ShieldCheck, 'text-emerald-300'],
              ].map(([label, value, Icon, tone]) => (
                <Card key={label as string} className="h-full border-border/40 bg-card/80">
                  <CardContent className="p-5">
                    <Icon className={cn('h-5 w-5', tone as string)} />
                    <div className="mt-4 truncate text-2xl font-semibold">{value as string}</div>
                    <div className="text-sm text-muted-foreground">{label as string}</div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="equipe" className="mt-0">
            <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
              <Card className="border-border/40 bg-card/80">
                <CardHeader><CardTitle className="flex items-center gap-2 text-base"><Users className="h-4 w-4 text-primary" /> Conexões internas</CardTitle></CardHeader>
                <CardContent className="grid items-stretch gap-3 md:grid-cols-2">
                  {connections.map((user) => <ConnectionCard key={user.id} user={user} />)}
                </CardContent>
              </Card>
              <Card className="border-border/40 bg-card/80 xl:sticky xl:top-4">
                <CardHeader><CardTitle className="text-base">Contexto de acesso</CardTitle></CardHeader>
                <CardContent className="space-y-3">
                  <div className="min-h-[86px] rounded-lg bg-background/55 p-3">
                    <div className="flex items-center gap-2 text-sm font-medium"><ShieldCheck className="h-4 w-4 shrink-0 text-emerald-300" /> MFA ativo</div>
                    <div className="mt-1 line-clamp-2 text-sm text-muted-foreground">{profileUser.security.sessions} sessões abertas • IP {profileUser.security.lastIp}</div>
                  </div>
                  <div className="min-h-[86px] rounded-lg bg-background/55 p-3">
                    <div className="flex items-center gap-2 text-sm font-medium"><CalendarDays className="h-4 w-4 shrink-0 text-primary" /> Criado em {profileUser.createdAt}</div>
                    <div className="mt-1 line-clamp-2 text-sm text-muted-foreground">Perfil público internamente, sem expor permissões administrativas sensíveis.</div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  )
}

export default Perfil
