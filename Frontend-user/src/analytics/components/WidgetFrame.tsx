import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bot, Check, Copy, Download, Grip, Maximize2, MoreVertical, Settings2, Share2, Sparkles, Trash2 } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import type { AnalyticsWidgetDefinition } from '@/analytics/types'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils'

interface WidgetFrameProps {
  title: string
  description?: string
  metricId?: string
  widget?: AnalyticsWidgetDefinition
  isEditing?: boolean
  isActive?: boolean
  isSelected?: boolean
  onRemove?: (widgetId: string) => void
  onDuplicate?: (widget: AnalyticsWidgetDefinition) => void
  onConfigure?: (widget: AnalyticsWidgetDefinition) => void
  onActivate?: (widget: AnalyticsWidgetDefinition) => void
  onToggleSelection?: (widget: AnalyticsWidgetDefinition) => void
  onCopilotAction?: (action: 'analyze' | 'explain' | 'compare' | 'predict' | 'export' | 'share', widget: AnalyticsWidgetDefinition) => void
  children: ReactNode
  className?: string
}

function WidgetFrame({
  title,
  description,
  metricId,
  widget,
  isEditing,
  isActive,
  isSelected,
  onRemove,
  onDuplicate,
  onConfigure,
  onActivate,
  onToggleSelection,
  onCopilotAction,
  children,
  className,
}: WidgetFrameProps) {
  const navigate = useNavigate()

  return (
    <Card
      className={cn(
        'flex h-full min-h-0 flex-col overflow-hidden border-border/40 bg-card/80 shadow-sm transition-colors',
        isActive && 'border-primary/50 ring-1 ring-primary/25',
        isSelected && 'border-cyan-400/50 ring-1 ring-cyan-400/20',
        className,
      )}
      onClick={() => {
        if (widget) onActivate?.(widget)
      }}
    >
      <div className="flex shrink-0 items-start justify-between gap-3 border-b border-border/30 px-4 py-3">
        <div className="min-w-0">
          <div className="flex min-w-0 items-center gap-2">
            <h2 className="truncate text-sm font-semibold">{title}</h2>
            {isSelected ? (
              <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-cyan-400/15 text-cyan-300">
                <Check className="h-3.5 w-3.5" />
              </span>
            ) : null}
          </div>
          {description ? <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">{description}</p> : null}
        </div>
        <div className="flex shrink-0 items-center gap-1">
          {isEditing ? (
            <>
              <Button size="icon" variant="ghost" className="h-8 w-8 cursor-grab" title="Mover widget" onClick={(event) => event.stopPropagation()}>
                <Grip className="h-4 w-4" />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                className="h-8 w-8"
                title="Configurar widget"
                onClick={(event) => {
                  event.stopPropagation()
                  if (widget) onConfigure?.(widget)
                }}
              >
                <Settings2 className="h-4 w-4" />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                className="h-8 w-8"
                title="Duplicar widget"
                onClick={(event) => {
                  event.stopPropagation()
                  if (widget) onDuplicate?.(widget)
                }}
              >
                <Copy className="h-4 w-4" />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                className="h-8 w-8 text-rose-300 hover:text-rose-200"
                title="Remover widget"
                onClick={(event) => {
                  event.stopPropagation()
                  if (widget) onRemove?.(widget.id)
                }}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </>
          ) : null}
          <Button
            size="icon"
            variant="ghost"
            className="h-8 w-8"
            onClick={(event) => {
              event.stopPropagation()
              if (metricId) navigate(`/analytics-engine/metric/${metricId}`)
            }}
            disabled={!metricId}
          >
            <Maximize2 className="h-4 w-4" />
          </Button>
          {widget ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button size="icon" variant="ghost" className="h-8 w-8" onClick={(event) => event.stopPropagation()}>
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>Copiloto</DropdownMenuLabel>
                <DropdownMenuItem onClick={() => onCopilotAction?.('analyze', widget)}>
                  <Bot className="h-4 w-4" />
                  Analisar
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onCopilotAction?.('explain', widget)}>
                  <Sparkles className="h-4 w-4" />
                  Explicar
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onCopilotAction?.('compare', widget)}>
                  <Copy className="h-4 w-4" />
                  Comparar
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onCopilotAction?.('predict', widget)}>
                  <Bot className="h-4 w-4" />
                  Prever
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => onToggleSelection?.(widget)}>
                  <Check className="h-4 w-4" />
                  {isSelected ? 'Remover do contexto' : 'Adicionar ao contexto'}
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => onCopilotAction?.('export', widget)}>
                  <Download className="h-4 w-4" />
                  Exportar
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onCopilotAction?.('share', widget)}>
                  <Share2 className="h-4 w-4" />
                  Compartilhar
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : null}
        </div>
      </div>
      <div className="min-h-0 flex-1 p-4">{children}</div>
    </Card>
  )
}

export default WidgetFrame
