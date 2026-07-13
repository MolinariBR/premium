import { useParams, useNavigate } from 'react-router-dom'
import { useHead } from '@unhead/react'
import Layout from '@/components/Layout'
import MetricCard from '@/components/MetricCard'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { getUnit, formatCurrency } from '@/data/units'
import { ArrowLeft, Building2, MapPin, User, Users, TrendingUp, Wallet, Calendar } from 'lucide-react'

const statusStyle: Record<string, string> = {
  ativa: 'bg-emerald-500/15 text-emerald-300',
  'em expansão': 'bg-amber-500/15 text-amber-300',
  manutenção: 'bg-rose-500/15 text-rose-300',
}

function UnitDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const unit = getUnit(id || '')

  useHead({ title: `${unit?.name ?? 'Unidade'} - Frontend Grupo Empresarial` })

  if (!unit) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <Building2 className="h-12 w-12 text-muted-foreground" />
          <p className="mt-4 text-lg font-semibold">Unidade não encontrada</p>
          <Button onClick={() => navigate('/')} className="mt-4">
            Voltar ao início
          </Button>
        </div>
      </Layout>
    )
  }

  const margem = Math.round((unit.liquido / unit.bruto) * 100)
  const maxBruto = Math.max(...unit.history.map((h) => h.bruto))

  const cards = [
    { label: 'Faturamento bruto', value: formatCurrency(unit.bruto), icon: TrendingUp, color: 'text-cyan-400' },
    { label: 'Lucro líquido', value: formatCurrency(unit.liquido), icon: Wallet, color: 'text-emerald-400' },
    { label: 'Margem líquida', value: `${margem}%`, icon: TrendingUp, color: 'text-primary' },
    { label: 'Última atualização', value: unit.date, icon: Calendar, color: 'text-amber-400' },
  ]

  return (
    <Layout>
      <Button variant="outline" onClick={() => navigate(-1)} className="mb-5 gap-2">
        <ArrowLeft className="h-4 w-4" /> Voltar
      </Button>

      <Card className="border-border/40 bg-card/80 p-6">
        <div className="flex flex-wrap items-start gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl" style={{ backgroundColor: `${unit.color}22`, color: unit.color }}>
            <Building2 className="h-8 w-8" />
          </div>
          <div className="min-w-[200px] flex-1">
            <div className="flex items-center gap-3">
              <h1 className="text-xl font-semibold">{unit.name}</h1>
              <Badge variant="secondary" className={`capitalize ${statusStyle[unit.status]}`}>
                {unit.status}
              </Badge>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">{unit.segment}</p>
            <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-1.5"><MapPin className="h-4 w-4" />{unit.city}</span>
              <span className="inline-flex items-center gap-1.5"><User className="h-4 w-4" />{unit.manager}</span>
              <span className="inline-flex items-center gap-1.5"><Users className="h-4 w-4" />{unit.employees} colaboradores</span>
            </div>
          </div>
        </div>
      </Card>

      <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {cards.map(({ label, value, icon: Icon, color }) => (
          <MetricCard key={label} label={label} value={value} icon={Icon} color={color} />
        ))}
      </div>

      <Card className="mt-4 border-border/40 bg-card/80 p-6">
        <h2 className="mb-6 text-sm font-semibold">Evolução do faturamento (últimos 6 meses)</h2>
        <div className="flex h-52 items-end justify-between gap-3">
          {unit.history.map((h) => (
            <div key={h.month} className="flex flex-1 flex-col items-center gap-2">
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
    </Layout>
  )
}

export default UnitDetail
