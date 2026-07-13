import { useHead } from '@unhead/react'
import Layout from '@/components/Layout'
import DepartmentCard from '@/components/DepartmentCard'
import MetricCard from '@/components/MetricCard'
import { Button } from '@/components/ui/button'
import { departments, formatCurrency } from '@/data/departments'
import { Building2, TrendingUp, Wallet, Users, ArrowRight } from 'lucide-react'

function Departments() {
  useHead({ title: 'Departamentos - Frontend Grupo Empresarial' })

  const totalBudget = departments.reduce((s, d) => s + d.budget, 0)
  const totalResult = departments.reduce((s, d) => s + d.result, 0)
  const totalEmployees = departments.reduce((s, d) => s + d.employees, 0)

  const stats = [
    { label: 'Departamentos', value: String(departments.length), icon: Building2, color: 'text-primary' },
    { label: 'Orçamento total', value: formatCurrency(totalBudget), icon: TrendingUp, color: 'text-cyan-400' },
    { label: 'Resultado líquido', value: formatCurrency(totalResult), icon: Wallet, color: 'text-emerald-400' },
    { label: 'Colaboradores', value: String(totalEmployees), icon: Users, color: 'text-amber-400' },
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
        {departments.map((department) => (
          <DepartmentCard key={department.id} department={department} />
        ))}
      </div>
    </Layout>
  )
}

export default Departments
