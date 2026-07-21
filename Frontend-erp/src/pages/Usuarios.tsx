import { useMemo, useState } from 'react'
import { useHead } from '@unhead/react'
import {
  Activity,
  Clock,
  Eye,
  KeyRound,
  Lock,
  Mail,
  MoreHorizontal,
  Phone,
  Search,
  ShieldCheck,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react'
import { Bar, BarChart, CartesianGrid, Line, LineChart, XAxis, YAxis } from 'recharts'

import Layout from '@/components/Layout'
import MetricCard from '@/components/MetricCard'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart'
import { Input } from '@/components/ui/input'
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import {
  formatBusinessCurrency,
  userActivityTrend,
  users,
  userStatusLabels,
  type UserRecord,
  type UserStatus,
} from '@/data/business-operations'
import { cn } from '@/lib/utils'

const activityConfig = {
  acessos: { label: 'Acessos', color: 'hsl(var(--primary))' },
  acoes: { label: 'Ações', color: '#38bdf8' },
} satisfies ChartConfig

const statusClass: Record<UserStatus, string> = {
  ativo: 'border-emerald-400/40 bg-emerald-400/10 text-emerald-200',
  ferias: 'border-sky-400/40 bg-sky-400/10 text-sky-200',
  bloqueado: 'border-rose-400/40 bg-rose-400/10 text-rose-200',
  convidado: 'border-amber-400/40 bg-amber-400/10 text-amber-200',
}

function initials(name: string) {
  return name.split(' ').slice(0, 2).map((part) => part[0]).join('').toUpperCase()
}

function UserDetailDrawer({
  user,
  onClose,
}: {
  user?: UserRecord
  onClose: (open: boolean) => void
}) {
  return (
    <Sheet open={Boolean(user)} onOpenChange={onClose}>
      <SheetContent className="w-full overflow-y-auto border-border bg-background p-0 sm:max-w-3xl">
        {user && (
          <>
            <div className="border-b border-border/40 bg-card/80 px-6 py-5">
              <SheetHeader>
                <div className="flex items-start gap-4 pr-8">
                  <Avatar className="h-14 w-14 rounded-xl">
                    <AvatarFallback className="rounded-xl bg-primary/10 text-primary">{initials(user.name)}</AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <SheetTitle>{user.name}</SheetTitle>
                      <Badge variant="outline" className={cn('rounded-md', statusClass[user.status])}>{userStatusLabels[user.status]}</Badge>
                    </div>
                    <SheetDescription>{user.role} • {user.department} • {user.unit}</SheetDescription>
                  </div>
                </div>
              </SheetHeader>
            </div>

            <div className="space-y-5 p-6">
              <div className="grid gap-3 sm:grid-cols-4">
                <div className="rounded-lg border border-border/40 bg-card/80 p-4">
                  <div className="text-xs text-muted-foreground">Tarefas</div>
                  <div className="mt-1 text-xl font-semibold">{user.openTasks}</div>
                </div>
                <div className="rounded-lg border border-border/40 bg-card/80 p-4">
                  <div className="text-xs text-muted-foreground">Sessões</div>
                  <div className="mt-1 text-xl font-semibold">{user.security.sessions}</div>
                </div>
                <div className="rounded-lg border border-border/40 bg-card/80 p-4">
                  <div className="text-xs text-muted-foreground">MFA</div>
                  <div className={cn('mt-1 text-xl font-semibold', user.security.mfa ? 'text-emerald-300' : 'text-amber-300')}>{user.security.mfa ? 'Ativo' : 'Pendente'}</div>
                </div>
                <div className="rounded-lg border border-border/40 bg-card/80 p-4">
                  <div className="text-xs text-muted-foreground">Vendas</div>
                  <div className="mt-1 text-xl font-semibold">{formatBusinessCurrency(user.salesTotal || 0)}</div>
                </div>
              </div>

              <Card className="border-border/40 bg-card/80">
                <CardHeader><CardTitle className="text-base">Dados do usuário</CardTitle></CardHeader>
                <CardContent className="grid gap-3 sm:grid-cols-2">
                  {[
                    ['E-mail', user.email, Mail],
                    ['Telefone', user.phone, Phone],
                    ['Gestor', user.manager, UserCheck],
                    ['Criado em', user.createdAt, Clock],
                    ['Último acesso', user.lastAccess, Activity],
                    ['Último IP', user.security.lastIp, ShieldCheck],
                  ].map(([label, value, Icon]) => (
                    <div key={label as string} className="rounded-lg bg-background/55 p-3">
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Icon className="h-3.5 w-3.5" />
                        {label as string}
                      </div>
                      <div className="mt-1 font-medium">{value as string}</div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <div className="grid gap-5 lg:grid-cols-[1fr_0.8fr]">
                <Card className="border-border/40 bg-card/80">
                  <CardHeader><CardTitle className="text-base">Permissões</CardTitle></CardHeader>
                  <CardContent className="flex flex-wrap gap-2">
                    {user.permissions.map((permission) => (
                      <Badge key={permission} variant="secondary" className="rounded-md">{permission}</Badge>
                    ))}
                  </CardContent>
                </Card>

                <Card className="border-border/40 bg-card/80">
                  <CardHeader><CardTitle className="text-base">Ações administrativas</CardTitle></CardHeader>
                  <CardContent className="space-y-2">
                    <Button variant="outline" className="w-full justify-start rounded-lg"><KeyRound className="h-4 w-4" /> Redefinir senha</Button>
                    <Button variant="outline" className="w-full justify-start rounded-lg"><ShieldCheck className="h-4 w-4" /> Revisar permissões</Button>
                    <Button className="w-full justify-start rounded-lg"><Lock className="h-4 w-4" /> {user.status === 'bloqueado' ? 'Desbloquear acesso' : 'Bloquear acesso'}</Button>
                  </CardContent>
                </Card>
              </div>

              <Card className="border-border/40 bg-card/80">
                <CardHeader><CardTitle className="text-base">Atividade recente</CardTitle></CardHeader>
                <CardContent className="space-y-3">
                  {user.recentActivity.map((activity) => (
                    <div key={`${activity.label}-${activity.time}`} className="flex gap-3">
                      <div className="mt-1 h-2.5 w-2.5 rounded-full bg-primary" />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="font-medium">{activity.label}</div>
                          <div className="text-xs text-muted-foreground">{activity.time}</div>
                        </div>
                        <div className="text-sm text-muted-foreground">{activity.description}</div>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Separator />
              <div className="flex flex-wrap justify-end gap-2">
                <Button variant="outline" className="rounded-lg">Enviar convite</Button>
                <Button variant="outline" className="rounded-lg">Auditar acesso</Button>
                <Button className="rounded-lg">Salvar alterações</Button>
              </div>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}

function Usuarios() {
  useHead({ title: 'Usuários - Frontend Grupo Empresarial' })

  const [query, setQuery] = useState('')
  const [department, setDepartment] = useState('todos')
  const [status, setStatus] = useState('todos')
  const [selectedUser, setSelectedUser] = useState<UserRecord | undefined>()

  const departments = useMemo(() => [...new Set(users.map((user) => user.department))], [])

  const filteredUsers = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    return users.filter((user) => {
      const matchesQuery = !normalized || [
        user.name,
        user.email,
        user.role,
        user.department,
        user.unit,
        ...user.permissions,
      ].join(' ').toLowerCase().includes(normalized)
      const matchesDepartment = department === 'todos' || user.department === department
      const matchesStatus = status === 'todos' || user.status === status
      return matchesQuery && matchesDepartment && matchesStatus
    })
  }, [department, query, status])

  const totals = useMemo(() => {
    const active = users.filter((user) => user.status === 'ativo').length
    const blocked = users.filter((user) => user.status === 'bloqueado').length
    const tasks = users.reduce((sum, user) => sum + user.openTasks, 0)
    const permissionCount = new Set(users.flatMap((user) => user.permissions)).size
    return { active, blocked, tasks, permissionCount }
  }, [])

  const departmentData = useMemo(() => {
    return departments.map((item) => ({
      department: item,
      usuarios: users.filter((user) => user.department === item).length,
      tarefas: users.filter((user) => user.department === item).reduce((sum, user) => sum + user.openTasks, 0),
    }))
  }, [departments])

  return (
    <Layout>
      <div className="w-full min-w-0 space-y-6 animate-in fade-in duration-500">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-muted-foreground">
              <Users className="h-4 w-4" />
              Acessos e permissões
            </div>
            <h1 className="text-2xl font-semibold tracking-tight">Usuários</h1>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" className="gap-2 rounded-lg">
              <ShieldCheck className="h-4 w-4" />
              Revisar permissões
            </Button>
            <Button className="gap-2 rounded-lg">
              <UserPlus className="h-4 w-4" />
              Convidar usuário
            </Button>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <MetricCard label="Usuários ativos" value={String(totals.active)} icon={UserCheck} color="text-emerald-300" />
          <MetricCard label="Bloqueados" value={String(totals.blocked)} icon={Lock} color="text-rose-300" />
          <MetricCard label="Permissões únicas" value={String(totals.permissionCount)} icon={KeyRound} color="text-primary" />
          <MetricCard label="Tarefas abertas" value={String(totals.tasks)} icon={Activity} color="text-amber-300" />
        </div>

        <div className="grid gap-5 xl:grid-cols-[minmax(0,1.3fr)_minmax(360px,0.9fr)]">
          <Card className="border-border/40 bg-card/80">
            <CardHeader>
              <CardTitle className="text-base">Atividade de acesso</CardTitle>
            </CardHeader>
            <CardContent>
              <ChartContainer config={activityConfig} className="h-72 w-full">
                <LineChart data={userActivityTrend} margin={{ left: 8, right: 8, top: 8, bottom: 0 }}>
                  <CartesianGrid vertical={false} strokeDasharray="3 3" />
                  <XAxis dataKey="day" tickLine={false} axisLine={false} />
                  <YAxis tickLine={false} axisLine={false} />
                  <ChartTooltip content={<ChartTooltipContent indicator="line" />} />
                  <Line dataKey="acessos" stroke="var(--color-acessos)" strokeWidth={2} dot={false} />
                  <Line dataKey="acoes" stroke="var(--color-acoes)" strokeWidth={2} dot={false} />
                </LineChart>
              </ChartContainer>
            </CardContent>
          </Card>

          <Card className="border-border/40 bg-card/80">
            <CardHeader>
              <CardTitle className="text-base">Usuários por setor</CardTitle>
            </CardHeader>
            <CardContent>
              <ChartContainer config={{ usuarios: { label: 'Usuários', color: '#38bdf8' }, tarefas: { label: 'Tarefas', color: '#f59e0b' } }} className="h-72 w-full">
                <BarChart data={departmentData} margin={{ left: 4, right: 4, top: 8, bottom: 0 }}>
                  <CartesianGrid vertical={false} strokeDasharray="3 3" />
                  <XAxis dataKey="department" tickLine={false} axisLine={false} />
                  <YAxis tickLine={false} axisLine={false} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="usuarios" fill="var(--color-usuarios)" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="tarefas" fill="var(--color-tarefas)" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ChartContainer>
            </CardContent>
          </Card>
        </div>

        <Card className="border-border/40 bg-card/80">
          <CardContent className="p-4">
            <div className="flex flex-col gap-3 xl:flex-row xl:items-center">
              <div className="relative min-w-0 flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Pesquisar por nome, e-mail, cargo, setor ou permissão" className="h-10 bg-background/70 pl-9" />
              </div>
              <Select value={department} onValueChange={setDepartment}>
                <SelectTrigger className="h-10 bg-background/70 xl:w-[190px]"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="todos">Todos os setores</SelectItem>
                  {departments.map((item) => <SelectItem key={item} value={item}>{item}</SelectItem>)}
                </SelectContent>
              </Select>
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger className="h-10 bg-background/70 xl:w-[170px]"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="todos">Todos os status</SelectItem>
                  {Object.entries(userStatusLabels).map(([value, label]) => <SelectItem key={value} value={value}>{label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/40 bg-card/80">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between gap-3">
              <CardTitle className="text-base">Diretório de usuários</CardTitle>
              <Badge variant="secondary" className="rounded-md">{filteredUsers.length} usuários</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <ScrollArea className="w-full">
              <div className="min-w-[1170px]">
                <div className="grid grid-cols-[minmax(280px,1fr)_180px_150px_150px_150px_170px_90px] gap-3 border-b border-border/40 px-3 pb-3 text-xs font-semibold uppercase text-muted-foreground">
                  <span>Usuário</span>
                  <span>Cargo</span>
                  <span>Setor</span>
                  <span>Unidade</span>
                  <span>Último acesso</span>
                  <span>Status</span>
                  <span>Ações</span>
                </div>
                <div className="divide-y divide-border/40">
                  {filteredUsers.map((user) => (
                    <div key={user.id} className="grid grid-cols-[minmax(280px,1fr)_180px_150px_150px_150px_170px_90px] gap-3 px-3 py-3 text-sm">
                      <span className="flex min-w-0 items-center gap-3">
                        <Avatar className="h-10 w-10 rounded-xl">
                          <AvatarFallback className="rounded-xl bg-primary/10 text-xs text-primary">{initials(user.name)}</AvatarFallback>
                        </Avatar>
                        <span className="min-w-0">
                          <span className="block truncate font-medium">{user.name}</span>
                          <span className="block truncate text-xs text-muted-foreground">{user.email}</span>
                          <span className="mt-1 flex flex-wrap gap-1">
                            {user.permissions.slice(0, 3).map((permission) => (
                              <Badge key={permission} variant="secondary" className="rounded-md text-[10px]">{permission}</Badge>
                            ))}
                          </span>
                        </span>
                      </span>
                      <span className="truncate">{user.role}</span>
                      <span className="truncate text-muted-foreground">{user.department}</span>
                      <span className="truncate">{user.unit}</span>
                      <span className="text-muted-foreground">{user.lastAccess}</span>
                      <span>
                        <Badge variant="outline" className={cn('rounded-md', statusClass[user.status])}>{userStatusLabels[user.status]}</Badge>
                      </span>
                      <span>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Ações</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onSelect={() => setSelectedUser(user)}><Eye className="h-4 w-4" /> Ver detalhes</DropdownMenuItem>
                            <DropdownMenuItem><ShieldCheck className="h-4 w-4" /> Permissões</DropdownMenuItem>
                            <DropdownMenuItem><KeyRound className="h-4 w-4" /> Redefinir senha</DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              <ScrollBar orientation="horizontal" />
            </ScrollArea>
          </CardContent>
        </Card>

        <div className="grid gap-4 md:grid-cols-3">
          {users.filter((user) => user.salesTotal).slice(0, 3).map((user) => (
            <Card key={user.id} className="border-border/40 bg-card/70">
              <CardContent className="p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="font-semibold">{user.name}</div>
                    <div className="text-sm text-muted-foreground">{user.role}</div>
                  </div>
                  <Badge variant="secondary" className="rounded-md">{user.openTasks} tarefa(s)</Badge>
                </div>
                <div className="mt-4 text-sm text-muted-foreground">Vendas vinculadas</div>
                <div className="mt-1 text-lg font-semibold">{formatBusinessCurrency(user.salesTotal || 0)}</div>
              </CardContent>
            </Card>
          ))}
        </div>
        <UserDetailDrawer user={selectedUser} onClose={(open) => !open && setSelectedUser(undefined)} />
      </div>
    </Layout>
  )
}

export default Usuarios
