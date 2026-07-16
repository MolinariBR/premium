import http from 'node:http'
import { randomUUID } from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { GoogleGenerativeAI } from '@google/generative-ai'
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT_DIR = path.resolve(__dirname, '../..')
const MCP_SERVER_ENTRY = path.join(ROOT_DIR, 'mcp-server/dist/server.js')
const DATA_DIR = path.join(ROOT_DIR, 'lub-ai-backend/data')
const CONVERSATIONS_FILE = path.join(DATA_DIR, 'conversations.json')
const PORT = Number(readConfig('LUB_AI_BACKEND_PORT') || 3333)
const GEMINI_MODEL = 'gemini-2.5-flash'
const TOOL_SPECS = [
  ['consultar_analytics_intelligence', 'Módulos de Decision Intelligence do Analytics com níveis operacional, analítico, preditivo e prescritivo. Args opcionais: modulo, periodo, unidade.'],
  ['listar_metricas_analytics', 'Catálogo de métricas/widgets do Analytics Engine. Args opcionais: filtros.'],
  ['consultar_metrica_analytics', 'Dados e inteligência de uma métrica específica do Analytics Engine. Args: metricId, filtros.'],
  ['consultar_contexto_widget', 'Contexto estruturado de widget ativo no Analytics Engine. Args: widgetId, metricId, filtros.'],
  ['comparar_metricas', 'Comparação entre métricas/widgets selecionados. Args: metricIds, filtros.'],
  ['prever_metrica', 'Previsão simulada para uma métrica/widget. Args: metricId, horizonte, filtros.'],
  ['explicar_anomalias', 'Anomalias, correlações e sazonalidade de uma métrica/widget. Args: metricId, filtros.'],
  ['consultar_dashboard_context', 'Contexto consolidado de dashboard, widgets, métricas e filtros do Copiloto Analytics. Args: dashboardId, widgetIds, metricIds, filtros.'],
  ['consultar_perfil_empresa', 'Perfil institucional, missão, visão, valores, atuação, produtos, serviços e unidades. Sem argumentos.'],
  ['consultar_unidades', 'Unidades, cidades, endereços, contatos, gerentes, funcionários e status. Args opcionais: cidade, uf.'],
  ['consultar_receita', 'Faturamento, receita líquida e tendência por unidade. Args opcionais: unidade.'],
  ['consultar_financeiro', 'Indicadores financeiros, contas a receber, contas a pagar, pagamentos, despesas e caixa. Sem argumentos.'],
  ['consultar_despesas', 'Despesas por categoria e pagamentos relevantes. Sem argumentos.'],
  ['consultar_fluxo_caixa', 'Saldo, recebimentos, pagamentos, vencidos e saldo previsto. Sem argumentos.'],
  ['consultar_estoque', 'Status do estoque, itens críticos, mínimo, valor total e sugestão de compra. Sem argumentos.'],
  ['consultar_produtos', 'Produtos, categorias, preços, margens, estoque, mínimo e vendas. Args opcionais: categoria, criticos.'],
  ['ranking_produtos', 'Top produtos por faturamento estimado. Args opcionais: limite.'],
  ['consultar_servicos', 'Serviços automotivos, preços médios, tempo, ordens e margem. Args opcionais: categoria.'],
  ['consultar_departamentos', 'Departamentos, gestores, orçamento, despesas, resultado e saúde operacional. Sem argumentos.'],
  ['consultar_saude', 'Saúde operacional por departamento. Sem argumentos.'],
  ['consultar_clientes_rfm', 'RFM, LTV, clientes VIP, fiéis, em risco e perdidos. Sem argumentos.'],
  ['consultar_frota_cliente', 'Histórico e manutenção preditiva por veículo de clientes de frota. Sem argumentos.'],
  ['ranking_clientes', 'Top clientes por receita, segmento, recorrência e atraso. Args opcionais: limite.'],
  ['consultar_vendas', 'Vendas por canal, vendedores, clientes, pedidos e ticket médio. Sem argumentos.'],
  ['consultar_orcamentos', 'Orçamentos, clientes, valores, status, probabilidade e vencimento. Args opcionais: status.'],
  ['consultar_funcionarios', 'Produtividade, absenteísmo, metas e performance por função. Sem argumentos.'],
  ['consultar_logistica', 'Atrasos, rotas, custo por entrega, expedição e recebimento. Sem argumentos.'],
  ['consultar_geografia', 'Vendas/clientes por região, hotspots e potencial local. Sem argumentos.'],
  ['consultar_marketing', 'CAC, ROI, ROAS, origem de clientes e campanhas. Sem argumentos.'],
  ['consultar_previsoes', 'Previsões cross-módulo de ruptura, recompra, meta, atraso e churn. Sem argumentos.'],
  ['consultar_recomendacoes', 'Recomendações prescritivas com prioridade, dono, prazo e impacto estimado. Sem argumentos.'],
  ['consultar_regulatorio_tributario', 'Radar legal/fiscal, impactos, calendário e compliance score. Sem argumentos.'],
  ['consultar_estrategia', 'Camada estratégica cruzando módulos para expansão, capital de giro e rentabilidade. Sem argumentos.'],
  ['consultar_nfe', 'NF-e, rejeições, eventos fiscais e impostos. Sem argumentos.'],
  ['consultar_fornecedores', 'Fornecedores, categoria, compras, entregas atrasadas, lead time e risco. Sem argumentos.'],
  ['listar_alertas', 'Alertas operacionais ativos por área, severidade, unidade e ação recomendada. Args opcionais: severidade, area.'],
]
const ALLOWED_TOOL_NAMES = new Set(TOOL_SPECS.map(([name]) => name))

let geminiClient = null
let mcpClientPromise = null

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true })
  }
}

function readConversationStore() {
  ensureDataDir()
  if (!fs.existsSync(CONVERSATIONS_FILE)) {
    return { threads: [], messagesByThread: {} }
  }

  try {
    return JSON.parse(fs.readFileSync(CONVERSATIONS_FILE, 'utf8'))
  } catch {
    return { threads: [], messagesByThread: {} }
  }
}

