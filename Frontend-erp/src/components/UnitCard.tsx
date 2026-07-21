import { useNavigate } from 'react-router-dom'
import { Building2, TrendingUp, ArrowUpRight, Calendar } from 'lucide-react'
import { Unit, formatCurrency } from '@/data/units'
import { Button } from '@/components/ui/button'

function UnitCard({ unit }: { unit: Unit }) {
  const navigate = useNavigate()

  return (
    <Button
      type="button"
      variant="ghost"
      onClick={() => navigate(`/analytics?unit=${unit.id}`)}
      className="group relative flex h-44 w-full flex-col items-stretch justify-start overflow-hidden rounded-xl border border-border/40 bg-card/80 p-5 text-left whitespace-normal shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:bg-card/80 hover:shadow-md"
    >
      <div
        className="absolute -right-8 -top-8 h-28 w-28 rounded-full opacity-20 blur-2xl transition-opacity duration-300 group-hover:opacity-40"
        style={{ backgroundColor: unit.color }}
      />

      <div className="relative flex flex-1 flex-col transition-all duration-300 group-hover:-translate-y-2 group-hover:opacity-0">
        <div className="flex h-12 w-12 items-center justify-center rounded-lg" style={{ backgroundColor: `${unit.color}22`, color: unit.color }}>
          <Building2 className="h-6 w-6" />
        </div>
        <div className="mt-auto">
          <p className="text-sm font-semibold leading-tight">{unit.name}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">{unit.city}</p>
        </div>
      </div>

      <div className="absolute inset-0 flex translate-y-3 flex-col justify-center gap-3 p-5 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
        <p className="truncate text-xs font-semibold">{unit.name}</p>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
              <TrendingUp className="h-3.5 w-3.5" /> Bruto
            </span>
            <span className="text-sm font-bold">{formatCurrency(unit.bruto)}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
              <ArrowUpRight className="h-3.5 w-3.5" /> Líquido
            </span>
            <span className="text-sm font-bold text-emerald-400">{formatCurrency(unit.liquido)}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
              <Calendar className="h-3.5 w-3.5" /> Data
            </span>
            <span className="text-xs font-medium text-muted-foreground">{unit.date}</span>
          </div>
        </div>
      </div>
    </Button>
  )
}

export default UnitCard
