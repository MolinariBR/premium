import { useMemo, useState } from 'react'
import { useHead } from '@unhead/react'
import {
  BellRing,
  BriefcaseBusiness,
  Calculator,
  CalendarDays,
  ChevronRight,
  Clock,
  DatabaseZap,
  FileCheck2,
  FileWarning,
  FileText,
  LockKeyhole,
  Mail,
  MessageSquareText,
  Phone,
  RefreshCcw,
  Search,
  Send,
  Settings2,
  ShieldAlert,
  SlidersHorizontal,
  Sparkles,
  SquareCheckBig,
  UserCheck,
  UserPlus,
  Users,
  Wallet,
  Workflow,
} from 'lucide-react'

import Layout from '@/components/Layout'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Progress } from '@/components/ui/progress'
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  admissionSteps,
  decisionGroups,
  employees,
  employeeStatusLabels,
  esocialEvents,
  esocialStatusLabels,
  esocialValidations,
  formatPeopleCurrency,
  notificationRules,
  payrollChecklist,
  payrollCycles,
  payrollDepartmentCosts,
  payrollVariables,
  permissionRules,
  peopleInsights,
  peopleRequests,
  peopleRequestStatusLabels,
  workflowRules,
  type EmployeeRecord,
  type EmployeeRisk,
  type EmployeeStatus,
  type EsocialStatus,
  type PayrollStatus,
  type PeopleRequest,
  type PeopleRequestStatus,
  type PeopleView,
  type WorkItemStatus,
} from '@/data/people-plus'
import { cn } from '@/lib/utils'

const statusClass: Record<EmployeeStatus, string> = {
  ativo: 'border-emerald-400/40 bg-emerald-400/10 text-emerald-200',
  ferias: 'border-sky-400/40 bg-sky-400/10 text-sky-200',
  afastado: 'border-violet-400/40 bg-violet-400/10 text-violet-200',
  admissao: 'border-amber-400/40 bg-amber-400/10 text-amber-200',
}

const requestStatusClass: Record<PeopleRequestStatus, string> = {
  urgente: 'border-red-400/40 bg-red-400/10 text-red-200',
  pendente: 'border-amber-400/40 bg-amber-400/10 text-amber-200',
  concluido: 'border-emerald-400/40 bg-emerald-400/10 text-emerald-200',
  rascunho: 'border-muted-foreground/30 bg-muted/40 text-muted-foreground',
}

const riskClass: Record<EmployeeRisk, string> = {
  baixo: 'border-emerald-400/40 bg-emerald-400/10 text-emerald-200',
  medio: 'border-amber-400/40 bg-amber-400/10 text-amber-200',
  alto: 'border-red-400/40 bg-red-400/10 text-red-200',
}

const esocialClass: Record<EsocialStatus, string> = {
  ok: 'border-emerald-400/40 bg-emerald-400/10 text-emerald-200',
  pendente: 'border-amber-400/40 bg-amber-400/10 text-amber-200',
  erro: 'border-red-400/40 bg-red-400/10 text-red-200',
}

const payrollClass: Record<PayrollStatus, string> = {
  aberta: 'border-sky-400/40 bg-sky-400/10 text-sky-200',
  conferencia: 'border-amber-400/40 bg-amber-400/10 text-amber-200',
  integrada: 'border-emerald-400/40 bg-emerald-400/10 text-emerald-200',
}

const workStatusClass: Record<WorkItemStatus, string> = {
  done: 'border-emerald-400/40 bg-emerald-400/10 text-emerald-200',
  active: 'border-primary/40 bg-primary/10 text-primary',
  pending: 'border-border/40 bg-background/70 text-muted-foreground',
  blocked: 'border-red-400/40 bg-red-400/10 text-red-200',
}

const workStatusLabel: Record<WorkItemStatus, string> = {
  done: 'Concluído',
  active: 'Em andamento',
  pending: 'Pendente',
  blocked: 'Bloqueado',
}

function initials(name: string) {
  return name.split(' ').slice(0, 2).map((part) => part[0]).join('').toUpperCase()
}

