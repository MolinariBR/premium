export type AnalyticsWidgetType = 'kpi' | 'line' | 'bar' | 'pie' | 'table' | 'gauge' | 'heatmap'

export type AnalyticsValueFormat = 'currency' | 'number' | 'percent'

export interface AnalyticsPoint {
  label: string
  value: number
  secondaryValue?: number
  group?: string
  [key: string]: string | number | undefined
}

export interface AnalyticsSeries {
  key: string
  name: string
  format?: AnalyticsValueFormat
  color?: string
}

export interface AnalyticsTableColumn {
  key: string
  label: string
  format?: AnalyticsValueFormat
  align?: 'left' | 'right' | 'center'
}

export interface AnalyticsMetric {
  id: string
  title: string
  description: string
  format: AnalyticsValueFormat
  defaultWidget?: AnalyticsWidgetType
  value?: number
  target?: number
  trend?: number
  comparison?: string
  insight?: string
  recommendation?: string
  forecast?: string
  anomaly?: string
  correlation?: string
  seasonality?: string
  confidence?: number
  data?: AnalyticsPoint[]
  series?: AnalyticsSeries[]
  columns?: AnalyticsTableColumn[]
  rows?: Record<string, string | number>[]
}

export interface AnalyticsWidgetLayout {
  i: string
  x: number
  y: number
  w: number
  h: number
  minW?: number
  minH?: number
}

export interface AnalyticsWidgetDefinition {
  id: string
  title: string
  type: AnalyticsWidgetType
  metricId: string
  description?: string
  layout: AnalyticsWidgetLayout
  config?: Record<string, string | number | boolean>
}

export interface AnalyticsDashboard {
  id: string
  title: string
  subtitle: string
  period: string
  lastUpdated: string
  widgets: AnalyticsWidgetDefinition[]
}

export interface AnalyticsDashboardPayload {
  dashboard: AnalyticsDashboard
  metrics: AnalyticsMetric[]
}

export interface AnalyticsProvider {
  getDashboard(): Promise<AnalyticsDashboardPayload>
}

export interface AnalyticsWidgetProps {
  widget: AnalyticsWidgetDefinition
  metric: AnalyticsMetric
  isEditing?: boolean
  isActive?: boolean
  isSelected?: boolean
  onRemove?: (widgetId: string) => void
  onDuplicate?: (widget: AnalyticsWidgetDefinition) => void
  onConfigure?: (widget: AnalyticsWidgetDefinition) => void
  onActivate?: (widget: AnalyticsWidgetDefinition) => void
  onToggleSelection?: (widget: AnalyticsWidgetDefinition) => void
  onCopilotAction?: (action: 'analyze' | 'explain' | 'compare' | 'predict' | 'export' | 'share', widget: AnalyticsWidgetDefinition) => void
}
