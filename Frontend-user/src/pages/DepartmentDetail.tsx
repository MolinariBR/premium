import { useMemo } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useHead } from '@unhead/react'
import {
  ArrowLeft,
  BriefcaseBusiness,
  Calendar,
  CheckCircle2,
  Clock,
  Target,
  TrendingUp,
  Users,
  Wallet,
} from 'lucide-react'
import { Bar, BarChart, CartesianGrid, Line, LineChart, XAxis, YAxis } from 'recharts'

import Layout from '@/components/Layout'
import MetricCard from '@/components/MetricCard'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart'
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area'
import { formatBusinessCurrency, salesRecords, transactions, users } from '@/data/business-operations'
import { formatCurrency, getDepartment } from '@/data/departments'
import { supportTickets } from '@/data/service-center'
import { cn } from '@/lib/utils'

const statusClass: Record<string, string> = {
  ativo: 'border-emerald-400/40 bg-emerald-400/10 text-emerald-200',
  'em expansão': 'border-amber-400/40 bg-amber-400/10 text-amber-200',
  manutenção: 'border-rose-400/40 bg-rose-400/10 text-rose-200',
}

const financeConfig = {
  budget: { label: 'Orçamento', color: 'hsl(var(--primary))' },
  expenses: { label: 'Despesas', color: '#f59e0b' },
  result: { label: 'Resultado', color: '#10b981' },
} satisfies ChartConfig

function DepartmentDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const department = getDepartment(id || '')

  useHead({ title: `${department?.name ?? 'Departamento'} - Frontend Grupo Empresarial` })

  const departmentSales = useMemo(() => {
    if (!department) return []
    return salesRecords.filter((sale) => sale.department === department.name || sale.department === department.name.replace(' (Recursos Humanos)', ''))
  }, [department])

  const departmentUsers = useMemo(() => {
    if (!department) return []
    return users.filter((user) => user.department === department.name || user.department === department.name.replace(' (Recursos Humanos)', ''))
  }, [department])

  const departmentTransactions = useMemo(() => {
    if (!department) return []
    return transactions.filter((transaction) => transaction.costCenter.toLowerCase().includes(department.name.toLowerCase()) || transaction.owner.toLowerCase().includes(department.name.toLowerCase()))
  }, [department])

  const departmentTickets = useMemo(() => {
    if (!department) return []
    return supportTickets.filter((ticket) => ticket.department === department.name || ticket.department === department.name.replace(' (Recursos Humanos)', ''))
  }, [department])

  if (!department) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <BriefcaseBusiness className="h-12 w-12 text-muted-foreground" />
          <p className="mt-4 text-lg font-semibold">Departamento não encontrado</p>
          <Button onClick={() => navigate('/departamentos')} className="mt-4">Voltar para departamentos</Button>
        </div>
      </Layout>
    )
  }

  const Icon = department.icon
  const expenseRatio = department.budget ? Math.round((department.expenses / department.budget) * 100) : 0
  const salesTotal = departmentSales.reduce((sum, sale) => sum + sale.total, 0)
  const transactionBalance = departmentTransactions.reduce((sum, transaction) => sum + (transaction.type === 'entrada' ? transaction.value : -transaction.value), 0)
  const financeSeries = [
    { label: 'Planejado', budget: department.budget, expenses: Math.round(department.expenses * 0.82), result: department.budget - Math.round(department.expenses * 0.82) },
    { label: 'Atual', budget: department.budget, expenses: department.expenses, result: department.result },
    { label: 'Projeção', budget: Math.round(department.budget * 1.08), expenses: Math.round(department.expenses * 1.04), result: Math.round(department.budget * 1.08) - Math.round(department.expenses * 1.04) },
  ]
  const activitySeries = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map((day, index) => ({
    day,
    tarefas: Math.max(2, department.employees - 4 + index),
    chamados: Math.max(0, departmentTickets.length + (index % 3) - 1),
  }))

  return (
    <Layout>
      <div className="w-full min-w-0 space-y-6 animate-in fade-in duration-500">
        <Button variant="outline" onClick={() => navigate('/departamentos')} className="gap-2 rounded-lg">
          <ArrowLeft className="h-4 w-4" />
          Voltar
        </Button>

        <Card className="overflow-hidden border-border/40 bg-card/80">
          <CardContent className="p-6">
            <div className="flex flex-wrap items-start gap-5">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl" style={{ backgroundColor: `${department.color}22`, color: department.color }}>
                <Icon className="h-8 w-8" />
              </div>
              <div className="min-w-[220px] flex-1">
                <div className="flex flex-wrap items-center gap-3">
                  <h1 className="text-2xl font-semibold tracking-tight">{department.name}</h1>
                  <Badge variant="outline" className={cn('rounded-md', statusClass[department.status])}>{department.status}</Badge>
                </div>
                <p className="mt-1 max-w-3xl text-sm text-muted-foreground">{department.description}</p>
                <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5"><Users className="h-4 w-4" /> {department.employees} colaboradores</span>
                  <span className="inline-flex items-center gap-1.5"><BriefcaseBusiness className="h-4 w-4" /> Gestor: {department.manager}</span>
                  <span className="inline-flex items-center gap-1.5"><Calendar className="h-4 w-4" /> Atualizado em {department.date}</span>
                </div>
              </div>
              <Button className="rounded-lg">Abrir plano do setor</Button>
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <MetricCard label="Orçamento" value={formatCurrency(department.budget)} icon={TrendingUp} color="text-primary" />
          <MetricCard label="Despesas" value={formatCurrency(department.expenses)} icon={Wallet} color="text-amber-300" />
          <MetricCard label="Resultado" value={formatCurrency(department.result)} icon={Target} color={department.result >= 0 ? 'text-emerald-300' : 'text-rose-300'} />
          <MetricCard label="Uso do orçamento" value={`${expenseRatio}%`} icon={Clock} color="text-cyan-300" />
        </div>

        <div className="grid gap-5 xl:grid-cols-[minmax(0,1.2fr)_minmax(360px,0.8fr)]">
          <Card className="border-border/40 bg-card/80">
            <CardHeader><CardTitle className="text-base">Orçamento e resultado</CardTitle></CardHeader>
            <CardContent>
              <ChartContainer config={financeConfig} className="h-72 w-full">
                <BarChart data={financeSeries} margin={{ left: 8, right: 8, top: 8, bottom: 0 }}>
                  <CartesianGrid vertical={false} strokeDasharray="3 3" />
                  <XAxis dataKey="label" tickLine={false} axisLine={false} />
                  <YAxis tickLine={false} axisLine={false} tickFormatter={(value) => `${Number(value) / 1000}k`} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="budget" fill="var(--color-budget)" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="expenses" fill="var(--color-expenses)" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="result" fill="var(--color-result)" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ChartContainer>
            </CardContent>
          </Card>

          <Card className="border-border/40 bg-card/80">
            <CardHeader><CardTitle className="text-base">Atividade do setor</CardTitle></CardHeader>
            <CardContent>
              <ChartContainer config={{ tarefas: { label: 'Tarefas', color: '#38bdf8' }, chamados: { label: 'Chamados', color: '#f59e0b' } }} className="h-72 w-full">
                <LineChart data={activitySeries} margin={{ left: 8, right: 8, top: 8, bottom: 0 }}>
                  <CartesianGrid vertical={false} strokeDasharray="3 3" />
                  <XAxis dataKey="day" tickLine={false} axisLine={false} />
                  <YAxis tickLine={false} axisLine={false} />
                  <ChartTooltip content={<ChartTooltipContent indicator="line" />} />
                  <Line dataKey="tarefas" stroke="var(--color-tarefas)" strokeWidth={2} dot={false} />
                  <Line dataKey="chamados" stroke="var(--color-chamados)" strokeWidth={2} dot={false} />
                </LineChart>
              </ChartContainer>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
          <Card className="border-border/40 bg-card/80">
            <CardHeader><CardTitle className="text-base">Pessoas e responsabilidades</CardTitle></CardHeader>
            <CardContent>
              <ScrollArea className="w-full">
                <div className="min-w-[760px]">
                  <div className="grid grid-cols-[minmax(220px,1fr)_180px_160px_120px] gap-3 border-b border-border/40 px-3 pb-3 text-xs font-semibold uppercase text-muted-foreground">
                    <span>Usuário</span><span>Cargo</span><span>Unidade</span><span>Tarefas</span>
                  </div>
                  <div className="divide-y divide-border/40">
                    {departmentUsers.length ? departmentUsers.map((user) => (
                      <div key={user.id} className="grid grid-cols-[minmax(220px,1fr)_180px_160px_120px] gap-3 px-3 py-3 text-sm">
                        <span><span className="block font-medium">{user.name}</span><span className="text-xs text-muted-foreground">{user.email}</span></span>
                        <span className="text-muted-foreground">{user.role}</span>
                        <span>{user.unit}</span>
                        <span className="font-semibold">{user.openTasks}</span>
                      </div>
                    )) : (
                      <div className="px-3 py-6 text-sm text-muted-foreground">Nenhum usuário mockado para este departamento.</div>
                    )}
                  </div>
                </div>
                <ScrollBar orientation="horizontal" />
              </ScrollArea>
            </CardContent>
          </Card>

          <Card className="border-border/40 bg-card/80">
            <CardHeader><CardTitle className="text-base">Indicadores vinculados</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {[
                ['Vendas ligadas', departmentSales.length ? `${departmentSales.length} vendas • ${formatBusinessCurrency(salesTotal)}` : 'Sem vendas diretas no mock'],
                ['Saldo financeiro', formatBusinessCurrency(transactionBalance)],
                ['Chamados abertos', `${departmentTickets.filter((ticket) => ticket.status !== 'resolvido').length} chamados ativos`],
                ['Risco atual', expenseRatio > 90 ? 'Orçamento pressionado' : 'Operação dentro do esperado'],
              ].map(([label, value]) => (
                <div key={label} className="rounded-lg border border-border/40 bg-background/55 p-3">
                  <div className="text-xs text-muted-foreground">{label}</div>
                  <div className="mt-1 font-semibold">{value}</div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <Card className="border-border/40 bg-card/80">
          <CardHeader><CardTitle className="text-base">Plano operacional</CardTitle></CardHeader>
          <CardContent className="grid gap-3 md:grid-cols-3">
            {[
              ['Meta do mês', department.status === 'em expansão' ? 'Acelerar contratação e conversão comercial.' : 'Manter eficiência e previsibilidade operacional.', CheckCircle2],
              ['Próxima revisão', 'Revisão gerencial marcada para o fechamento semanal.', Calendar],
              ['Atenção', departmentTickets.length ? 'Há chamados vinculados ao setor.' : 'Sem chamados relevantes no momento.', Clock],
            ].map(([title, description, Icon]) => (
              <div key={title as string} className="rounded-lg border border-border/40 bg-background/55 p-4">
                <Icon className="h-5 w-5 text-primary" />
                <div className="mt-3 font-semibold">{title as string}</div>
                <div className="mt-1 text-sm text-muted-foreground">{description as string}</div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </Layout>
  )
}

export default DepartmentDetail