function normalize(value: string) {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

function PeopleMetric({
  label,
  value,
  description,
  icon: Icon,
  tone,
}: {
  label: string
  value: string
  description: string
  icon: typeof Users
  tone: string
}) {
  return (
    <Card className="h-full border-border/40 bg-card/80">
      <CardContent className="p-4">
        <div className="flex min-h-[96px] items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-muted-foreground">{label}</p>
            <p className="mt-2 truncate text-2xl font-semibold tracking-tight">{value}</p>
            <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{description}</p>
          </div>
          <div className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-xl', tone)}>
            <Icon className="h-5 w-5" />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function EmployeeAvatar({ employee, size = 'md' }: { employee: EmployeeRecord; size?: 'sm' | 'md' | 'lg' }) {
  return (
    <Avatar className={cn('rounded-xl', size === 'sm' && 'h-9 w-9', size === 'md' && 'h-11 w-11', size === 'lg' && 'h-16 w-16')}>
      <AvatarFallback className="rounded-xl bg-primary/10 text-primary">{initials(employee.name)}</AvatarFallback>
    </Avatar>
  )
}

function EmployeeDrawer({
  employee,
  onOpenChange,
}: {
  employee: EmployeeRecord | null
  onOpenChange: (open: boolean) => void
}) {
  return (
    <Sheet open={Boolean(employee)} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full overflow-y-auto border-border/40 bg-background/95 p-4 sm:max-w-3xl sm:p-6">
        {employee && (
          <>
            <SheetHeader className="space-y-4 text-left">
              <div className="flex flex-col gap-4 pr-8 sm:flex-row sm:items-start">
                <EmployeeAvatar employee={employee} size="lg" />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <SheetTitle className="text-xl leading-tight">{employee.name}</SheetTitle>
                    <Badge variant="outline" className={statusClass[employee.status]}>{employeeStatusLabels[employee.status]}</Badge>
                    <Badge variant="outline" className={riskClass[employee.risk]}>Risco {employee.risk}</Badge>
                  </div>
                  <SheetDescription className="mt-1 leading-relaxed">
                    {employee.role} · {employee.department} · {employee.unit} · {employee.tenure}
                  </SheetDescription>
                  <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm">
                    <span className="flex min-w-0 items-center gap-1.5 text-muted-foreground"><Mail className="h-4 w-4 shrink-0" /> <span className="truncate">{employee.email}</span></span>
                    <span className="flex items-center gap-1.5 text-muted-foreground"><Phone className="h-4 w-4 shrink-0" /> {employee.phone}</span>
                    <span className="flex items-center gap-1.5 text-primary"><UserCheck className="h-4 w-4 shrink-0" /> {employee.username}</span>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                <div className="min-h-[78px] rounded-xl border border-border/30 bg-card/80 p-3">
                  <p className="text-xs text-muted-foreground">Custo folha</p>
                  <p className="mt-1 truncate font-mono text-lg font-semibold">{formatPeopleCurrency(employee.payrollCost)}</p>
                </div>
                <div className="min-h-[78px] rounded-xl border border-border/30 bg-card/80 p-3">
                  <p className="text-xs text-muted-foreground">Férias</p>
                  <p className="mt-1 font-mono text-lg font-semibold">{employee.vacationBalance} dias</p>
                </div>
                <div className="min-h-[78px] rounded-xl border border-border/30 bg-card/80 p-3">
                  <p className="text-xs text-muted-foreground">Banco horas</p>
                  <p className={cn('mt-1 font-mono text-lg font-semibold', Math.abs(employee.hourBank) >= 30 && 'text-amber-200')}>{employee.hourBank > 0 ? '+' : ''}{employee.hourBank}h</p>
                </div>
                <div className="min-h-[78px] rounded-xl border border-border/30 bg-card/80 p-3">
                  <p className="text-xs text-muted-foreground">eSocial</p>
                  <p className="mt-1 truncate text-lg font-semibold">{esocialStatusLabels[employee.esocialStatus]}</p>
                </div>
              </div>
            </SheetHeader>

            <div className="mt-6 space-y-4">
              <Tabs defaultValue="resumo" className="space-y-4">
                <ScrollArea className="w-full">
                  <TabsList className="flex h-auto w-full justify-start gap-1 bg-card/70 p-1">
                    <TabsTrigger value="resumo" className="min-w-[112px] flex-none">Resumo</TabsTrigger>
                    <TabsTrigger value="contrato" className="min-w-[112px] flex-none">Contrato</TabsTrigger>
                    <TabsTrigger value="docs" className="min-w-[112px] flex-none">Docs</TabsTrigger>
                    <TabsTrigger value="ferias" className="min-w-[112px] flex-none">Férias</TabsTrigger>
                    <TabsTrigger value="historico" className="min-w-[112px] flex-none">Histórico</TabsTrigger>
                  </TabsList>
                  <ScrollBar orientation="horizontal" />
                </ScrollArea>

                <TabsContent value="resumo" className="space-y-4">
                  <div className="grid items-stretch gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(260px,0.85fr)]">
                    <Card className="h-full border-border/40 bg-card/80">
                      <CardHeader><CardTitle className="text-base">Leitura do colaborador</CardTitle></CardHeader>
                      <CardContent className="grid gap-3 sm:grid-cols-2">
                        {[
                          ['Cargo', employee.role],
                          ['Gestor', employee.manager],
                          ['Cidade', employee.city],
                          ['Último portal', employee.portalLastAccess],
                          ['Dependentes', String(employee.dependents)],
                          ['Último holerite', employee.lastPayroll],
                        ].map(([label, value]) => (
                          <div key={label} className="min-h-[74px] rounded-xl border border-border/30 bg-background/70 p-3">
                            <p className="text-xs text-muted-foreground">{label}</p>
                            <p className="mt-1 truncate font-medium">{value}</p>
                          </div>
                        ))}
                      </CardContent>
                    </Card>

                    <Card className="h-full border-border/40 bg-card/80">
                      <CardHeader><CardTitle className="text-base">Benefícios</CardTitle></CardHeader>
                      <CardContent className="flex flex-wrap gap-2">
                        {employee.benefits.map((benefit) => (
                          <Badge key={benefit} variant="secondary" className="rounded-md">{benefit}</Badge>
                        ))}
                      </CardContent>
                    </Card>
                  </div>
                </TabsContent>

                <TabsContent value="contrato">
                  <Card className="border-border/40 bg-card/80">
                    <CardContent className="grid gap-3 p-4 sm:grid-cols-3">
                      <div className="rounded-xl bg-background/70 p-3">
                        <p className="text-xs text-muted-foreground">Admissão</p>
                        <p className="mt-1 font-semibold">{employee.admissionDate}</p>
                      </div>
                      <div className="rounded-xl bg-background/70 p-3">
                        <p className="text-xs text-muted-foreground">Salário base</p>
                        <p className="mt-1 font-mono font-semibold">{formatPeopleCurrency(employee.salary)}</p>
                      </div>
                      <div className="rounded-xl bg-background/70 p-3">
                        <p className="text-xs text-muted-foreground">Custo estimado</p>
                        <p className="mt-1 font-mono font-semibold">{formatPeopleCurrency(employee.payrollCost)}</p>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="docs" className="space-y-3">
                  {employee.documents.map((document) => (
                    <div key={document.name} className="flex items-center justify-between gap-3 rounded-xl border border-border/30 bg-card/80 p-3">
                      <div className="min-w-0">
                        <p className="font-medium">{document.name}</p>
                        <p className="text-sm text-muted-foreground">{document.due}</p>
                      </div>
                      <Badge variant="outline" className={cn('shrink-0', document.status === 'ok' ? riskClass.baixo : document.status === 'pendente' ? riskClass.alto : riskClass.medio)}>
                        {document.status === 'ok' ? 'OK' : document.status === 'pendente' ? 'Pendente' : 'Vence em breve'}
                      </Badge>
                    </div>
                  ))}
                </TabsContent>

                <TabsContent value="ferias">
                  <Card className="border-border/40 bg-card/80 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold">Janela de férias</p>
                        <p className="text-sm text-muted-foreground">{employee.vacationWindow}</p>
                      </div>
                      <Badge variant="outline" className={employee.vacationDueInDays <= 30 ? riskClass.alto : riskClass.baixo}>
                        vence em {employee.vacationDueInDays}d
                      </Badge>
                    </div>
                    <Progress value={Math.min(100, (employee.vacationBalance / 30) * 100)} className="mt-4 h-2" />
                  </Card>
                </TabsContent>

                <TabsContent value="historico" className="space-y-3">
                  {employee.history.map((item) => (
                    <div key={`${item.date}-${item.title}`} className="flex gap-3 rounded-xl border border-border/30 bg-card/80 p-3">
                      <div className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-primary" />
                      <div className="min-w-0">
                        <p className="font-medium">{item.title}</p>
                        <p className="text-sm text-muted-foreground">{item.date} · {item.description}</p>
                      </div>
                    </div>
                  ))}
                </TabsContent>
              </Tabs>

              <div className="grid gap-2 sm:grid-cols-3">
                <Button variant="outline" className="gap-2"><MessageSquareText className="h-4 w-4" /> Mensagem</Button>
                <Button variant="outline" className="gap-2"><FileText className="h-4 w-4" /> Solicitar documento</Button>
                <Button className="gap-2"><CalendarDays className="h-4 w-4" /> Programar ação</Button>
              </div>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}

function RequestCard({ request, onEmployeeOpen }: { request: PeopleRequest; onEmployeeOpen: (employee: EmployeeRecord) => void }) {
  const employee = employees.find((item) => item.id === request.employeeId)

  return (
    <Card className="border-border/40 bg-card/80">
      <CardContent className="p-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
          <div className="flex min-w-0 flex-1 gap-3">
            <div className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-xl', request.status === 'urgente' ? 'bg-red-500/10 text-red-300' : 'bg-primary/10 text-primary')}>
              {request.type === 'admissao' ? <UserPlus className="h-5 w-5" /> : request.type === 'ferias' ? <CalendarDays className="h-5 w-5" /> : request.type === 'esocial' ? <Send className="h-5 w-5" /> : <FileCheck2 className="h-5 w-5" />}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-semibold leading-snug">{request.title}</p>
                <Badge variant="outline" className={requestStatusClass[request.status]}>{peopleRequestStatusLabels[request.status]}</Badge>
              </div>
              <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{request.employeeName} · {request.description}</p>
              <p className="mt-1 line-clamp-2 text-xs text-amber-200">{request.risk}</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap lg:max-w-[280px] lg:justify-end">
            {request.actions.map((action) => (
              <Button key={action} variant="outline" size="sm" className="h-8 min-w-0 rounded-lg px-2 text-xs">{action}</Button>
            ))}
          </div>
        </div>

        <div className="mt-4 grid gap-3 lg:grid-cols-[minmax(0,1fr)_200px]">
          <div className="space-y-3">
            <Progress value={request.progress} className="h-2" />
            <div className="flex flex-wrap gap-2">
              {request.steps.map((step) => (
                <Badge key={step.label} variant="outline" className={cn('rounded-md', step.done ? riskClass.baixo : step.active ? riskClass.medio : 'border-border/40 bg-background/70 text-muted-foreground')}>
                  {step.label}
                </Badge>
              ))}
            </div>
            {request.missing.length > 0 && (
              <p className="text-xs text-muted-foreground">Faltam: {request.missing.join(', ')}</p>
            )}
          </div>
          <button
            type="button"
            className="flex min-h-[88px] items-center justify-between rounded-xl border border-border/30 bg-background/70 p-3 text-left transition-colors hover:border-primary/50"
            onClick={() => employee && onEmployeeOpen(employee)}
          >
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">Responsável</p>
              <p className="truncate font-medium">{request.owner}</p>
              <p className="text-xs text-muted-foreground">{request.openedAt} · {request.due}</p>
            </div>
            <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
          </button>
        </div>
      </CardContent>
    </Card>
  )
}

function AdmissionWizard({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const [step, setStep] = useState(0)

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full overflow-y-auto border-border/40 bg-background/95 p-4 sm:max-w-3xl sm:p-6">
        <SheetHeader className="text-left">
          <SheetTitle>Nova admissão</SheetTitle>
          <SheetDescription>Fluxo em 8 etapas com validações preventivas para cadastro, contrato, folha e eSocial.</SheetDescription>
        </SheetHeader>

        <div className="mt-6 space-y-5">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-8">
            {admissionSteps.map((item, index) => (
              <button
                key={item}
                type="button"
                onClick={() => setStep(index)}
                className={cn(
                  'min-h-[64px] rounded-xl border p-2 text-xs transition-colors',
                  index < step && 'border-emerald-400/40 bg-emerald-400/10 text-emerald-200',
                  index === step && 'border-primary/50 bg-primary/10 text-primary',
                  index > step && 'border-border/40 bg-card/70 text-muted-foreground',
                )}
              >
                <span className="block font-semibold">{index + 1}</span>
                <span className="block truncate">{item}</span>
              </button>
            ))}
          </div>

          <Card className="border-border/40 bg-card/80">
            <CardHeader>
              <CardTitle className="text-base">{admissionSteps[step]}</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-2">
              {step === 0 && (
                <>
                  <Input placeholder="Nome completo" className="h-10 rounded-lg border-border/40 bg-background" />
                  <Input placeholder="CPF" className="h-10 rounded-lg border-border/40 bg-background" />
                  <Input placeholder="PIS" className="h-10 rounded-lg border-border/40 bg-background" />
                  <Input placeholder="E-mail pessoal" className="h-10 rounded-lg border-border/40 bg-background" />
                  <Input placeholder="Data de nascimento" className="h-10 rounded-lg border-border/40 bg-background" />
                  <Select defaultValue="imperatriz">
                    <SelectTrigger className="h-10 rounded-lg border-border/40 bg-background"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="imperatriz">Premium Lub Imperatriz</SelectItem>
                      <SelectItem value="matriz">Matriz</SelectItem>
                      <SelectItem value="belem">Belém</SelectItem>
                    </SelectContent>
                  </Select>
                </>
              )}
              {step !== 0 && (
                <>
                  <Input placeholder={`Campo principal de ${admissionSteps[step]}`} className="h-10 rounded-lg border-border/40 bg-background" />
                  <Input placeholder="Informação complementar" className="h-10 rounded-lg border-border/40 bg-background" />
                  <Input placeholder="Validação / observação" className="h-10 rounded-lg border-border/40 bg-background sm:col-span-2" />
                  <div className="rounded-xl border border-border/30 bg-background/70 p-3 sm:col-span-2">
                    <p className="text-sm font-medium">Validação preventiva</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Esta etapa simula consistência para folha, eSocial e documentos antes da aprovação final.
                    </p>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          <div className="grid gap-2 sm:grid-cols-[1fr_auto] sm:items-center">
            <Button variant="outline" disabled={step === 0} onClick={() => setStep((current) => Math.max(0, current - 1))}>Voltar</Button>
            <div className="grid gap-2 sm:grid-cols-2">
              <Button variant="outline">Salvar rascunho</Button>
              <Button onClick={() => step < admissionSteps.length - 1 ? setStep((current) => current + 1) : onOpenChange(false)}>
                {step < admissionSteps.length - 1 ? 'Próximo' : 'Enviar admissão'}
              </Button>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}

function PessoasMais() {
  useHead({ title: 'Pessoas+ - Premium Lub' })

  const [view, setView] = useState<PeopleView>('dp')
  const [query, setQuery] = useState('')
  const [unit, setUnit] = useState('todas')
  const [selectedEmployee, setSelectedEmployee] = useState<EmployeeRecord | null>(null)
  const [admissionOpen, setAdmissionOpen] = useState(false)

  const units = useMemo(() => Array.from(new Set(employees.map((employee) => employee.unit))).sort(), [])

  const filteredEmployees = useMemo(() => {
    const normalized = normalize(query.trim())
    return employees.filter((employee) => {
      const matchesUnit = unit === 'todas' || employee.unit === unit
      const matchesQuery = !normalized || normalize([
        employee.name,
        employee.username,
        employee.role,
        employee.department,
        employee.unit,
        employee.email,
        employee.status,
        employee.esocialStatus,
      ].join(' ')).includes(normalized)

      if (view === 'lider') return matchesUnit && matchesQuery && ['Vendas', 'Inventário', 'Serviços'].includes(employee.department)
      if (view === 'funcionario') return matchesUnit && matchesQuery && employee.name === 'Maria Silva'
      return matchesUnit && matchesQuery
    })
  }, [query, unit, view])

  const metrics = useMemo(() => {
    const active = filteredEmployees.filter((employee) => employee.status === 'ativo').length
    const admissions = filteredEmployees.filter((employee) => employee.status === 'admissao').length
    const vacation = filteredEmployees.filter((employee) => employee.status === 'ferias' || employee.vacationDueInDays <= 30).length
    const esocialPending = filteredEmployees.filter((employee) => employee.esocialStatus !== 'ok').length
    const payroll = filteredEmployees.reduce((sum, employee) => sum + employee.payrollCost, 0)
    const docs = filteredEmployees.reduce((sum, employee) => sum + employee.documentsPending, 0)
    const hourBank = filteredEmployees.filter((employee) => Math.abs(employee.hourBank) >= 30).length

    return { active, admissions, vacation, esocialPending, payroll, docs, hourBank }
  }, [filteredEmployees])

  const visibleRequests = useMemo(() => {
    if (view === 'lider') return peopleRequests.filter((request) => ['ferias', 'folha'].includes(request.type))
    if (view === 'funcionario') return peopleRequests.filter((request) => request.employeeName === 'Maria Silva')
    return peopleRequests
  }, [view])

  const currentPayroll = payrollCycles[0]
  const payrollVariance = currentPayroll.grossAmount - currentPayroll.budgetAmount
  const payrollVariancePercent = (payrollVariance / currentPayroll.budgetAmount) * 100
  const esocialSummary = {
    total: esocialEvents.length,
    ok: esocialEvents.filter((event) => event.status === 'ok').length,
    pending: esocialEvents.filter((event) => event.status === 'pendente').length,
    error: esocialEvents.filter((event) => event.status === 'erro').length,
    averageScore: Math.round(esocialEvents.reduce((sum, event) => sum + event.validationScore, 0) / esocialEvents.length),
  }

  return (
    <Layout>
      <div className="w-full min-w-0 space-y-5 animate-in fade-in duration-500">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
          <div className="flex min-w-0 items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <BriefcaseBusiness className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h1 className="text-xl font-semibold">Pessoas+</h1>
              <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground">
                Central de colaboradores, admissões, férias, documentos, folha, permissões e eSocial.
              </p>
            </div>
          </div>
          <div className="grid gap-2 sm:grid-cols-[180px_auto_auto] xl:justify-end">
            <Select value={view} onValueChange={(value) => setView(value as PeopleView)}>
              <SelectTrigger className="h-9 rounded-lg border-border/40 bg-card/80">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="dp">Visão DP</SelectItem>
                <SelectItem value="lider">Visão Líder</SelectItem>
                <SelectItem value="funcionario">Visão Funcionário</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" size="sm" className="gap-2">
              <BellRing className="h-4 w-4" />
              Notificar
            </Button>
            <Button size="sm" className="gap-2" onClick={() => setAdmissionOpen(true)}>
              <UserPlus className="h-4 w-4" />
              Nova admissão
            </Button>
          </div>
        </div>

        <Card className="border-border/40 bg-card/80 p-4">
          <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_220px]">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Buscar funcionário, cargo, unidade, eSocial, férias, banco de horas..."
                className="h-10 rounded-lg border-border/40 bg-background pl-9"
              />
            </div>
            <Select value={unit} onValueChange={setUnit}>
              <SelectTrigger className="h-10 rounded-lg border-border/40 bg-background">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todas">Todas as unidades</SelectItem>
                {units.map((item) => (
                  <SelectItem key={item} value={item}>{item}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </Card>

        <div className="grid items-stretch gap-3 md:grid-cols-2 xl:grid-cols-4 2xl:grid-cols-7">
          <PeopleMetric label="Ativos" value={String(metrics.active)} description={`${filteredEmployees.length} colaboradores no filtro`} icon={Users} tone="bg-primary/10 text-primary" />
          <PeopleMetric label="Admissões" value={String(metrics.admissions)} description="em andamento" icon={UserPlus} tone="bg-sky-500/10 text-sky-300" />
          <PeopleMetric label="Férias" value={String(metrics.vacation)} description="em férias ou vencendo" icon={CalendarDays} tone="bg-amber-500/10 text-amber-300" />
          <PeopleMetric label="eSocial" value={String(metrics.esocialPending)} description="pendências/erros" icon={Send} tone="bg-red-500/10 text-red-300" />
          <PeopleMetric label="Folha" value={formatPeopleCurrency(metrics.payroll)} description="custo estimado" icon={Wallet} tone="bg-emerald-500/10 text-emerald-300" />
          <PeopleMetric label="Docs" value={String(metrics.docs)} description="pendentes" icon={FileText} tone="bg-violet-500/10 text-violet-300" />
          <PeopleMetric label="Horas" value={String(metrics.hourBank)} description="saldos críticos" icon={Clock} tone="bg-orange-500/10 text-orange-300" />
        </div>

        <Tabs defaultValue="timeline" className="space-y-4">
          <ScrollArea className="w-full">
            <TabsList className="flex h-auto w-full justify-start gap-1 bg-card/70 p-1">
              <TabsTrigger value="timeline" className="min-w-[132px] flex-none">Timeline</TabsTrigger>
              <TabsTrigger value="funcionarios" className="min-w-[132px] flex-none">Funcionários</TabsTrigger>
              <TabsTrigger value="admissoes" className="min-w-[132px] flex-none">Admissões</TabsTrigger>
              <TabsTrigger value="ferias" className="min-w-[132px] flex-none">Férias</TabsTrigger>
              <TabsTrigger value="folha" className="min-w-[132px] flex-none">Folha</TabsTrigger>
              <TabsTrigger value="esocial" className="min-w-[132px] flex-none">eSocial</TabsTrigger>
              <TabsTrigger value="config" className="min-w-[132px] flex-none">Configurações</TabsTrigger>
            </TabsList>
            <ScrollBar orientation="horizontal" />
          </ScrollArea>

          <TabsContent value="timeline" className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_360px]">
            <div className="space-y-3">
              {visibleRequests.map((request) => (
                <RequestCard key={request.id} request={request} onEmployeeOpen={setSelectedEmployee} />
              ))}
            </div>
            <div className="space-y-3 xl:sticky xl:top-4">
              <Card className="border-border/40 bg-card/80">
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-primary" />
                    <CardTitle className="text-base">Insights preditivos</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  {peopleInsights.map((insight) => (
                    <div key={insight.id} className="rounded-xl border border-border/30 bg-background/70 p-3">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-semibold leading-snug">{insight.title}</p>
                        <Badge variant="outline" className={cn('shrink-0 capitalize', riskClass[insight.severity])}>{insight.severity}</Badge>
                      </div>
                      <p className="mt-2 line-clamp-3 text-sm text-muted-foreground">{insight.description}</p>
                      <p className="mt-2 line-clamp-2 text-xs text-primary">{insight.action}</p>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="funcionarios">
            <Card className="border-border/40 bg-card/80">
              <div className="overflow-x-auto rounded-xl">
                <table className="w-full min-w-[980px] text-sm">
                  <thead>
                    <tr className="border-b border-border/30 bg-background/60 text-xs text-muted-foreground">
                      <th className="px-4 py-3 text-left font-medium">Funcionário</th>
                      <th className="px-4 py-3 text-left font-medium">Unidade</th>
                      <th className="px-4 py-3 text-left font-medium">Contrato</th>
                      <th className="px-4 py-3 text-right font-medium">Férias</th>
                      <th className="px-4 py-3 text-right font-medium">Horas</th>
                      <th className="px-4 py-3 text-left font-medium">eSocial</th>
                      <th className="px-4 py-3 text-right font-medium">Detalhes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredEmployees.map((employee) => (
                      <tr key={employee.id} className="border-b border-border/10 transition-colors hover:bg-accent/30">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <EmployeeAvatar employee={employee} size="sm" />
                            <div className="min-w-0">
                              <p className="font-medium">{employee.name}</p>
                              <p className="truncate text-xs text-muted-foreground">{employee.role} · {employee.department}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-medium">{employee.unit}</p>
                          <p className="text-xs text-muted-foreground">{employee.city}</p>
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant="outline" className={statusClass[employee.status]}>{employeeStatusLabels[employee.status]}</Badge>
                          <p className="mt-1 text-xs text-muted-foreground">{employee.tenure}</p>
                        </td>
                        <td className="px-4 py-3 text-right font-mono">{employee.vacationBalance}d</td>
                        <td className={cn('px-4 py-3 text-right font-mono', Math.abs(employee.hourBank) >= 30 && 'text-amber-200')}>{employee.hourBank > 0 ? '+' : ''}{employee.hourBank}h</td>
                        <td className="px-4 py-3"><Badge variant="outline" className={esocialClass[employee.esocialStatus]}>{esocialStatusLabels[employee.esocialStatus]}</Badge></td>
                        <td className="px-4 py-3 text-right">
                          <Button size="sm" variant="outline" onClick={() => setSelectedEmployee(employee)}>Abrir</Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="admissoes" className="grid items-start gap-4 lg:grid-cols-[minmax(300px,360px)_minmax(0,1fr)]">
            <Card className="border-border/40 bg-card/80 p-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold">Wizard de admissão</p>
                  <p className="text-xs text-muted-foreground">8 etapas com validação preventiva.</p>
                </div>
                <UserPlus className="h-4 w-4 text-primary" />
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2">
                {admissionSteps.map((step, index) => (
                  <div key={step} className="min-h-[72px] rounded-xl border border-border/30 bg-background/70 p-3">
                    <p className="text-xs text-muted-foreground">Etapa {index + 1}</p>
                    <p className="mt-1 truncate text-sm font-medium">{step}</p>
                  </div>
                ))}
              </div>
              <Button className="mt-4 w-full gap-2" onClick={() => setAdmissionOpen(true)}>
                <UserPlus className="h-4 w-4" />
                Iniciar admissão
              </Button>
            </Card>
            <div className="space-y-3">
              {peopleRequests.filter((request) => request.type === 'admissao').map((request) => (
                <RequestCard key={request.id} request={request} onEmployeeOpen={setSelectedEmployee} />
              ))}
            </div>
          </TabsContent>

          <TabsContent value="ferias" className="grid items-stretch gap-3 md:grid-cols-2 xl:grid-cols-3">
            {filteredEmployees.filter((employee) => employee.vacationBalance > 0 || employee.status === 'ferias').map((employee) => (
              <Card key={employee.id} className="flex h-full flex-col border-border/40 bg-card/80 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <EmployeeAvatar employee={employee} size="sm" />
                    <div className="min-w-0">
                      <p className="font-semibold">{employee.name}</p>
                      <p className="truncate text-xs text-muted-foreground">{employee.unit} · {employee.role}</p>
                    </div>
                  </div>
                  <Badge variant="outline" className={cn('shrink-0', employee.vacationDueInDays <= 30 ? riskClass.alto : riskClass.baixo)}>{employee.vacationBalance}d</Badge>
                </div>
                <p className="mt-4 text-sm text-muted-foreground">{employee.vacationWindow}</p>
                <Progress value={Math.min(100, (employee.vacationBalance / 30) * 100)} className="mt-3 h-2" />
                <div className="flex-1" />
                <Button variant="outline" size="sm" className="mt-4 w-full" onClick={() => setSelectedEmployee(employee)}>Programar férias</Button>
              </Card>
            ))}
          </TabsContent>

          <TabsContent value="folha" className="space-y-4">
            <div className="grid items-stretch gap-3 md:grid-cols-2 xl:grid-cols-4">
              <Card className="h-full border-border/40 bg-card/80 p-4">
                <div className="flex min-h-[96px] items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs text-muted-foreground">Folha atual</p>
                    <p className="mt-2 truncate text-2xl font-semibold">{formatPeopleCurrency(currentPayroll.grossAmount)}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{currentPayroll.employees} funcionários</p>
                  </div>
                  <Calculator className="h-5 w-5 shrink-0 text-primary" />
                </div>
              </Card>
              <Card className="h-full border-border/40 bg-card/80 p-4">
                <div className="flex min-h-[96px] items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs text-muted-foreground">Orçamento</p>
                    <p className={cn('mt-2 truncate text-2xl font-semibold', payrollVariance > 0 ? 'text-amber-200' : 'text-emerald-200')}>
                      {payrollVariance > 0 ? '+' : ''}{formatPeopleCurrency(payrollVariance)}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">{payrollVariancePercent.toFixed(1).replace('.', ',')}% vs previsto</p>
                  </div>
                  <Wallet className="h-5 w-5 shrink-0 text-emerald-300" />
                </div>
              </Card>
              <Card className="h-full border-border/40 bg-card/80 p-4">
                <div className="flex min-h-[96px] items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs text-muted-foreground">Progresso</p>
                    <p className="mt-2 text-2xl font-semibold">{currentPayroll.progress}%</p>
                    <p className="mt-1 text-xs text-muted-foreground">em conferência</p>
                  </div>
                  <SquareCheckBig className="h-5 w-5 shrink-0 text-sky-300" />
                </div>
              </Card>
              <Card className="h-full border-border/40 bg-card/80 p-4">
                <div className="flex min-h-[96px] items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs text-muted-foreground">Alertas</p>
                    <p className="mt-2 text-2xl font-semibold">{currentPayroll.warnings}</p>
                    <p className="mt-1 text-xs text-muted-foreground">antes de integrar</p>
                  </div>
                  <FileWarning className="h-5 w-5 shrink-0 text-red-300" />
                </div>
              </Card>
            </div>

            <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_390px]">
              <div className="space-y-4">
                <Card className="border-border/40 bg-card/80">
                  <div className="grid gap-3 border-b border-border/40 px-4 py-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold">Variáveis da folha</p>
                      <p className="line-clamp-2 text-xs text-muted-foreground">Proventos, descontos, encargos e fontes que explicam o impacto do mês.</p>
                    </div>
                    <Button variant="outline" size="sm" className="gap-2"><RefreshCcw className="h-4 w-4" /> Recalcular</Button>
                  </div>
                  <div className="overflow-x-auto rounded-b-xl">
                    <table className="w-full min-w-[820px] text-sm">
                      <thead>
                        <tr className="border-b border-border/30 bg-background/60 text-xs text-muted-foreground">
                          <th className="px-4 py-3 text-left font-medium">Variável</th>
                          <th className="px-4 py-3 text-left font-medium">Tipo</th>
                          <th className="px-4 py-3 text-left font-medium">Origem</th>
                          <th className="px-4 py-3 text-right font-medium">Valor</th>
                          <th className="px-4 py-3 text-right font-medium">Variação</th>
                          <th className="px-4 py-3 text-left font-medium">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {payrollVariables.map((variable) => (
                          <tr key={variable.id} className="border-b border-border/10">
                            <td className="px-4 py-3 font-medium">{variable.label}</td>
                            <td className="px-4 py-3">
                              <Badge variant="secondary">{variable.type}</Badge>
                            </td>
                            <td className="px-4 py-3 text-muted-foreground">{variable.source}</td>
                            <td className="px-4 py-3 text-right font-mono font-semibold">{formatPeopleCurrency(variable.amount)}</td>
                            <td className={cn('px-4 py-3 text-right font-mono', variable.variation >= 10 ? 'text-amber-200' : 'text-muted-foreground')}>
                              +{variable.variation.toFixed(1).replace('.', ',')}%
                            </td>
                            <td className="px-4 py-3">
                              <Badge variant="outline" className={workStatusClass[variable.status]}>{workStatusLabel[variable.status]}</Badge>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </Card>

                <Card className="border-border/40 bg-card/80 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold">Custo por área</p>
                      <p className="line-clamp-2 text-xs text-muted-foreground">Comparativo entre custo calculado e orçamento aprovado.</p>
                    </div>
                    <Badge variant="outline" className={cn('shrink-0 capitalize', payrollClass[currentPayroll.status])}>{currentPayroll.status}</Badge>
                  </div>
                  <div className="mt-4 space-y-3">
                    {payrollDepartmentCosts.map((item) => {
                      const progress = Math.min(100, (item.amount / item.budget) * 100)
                      const overBudget = item.amount > item.budget
                      return (
                        <div key={item.department} className="rounded-xl border border-border/30 bg-background/70 p-3">
                          <div className="flex items-center justify-between gap-3">
                            <div className="min-w-0">
                              <p className="font-medium">{item.department}</p>
                              <p className="text-xs text-muted-foreground">{item.employees} colaboradores</p>
                            </div>
                            <div className="shrink-0 text-right">
                              <p className={cn('font-mono font-semibold', overBudget && 'text-amber-200')}>{formatPeopleCurrency(item.amount)}</p>
                              <p className="text-xs text-muted-foreground">orçado {formatPeopleCurrency(item.budget)}</p>
                            </div>
                          </div>
                          <Progress value={progress} className="mt-3 h-2" />
                        </div>
                      )
                    })}
                  </div>
                </Card>
              </div>

              <div className="space-y-4 xl:sticky xl:top-4">
                <Card className="border-border/40 bg-card/80 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold">Checklist de fechamento</p>
                      <p className="line-clamp-2 text-xs text-muted-foreground">{currentPayroll.nextStep}</p>
                    </div>
                    <Workflow className="h-4 w-4 shrink-0 text-primary" />
                  </div>
                  <div className="mt-4 space-y-3">
                    {payrollChecklist.map((item) => (
                      <div key={item.step} className="rounded-xl border border-border/30 bg-background/70 p-3">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm font-semibold leading-snug">{item.step}</p>
                          <Badge variant="outline" className={cn('shrink-0', workStatusClass[item.status])}>{workStatusLabel[item.status]}</Badge>
                        </div>
                        <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{item.owner} · {item.detail}</p>
                      </div>
                    ))}
                  </div>
                </Card>

                <Card className="border-border/40 bg-card/80 p-4">
                  <p className="text-sm font-semibold">Integrações</p>
                  <div className="mt-4 grid gap-2">
                    {[
                      ['Financeiro', 'Aguardando aceite da controladoria', DatabaseZap],
                      ['Contabilidade', 'Pendente do fechamento financeiro', FileCheck2],
                      ['eSocial S-1200', 'Será liberado após folha fechada', Send],
                    ].map(([label, description, Icon]) => (
                      <div key={label as string} className="flex items-center gap-3 rounded-xl border border-border/30 bg-background/70 p-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                          <Icon className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-medium">{label as string}</p>
                          <p className="line-clamp-2 text-xs text-muted-foreground">{description as string}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 grid gap-2 sm:grid-cols-3 xl:grid-cols-1">
                    <Button variant="outline" size="sm">Gerar resumo</Button>
                    <Button variant="outline" size="sm">Simular impacto</Button>
                    <Button size="sm">Integrar financeiro</Button>
                  </div>
                </Card>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="esocial" className="space-y-4">
            <div className="grid items-stretch gap-3 md:grid-cols-2 xl:grid-cols-5">
              <PeopleMetric label="Eventos" value={String(esocialSummary.total)} description="na fila atual" icon={Send} tone="bg-primary/10 text-primary" />
              <PeopleMetric label="Validados" value={String(esocialSummary.ok)} description="com recibo" icon={FileCheck2} tone="bg-emerald-500/10 text-emerald-300" />
              <PeopleMetric label="Pendentes" value={String(esocialSummary.pending)} description="aguardando envio" icon={Clock} tone="bg-amber-500/10 text-amber-300" />
              <PeopleMetric label="Erros" value={String(esocialSummary.error)} description="bloqueiam transmissão" icon={ShieldAlert} tone="bg-red-500/10 text-red-300" />
              <PeopleMetric label="Score" value={`${esocialSummary.averageScore}%`} description="validação preventiva" icon={SquareCheckBig} tone="bg-sky-500/10 text-sky-300" />
            </div>

            <div className="grid items-start gap-4 xl:grid-cols-[minmax(300px,370px)_minmax(0,1fr)]">
              <Card className="border-border/40 bg-card/80 p-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold">Pré-validação</p>
                    <p className="line-clamp-2 text-xs text-muted-foreground">Checagens antes de transmitir eventos.</p>
                  </div>
                  <ShieldAlert className="h-4 w-4 shrink-0 text-amber-300" />
                </div>
                <div className="mt-4 space-y-3">
                  {esocialValidations.map((validation) => {
                    const progress = Math.round((validation.passed / validation.total) * 100)
                    return (
                      <div key={validation.label} className="rounded-xl border border-border/30 bg-background/70 p-3">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm font-semibold leading-snug">{validation.label}</p>
                          <Badge variant="outline" className={cn('shrink-0', workStatusClass[validation.status])}>{workStatusLabel[validation.status]}</Badge>
                        </div>
                        <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{validation.description}</p>
                        <div className="mt-3 flex items-center gap-3">
                          <Progress value={progress} className="h-2 flex-1" />
                          <span className="font-mono text-xs text-muted-foreground">{validation.passed}/{validation.total}</span>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </Card>

              <div className="grid items-stretch gap-3 md:grid-cols-2">
                {esocialEvents.map((event) => (
                  <Card key={event.id} className="flex h-full flex-col border-border/40 bg-card/80 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-semibold">{event.event}</p>
                          <Badge variant="outline" className={esocialClass[event.status]}>{esocialStatusLabels[event.status]}</Badge>
                        </div>
                        <p className="mt-1 text-sm text-muted-foreground">{event.employeeName}</p>
                      </div>
                      <p className="shrink-0 text-xs text-muted-foreground">{event.deadline}</p>
                    </div>
                    <div className="mt-4 rounded-xl border border-border/30 bg-background/70 p-3">
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-xs text-muted-foreground">Score preventivo</p>
                        <p className={cn('font-mono text-sm font-semibold', event.validationScore < 70 ? 'text-red-200' : event.validationScore < 90 ? 'text-amber-200' : 'text-emerald-200')}>
                          {event.validationScore}%
                        </p>
                      </div>
                      <Progress value={event.validationScore} className="mt-2 h-2" />
                    </div>
                    <p className="mt-4 line-clamp-3 text-sm text-muted-foreground">{event.message}</p>
                    {event.blockers.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {event.blockers.map((blocker) => <Badge key={blocker} variant="secondary">{blocker}</Badge>)}
                      </div>
                    )}
                    <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-4">
                      <span className="text-xs text-muted-foreground">{event.receipt}</span>
                      <Button variant="outline" size="sm" className="gap-2"><Send className="h-4 w-4" /> {event.action}</Button>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="config" className="space-y-4">
            <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_390px]">
              <div className="space-y-4">
                <Card className="border-border/40 bg-card/80">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-base"><LockKeyhole className="h-4 w-4 text-primary" /> Matriz de permissões</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="overflow-x-auto rounded-b-xl">
                      <table className="w-full min-w-[860px] text-sm">
                        <thead>
                          <tr className="border-b border-border/30 text-xs text-muted-foreground">
                            <th className="px-3 py-2 text-left font-medium">Tela</th>
                            <th className="px-3 py-2 text-center font-medium">Acessar</th>
                            <th className="px-3 py-2 text-center font-medium">Resumo</th>
                            <th className="px-3 py-2 text-center font-medium">Fin.</th>
                            <th className="px-3 py-2 text-center font-medium">Contábil</th>
                            <th className="px-3 py-2 text-center font-medium">Fechar</th>
                            <th className="px-3 py-2 text-center font-medium">Excluir</th>
                          </tr>
                        </thead>
                        <tbody>
                          {permissionRules.map((rule) => (
                            <tr key={rule.screen} className="border-b border-border/10">
                              <td className="px-3 py-3 font-medium">{rule.screen}</td>
                              {[
                                rule.access,
                                rule.generateSummary,
                                rule.integrateFinance,
                                rule.integrateAccounting,
                                rule.closeOrReopen,
                                rule.deleteRecords,
                              ].map((allowed, index) => (
                                <td key={`${rule.screen}-${index}`} className="px-3 py-3 text-center">
                                  <span className={cn('inline-flex h-6 w-6 items-center justify-center rounded-md border', allowed ? 'border-emerald-400/40 bg-emerald-400/10 text-emerald-200' : 'border-border/40 bg-background text-muted-foreground')}>
                                    {allowed ? '✓' : '—'}
                                  </span>
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-border/40 bg-card/80">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-base"><SlidersHorizontal className="h-4 w-4 text-primary" /> Regras de workflow</CardTitle>
                  </CardHeader>
                  <CardContent className="grid items-stretch gap-3 md:grid-cols-2">
                    {workflowRules.map((rule) => (
                      <div key={rule.process} className="min-h-[142px] rounded-xl border border-border/30 bg-background/70 p-3">
                        <div className="flex items-start justify-between gap-2">
                          <p className="font-semibold leading-snug">{rule.process}</p>
                          <Badge variant="outline" className="shrink-0">{rule.sla}</Badge>
                        </div>
                        <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">Inicia: {rule.startsBy}</p>
                        <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">Aprova: {rule.approvesBy}</p>
                        <p className="mt-2 line-clamp-2 text-xs text-muted-foreground">Notificar: {rule.notify}</p>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </div>

              <div className="space-y-4 xl:sticky xl:top-4">
                <Card className="border-border/40 bg-card/80">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-base"><Settings2 className="h-4 w-4 text-primary" /> Grupos decisores</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {decisionGroups.map((group) => (
                      <div key={group.id} className="rounded-xl border border-border/30 bg-background/70 p-3">
                        <div className="flex items-start justify-between gap-2">
                          <p className="font-semibold leading-snug">{group.name}</p>
                          <Badge variant="outline" className="max-w-[160px] shrink-0 truncate">{group.companies.join(', ')}</Badge>
                        </div>
                        <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{group.members.join(', ')}</p>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {group.processes.map((process) => <Badge key={process} variant="secondary">{process}</Badge>)}
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>

                <Card className="border-border/40 bg-card/80">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-base"><BellRing className="h-4 w-4 text-amber-300" /> Regras de notificação</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {notificationRules.map((rule) => (
                      <div key={rule.event} className="rounded-xl border border-border/30 bg-background/70 p-3">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-sm font-semibold leading-snug">{rule.event}</p>
                            <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{rule.audience} · {rule.channel}</p>
                          </div>
                          <Badge variant="outline" className={cn('shrink-0', rule.enabled ? workStatusClass.done : workStatusClass.pending)}>
                            {rule.enabled ? 'Ativo' : 'Pausado'}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>
        </Tabs>

        <EmployeeDrawer employee={selectedEmployee} onOpenChange={(open) => !open && setSelectedEmployee(null)} />
        <AdmissionWizard open={admissionOpen} onOpenChange={setAdmissionOpen} />
      </div>
    </Layout>
  )
}

export default PessoasMais
