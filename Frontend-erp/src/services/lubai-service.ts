export const SUGGESTIONS = [
  { icon: 'activity', text: 'Como está a saúde geral do grupo?' },
  { icon: 'trending-up', text: 'Me mostre a evolução da receita' },
  { icon: 'package', text: 'Qual estoque está em nível crítico?' },
  { icon: 'alert-triangle', text: 'Quais são os alertas mais urgentes?' },
]

export interface ChatHistoryMessage {
  role: 'user' | 'model'
  content: string
  source?: 'llm' | 'fallback' | 'error'
}

export interface AIStreamChunk {
  content: string
  source: 'llm' | 'fallback' | 'error'
}

export const LUB_AI_TOOL_NAMES = [
  'consultar_analytics_intelligence',
  'consultar_perfil_empresa',
  'consultar_unidades',
  'consultar_receita',
  'consultar_financeiro',
  'consultar_despesas',
  'consultar_fluxo_caixa',
  'consultar_estoque',
  'consultar_produtos',
  'ranking_produtos',
  'consultar_servicos',
  'consultar_departamentos',
  'consultar_saude',
  'consultar_clientes_rfm',
  'consultar_frota_cliente',
  'ranking_clientes',
  'consultar_vendas',
  'consultar_orcamentos',
  'consultar_funcionarios',
  'consultar_logistica',
  'consultar_geografia',
  'consultar_marketing',
  'consultar_previsoes',
  'consultar_recomendacoes',
  'consultar_regulatorio_tributario',
  'consultar_estrategia',
  'consultar_nfe',
  'consultar_fornecedores',
  'listar_alertas',
] as const

interface LubAiBackendResponse {
  content?: string
  source?: 'llm' | 'fallback' | 'error'
  error?: string
  message?: string
}

function textCard(message: string): string {
  return `root = Card([ TextContent(${JSON.stringify(message)}) ])`
}

export function getBackendBaseUrl(): string {
  return (import.meta.env.VITE_LUB_AI_API_URL || 'http://localhost:3333').replace(/\/$/, '')
}

export async function callLubAiTool(
  name: string,
  args: Record<string, unknown> = {},
): Promise<unknown> {
  const response = await fetch(`${getBackendBaseUrl()}/api/lub-ai/tool`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, args }),
  })

  const payload = await response.json().catch(() => ({}))

  if (!response.ok) {
    throw new Error(payload.message || `Erro ao executar ferramenta ${name}.`)
  }

  return payload.result
}

export async function* sendMessageToAIStream(
  question: string,
  history: ChatHistoryMessage[],
): AsyncGenerator<AIStreamChunk, void, unknown> {
  const response = await fetch(`${getBackendBaseUrl()}/api/lub-ai/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      question,
      history: history.slice(-10),
    }),
  })

  const payload = (await response.json().catch(() => ({}))) as LubAiBackendResponse

  if (!response.ok) {
    yield {
      source: 'error',
      content: payload.content || textCard(payload.message || 'Erro ao consultar o backend da LUB AI.'),
    }
    return
  }

  yield {
    source: payload.source || 'llm',
    content: payload.content || textCard('Não recebi conteúdo do backend da LUB AI.'),
  }
}
