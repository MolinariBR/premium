import { useEffect, useState, type ReactNode } from 'react'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Clock3, Grid3X3, Plus, RefreshCcw, Save } from 'lucide-react'

import type { AnalyticsDashboard } from '@/analytics/types'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'

interface DashboardHeaderProps {
  dashboard: AnalyticsDashboard
  isEditing: boolean
  isRefreshing?: boolean
  savedAt?: string | null
  onToggleEditing: () => void
  onRefresh: () => void
  onSave: () => void
  onAddWidget: () => void
}

function HeaderIconButton({
  label,
  children,
  onClick,
  disabled,
  variant = 'outline',
}: {
  label: string
  children: ReactNode
  onClick: () => void
  disabled?: boolean
  variant?: 'outline' | 'default'
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          type="button"
          size="icon"
          variant={variant}
          className="h-10 w-10 rounded-xl"
          onClick={onClick}
          disabled={disabled}
          aria-label={label}
        >
          {children}
        </Button>
      </TooltipTrigger>
      <TooltipContent side="bottom">{label}</TooltipContent>
    </Tooltip>
  )
}

function DashboardHeader({ dashboard, isEditing, isRefreshing, savedAt, onToggleEditing, onRefresh, onSave, onAddWidget }: DashboardHeaderProps) {
  const [now, setNow] = useState(() => new Date())
  const currentDate = format(now, 'dd MMM yyyy', { locale: ptBR })
  const currentTime = format(now, 'HH:mm:ss', { locale: ptBR })

  useEffect(() => {
    const interval = window.setInterval(() => setNow(new Date()), 1000)
    return () => window.clearInterval(interval)
  }, [])

  return (
    <div className="grid gap-3 xl:grid-cols-[minmax(0,1fr)_260px] xl:items-stretch">
      <div className="flex min-h-24 min-w-0 flex-col gap-4 rounded-2xl border border-border/40 bg-card/70 p-4 shadow-sm sm:p-5 xl:flex-row xl:items-center xl:justify-between">
        <h1 className="min-w-0 truncate text-2xl font-semibold tracking-tight sm:text-3xl">{dashboard.title}</h1>

        <TooltipProvider delayDuration={150}>
          <div className="flex flex-wrap gap-2 sm:items-center">
            <HeaderIconButton label="Adicionar widget" onClick={onAddWidget}>
              <Plus className="h-4 w-4" />
            </HeaderIconButton>
            <HeaderIconButton label={isEditing ? 'Concluir layout' : 'Editar layout'} onClick={onToggleEditing}>
              <Grid3X3 className="h-4 w-4" />
            </HeaderIconButton>
            <HeaderIconButton label={isRefreshing ? 'Atualizando dados' : 'Atualizar dados'} onClick={onRefresh} disabled={isRefreshing}>
              <RefreshCcw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
            </HeaderIconButton>
            <HeaderIconButton label="Salvar visão" onClick={onSave} variant="default">
              <Save className="h-4 w-4" />
            </HeaderIconButton>
          </div>
        </TooltipProvider>
      </div>

      <div className="flex min-h-24 items-center gap-3 rounded-2xl border border-border/40 bg-card/70 p-4 shadow-sm">
        <span className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <Clock3 className="h-5 w-5" />
          <span className="absolute right-2 top-2 h-2 w-2 animate-pulse rounded-full bg-primary" />
        </span>
        <div className="min-w-0">
          <p className="truncate text-xs font-medium text-muted-foreground">{currentDate}</p>
          <p className="mt-0.5 font-mono text-lg font-semibold tracking-normal text-foreground">{currentTime}</p>
          {savedAt ? <p className="mt-1 truncate text-[11px] text-muted-foreground">Visão salva {savedAt}</p> : null}
        </div>
      </div>
    </div>
  )
}

export default DashboardHeader