function writeConversationStore(store) {
  ensureDataDir()
  fs.writeFileSync(CONVERSATIONS_FILE, JSON.stringify(store, null, 2))
}

function readConfig(key) {
  if (process.env[key]) return process.env[key]

  for (const file of [
    path.join(ROOT_DIR, 'lub-ai-backend/.env'),
    path.join(ROOT_DIR, 'Frontend-user/.env'),
  ]) {
    if (!fs.existsSync(file)) continue
    const value = fs
      .readFileSync(file, 'utf8')
      .match(new RegExp(`^${key}=(.+)$`, 'm'))?.[1]
      ?.trim()
    if (value) return value
  }

  return undefined
}

function getGeminiClient() {
  if (!geminiClient) {
    const apiKey = readConfig('GEMINI_API_KEY') || readConfig('VITE_GEMINI_API_KEY')
    if (!apiKey || apiKey === 'your_gemini_api_key_here') {
      throw Object.assign(new Error('GEMINI_API_KEY_MISSING'), { status: 500 })
    }
    geminiClient = new GoogleGenerativeAI(apiKey)
  }
  return geminiClient
}

async function getMcpClient() {
  if (!mcpClientPromise) {
    mcpClientPromise = connectMcpClient()
  }
  return mcpClientPromise
}

async function connectMcpClient() {
  if (!fs.existsSync(MCP_SERVER_ENTRY)) {
    throw Object.assign(
      new Error(`MCP server build not found at ${MCP_SERVER_ENTRY}. Run npm --prefix mcp-server run build.`),
      { status: 500 },
    )
  }

  const client = new Client({
    name: 'lub-ai-http-backend',
    version: '1.0.0',
  })
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: [MCP_SERVER_ENTRY],
    cwd: path.join(ROOT_DIR, 'mcp-server'),
  })

  await client.connect(transport)
  return client
}

function textCard(message) {
  return `root = Card([ TextContent(${JSON.stringify(message)}) ])`
}

function messageContentToText(content) {
  if (typeof content === 'string') return content
  if (Array.isArray(content)) {
    return content
      .map(item => {
        if (typeof item === 'string') return item
        if (item && typeof item === 'object' && typeof item.text === 'string') return item.text
        return ''
      })
      .filter(Boolean)
      .join('\n')
  }
  return ''
}

function openAiMessagesToHistory(messages) {
  return messages
    .filter(message => message?.role === 'user' || message?.role === 'assistant')
    .map(message => ({
      role: message.role === 'assistant' ? 'model' : 'user',
      content: messageContentToText(message.content),
    }))
    .filter(message => message.content.trim())
}

function getLastUserQuestion(messages) {
  const lastUser = [...messages].reverse().find(message => message?.role === 'user')
  return messageContentToText(lastUser?.content).trim()
}

function normalizeOpenUiResponse(response) {
  const trimmed = response
    .trim()
    .replace(/^```(?:openui-lang|openui|tsx|ts|js)?\s*/i, '')
    .replace(/```$/i, '')
    .trim()

  if (!trimmed) return textCard('Não recebi conteúdo do Gemini para esta consulta.')
  if (!trimmed.includes('root =')) return textCard(trimmed)

  return trimmed
    .replaceAll('TextContent(text=', 'TextContent(')
    .replaceAll('CardHeader(title=', 'CardHeader(')
}

