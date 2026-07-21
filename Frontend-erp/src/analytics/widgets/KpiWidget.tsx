import { ArrowDownRight, ArrowUpRight } from 'lucide-react'

import WidgetFrame from '@/analytics/components/WidgetFrame'
import type { AnalyticsWidgetProps } from '@/analytics/types'
import { formatMetricValue } from '@/analytics/utils/format'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

function KpiWidget({ widget, metric, isEditing, isActive, isSelected, onRemove, onDuplicate, onConfigure, onActivate, onToggleSelection, onCopilotAction }: AnalyticsWidgetProps) {
  const trend = metric.trend ?? 0
  const isPositive = trend >= 0

  return (
    <WidgetFrame title={widget.title} description={metric.description} metricId={widget.metricId} widget={widget} isEditing={isEditing} isActive={isActive} isSelected={isSelected} onRemove={onRemove} onDuplicate={onDuplicate} onConfigure={onConfigure} onActivate={onActivate} onToggleSelection={onToggleSelection} onCopilotAction={onCopilotAction}>
      <div className="flex h-full flex-col justify-between">
        <div>
          <p className="text-3xl font-semibold tracking-tight">
            {formatMetricValue(metric.value ?? 0, metric.format)}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Badge
              variant="outline"
              className={cn(
                'gap-1 border-border/40',
                isPositive ? 'bg-emerald-500/10 text-emerald-300' : 'bg-rose-500/10 text-rose-300',
              )}
            >
              {isPositive ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />}
              {Math.abs(trend).toLocaleString('pt-BR')}%
            </Badge>
            <span className="text-xs text-muted-foreground">{metric.comparison}</span>
          </div>
        </div>
        {metric.insight ? <p className="mt-4 line-clamp-2 text-xs leading-5 text-muted-foreground">{metric.insight}</p> : null}
      </div>
    </WidgetFrame>
  )
}

export default KpiWidget
