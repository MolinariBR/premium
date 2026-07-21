import type { AnalyticsDashboard, AnalyticsMetric, AnalyticsWidgetDefinition } from '@/analytics/types'

export type CopilotScope = 'dashboard' | 'widget' | 'selection' | 'module' | 'company'

export type CopilotAction = 'analyze' | 'explain' | 'compare' | 'predict' | 'export' | 'share'

export interface CopilotContextWidget {
  widget: AnalyticsWidgetDefinition
  metric: AnalyticsMetric
}

export interface CopilotContext {
  scope: CopilotScope
  dashboard: Pick<AnalyticsDashboard, 'id' | 'title' | 'period' | 'lastUpdated'>
  activeWidget?: CopilotContextWidget
  selectedWidgets: CopilotContextWidget[]
  filters: {
    period: string
    unit: string
    category: string
    supplier: string
  }
  module: string
  company: string
}

export interface CopilotFact {
  label: string
  value: string
}

export interface CopilotSuggestedAction {
  label: string
  intent: string
}

export interface CopilotMessage {
  id: string
  role: 'user' | 'assistant'
  text: string
  createdAt: string
  tone?: 'default' | 'success' | 'warning' | 'danger' | 'info'
  facts?: CopilotFact[]
  actions?: CopilotSuggestedAction[]
  usedTools?: string[]
  source?: 'llm' | 'fallback' | 'error'
}
