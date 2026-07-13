import { getBackendBaseUrl } from './lubai-service'

export interface AnalyticsChatHistoryMessage {
  role: 'assistant' | 'user'
  text: string
}

export interface AnalyticsChatContext {
  screen: 'analytics'
  companyId: string
  companyName: string
  periodId: string
  periodName: string
  chartMetric: string
  modules: Array<{ id: string; title: string }>
}

export interface AnalyticsChatResponse {
  text: string
  tone: 'default' | 'success' | 'warning' | 'danger' | 'info'
  facts?: Array<{ label: string; value: string }>
  actions?: Array<{ label: string; intent: string }>
  usedTools?: string[]
  source?: 'llm' | 'fallback' | 'error'
}

export async function sendAnalyticsChatMessage(
  question: string,
  history: AnalyticsChatHistoryMessage[],
  context: AnalyticsChatContext,
): Promise<AnalyticsChatResponse> {
  const response = await fetch(`${getBackendBaseUrl()}/api/lub-ai/analytics-chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      question,
      history: history.slice(-12),
      context,
    }),
  })

  const payload = await response.json().catch(() => ({}))

  if (!response.ok) {
    throw new Error(payload.message || 'Erro ao consultar a inteligência do Analytics.')
  }

  return {
    text: String(payload.text || payload.content || 'Não recebi uma resposta textual da Lub AI.'),
    tone: ['default', 'success', 'warning', 'danger', 'info'].includes(payload.tone) ? payload.tone : 'default',
    facts: Array.isArray(payload.facts) ? payload.facts : [],
    actions: Array.isArray(payload.actions) ? payload.actions : [],
    usedTools: Array.isArray(payload.usedTools) ? payload.usedTools : [],
    source: payload.source || 'llm',
  }
}
