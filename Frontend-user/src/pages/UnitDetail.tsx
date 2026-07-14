import { useParams, useNavigate } from 'react-router-dom'
import { useHead } from '@unhead/react'
import Layout from '@/components/Layout'
import MetricCard from '@/components/MetricCard'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { getUnit, formatCurrency } from '@/data/units'
import { Activity, AlertTriangle, ArrowLeft, Building2, Calendar, MapPin, PackageSearch, TrendingUp, User, Users, Wallet } from 'lucide-react'

const statusStyle: Record<string, string> = {
  ativa: 'bg-emerald-500/15 text-emerald-300',
  'em expansão': 'bg-amber-500/15 text-amber-300',
  manutenção: 'bg-rose-500/15 text-rose-300',
}

function UnitDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const unit = getUnit(id || '')

  useHead({ title: `${unit?.name ?? 'Unidade'} - Premium Lub` })

  if (!unit) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <Building2 className="h-12 w-12 text-muted-foreground" />
          <p className="mt-4 text-lg font-semibold">Unidade não encontrada</p>
          <Button onClick={() => navigate('/unidades')} className="mt-4">
            Voltar ao início
          </Button>
        </div>
      </Layout>
    )
  }

  const margem = Math.round((unit.liquido / unit.bruto) * 100)
  const goalProgress = Math.min(Math.round((unit.bruto / unit.goal) * 100), 140)
  const maxBruto = Math.max(...unit.history.map((h) => h.bruto))

  const cards = [
    { label: 'Faturamento bruto', value: formatCurrency(unit.bruto), icon: TrendingUp, color: 'text-cyan-400' },
    { label: 'Lucro líquido', value: formatCurrency(unit.liquido), icon: Wallet, color: 'text-emerald-400' },
    { label: 'Margem líquida', value: `${margem}%`, icon: TrendingUp, color: 'text-primary' },
    { label: 'Meta mensal', value: `${goalProgress}%`, icon: Activity, color: 'text-amber-400' },
  ]

  return (
    <Layout>
      <div className="space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Button variant="outline" onClick={() => navigate('/unidades')} className="w-fit gap-2">
            <ArrowLeft className="h-4 w-4" /> Unidades
          </Button>
          <Button variant="outline" onClick={() => navigate(`/analytics?unit=${unit.id}`)} className="w-fit gap-2">
            <Activity className="h-4 w-4" /> Analytics da unidade
          </Button>
        </div>

        <Card className="relative overflow-hidden border-border/40 bg-card/80 p-5 shadow-sm sm:p-6">
          <div
            className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full opacity-20 blur-3xl"
            style={{ backgroundColor: unit.color }}
          />
          <div className="relative flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
            <div className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-start">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl" style={{ backgroundColor: `${unit.color}22`, color: unit.color }}>
                <Building2 className="h-8 w-8" />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-3">
                  <h1 className="text-2xl font-semibold tracking-tight">{unit.name}</h1>
                  <Badge variant="secondary" className={`capitalize ${statusStyle[unit.status]}`}>
                    {unit.status}
                  </Badge>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">{unit.segment}</p>
                <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5"><MapPin className="h-4 w-4" />{unit.city}</span>
                  <span className="inline-flex items-center gap-1.5"><User className="h-4 w-4" />{unit.manager}</span>
                  <span className="inline-flex items-center gap-1.5"><Users className="h-4 w-4" />{unit.employees} colaboradores</span>
                  <span className="inline-flex items-center gap-1.5"><Calendar className="h-4 w-4" />Atualizado em {unit.date}</span>
                </div>
              </div>
            </div>

            <div className="grid min-w-full grid-cols-3 gap-2 rounded-2xl border border-border/30 bg-background/35 p-3 sm:min-w-[360px]">
              <div>
                <p className="text-[11px] text-muted-foreground">Pendências</p>
                <p className="mt-1 text-lg font-semibold">{unit.pendingIssues}</p>
              </div>
              <div>
                <p className="text-[11px] text-muted-foreground">Estoque</p>
                <p className="mt-1 text-lg font-semibold">{unit.stockAlerts}</p>
              </div>
              <div>
                <p className="text-[11px] text-muted-foreground">Vendas hoje</p>
                <p className="mt-1 text-lg font-semibold">{unit.salesToday}</p>
              </div>
            </div>
          </div>

          <div className="relative mt-6 rounded-2xl border border-border/30 bg-background/35 p-4">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-sm">
              <span className="text-muted-foreground">Progresso de meta mensal</span>
              <span className="font-semibold">{formatCurrency(unit.bruto)} de {formatCurrency(unit.goal)}</span>
            </div>
            <Progress value={Math.min(goalProgress, 100)} className="h-2 bg-muted/60" />
          </div>
        </Card>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {cards.map(({ label, value, icon: Icon, color }) => (
            <MetricCard key={label} label={label} value={value} icon={Icon} color={color} />
          ))}
        </div>

        <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_360px]">
          <Card className="border-border/40 bg-card/80 p-5 shadow-sm sm:p-6">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-sm font-semibold">Evolução do faturamento</h2>
              <span className="text-xs text-muted-foreground">Últimos 6 meses</span>
            </div>
            <div className="flex h-56 items-end justify-between gap-2 sm:gap-3">
              {unit.history.map((h) => (
                <div key={h.month} className="flex min-w-0 flex-1 flex-col items-center gap-2">
                  <div className="flex w-full flex-1 items-end justify-center gap-1">
                    <div className="w-1/2 rounded-t-md bg-primary/70 transition-all" style={{ height: `${(h.bruto / maxBruto) * 100}%` }} title={`Bruto: ${formatCurrency(h.bruto)}`} />
                    <div className="w-1/2 rounded-t-md bg-emerald-500/70 transition-all" style={{ height: `${(h.liquido / maxBruto) * 100}%` }} title={`Líquido: ${formatCurrency(h.liquido)}`} />
                  </div>
                  <span className="text-xs text-muted-foreground">{h.month}</span>
                </div>
              ))}
            </div>
            <div className="mt-4 flex items-center gap-4 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-primary/70" /> Bruto</span>
              <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-emerald-500/70" /> Líquido</span>
            </div>
          </Card>

          <Card className="border-border/40 bg-card/80 p-5 shadow-sm sm:p-6">
            <h2 className="text-sm font-semibold">Leitura operacional</h2>
            <div className="mt-4 space-y-3">
              <div className="rounded-2xl border border-amber-500/20 bg-amber-500/10 p-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-amber-200">
                  <AlertTriangle className="h-4 w-4" />
                  Fila de atenção
                </div>
                <p className="mt-2 text-xs leading-5 text-muted-foreground">
                  {unit.pendingIssues} pendências abertas e {unit.stockAlerts} alertas de estoque exigem acompanhamento antes do fechamento.
                </p>
              </div>
              <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-emerald-200">
                  <PackageSearch className="h-4 w-4" />
                  Próxima ação
                </div>
                <p className="mt-2 text-xs leading-5 text-muted-foreground">
                  Conferir itens críticos e cruzar desempenho da unidade com vendas, estoque e financeiro no Analytics.
                </p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </Layout>
  )
}

export default UnitDetail