function normalizeQuestion(question) {
  return String(question ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
}

function isCasualConversation(question) {
  const q = normalizeQuestion(question).replace(/[!?.,;:]/g, '').trim()
  const casualPatterns = [
    /^(oi|ola|opa|e ai|bom dia|boa tarde|boa noite)$/,
    /^(tudo bem|como vai|como voce esta|como vc esta)$/,
    /^(obrigado|obrigada|valeu|perfeito|beleza|ok|certo)$/,
  ]
  return casualPatterns.some(pattern => pattern.test(q))
}

function detectToolCalls(question) {
  const q = normalizeQuestion(question)
  const calls = []

  if (q.includes('premium lub') || q.includes('empresa') || q.includes('quem e') || q.includes('sobre') || q.includes('missao') || q.includes('visao') || q.includes('valores')) {
    calls.push({ name: 'consultar_perfil_empresa', arguments: {} })
  }
  if (q.includes('unidade') || q.includes('loja') || q.includes('cidade') || q.includes('endereco') || q.includes('telefone') || q.includes('contato')) {
    calls.push({ name: 'consultar_unidades', arguments: {} })
  }
  if (q.includes('receita') || q.includes('faturament')) {
    calls.push({ name: 'consultar_receita', arguments: { unidade: 'grupo' } })
  }
  if (q.includes('vendas') || q.includes('vendedor') || q.includes('canal')) {
    calls.push({ name: 'consultar_vendas', arguments: {} })
  }
  if (q.includes('kpi') || q.includes('indicador') || q.includes('resumo')) {
    calls.push({ name: 'consultar_perfil_empresa', arguments: {} })
    calls.push({ name: 'consultar_receita', arguments: { unidade: 'grupo' } })
    calls.push({ name: 'consultar_financeiro', arguments: {} })
    calls.push({ name: 'consultar_fluxo_caixa', arguments: {} })
    calls.push({ name: 'consultar_estoque', arguments: {} })
    calls.push({ name: 'consultar_nfe', arguments: {} })
    calls.push({ name: 'listar_alertas', arguments: {} })
  }
  if (q.includes('estoque')) {
    calls.push({ name: 'consultar_estoque', arguments: {} })
  }
  if (q.includes('produto') || q.includes('lubrificante') || q.includes('pneu') || q.includes('filtro') || q.includes('graxa') || q.includes('aditivo') || q.includes('ferramenta')) {
    calls.push({ name: 'consultar_produtos', arguments: {} })
  }
  if (q.includes('ranking') && q.includes('produto')) {
    calls.push({ name: 'ranking_produtos', arguments: {} })
  }
  if (q.includes('servico') || q.includes('troca de oleo') || q.includes('alinhamento') || q.includes('balanceamento') || q.includes('freio') || q.includes('scanner')) {
    calls.push({ name: 'consultar_servicos', arguments: {} })
  }
  if (q.includes('cliente')) {
    calls.push({ name: 'ranking_clientes', arguments: {} })
  }
  if (q.includes('departamento') || q.includes('setor')) {
    calls.push({ name: 'consultar_departamentos', arguments: {} })
  }
  if (q.includes('saude')) {
    calls.push({ name: 'consultar_saude', arguments: {} })
  }
  if (q.includes('alert') || q.includes('critico')) {
    calls.push({ name: 'listar_alertas', arguments: {} })
  }
  if (q.includes('nfe') || q.includes('nf-e') || q.includes('nota fiscal')) {
    calls.push({ name: 'consultar_nfe', arguments: {} })
  }
  if (q.includes('financeiro') || q.includes('despesa') || q.includes('pagamento') || q.includes('pagamentos')) {
    calls.push({ name: 'consultar_financeiro', arguments: {} })
  }
  if (q.includes('despesa')) {
    calls.push({ name: 'consultar_despesas', arguments: {} })
  }
  if (q.includes('caixa') || q.includes('receber') || q.includes('pagar')) {
    calls.push({ name: 'consultar_fluxo_caixa', arguments: {} })
  }
  if (q.includes('orcamento') || q.includes('proposta') || q.includes('negociacao')) {
    calls.push({ name: 'consultar_orcamentos', arguments: {} })
  }
  if (q.includes('fornecedor') || q.includes('compras') || q.includes('lead time')) {
    calls.push({ name: 'consultar_fornecedores', arguments: {} })
  }

  const unique = new Map(calls.map(call => [`${call.name}:${JSON.stringify(call.arguments)}`, call]))
  return [...unique.values()]
}

function detectAnalyticsModule(question) {
  const q = normalizeQuestion(question)
  const matches = [
    ['commercial', ['comercial', 'venda', 'vendas', 'receita', 'faturament', 'meta', 'ticket', 'conversao', 'cancelamento']],
    ['stock', ['estoque', 'ruptura', 'giro', 'cobertura', 'abc', 'xyz', 'sem giro']],
    ['products', ['produto', 'sku', 'margem', 'sazonalidade', 'devolucao', 'lubrificante', 'filtro', 'pneu']],
    ['services', ['servico', 'oficina', 'mecanico', 'retrabalho', 'ordem de servico', 'troca de oleo']],
    ['customer', ['cliente', 'rfm', 'ltv', 'vip', 'churn', 'fiel', 'perdido']],
    ['fleet', ['frota', 'veiculo', 'placa', 'km', 'quilometragem', 'manutencao preditiva']],
    ['finance', ['financeiro', 'caixa', 'ebitda', 'inadimplencia', 'receber', 'pagar', 'fluxo']],
    ['purchases', ['compra', 'compras', 'fornecedor', 'lead time', 'prazo', 'qualidade']],
    ['employees', ['funcionario', 'colaborador', 'rh', 'produtividade', 'absenteismo', 'treinamento']],
    ['logistics', ['logistica', 'entrega', 'rota', 'expedicao', 'recebimento', 'separacao', 'frete']],
    ['geographic', ['geograf', 'regiao', 'cidade', 'mapa', 'heatmap', 'territorio', 'maranhao', 'para']],
    ['marketing', ['marketing', 'cac', 'roi', 'roas', 'lead', 'campanha', 'origem']],
    ['predictive', ['predit', 'previsao', 'previsto', 'risco', 'tendencia', 'provavel']],
    ['prescriptive', ['prescrit', 'recomend', 'acao', 'fazer', 'prioridade', 'tarefa']],
    ['regulatory', ['regulatorio', 'tributario', 'fiscal', 'nfe', 'nf-e', 'nota fiscal', 'cfop', 'ncm', 'sefaz', 'confaz', 'anp', 'compliance']],
    ['strategic', ['estrateg', 'diretoria', 'expansao', 'rentabilidade', 'capital de giro']],
  ]

  for (const [module, keywords] of matches) {
    if (keywords.some(keyword => q.includes(keyword))) return module
  }

  if (q.includes('analytics') || q.includes('inteligencia') || q.includes('resumo') || q.includes('indicador') || q.includes('dashboard')) {
    return 'todos'
  }

  return 'todos'
}

const VALID_ANALYTICS_MODULES = new Set([
  'todos',
  'commercial',
  'stock',
  'products',
  'services',
  'customer',
  'fleet',
  'finance',
  'purchases',
  'employees',
  'logistics',
  'geographic',
  'marketing',
  'predictive',
  'prescriptive',
  'regulatory',
  'strategic',
])

const METRIC_MODULES = {
  revenue: 'commercial',
  profit: 'finance',
  orders: 'commercial',
  'average-ticket': 'commercial',
  'monthly-revenue': 'commercial',
  'monthly-orders': 'commercial',
  'top-products': 'products',
  categories: 'products',
  'top-clients': 'customer',
  'top-sellers': 'employees',
  'last-orders': 'commercial',
  alerts: 'strategic',
  'operation-health': 'strategic',
  'sales-heatmap': 'geographic',
  notifications: 'strategic',
}

function normalizeAnalyticsModuleName(moduleName, metricIds = [], question = '') {
  const normalized = normalizeQuestion(moduleName || '')
  if (VALID_ANALYTICS_MODULES.has(normalized)) return normalized

  const metricModule = metricIds.map(metricId => METRIC_MODULES[metricId]).find(Boolean)
  if (metricModule) return metricModule

  return detectAnalyticsModule(question)
}

function extractCopilotWidgets(context = {}) {
  const activeWidget = context.activeWidget?.widget && context.activeWidget?.metric ? [context.activeWidget] : []
  const selectedWidgets = Array.isArray(context.selectedWidgets) ? context.selectedWidgets : []
  const combined = [...activeWidget, ...selectedWidgets].filter(item => item?.widget && item?.metric)
  const byMetric = new Map(combined.map(item => [item.metric.id, item]))
  return [...byMetric.values()]
}

function normalizeAnalyticsContext(context = {}, question = '') {
  const widgets = extractCopilotWidgets(context)
  const metricIds = widgets.map(item => item.metric.id).filter(Boolean)
  const widgetIds = widgets.map(item => item.widget.id).filter(Boolean)
  const activeMetricId = context.activeWidget?.metric?.id || metricIds[0]
  const activeWidgetId = context.activeWidget?.widget?.id || widgetIds[0]
  const filters = context.filters && typeof context.filters === 'object' ? context.filters : {}
  const period = context.period || context.periodName || context.periodId || filters.period || context.dashboard?.period || '30 dias'
  const unit = context.companyId || filters.unit || context.company || 'grupo'

  return {
    ...context,
    filters,
    period,
    companyId: unit,
    module: normalizeAnalyticsModuleName(context.module, metricIds, question),
    action: context.action || 'analyze',
    dashboardId: context.dashboard?.id || context.dashboardId || 'premium-lub-executive',
    activeMetricId,
    activeWidgetId,
    metricIds,
    widgetIds,
  }
}

function detectAnalyticsToolCalls(question, context = {}) {
  if (isCasualConversation(question)) return []

  const analyticsContext = normalizeAnalyticsContext(context, question)
  const modulo = analyticsContext.module
  const calls = [
    {
      name: 'consultar_analytics_intelligence',
      arguments: {
        modulo,
        periodo: analyticsContext.period,
        unidade: analyticsContext.companyId,
      },
    },
  ]

  const q = normalizeQuestion(question)
  const add = (name, args = {}) => calls.push({ name, arguments: args })
  const metricIds = analyticsContext.metricIds
  const activeMetricId = analyticsContext.activeMetricId
  const filtros = {
    ...analyticsContext.filters,
    periodo: analyticsContext.period,
    unidade: analyticsContext.companyId,
    escopo: analyticsContext.scope,
  }

  if (analyticsContext.scope || metricIds.length) {
    add('consultar_dashboard_context', {
      dashboardId: analyticsContext.dashboardId,
      widgetIds: analyticsContext.widgetIds,
      metricIds,
      filtros,
    })
  }

  if (activeMetricId) {
    add('consultar_contexto_widget', {
      widgetId: analyticsContext.activeWidgetId,
      metricId: activeMetricId,
      filtros,
    })
    add('consultar_metrica_analytics', { metricId: activeMetricId, filtros })
  } else {
    add('listar_metricas_analytics', { filtros })
  }

  if (metricIds.length > 1 || analyticsContext.action === 'compare' || q.includes('compar')) {
    add('comparar_metricas', { metricIds, filtros })
  }

  if (activeMetricId && (analyticsContext.action === 'predict' || q.includes('preve') || q.includes('previs') || q.includes('projet'))) {
    add('prever_metrica', { metricId: activeMetricId, horizonte: '30 dias', filtros })
  }

  if (
    activeMetricId &&
    (analyticsContext.action === 'explain' ||
      q.includes('por que') ||
      q.includes('porque') ||
      q.includes('caiu') ||
      q.includes('queda') ||
      q.includes('anomalia') ||
      q.includes('comportamento'))
  ) {
    add('explicar_anomalias', { metricId: activeMetricId, filtros })
  }

  if (modulo === 'todos' || ['commercial'].includes(modulo) || q.includes('receita') || q.includes('faturament')) {
    add('consultar_receita', { unidade: analyticsContext.companyId })
    add('consultar_vendas')
  }
  if (modulo === 'stock' || q.includes('estoque') || q.includes('ruptura')) add('consultar_estoque')
  if (modulo === 'products' || q.includes('produto') || q.includes('sku')) add('consultar_produtos')
  if (modulo === 'services' || q.includes('servico') || q.includes('oficina')) add('consultar_servicos')
  if (modulo === 'customer' || q.includes('cliente') || q.includes('rfm') || q.includes('churn')) add('consultar_clientes_rfm')
  if (modulo === 'fleet' || q.includes('frota') || q.includes('veiculo')) add('consultar_frota_cliente')
  if (modulo === 'finance' || q.includes('financeiro') || q.includes('caixa')) {
    add('consultar_financeiro')
    add('consultar_fluxo_caixa')
  }
  if (modulo === 'purchases' || q.includes('fornecedor') || q.includes('compras')) add('consultar_fornecedores')
  if (modulo === 'employees' || q.includes('funcionario')) add('consultar_funcionarios')
  if (modulo === 'logistics' || q.includes('logistica') || q.includes('entrega')) add('consultar_logistica')
  if (modulo === 'geographic' || q.includes('regiao') || q.includes('geograf')) add('consultar_geografia')
  if (modulo === 'marketing' || q.includes('marketing') || q.includes('roas')) add('consultar_marketing')
  if (modulo === 'predictive' || q.includes('previs') || q.includes('risco')) add('consultar_previsoes')
  if (modulo === 'prescriptive' || q.includes('recomend') || q.includes('acao')) add('consultar_recomendacoes')
  if (modulo === 'regulatory' || q.includes('fiscal') || q.includes('tributario') || q.includes('nfe')) {
    add('consultar_regulatorio_tributario')
    add('consultar_nfe')
  }
  if (modulo === 'strategic' || q.includes('estrateg')) add('consultar_estrategia')
  if (q.includes('alert') || q.includes('critico') || q.includes('urgente')) add('listar_alertas')

  const unique = new Map(calls.map(call => [`${call.name}:${JSON.stringify(call.arguments)}`, call]))
  return [...unique.values()]
}

async function callMcpToolCalls(toolCalls) {
  if (toolCalls.length === 0) return { toolCalls, toolResults: {} }

  const client = await getMcpClient()
  const entries = await Promise.all(
    toolCalls.map(async call => {
      const result = await client.callTool(call)
      const text = result.content
        ?.filter(item => item.type === 'text')
        .map(item => item.text)
        .join('\n')
      return [call.name, parseToolText(text)]
    }),
  )

  return { toolCalls, toolResults: Object.fromEntries(entries) }
}

async function callMcpTools(question) {
  return callMcpToolCalls(detectToolCalls(question))
}

async function callAnalyticsMcpTools(question, context) {
  return callMcpToolCalls(detectAnalyticsToolCalls(question, context))
}

async function callMcpToolByName(name, args = {}) {
  if (!ALLOWED_TOOL_NAMES.has(name)) {
    throw Object.assign(new Error(`Ferramenta MCP não permitida: ${name}`), { status: 400 })
  }

  const client = await getMcpClient()
  const result = await client.callTool({ name, arguments: args && typeof args === 'object' ? args : {} })
  const text = result.content
    ?.filter(item => item.type === 'text')
    .map(item => item.text)
    .join('\n')

  return parseToolText(text)
}

function parseToolText(text) {
  if (!text) return null
  try {
    return JSON.parse(text)
  } catch {
    return text
  }
}

function openUiSystemPrompt() {
  return `You are an AI assistant that responds using OpenUI Lang v0.5, a compact declarative UI language rendered by OpenUI Renderer.
Your ENTIRE response must be valid openui-lang code. No markdown, no prose outside openui-lang.

Syntax rules:
1. The response must define exactly one root = Card([...]) statement.
2. Use one statement per line: identifier = Expression.
3. Use positional arguments only. Correct: TextContent("texto"). Incorrect: TextContent(text="texto").
4. Use defined references in root or in another reachable component.
5. Use strict JSON-like values for strings, arrays and objects.
6. Do not use Query(), tool calls, imports, JSX or markdown. The backend already injects the available MCP data.
7. For casual conversation, use only Card and TextContent.
8. Never render charts, tables or KPI lists for greetings, thanks, confirmations or casual conversation.

Available components:
Card(children)
CardHeader(title, subtitle?)
TextContent(text, size?)
TextCallout(variant, title, description)
Callout(variant, title, description)
Table(columns)
Col(label, data, type?)
BarChart(labels, series, variant?, xLabel?, yLabel?)
LineChart(labels, series, variant?, xLabel?, yLabel?)
HorizontalBarChart(labels, series, variant?, xLabel?, yLabel?)
PieChart(labels, values, variant?, appearance?)
Series(category, values)
ListBlock(items, variant?)
ListItem(title, subtitle?)
FollowUpBlock(items)
FollowUpItem(text)
Separator()

Business data can be provided by these backend MCP tools before generation:
${TOOL_SPECS.map(([name, description]) => `- ${name}: ${description}`).join('\n')}

Example:
root = Card([header, summary])
header = CardHeader("Resumo", "Premium Lub")
summary = TextContent("Receita em alta.", "large-heavy")`
}

function buildPrompt({ question, history, toolCalls, toolResults }) {
  const casualConversation = isCasualConversation(question)
  const hasBusinessContext = toolCalls.length > 0
  const recentHistory = history
    .slice(-6)
    .map(message => `${message.role === 'user' ? 'Usuário' : 'LUB AI'}: ${message.content}`)
    .join('\n\n')

  return `Você é a LUB AI, assistente inteligente do ERP Premium Lub.
Responda sempre em português do Brasil, com tom direto, executivo e orientado a decisão.

${openUiSystemPrompt()}

Regras de comportamento:
- Use gráficos, tabelas e KPIs somente quando a pergunta pedir análise de negócio, comparação, tendência, estoque, receita, alertas ou indicadores.
- Para cumprimentos, conversa casual ou mensagens sem pedido analítico, responda de forma breve com Card e TextContent. Não invente análise, gráfico ou tabela.
- Quando houver dados de ferramentas MCP, use esses dados como fonte principal.
- Prefira LineChart para evolução temporal, BarChart/HorizontalBarChart para comparação, PieChart apenas para participação percentual, Table para detalhes auditáveis e ListBlock para ações recomendadas.
- FollowUpBlock deve conter perguntas curtas que o usuário realmente clicaria, sem listas longas genéricas.
- Se o dado não existir no contexto, diga a limitação dentro da UI.
- Se fizer sentido, inclua FollowUpBlock com próximos passos clicáveis.

## HISTÓRICO RECENTE
${recentHistory || 'Sem histórico anterior.'}

## PERGUNTA DO USUÁRIO
${question}

## CLASSIFICAÇÃO DA MENSAGEM
${casualConversation ? 'Conversa casual. Responda sem análise, sem gráficos e sem tabelas.' : hasBusinessContext ? 'Pedido com contexto de negócio. Use os dados MCP acionados.' : 'Mensagem sem ferramenta MCP acionada. Responda sem inventar métricas.'}

## FERRAMENTAS MCP ACIONADAS
${toolCalls.length ? toolCalls.map(call => call.name).join(', ') : 'Nenhuma.'}

## DADOS DO SISTEMA VIA MCP
${hasBusinessContext ? JSON.stringify(toolResults, null, 2) : 'Nenhum dado MCP foi necessário para esta mensagem.'}`
}

async function runLubAi({ question, history }) {
  const { toolCalls, toolResults } = await callMcpTools(question)
  const prompt = buildPrompt({ question, history, toolCalls, toolResults })
  const ai = getGeminiClient()
  const model = ai.getGenerativeModel({
    model: GEMINI_MODEL,
    generationConfig: {
      temperature: 0.7,
      maxOutputTokens: 4096,
    },
  })

  const result = await model.generateContentStream(prompt)
  let response = ''
  for await (const chunk of result.stream) {
    response += chunk.text()
  }

  return {
    content: normalizeOpenUiResponse(response),
    source: 'llm',
    model: GEMINI_MODEL,
    mcp: {
      tools: toolCalls.map(call => call.name),
      results: toolResults,
    },
  }
}

function normalizeAnalyticsHistory(history) {
  return history
    .filter(message => message?.role === 'user' || message?.role === 'assistant' || message?.role === 'model')
    .slice(-8)
    .map(message => `${message.role === 'user' ? 'Usuário' : 'Lub AI'}: ${message.text || message.content || ''}`)
    .filter(line => line.trim())
    .join('\n')
}

function analyticsPrompt({ question, history, context, toolCalls, toolResults }) {
  return `Você é a Lub AI no painel Analytics do ERP Premium Lub.
Responda em português do Brasil, como analista executivo, direto e orientado a ação.

IMPORTANTE:
- Este chat lateral NÃO renderiza OpenUI. Nunca responda com "root =", Card(), Markdown, tabelas markdown ou código.
- Responda somente JSON válido, sem texto fora do JSON.
- Use os dados MCP como fonte principal.
- O contexto da tela já informa escopo, dashboard, widget ativo, widgets selecionados, filtros e ação solicitada. Não peça esses dados de novo se eles estiverem no contexto.
- Se o escopo for widget, responda sobre o widget ativo. Se o escopo for seleção, relacione os widgets selecionados. Se o escopo for dashboard, resuma a tela.
- Para previsão, diferencie claramente dado observado, projeção simulada e ação recomendada.
- A LLM comunica e recomenda; não calcule imposto, CFOP, CST, NCM, SPED ou validação fiscal crítica. Quando o assunto for fiscal, explique que o motor determinístico deve validar.
- Se o dado não existir no contexto, diga a limitação no campo "text".
- Prefira respostas curtas: 2 a 5 frases no máximo.

Formato obrigatório:
{
  "text": "resposta curta para o balão do chat",
  "tone": "default|success|warning|danger|info",
  "facts": [{ "label": "nome", "value": "valor" }],
  "actions": [{ "label": "ação curta", "intent": "identificador_curto" }]
}

Contexto da tela:
${JSON.stringify(context || {}, null, 2)}

Histórico recente:
${normalizeAnalyticsHistory(history) || 'Sem histórico.'}

Pergunta:
${question}

Ferramentas acionadas:
${toolCalls.map(call => call.name).join(', ') || 'Nenhuma'}

Dados MCP:
${JSON.stringify(toolResults, null, 2)}`
}

function parseAnalyticsJsonResponse(raw) {
  const text = String(raw || '')
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/```$/i, '')
    .trim()
  const jsonText = text.startsWith('{') ? text : text.match(/\{[\s\S]*\}/)?.[0]
  if (!jsonText) return null

  try {
    const parsed = JSON.parse(jsonText)
    const tone = ['default', 'success', 'warning', 'danger', 'info'].includes(parsed.tone) ? parsed.tone : 'default'
    return {
      text: String(parsed.text || '').trim() || 'Não recebi uma resposta textual útil para esta análise.',
      tone,
      facts: Array.isArray(parsed.facts)
        ? parsed.facts
            .filter(item => item && item.label && item.value)
            .slice(0, 4)
            .map(item => ({ label: String(item.label), value: String(item.value) }))
        : [],
      actions: Array.isArray(parsed.actions)
        ? parsed.actions
            .filter(item => item && item.label)
            .slice(0, 3)
            .map(item => ({ label: String(item.label), intent: String(item.intent || item.label).toLowerCase().replace(/\s+/g, '_') }))
        : [],
    }
  } catch {
    return null
  }
}

function compactValue(value) {
  if (typeof value === 'number') {
    if (value >= 1000000) return `R$ ${(value / 1000000).toFixed(1).replace('.', ',')}M`
    if (value >= 1000) return value.toLocaleString('pt-BR')
    return String(value)
  }
  if (typeof value === 'string') return value
  return JSON.stringify(value)
}

function factsFromToolResults(toolResults) {
  const facts = []
  const analytics = toolResults.consultar_analytics_intelligence?.modules?.[0]
  const metricas = analytics?.metricas

  if (analytics?.titulo) facts.push({ label: 'Módulo', value: analytics.titulo })
  if (metricas && typeof metricas === 'object' && !Array.isArray(metricas)) {
    for (const [key, value] of Object.entries(metricas)) {
      if (facts.length >= 4) break
      if (value === null || typeof value === 'undefined' || typeof value === 'object') continue
      facts.push({ label: key, value: compactValue(value) })
    }
  }

  const alertasAtivos = toolResults.listar_alertas
  if (Array.isArray(alertasAtivos) && facts.length < 4) {
    facts.push({ label: 'Alertas', value: String(alertasAtivos.length) })
  }

  return facts.slice(0, 4)
}

function actionsFromToolResults(toolResults) {
  const recomendacoesData = toolResults.consultar_recomendacoes
  if (Array.isArray(recomendacoesData) && recomendacoesData.length) {
    return recomendacoesData.slice(0, 3).map(item => ({
      label: item.acao,
      intent: `acao_${String(item.area || 'geral').toLowerCase()}`,
    }))
  }

  const analytics = toolResults.consultar_analytics_intelligence?.modules?.[0]
  if (analytics?.prescritivo) {
    return [{ label: analytics.prescritivo, intent: `prescritivo_${analytics.id}` }]
  }

  return []
}

function toneFromToolResults(toolResults) {
  const alerts = toolResults.listar_alertas
  if (Array.isArray(alerts) && alerts.some(alerta => alerta.tipo === 'critico')) return 'danger'

  const analytics = toolResults.consultar_analytics_intelligence?.modules?.[0]
  if (['stock', 'predictive', 'regulatory', 'purchases'].includes(analytics?.id)) return 'warning'
  if (['finance', 'commercial', 'strategic'].includes(analytics?.id)) return 'info'
  return 'default'
}

function analyticsFallbackResponse({ question, toolCalls, toolResults, source = 'fallback' }) {
  if (isCasualConversation(question)) {
    return {
      text: 'Estou no contexto do Analytics e consigo cruzar vendas, estoque, financeiro, fiscal, clientes, logística e os 16 módulos de inteligência.',
      tone: 'info',
      facts: [],
      actions: [{ label: 'Ver riscos ativos', intent: 'consultar_riscos' }],
      usedTools: [],
      source,
    }
  }

  const widgetMetric = toolResults.consultar_contexto_widget?.metrica || toolResults.consultar_metrica_analytics?.metrica
  const forecast = toolResults.prever_metrica
  const anomalies = toolResults.explicar_anomalias
  const comparison = toolResults.comparar_metricas

  if (Array.isArray(comparison?.metricas) && comparison.metricas.length > 1) {
    const names = comparison.metricas.map(metric => metric.titulo).join(', ')
    return {
      text: `Comparei ${names}. A leitura principal é observar se crescimento, margem e volume avançam juntos ou se um indicador está sustentando o resultado sozinho. ${comparison.leitura}`,
      tone: 'info',
      facts: comparison.metricas.slice(0, 4).map(metric => ({ label: metric.titulo, value: compactValue(metric.valor ?? metric.tendencia ?? metric.tipo) })),
      actions: [{ label: 'Abrir relação entre os indicadores', intent: 'comparar_metricas' }],
      usedTools: toolCalls.map(call => call.name),
      source,
    }
  }

  if (forecast?.metrica) {
    return {
      text: `${forecast.metrica.titulo}: ${forecast.previsao} A confiança simulada é de ${forecast.confianca}%, com ${forecast.impactoEsperado}.`,
      tone: forecast.confianca >= 80 ? 'success' : 'warning',
      facts: [
        { label: 'Métrica', value: forecast.metrica.titulo },
        { label: 'Horizonte', value: forecast.horizonte },
        { label: 'Confiança', value: `${forecast.confianca}%` },
      ],
      actions: forecast.metrica.recomendacao ? [{ label: forecast.metrica.recomendacao, intent: 'aplicar_recomendacao' }] : [],
      usedTools: toolCalls.map(call => call.name),
      source,
    }
  }

  if (anomalies?.metrica) {
    return {
      text: `${anomalies.metrica.titulo}: ${anomalies.anomalia} ${anomalies.correlacao}`,
      tone: anomalies.anomalia?.includes('Não há') ? 'default' : 'warning',
      facts: [
        { label: 'Métrica', value: anomalies.metrica.titulo },
        { label: 'Sazonalidade', value: anomalies.sazonalidade },
      ],
      actions: anomalies.metrica.recomendacao ? [{ label: anomalies.metrica.recomendacao, intent: 'investigar_anomalia' }] : [],
      usedTools: toolCalls.map(call => call.name),
      source,
    }
  }

  if (widgetMetric) {
    return {
      text: `${widgetMetric.titulo}: ${widgetMetric.insight || 'métrica carregada no contexto do widget.'} ${widgetMetric.recomendacao ? `Ação sugerida: ${widgetMetric.recomendacao}` : ''}`,
      tone: ['stock', 'regulatory', 'purchases'].includes(widgetMetric.modulo) ? 'warning' : 'info',
      facts: [
        { label: 'Módulo', value: widgetMetric.modulo },
        { label: 'Tipo', value: widgetMetric.tipo },
        ...(typeof widgetMetric.valor !== 'undefined' ? [{ label: 'Valor', value: compactValue(widgetMetric.valor) }] : []),
      ],
      actions: widgetMetric.recomendacao ? [{ label: widgetMetric.recomendacao, intent: 'acao_widget' }] : [],
      usedTools: toolCalls.map(call => call.name),
      source,
    }
  }

  const analytics = toolResults.consultar_analytics_intelligence?.modules?.[0]
  const text = analytics
    ? `${analytics.titulo}: ${analytics.operacional} ${analytics.analitico} ${analytics.preditivo} Ação recomendada: ${analytics.prescritivo}`
    : 'Consultei o contexto disponível do ERP, mas não encontrei um módulo específico para esta pergunta. Posso cruzar os 16 módulos de inteligência se você pedir por área, risco ou ação.'

  return {
    text,
    tone: toneFromToolResults(toolResults),
    facts: factsFromToolResults(toolResults),
    actions: actionsFromToolResults(toolResults),
    usedTools: toolCalls.map(call => call.name),
    source,
  }
}

async function runAnalyticsAi({ question, history, context }) {
  const analyticsContext = normalizeAnalyticsContext(context, question)
  const { toolCalls, toolResults } = await callAnalyticsMcpTools(question, analyticsContext)

  try {
    const ai = getGeminiClient()
    const model = ai.getGenerativeModel({
      model: GEMINI_MODEL,
      generationConfig: {
        temperature: 0.35,
        maxOutputTokens: 1400,
        responseMimeType: 'application/json',
      },
    })
    const result = await model.generateContent(analyticsPrompt({ question, history, context: analyticsContext, toolCalls, toolResults }))
    const parsed = parseAnalyticsJsonResponse(result.response.text())

    if (!parsed) {
      return analyticsFallbackResponse({ question, toolCalls, toolResults, source: 'fallback' })
    }

    return {
      ...parsed,
      usedTools: toolCalls.map(call => call.name),
      source: 'llm',
      model: GEMINI_MODEL,
    }
  } catch (err) {
    if (err?.message === 'GEMINI_API_KEY_MISSING') {
      return analyticsFallbackResponse({ question, toolCalls, toolResults, source: 'fallback' })
    }
    console.error('Analytics AI generation failed, returning MCP fallback:', err)
    return analyticsFallbackResponse({ question, toolCalls, toolResults, source: 'fallback' })
  }
}

function jsonResponse(res, status, body) {
  const payload = JSON.stringify(body)
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(payload),
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  })
  res.end(payload)
}

function streamOpenAiResponse(res, content) {
  const id = `chatcmpl-lub-${Date.now()}`
  const created = Math.floor(Date.now() / 1000)

  res.writeHead(200, {
    'Content-Type': 'text/event-stream; charset=utf-8',
    'Cache-Control': 'no-cache, no-transform',
    Connection: 'keep-alive',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,PATCH,DELETE,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  })

  const writeChunk = delta =>
    res.write(
      `data: ${JSON.stringify({
        id,
        object: 'chat.completion.chunk',
        created,
        model: GEMINI_MODEL,
        choices: [{ index: 0, delta, finish_reason: null }],
      })}\n\n`,
    )

  writeChunk({ role: 'assistant' })

  for (let index = 0; index < content.length; index += 280) {
    writeChunk({ content: content.slice(index, index + 280) })
  }

  res.write(
    `data: ${JSON.stringify({
      id,
      object: 'chat.completion.chunk',
      created,
      model: GEMINI_MODEL,
      choices: [{ index: 0, delta: {}, finish_reason: 'stop' }],
    })}\n\n`,
  )
  res.write('data: [DONE]\n\n')
  res.end()
}

async function readJson(req) {
  const chunks = []
  for await (const chunk of req) chunks.push(chunk)
  const raw = Buffer.concat(chunks).toString('utf8')
  return raw ? JSON.parse(raw) : {}
}

function describeError(err) {
  if (!err || typeof err !== 'object') return 'erro desconhecido'
  const status = err.status ? `${err.status} ${err.statusText ?? ''}`.trim() : null
  const message = err.message?.replace(/\s+/g, ' ').slice(0, 260)
  return [status, message].filter(Boolean).join(' - ') || 'erro desconhecido'
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`)
    const pathname = url.pathname.replace(/\/+$/, '') || '/'

    if (req.method === 'OPTIONS') {
      return jsonResponse(res, 204, {})
    }

    if (req.method === 'GET' && pathname === '/health') {
      return jsonResponse(res, 200, { ok: true, service: 'lub-ai-backend' })
    }

    if (req.method === 'GET' && pathname === '/api/lub-ai/threads/get') {
      const cursor = url.searchParams.get('cursor')
      const store = readConversationStore()
      const start = cursor ? Number(cursor) || 0 : 0
      const page = store.threads.slice(start, start + 30)
      const nextCursor = start + page.length < store.threads.length ? String(start + page.length) : undefined
      return jsonResponse(res, 200, { threads: page, nextCursor })
    }

    if (req.method === 'POST' && pathname === '/api/lub-ai/threads/create') {
      const body = await readJson(req)
      const messages = Array.isArray(body.messages) ? body.messages : []
      const firstMessageText = getLastUserQuestion(messages)
      const thread = {
        id: randomUUID(),
        title: firstMessageText.slice(0, 48) || 'Nova conversa',
        createdAt: new Date().toISOString(),
      }
      const store = readConversationStore()
      store.threads = [thread, ...store.threads]
      store.messagesByThread[thread.id] = messages
      writeConversationStore(store)
      return jsonResponse(res, 200, thread)
    }

    if (req.method === 'GET' && pathname.startsWith('/api/lub-ai/threads/get/')) {
      const threadId = decodeURIComponent(pathname.replace('/api/lub-ai/threads/get/', ''))
      const store = readConversationStore()
      return jsonResponse(res, 200, store.messagesByThread[threadId] || [])
    }

    if (req.method === 'PATCH' && pathname.startsWith('/api/lub-ai/threads/update/')) {
      const threadId = decodeURIComponent(pathname.replace('/api/lub-ai/threads/update/', ''))
      const patch = await readJson(req)
      const store = readConversationStore()
      const existing = store.threads.find(thread => thread.id === threadId)
      if (!existing) return jsonResponse(res, 404, { error: 'THREAD_NOT_FOUND' })

      const updated = { ...existing, ...patch, id: threadId }
      store.threads = store.threads.map(thread => (thread.id === threadId ? updated : thread))
      writeConversationStore(store)
      return jsonResponse(res, 200, updated)
    }

    if (req.method === 'DELETE' && pathname.startsWith('/api/lub-ai/threads/delete/')) {
      const threadId = decodeURIComponent(pathname.replace('/api/lub-ai/threads/delete/', ''))
      const store = readConversationStore()
      store.threads = store.threads.filter(thread => thread.id !== threadId)
      delete store.messagesByThread[threadId]
      writeConversationStore(store)
      return jsonResponse(res, 200, { ok: true })
    }

    if (req.method === 'GET' && pathname === '/api/lub-ai/tools') {
      const client = await getMcpClient()
      const tools = await client.listTools()
      return jsonResponse(res, 200, tools)
    }

    if (req.method === 'POST' && pathname === '/api/lub-ai/tool') {
      const body = await readJson(req)
      const name = String(body.name ?? '').trim()
      const args = body.args && typeof body.args === 'object' ? body.args : {}

      if (!name) {
        return jsonResponse(res, 400, { error: 'TOOL_NAME_REQUIRED' })
      }

      const result = await callMcpToolByName(name, args)
      return jsonResponse(res, 200, { result })
    }

    if (req.method === 'POST' && pathname === '/api/lub-ai/agent') {
      const body = await readJson(req)
      const messages = Array.isArray(body.messages) ? body.messages : []
      const threadId = String(body.threadId ?? '').trim()
      const question = getLastUserQuestion(messages)

      if (!question) {
        return jsonResponse(res, 400, { error: 'QUESTION_REQUIRED' })
      }

      const history = openAiMessagesToHistory(messages)
      const result = await runLubAi({ question, history })
      const assistantMessage = { role: 'assistant', content: result.content }

      if (threadId) {
        const store = readConversationStore()
        if (store.messagesByThread[threadId]) {
          store.messagesByThread[threadId] = [...messages, assistantMessage]
          writeConversationStore(store)
        }
      }

      return streamOpenAiResponse(res, result.content)
    }

    if (req.method === 'POST' && pathname === '/api/lub-ai/chat') {
      const body = await readJson(req)
      const question = String(body.question ?? '').trim()
      const history = Array.isArray(body.history) ? body.history : []

      if (!question) {
        return jsonResponse(res, 400, { error: 'QUESTION_REQUIRED' })
      }

      const result = await runLubAi({ question, history })
      return jsonResponse(res, 200, result)
    }

    if (req.method === 'POST' && pathname === '/api/lub-ai/analytics-chat') {
      const body = await readJson(req)
      const question = String(body.question ?? '').trim()
      const history = Array.isArray(body.history) ? body.history : []
      const context = body.context && typeof body.context === 'object' ? body.context : {}

      if (!question) {
        return jsonResponse(res, 400, { error: 'QUESTION_REQUIRED' })
      }

      const result = await runAnalyticsAi({ question, history, context })
      return jsonResponse(res, 200, result)
    }

    return jsonResponse(res, 404, { error: 'NOT_FOUND' })
  } catch (err) {
    console.error(err)
    return jsonResponse(res, err.status || 500, {
      error: 'LUB_AI_BACKEND_ERROR',
      message: describeError(err),
      content: textCard(`Erro no backend da LUB AI: ${describeError(err)}`),
      source: 'error',
    })
  }
})

server.listen(PORT, () => {
  console.log(`LUB AI backend listening on http://localhost:${PORT}`)
})
