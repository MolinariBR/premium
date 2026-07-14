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

function normalize(value: string) {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

function Notificacoes() {
  useHead({ title: 'Notificações - Frontend Grupo Empresarial' })
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('todos')
  const [module, setModule] = useState('todos')

  const modules = useMemo(() => [...new Set(notifications.map((item) => item.module))].sort((a, b) => a.localeCompare(b)), [])

  const filtered = useMemo(() => {
    const normalized = normalize(query.trim())
    return notifications.filter((notification) => {
      const matchesQuery = !normalized || [
        notification.title,
        notification.description,
        notification.module,
        notification.owner,
      ].map(normalize).join(' ').includes(normalized)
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
          <div className="flex min-w-0 items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Bell className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="mb-1 text-sm font-semibold text-muted-foreground">Centro de atenção</div>
              <h1 className="text-2xl font-semibold tracking-tight">Notificações</h1>
              <p className="mt-1 max-w-3xl text-sm leading-relaxed text-muted-foreground">
                Acompanhe alertas operacionais, pendências críticas e avisos por módulo sem perder o contexto da ação.
              </p>
            </div>
          </div>
          <div className="grid gap-2 sm:grid-cols-2 xl:shrink-0">
            <Button variant="outline" className="gap-2 rounded-lg"><CheckCheck className="h-4 w-4" /> Marcar como lidas</Button>
            <Button variant="outline" className="gap-2 rounded-lg"><Settings className="h-4 w-4" /> Preferências</Button>
          </div>
        </div>

        <div className="grid items-stretch gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <MetricCard label="Não lidas" value={String(totals.unread)} icon={Bell} color="text-primary" />
          <MetricCard label="Críticas" value={String(totals.critical)} icon={CircleAlert} color="text-rose-300" />
          <MetricCard label="Arquivadas" value={String(totals.archived)} icon={Archive} color="text-muted-foreground" />
          <MetricCard label="Módulos" value={String(totals.modules)} icon={Filter} color="text-cyan-300" />
        </div>

        <Card className="border-border/40 bg-card/80">
          <CardContent className="p-4">
            <div className="grid gap-3 xl:grid-cols-[minmax(0,1fr)_180px_180px]">
              <div className="relative min-w-0 flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar por venda, módulo, usuário ou alerta" className="h-10 rounded-lg bg-background/70 pl-9" />
              </div>
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger className="h-10 w-full rounded-lg bg-background/70"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="todos">Todos os estados</SelectItem>
                  {Object.entries(notificationStatusLabels).map(([value, label]) => <SelectItem key={value} value={value}>{label}</SelectItem>)}
                </SelectContent>
              </Select>
              <Select value={module} onValueChange={setModule}>
                <SelectTrigger className="h-10 w-full rounded-lg bg-background/70"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="todos">Todos os módulos</SelectItem>
                  {modules.map((item) => <SelectItem key={item} value={item}>{item}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
          <Card className="border-border/40 bg-card/80">
            <CardHeader>
              <div className="flex items-center justify-between gap-3">
                <CardTitle className="text-base">Feed operacional</CardTitle>
                <Badge variant="secondary" className="shrink-0 rounded-md">{filtered.length} alertas</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <ScrollArea className="xl:h-[min(620px,calc(100svh-22rem))] xl:min-h-[420px]">
                <div className="space-y-3 pr-0 xl:pr-3">
                  {filtered.length === 0 ? (
                    <div className="flex min-h-[260px] flex-col items-center justify-center rounded-xl border border-dashed border-border/50 bg-background/45 p-6 text-center">
                      <Search className="h-8 w-8 text-muted-foreground" />
                      <p className="mt-3 text-sm font-semibold">Nenhuma notificação encontrada</p>
                      <p className="mt-1 max-w-md text-sm text-muted-foreground">
                        Ajuste a busca, o estado ou o módulo para ampliar a leitura do feed.
                      </p>
                    </div>
                  ) : (
                    filtered.map((notification) => (
                      <div
                        key={notification.id}
                        className={cn(
                          'rounded-xl border border-border/40 bg-background/55 p-4 transition-colors',
                          notification.status === 'nao_lida' && 'border-primary/40 bg-primary/5',
                        )}
                      >
                        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-start">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <div className="min-w-0 font-semibold leading-snug">{notification.title}</div>
                              <Badge variant="outline" className={cn('shrink-0 rounded-md', statusClass[notification.status])}>{notificationStatusLabels[notification.status]}</Badge>
                              <span className={cn('shrink-0 text-xs font-semibold', priorityClass[notification.priority])}>{notificationPriorityLabels[notification.priority]}</span>
                            </div>
                            <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">{notification.description}</p>
                            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted-foreground">
                              <span className="font-medium text-foreground/80">{notification.module}</span>
                              <span>{notification.owner}</span>
                              <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" /> {notification.createdAt}</span>
                            </div>
                          </div>
                          <div className="grid gap-2 sm:grid-cols-2 lg:w-[230px] lg:grid-cols-1">
                            <Button variant="outline" size="sm" className="rounded-md">Arquivar</Button>
                            <Button size="sm" className="rounded-md" onClick={() => notification.route && navigate(notification.route)}>{notification.actionLabel}</Button>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>

          <Card className="border-border/40 bg-card/80 xl:sticky xl:top-4">
            <CardHeader><CardTitle className="text-base">Preferências do feed</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {[
                ['Alertas críticos', 'Sempre visíveis e com destaque no topo.'],
                ['Resumo financeiro', 'Agrupado por dia para reduzir ruído.'],
                ['Fiscal e XML', 'Notificar quando houver autorização, rejeição ou anexo ausente.'],
                ['Usuários e segurança', 'Notificar bloqueios, MFA pendente e permissões sensíveis.'],
              ].map(([title, description]) => (
                <div key={title} className="min-h-[92px] rounded-xl border border-border/40 bg-background/55 p-3">
                  <div className="font-medium leading-snug">{title}</div>
                  <div className="mt-1 line-clamp-2 text-sm leading-relaxed text-muted-foreground">{description}</div>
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
