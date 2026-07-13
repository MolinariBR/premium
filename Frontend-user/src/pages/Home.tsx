import { useHead } from '@unhead/react'
import Layout from '@/components/Layout'
import UnitCard from '@/components/UnitCard'
import MetricCard from '@/components/MetricCard'
import { Button } from '@/components/ui/button'
import { units, formatCurrency } from '@/data/units'
import { Building2, TrendingUp, Wallet, Users, ArrowRight } from 'lucide-react'

function Home() {
  useHead({ title: 'Dashboard - Frontend Grupo Empresarial' })

  const totalBruto = units.reduce((s, u) => s + u.bruto, 0)
  const totalLiquido = units.reduce((s, u) => s + u.liquido, 0)
  const totalFunc = units.reduce((s, u) => s + u.employees, 0)

  const stats = [
    { label: 'Unidades ativas', value: String(units.length), icon: Building2, color: 'text-primary' },
    { label: 'Faturamento bruto', value: formatCurrency(totalBruto), icon: TrendingUp, color: 'text-cyan-400' },
    { label: 'Lucro líquido', value: formatCurrency(totalLiquido), icon: Wallet, color: 'text-emerald-400' },
    { label: 'Colaboradores', value: String(totalFunc), icon: Users, color: 'text-amber-400' },
  ]

  return (
    <Layout>
      <div className="mb-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map(({ label, value, icon: Icon, color }) => (
          <MetricCard key={label} label={label} value={value} icon={Icon} color={color} />
        ))}
      </div>

      <div className="mb-6 flex justify-center">
        <Button variant="outline" className="gap-2 rounded-full px-5 py-2 text-sm font-medium">
          Visão Global
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {units.map((unit) => (
          <UnitCard key={unit.id} unit={unit} />
        ))}
      </div>
    </Layout>
  )
}

export default Home
