import type { CopilotAction, CopilotContext } from '@/analytics/copilot/types'

const actionLabel: Record<CopilotAction, string> = {
  analyze: 'análise',
  explain: 'explicação',
  compare: 'comparação',
  predict: 'previsão',
  export: 'exportação',
  share: 'compartilhamento',
}

export function buildPrompt(question: string, context: CopilotContext, action: CopilotAction = 'analyze') {
  const active = context.activeWidget
  const selected = context.selectedWidgets.map((item) => `${item.widget.title} (${item.metric.title})`).join(', ')

  return [
    `Tarefa: ${actionLabel[action]}`,
    `Escopo: ${context.scope}`,
    `Dashboard: ${context.dashboard.title}`,
    `Período: ${context.filters.period}`,
    `Unidade: ${context.filters.unit}`,
    `Categoria: ${context.filters.category}`,
    `Fornecedor: ${context.filters.supplier}`,
    active ? `Widget ativo: ${active.widget.title}` : null,
    active ? `Indicador ativo: ${active.metric.title}` : null,
    selected ? `Widgets selecionados: ${selected}` : null,
    `Pergunta do usuário: ${question}`,
  ].filter(Boolean).join('\n')
}
