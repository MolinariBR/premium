import type { CopilotAction, CopilotContext } from '@/analytics/copilot/types'
import { formatMetricValue } from '@/analytics/utils/format'

function describeMetricValue(context: CopilotContext) {
  const metric = context.activeWidget?.metric ?? context.selectedWidgets[0]?.metric

  if (!metric) return 'A leitura considera os indicadores disponíveis nesta visão.'

  if (typeof metric.value === 'number') {
    return `${metric.title} está em ${formatMetricValue(metric.value, metric.format)}${metric.comparison ? ` (${metric.comparison})` : ''}.`
  }

  if (metric.data?.length) {
    const last = metric.data[metric.data.length - 1]
    return `${metric.title} termina em ${formatMetricValue(last.value, metric.format)} no ponto ${last.label}.`
  }

  return metric.insight ?? `${metric.title} está carregado no contexto.`
}

export function createMockCopilotAnswer(question: string, context: CopilotContext, action: CopilotAction = 'analyze') {
  const selectedNames = context.selectedWidgets.map((item) => item.metric.title)
  const activeMetric = context.activeWidget?.metric

  if (action === 'export') {
    return `Preparei o contexto para exportação: ${selectedNames.length ? selectedNames.join(', ') : activeMetric?.title ?? context.dashboard.title}. Quando a camada de arquivos estiver disponível, essa ação poderá gerar PDF ou CSV.`
  }

  if (action === 'share') {
    return `Separei um resumo compartilhável com escopo ${context.scope}. O conteúdo inclui período ${context.filters.period}, unidade ${context.filters.unit} e os indicadores selecionados.`
  }

  if (context.scope === 'selection' && context.selectedWidgets.length > 1) {
    return `Analisando os ${context.selectedWidgets.length} widgets selecionados, a relação principal é: ${selectedNames.join(' + ')}. ${question.toLowerCase().includes('relação') ? 'A leitura combinada mostra se crescimento, margem e volume caminham juntos ou se algum indicador está carregando o resultado sozinho.' : 'Para comparar melhor, eu começaria pelos indicadores com maior variação e cruzaria com o período atual.'}`
  }

  if (context.scope === 'widget' && activeMetric) {
    if (action === 'explain') {
      return `${describeMetricValue(context)} ${activeMetric.insight ?? 'O comportamento vem da série ou tabela associada a este widget.'}`
    }

    if (action === 'compare') {
      return `${activeMetric.title} deve ser comparado com meta, período anterior e indicadores adjacentes. ${activeMetric.correlation ?? 'Ainda não há correlação específica registrada para este indicador.'}`
    }

    if (action === 'predict') {
      return activeMetric.forecast ?? `A previsão de ${activeMetric.title} depende da tendência registrada na série histórica do indicador.`
    }

    return `${describeMetricValue(context)} ${activeMetric.recommendation ?? 'A próxima ação é investigar os pontos de maior variação no gráfico.'}`
  }

  if (context.scope === 'company') {
    return `No escopo empresa, a leitura é consolidada: receita, margem, pedidos, saúde operacional e alertas indicam o estado geral do ${context.company}. A pergunta "${question}" deve cruzar indicadores comerciais, financeiros e operacionais.`
  }

  if (context.scope === 'module') {
    return `No módulo ${context.module}, o foco é explicar a operação da tela atual: widgets, filtros, rankings e alertas. A leitura mais útil agora é encontrar o indicador com maior impacto e abrir sua análise.`
  }

  return `No dashboard ${context.dashboard.title}, eu usaria os widgets visíveis como contexto. ${describeMetricValue(context)} Selecione um widget específico ou múltiplos widgets para eu responder com mais precisão.`
}
