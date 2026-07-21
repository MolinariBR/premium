import WidgetFrame from '@/analytics/components/WidgetFrame'
import type { AnalyticsWidgetProps } from '@/analytics/types'
import { formatMetricValue } from '@/analytics/utils/format'
import { cn } from '@/lib/utils'

function TableWidget({ widget, metric, isEditing, isActive, isSelected, onRemove, onDuplicate, onConfigure, onActivate, onToggleSelection, onCopilotAction }: AnalyticsWidgetProps) {
  const columns = metric.columns ?? []
  const rows = metric.rows ?? []

  return (
    <WidgetFrame title={widget.title} description={widget.description ?? metric.description} metricId={widget.metricId} widget={widget} isEditing={isEditing} isActive={isActive} isSelected={isSelected} onRemove={onRemove} onDuplicate={onDuplicate} onConfigure={onConfigure} onActivate={onActivate} onToggleSelection={onToggleSelection} onCopilotAction={onCopilotAction}>
      <div className="h-full overflow-auto">
        <table className="w-full min-w-[520px] border-separate border-spacing-0 text-sm">
          <thead>
            <tr>
              {columns.map((column) => (
                <th
                  key={column.key}
                  className={cn(
                    'sticky top-0 z-10 border-b border-border/40 bg-card/95 px-3 py-2 text-xs font-medium text-muted-foreground',
                    column.align === 'right' ? 'text-right' : column.align === 'center' ? 'text-center' : 'text-left',
                  )}
                >
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={`${widget.id}-${index}`} className="group">
                {columns.map((column) => {
                  const value = row[column.key]

                  return (
                    <td
                      key={column.key}
                      className={cn(
                        'border-b border-border/20 px-3 py-3 text-xs transition-colors group-hover:bg-muted/20',
                        column.align === 'right' ? 'text-right font-medium' : column.align === 'center' ? 'text-center' : 'text-left',
                      )}
                    >
                      {typeof value === 'number' ? formatMetricValue(value, column.format ?? metric.format) : value}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </WidgetFrame>
  )
}

export default TableWidget
