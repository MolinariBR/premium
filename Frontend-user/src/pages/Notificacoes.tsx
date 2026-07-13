import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useHead } from '@unhead/react'
import {
  Archive,
  Bell,
  CheckCheck,
  CircleAlert,
  Clock,
  Filter,
  Search,
  Settings,
} from 'lucide-react'

import Layout from '@/components/Layout'
import MetricCard from '@/components/MetricCard'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  notificationPriorityLabels,
  notifications,
  notificationStatusLabels,
  type NotificationPriority,
  type NotificationStatus,
} from '@/data/service-center'
import { cn } from '@/lib/utils'

const statusClass: Record<NotificationStatus, string> = {
  nao_lida: 'border-primary/50 bg-primary/10 text-primary',
  lida: 'border-border/50 bg-muted/40 text-muted-foreground',
  arquivada: 'border-slate-400/40 bg-slate-400/10 text-slate-300',
}

const priorityClass: Record<NotificationPriority, string> = {
  baixa: 'text-muted-foreground',
  normal: 'text-sky-300',
  alta: 'text-amber-300',
  critica: 'text-rose-300',
}

function Notificacoes() {
  useHead({ title: 'Notificações - Frontend Grupo Empresarial' })
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('todos')
  const [module, setModule] = useState('todos')

  const modules = useMemo(() => [...new Set(notifications.map((item) => item.module))], [])

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    return notifications.filter((notification) => {
      const matchesQuery = !normalized || [
        notification.title,
        notification.description,
        notification.module,
        notification.owner,
      ].join(' ').toLowerCase().includes(normalized)
      const matchesStatus = status === 'todos' || notification.status === status
      const matchesModule = module === 'todos' || notification.module === module
      return matchesQuery && matchesStatus && matchesModule
    })
  }, [module, query, status])

  const totals = useMemo(() => ({
    unread: notifications.filter((item) => item.status === 'nao_lida').length,
    critical: notifications.filter((item) => item.priority === 'critica').length,
    archived: notifications.filter((item) => item.status === 'arquivada').length,
    modules: modules.length,
  }), [modules.length])

  return (
    <Layout>
      <div className="w-full min-w-0 space-y-6 animate-in fade-in duration-500">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-muted-foreground">
              <Bell className="h-4 w-4" />
              Centro de atenção
            </div>
            <h1 className="text-2xl font-semibold tracking-tight">Notificações</h1>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" className="gap-2 rounded-lg"><CheckCheck className="h-4 w-4" /> Marcar como lidas</Button>
            <Button variant="outline" className="gap-2 rounded-lg"><Settings className="h-4 w-4" /> Preferências</Button>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <MetricCard label="Não lidas" value={String(totals.unread)} icon={Bell} color="text-primary" />
          <MetricCard label="Críticas" value={String(totals.critical)} icon={CircleAlert} color="text-rose-300" />
          <MetricCard label="Arquivadas" value={String(totals.archived)} icon={Archive} color="text-muted-foreground" />
          <MetricCard label="Módulos" value={String(totals.modules)} icon={Filter} color="text-cyan-300" />
        </div>

        <Card className="border-border/40 bg-card/80">
          <CardContent className="p-4">
            <div className="flex flex-col gap-3 xl:flex-row xl:items-center">
              <div className="relative min-w-0 flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar por venda, módulo, usuário ou alerta" className="h-10 bg-background/70 pl-9" />
              </div>
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger className="h-10 bg-background/70 xl:w-[180px]"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="todos">Todos os estados</SelectItem>
                  {Object.entries(notificationStatusLabels).map(([value, label]) => <SelectItem key={value} value={value}>{label}</SelectItem>)}
                </SelectContent>
              </Select>
              <Select value={module} onValueChange={setModule}>
                <SelectTrigger className="h-10 bg-background/70 xl:w-[170px]"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="todos">Todos módulos</SelectItem>
                  {modules.map((item) => <SelectItem key={item} value={item}>{item}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
          <Card className="border-border/40 bg-card/80">
            <CardHeader>
              <div className="flex items-center justify-between gap-3">
                <CardTitle className="text-base">Feed operacional</CardTitle>
                <Badge variant="secondary" className="rounded-md">{filtered.length} alertas</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <ScrollArea className="max-h-[620px]">
                <div className="space-y-3 pr-3">
                  {filtered.map((notification) => (
                    <div key={notification.id} className={cn('rounded-lg border border-border/40 bg-background/55 p-4', notification.status === 'nao_lida' && 'border-primary/40 bg-primary/5')}>
                      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <div className="font-semibold">{notification.title}</div>
                            <Badge variant="outline" className={cn('rounded-md', statusClass[notification.status])}>{notificationStatusLabels[notification.status]}</Badge>
                            <span className={cn('text-xs font-semibold', priorityClass[notification.priority])}>{notificationPriorityLabels[notification.priority]}</span>
                          </div>
                          <p className="mt-1 text-sm text-muted-foreground">{notification.description}</p>
                          <div className="mt-3 flex flex-wrap gap-3 text-xs text-muted-foreground">
                            <span>{notification.module}</span>
                            <span>{notification.owner}</span>
                            <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" /> {notification.createdAt}</span>
                          </div>
                        </div>
                        <div className="flex shrink-0 flex-wrap gap-2">
                          <Button variant="outline" size="sm" className="rounded-md">Arquivar</Button>
                          <Button size="sm" className="rounded-md" onClick={() => notification.route && navigate(notification.route)}>{notification.actionLabel}</Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>

          <Card className="border-border/40 bg-card/80">
            <CardHeader><CardTitle className="text-base">Preferências do feed</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {[
                ['Alertas críticos', 'Sempre visíveis e com destaque no topo.'],
                ['Resumo financeiro', 'Agrupado por dia para reduzir ruído.'],
                ['Fiscal e XML', 'Notificar quando houver autorização, rejeição ou anexo ausente.'],
                ['Usuários e segurança', 'Notificar bloqueios, MFA pendente e permissões sensíveis.'],
              ].map(([title, description]) => (
                <div key={title} className="rounded-lg border border-border/40 bg-background/55 p-3">
                  <div className="font-medium">{title}</div>
                  <div className="mt-1 text-sm text-muted-foreground">{description}</div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  )
}

export default Notificacoes
