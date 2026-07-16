import type { CopilotAction, CopilotContext, CopilotMessage } from '@/analytics/copilot/types'
import { getBackendBaseUrl } from '@/services/lubai-service'

export interface CopilotBackendResponse {
  text: string
  tone: 'default' | 'success' | 'warning' | 'danger' | 'info'
  facts?: Array<{ label: string; value: string }>
  actions?: Array<{ label: string; intent: string }>
  usedTools?: string[]
  source?: 'llm' | 'fallback' | 'error'
}

export async function sendCopilotMessage(
  question: string,
  history: CopilotMessage[],
  context: CopilotContext,
  action: CopilotAction,
): Promise<CopilotBackendResponse> {
  const response = await fetch(`${getBackendBaseUrl()}/api/lub-ai/analytics-chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      question,
      history: history.slice(-10).map((message) => ({
        role: message.role,
        text: message.text,
      })),
      context: {
        ...context,
        action,
      },
    }),
  })

  const payload = await response.json().catch(() => ({}))

  if (!response.ok) {
    throw new Error(payload.message || 'Não foi possível consultar o Copiloto Analytics.')
  }

  return {
    text: String(payload.text || payload.content || 'Não recebi uma resposta textual do Copiloto.'),
    tone: ['default', 'success', 'warning', 'danger', 'info'].includes(payload.tone) ? payload.tone : 'default',
    facts: Array.isArray(payload.facts) ? payload.facts : [],
    actions: Array.isArray(payload.actions) ? payload.actions : [],
    usedTools: Array.isArray(payload.usedTools) ? payload.usedTools : [],
    source: payload.source || 'llm',
  }
}
