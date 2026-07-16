import { units, type Unit } from './units'

export type AnalyticsViewMode = 'default' | 'minimized' | 'maximized'
export type DashboardCardSize = 'compact' | 'standard' | 'wide'
export type DashboardCardHeight = 'normal' | 'tall'
export type IntelligenceModuleId =
  | 'commercial'
  | 'stock'
  | 'products'
  | 'services'
  | 'customer'
  | 'fleet'
  | 'finance'
  | 'purchases'
  | 'employees'
  | 'logistics'
  | 'geographic'
  | 'territorial'
  | 'marketing'
  | 'predictive'
  | 'prescriptive'
  | 'regulatory'
  | 'strategic'
export type DashboardCardId = 'kpis' | 'decision' | IntelligenceModuleId | 'operations' | 'corporate' | 'timeline'

export type DashboardCardConfig = {
  id: DashboardCardId
  size: DashboardCardSize
  height: DashboardCardHeight
}

export type AnalyticsPreferences = {
  viewMode: AnalyticsViewMode
  chatOpen: boolean
  chatWidth: number
  cards: DashboardCardConfig[]
}

export type ChatMessage = {
  id: string
  role: 'assistant' | 'user'
  text: string
  tone?: AnalyticsTone
  facts?: Array<{ label: string; value: string }>
  actions?: Array<{ label: string; intent: string }>
  usedTools?: string[]
  source?: 'llm' | 'fallback' | 'error'
}

export type CompanyOption = {
  id: string
  name: string
  short: string
}

export type IntelligenceMetric = {
  label: string
  value: string
  tone?: AnalyticsTone
}

export type AnalyticsTone = 'default' | 'brand' | 'info' | 'success' | 'warning' | 'danger' | 'inflow' | 'outflow' | 'purchases' | 'regulatory'

export type OperationItem = {
  name: string
  value: number | string
  tone?: AnalyticsTone
}

export type IntelligenceModule = {
  id: IntelligenceModuleId
  title: string
  shortTitle: string
  description: string
  icon: string
  chart: 'bar' | 'line' | 'area' | 'none'
  chartData: Array<Record<string, number | string>>
  metrics: IntelligenceMetric[]
  decisionLevels: Array<[string, string]>
}

export const ANALYTICS_PREF_KEY = 'premiumlub:analytics-preferences:gerente-demo'
export const ANALYTICS_CHAT_KEY = 'premiumlub:analytics-chat:gerente-demo'
export const CHAT_MIN_WIDTH = 320
export const CHAT_MAX_WIDTH = 560

export const MOCK_ANALYTICS_USER = {
  id: 'gerente-demo',
  name: 'Gestor Premium',
  role: 'gerente',
  permissions: ['can_customize_dashboard'],
}

export const canCustomizeDashboard = (user = MOCK_ANALYTICS_USER) =>
  ['gerente', 'diretor'].includes(user.role) || user.permissions.includes('can_customize_dashboard')

export const COMPANIES: CompanyOption[] = [
  { id: 'grupo', name: 'Grupo Premium Lub', short: 'Grupo' },
  ...[...units]
    .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))
    .map((unit) => ({
      id: unit.id,
      name: unit.name,
      short: unit.name,
    })),
]

export const UNIT_BY_ID = new Map(units.map((unit) => [unit.id, unit]))
export const TOTAL_BRUTO = units.reduce((sum, unit) => sum + unit.bruto, 0)
export const TOTAL_LIQUIDO = units.reduce((sum, unit) => sum + unit.liquido, 0)
export const TOTAL_EMPLOYEES = units.reduce((sum, unit) => sum + unit.employees, 0)

export const PERIODS = [
  { id: 'hoje', name: 'Hoje' },
  { id: '7dias', name: '7 dias' },
  { id: '30dias', name: '30 dias' },
  { id: 'mes', name: 'Mês atual' },
  { id: 'ano', name: 'Ano atual' },
]

export const CHART_METRICS = [
  { id: 'receita', name: 'Receita' },
  { id: 'lucro', name: 'Lucro' },
  { id: 'compras', name: 'Compras' },
  { id: 'estoque', name: 'Estoque' },
  { id: 'pedidos', name: 'Pedidos' },
]

export const RANKING_TABS = ['Produtos', 'Clientes', 'Vendedores', 'Fornecedores']

export const DASHBOARD_CARD_IDS: DashboardCardId[] = [
  'kpis',
  'decision',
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
  'territorial',
  'marketing',
  'predictive',
  'prescriptive',
  'regulatory',
  'strategic',
  'operations',
  'corporate',
  'timeline',
]

export const DEFAULT_DASHBOARD_CARDS: DashboardCardConfig[] = [
  { id: 'kpis', size: 'wide', height: 'normal' },
  { id: 'decision', size: 'wide', height: 'tall' },
  { id: 'commercial', size: 'standard', height: 'tall' },
  { id: 'stock', size: 'standard', height: 'tall' },
  { id: 'products', size: 'standard', height: 'normal' },
  { id: 'services', size: 'standard', height: 'normal' },
  { id: 'customer', size: 'standard', height: 'normal' },
  { id: 'fleet', size: 'standard', height: 'normal' },
  { id: 'finance', size: 'standard', height: 'normal' },
  { id: 'purchases', size: 'standard', height: 'normal' },
  { id: 'employees', size: 'standard', height: 'normal' },
  { id: 'logistics', size: 'standard', height: 'normal' },
  { id: 'geographic', size: 'standard', height: 'normal' },
  { id: 'territorial', size: 'standard', height: 'normal' },
  { id: 'marketing', size: 'standard', height: 'normal' },
  { id: 'predictive', size: 'standard', height: 'normal' },
  { id: 'prescriptive', size: 'standard', height: 'normal' },
  { id: 'regulatory', size: 'standard', height: 'normal' },
  { id: 'strategic', size: 'standard', height: 'normal' },
  { id: 'operations', size: 'wide', height: 'normal' },
  { id: 'corporate', size: 'wide', height: 'tall' },
  { id: 'timeline', size: 'wide', height: 'normal' },
]

export const DEFAULT_ANALYTICS_PREFS: AnalyticsPreferences = {
  viewMode: 'default',
  chatOpen: true,
  chatWidth: 388,
  cards: DEFAULT_DASHBOARD_CARDS,
}

export const INITIAL_CHAT_MESSAGES: ChatMessage[] = [
  {
    id: 'ai-1',
    role: 'assistant',
    text: 'Estou com o contexto do ERP inteiro: vendas, estoque, financeiro, fiscal e operações. Pergunte algo como "compare São Luís com Imperatriz e destaque riscos de estoque".',
    tone: 'default',
  },
  {
    id: 'ai-2',
    role: 'assistant',
    text: 'Alerta inicial: Óleo Premium 5W30 deve entrar em ruptura em cerca de 3 dias se a cadência atual continuar.',
    tone: 'warning',
  },
]

export const CHAT_PROMPT_SUGGESTIONS = ['Risco de estoque', 'Meta por loja', 'Fluxo de caixa', 'Ação sugerida']

function formatCurrency(v: number | string) {
  if (typeof v === 'string') return v
  return 'R$ ' + Math.round(v).toLocaleString('pt-BR')
}

function stableNoise(seed: string, min = 0.9, max = 1.1) {
  let hash = 0
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) % 100000
  }
  return min + (hash / 100000) * (max - min)
}

function getUnitHealth(unit: Unit, index: number) {
  const base = unit.status === 'ativa' ? 90 : unit.status === 'em expansão' ? 84 : 72
  const margin = unit.bruto > 0 ? unit.liquido / unit.bruto : 0
  const marginAdj = Math.round((margin - 0.28) * 40)
  return Math.min(98, Math.max(62, base + marginAdj + (index % 3) * 2))
}

function getUnitGrowth(unit: Unit) {
  const first = unit.history[0]?.bruto || unit.bruto
  const last = unit.history[unit.history.length - 1]?.bruto || unit.bruto
  if (!first) return 0
  return +(((last - first) / first) * 100).toFixed(1)
}

function buildCorporateData() {
  return units.map((unit, index) => ({
    id: unit.id,
    name: unit.name,
    receita: unit.bruto,
    lucro: unit.liquido,
    margem: unit.bruto > 0 ? +(unit.liquido / unit.bruto * 100).toFixed(1) : 0,
    estoque: Math.round(unit.bruto * (0.72 + (index % 4) * 0.08)),
    crescimento: getUnitGrowth(unit),
    health: getUnitHealth(unit, index),
  }))
}

function getUnitModifier(unit?: Unit) {
  if (!unit) return { kpiMul: [0.2], healthAdj: [0], opsMul: [0.2] }

  const brutoShare = TOTAL_BRUTO > 0 ? unit.bruto / TOTAL_BRUTO : 0.2
  const liquidoShare = TOTAL_LIQUIDO > 0 ? unit.liquido / TOTAL_LIQUIDO : brutoShare
  const employeesShare = TOTAL_EMPLOYEES > 0 ? unit.employees / TOTAL_EMPLOYEES : brutoShare
  const ticketFactor = unit.bruto > 0 ? Math.max(0.75, Math.min(1.18, unit.liquido / unit.bruto / 0.3)) : 1
  const statusAdj = unit.status === 'ativa' ? 0 : unit.status === 'em expansão' ? 3 : -7

  return {
    kpiMul: [brutoShare, liquidoShare, brutoShare, ticketFactor, brutoShare, brutoShare, brutoShare, brutoShare, employeesShare, unit.status === 'manutenção' ? 0.38 : unit.status === 'em expansão' ? 0.24 : 0.18],
    healthAdj: [statusAdj, statusAdj - 1, statusAdj - 3, statusAdj, statusAdj - 2, statusAdj + 1, statusAdj],
    opsMul: [brutoShare, brutoShare, liquidoShare, brutoShare, brutoShare, employeesShare],
  }
}

const GROUP_DATA = {
  kpis: [
    { label: 'Receita', value: 2847392, prefix: 'R$ ', trend: 12.3, icon: 'trending-up' },
    { label: 'Lucro Líquido', value: 412856, prefix: 'R$ ', trend: 8.7, icon: 'banknote' },
    { label: 'Fluxo de Caixa', value: 1234567, prefix: 'R$ ', trend: -2.1, icon: 'wallet' },
    { label: 'Ticket Médio', value: 3847, prefix: 'R$ ', trend: 5.4, icon: 'receipt' },
    { label: 'Contas a Receber', value: 892341, prefix: 'R$ ', trend: 3.2, icon: 'arrow-down-left' },
    { label: 'Contas a Pagar', value: 567123, prefix: 'R$ ', trend: -1.8, icon: 'arrow-up-right' },
    { label: 'Valor do Estoque', value: 3456789, prefix: 'R$ ', trend: 0.5, icon: 'package' },
    { label: 'Pedidos', value: 1847, prefix: '', trend: 15.6, icon: 'shopping-cart' },
    { label: 'Clientes Ativos', value: 2341, prefix: '', trend: 2.3, icon: 'users' },
    { label: 'Alertas', value: 23, prefix: '', trend: 4, icon: 'alert-triangle' },
  ],
  health: [
    { name: 'Financeiro', value: 98 },
    { name: 'Estoque', value: 91 },
    { name: 'Compras', value: 76 },
    { name: 'Fiscal', value: 89 },
    { name: 'Logística', value: 71 },
    { name: 'Atendimento', value: 95 },
    { name: 'RH', value: 87 },
  ],
  chartData: {
    receita: [1820000, 1950000, 2100000, 2280000, 2410000, 2530000, 2620000, 2710000, 2780000, 2847392],
    lucro: [280000, 295000, 310000, 330000, 348000, 362000, 375000, 388000, 400000, 412856],
    compras: [980000, 1050000, 1120000, 1200000, 1280000, 1340000, 1380000, 1410000, 1440000, 1470000],
    estoque: [3100000, 3150000, 3200000, 3280000, 3320000, 3350000, 3380000, 3410000, 3440000, 3456789],
    pedidos: [1420, 1510, 1580, 1640, 1690, 1720, 1760, 1790, 1820, 1847],
  },
  operations: {
    estoque: { icon: 'package', label: 'Estoque', items: [
      { name: 'Abaixo do mínimo', value: 14, tone: 'danger' },
      { name: 'Sem giro', value: 8, tone: 'warning' },
      { name: 'Inventários', value: 2 },
      { name: 'Transferências', value: 5 },
    ] },
    compras: { icon: 'truck', label: 'Compras', items: [
      { name: 'Aguardando aprovação', value: 12, tone: 'warning' },
      { name: 'Atrasadas', value: 4, tone: 'danger' },
      { name: 'Valor pendente', value: 'R$ 342.891' },
    ] },
    financeiro: { icon: 'landmark', label: 'Financeiro', items: [
      { name: 'Recebimentos do dia', value: 'R$ 89.450', tone: 'inflow' },
      { name: 'Pagamentos do dia', value: 'R$ 67.230', tone: 'outflow' },
      { name: 'Saldo previsto', value: 'R$ 22.220', tone: 'success' },
    ] },
    fiscal: { icon: 'file-text', label: 'Fiscal', items: [
      { name: 'NF-e pendentes', value: 7, tone: 'warning' },
      { name: 'NF-e rejeitadas', value: 2, tone: 'danger' },
      { name: 'Eventos fiscais', value: 3, tone: 'info' },
    ] },
    logistica: { icon: 'map-pin', label: 'Logística', items: [
      { name: 'Recebimentos', value: 6 },
      { name: 'Separações', value: 11 },
      { name: 'Expedições', value: 8 },
      { name: 'Entregas', value: 5 },
    ] },
    atendimento: { icon: 'headphones', label: 'Atendimento', items: [
      { name: 'Chamados abertos', value: 23, tone: 'warning' },
      { name: 'SLA em risco', value: 4, tone: 'danger' },
      { name: 'Pendências', value: 9 },
    ] },
  },
  corporate: buildCorporateData(),
  departments: [
    { name: 'Financeiro', receita: 2847392, despesas: 2120000, lucro: 727392, margem: 25.5 },
    { name: 'Estoque', valor: 3456789, giro: 3.2, abaixoMin: 14, avarias: 2 },
    { name: 'Compras', pedidos: 89, valor: 1470000, fornecedores: 34, atrasos: 4 },
    { name: 'Fiscal', emitidas: 1247, pendentes: 7, rejeitadas: 2, eventos: 3 },
    { name: 'Logística', recebimentos: 6, expedicoes: 8, entregas: 5, atrasos: 1 },
    { name: 'Vendas', pedidos: 1847, ticketMedio: 3847, cancelamentos: 23, devolucoes: 8 },
  ],
  ranking: {
    Produtos: [
      { name: 'Óleo Premium 5W30', value: 342890 },
      { name: 'Graxa EP2 Multiuso', value: 287450 },
      { name: 'Óleo Diesel 15W40', value: 245120 },
      { name: 'Fluído Hidráulico 46', value: 198760 },
      { name: 'Solvente Industrial', value: 167340 },
    ],
    Clientes: [
      { name: 'Translog Transportes', value: 487230 },
      { name: 'Metalúrgica São Paulo', value: 345670 },
      { name: 'Agropecuária Horizonte', value: 298450 },
      { name: 'Construtora Vertente', value: 234890 },
      { name: 'Indústria Alfa Peças', value: 198760 },
    ],
    Vendedores: [
      { name: 'Carlos Mendes', value: 678430 },
      { name: 'Ana Ferreira', value: 534210 },
      { name: 'Roberto Silva', value: 487650 },
      { name: 'Juliana Costa', value: 412340 },
      { name: 'Fernando Alves', value: 356780 },
    ],
    Fornecedores: [
      { name: 'Petrobras Lubrificantes', value: 892340 },
      { name: 'Castrol Distribuidora', value: 567890 },
      { name: 'Mobil Comercial', value: 445670 },
      { name: 'Shell Lubrificantes', value: 378230 },
      { name: 'Valvoline Brasil', value: 234560 },
    ],
  },
  timeline: [
    { time: '08:47', company: 'Imperatriz (Premium Lub)', event: 'Pedido #4521 criado - R$ 12.450,00', type: 'shopping-cart' },
    { time: '08:32', company: 'São Luís', event: 'NF-e #78234 emitida com sucesso', type: 'file-text' },
    { time: '08:15', company: 'Balsas I', event: 'Compra #892 aprovada pelo gestor', type: 'check-circle' },
    { time: '07:58', company: 'Imperatriz (Premium Lub)', event: 'Transferência iniciada para Premium Pneus (Imperatriz)', type: 'arrow-right-left' },
    { time: '07:41', company: 'Santa Inês', event: 'Pagamento R$ 45.230 confirmado', type: 'credit-card' },
    { time: '07:23', company: 'Ananindeua', event: 'Estoque ajustado - Lote #4521', type: 'package' },
    { time: '07:05', company: 'Bacabal', event: 'Recebimento concluído - 47 itens', type: 'truck' },
    { time: '06:48', company: 'Pinheiro', event: 'SLA violado - Chamado #234', type: 'alert-triangle' },
  ],
  ai: [
    { text: 'O estoque de Óleo Premium 5W30 será insuficiente em aproximadamente 3 dias ao ritmo atual de vendas.', urgency: 'high', action: 'Ver estoque' },
    { text: 'Santa Inês e Imperatriz concentram a maior receita no período. Considere acompanhar a demanda de estoque dessas unidades.', urgency: 'low', action: 'Ver detalhes' },
    { text: 'O fornecedor Petrobras Lubrificantes atrasou duas entregas consecutivas. Risco de desabastecimento em 5 dias.', urgency: 'high', action: 'Avaliar fornecedor' },
    { text: 'O caixa consolidado poderá ficar negativo em 3 dias caso os recebimentos previstos não sejam realizados.', urgency: 'medium', action: 'Ver fluxo de caixa' },
    { text: 'Pinheiro está em manutenção e exige acompanhamento mais próximo da margem operacional.', urgency: 'low', action: 'Analisar unidade' },
  ],
}

export function normalizeCompanyId(id: string | null) {
  return id && COMPANIES.some((company) => company.id === id) ? id : 'grupo'
}

export function getCompanyData(id: string, periodId = '30dias') {
  let periodMul = 1
  if (periodId === 'hoje') periodMul = 0.03
  if (periodId === '7dias') periodMul = 0.25
  if (periodId === 'ano') periodMul = 12

  const selectedUnit = UNIT_BY_ID.get(id)
  const baseMod = getUnitModifier(selectedUnit)
  const isGrupo = id === 'grupo'
  const companyObj = COMPANIES.find((company) => company.id === id)

  const kpis = GROUP_DATA.kpis.map((kpi, index) => {
    const mul = (isGrupo ? 1 : baseMod.kpiMul[index] || 0.2) * periodMul
    return {
      ...kpi,
      value: Math.round(kpi.value * mul),
      trend: +(kpi.trend * stableNoise(`${id}-${periodId}-kpi-${index}`, 0.72, 1.18)).toFixed(1),
    }
  })

  const health = GROUP_DATA.health.map((healthItem, index) => ({
    ...healthItem,
    value: Math.min(100, Math.max(30, healthItem.value + (isGrupo ? 0 : baseMod.healthAdj[index] || 0) + Math.round(stableNoise(`${id}-${periodId}-health-${index}`, -3, 3)))),
  }))

  const chartData: Record<string, number[]> = {}
  const chartDataSource = GROUP_DATA.chartData as Record<string, number[]>
  for (const key of Object.keys(GROUP_DATA.chartData)) {
    chartData[key] = chartDataSource[key].map((value, index) => Math.round(value * (isGrupo ? 1 : baseMod.kpiMul[0] || 0.2) * periodMul * stableNoise(`${id}-${periodId}-${key}-${index}`, 0.94, 1.08)))
  }

  const operations: Record<string, { icon: string; label: string; items: OperationItem[] }> = {}
  const operationSource = GROUP_DATA.operations as Record<string, { icon: string; label: string; items: OperationItem[] }>
  Object.keys(GROUP_DATA.operations).forEach((key, index) => {
    const mul = (isGrupo ? 1 : baseMod.opsMul[index] || 0.2) * periodMul
    const src = operationSource[key]
    operations[key] = {
      ...src,
      items: src.items.map((item) => {
        if (typeof item.value === 'number') return { ...item, value: Math.max(0, Math.round(item.value * mul)) }
        const numVal = parseInt(item.value.replace(/\D/g, ''))
        if (!Number.isNaN(numVal)) return { ...item, value: formatCurrency(Math.round(numVal * mul)) }
        return { ...item }
      }),
    }
  })

  const timeline = GROUP_DATA.timeline.filter((item) => item.company === companyObj?.short).length > 0
    ? GROUP_DATA.timeline.filter((item) => item.company === companyObj?.short)
    : GROUP_DATA.timeline.slice(0, 5)

  const ai = isGrupo
    ? GROUP_DATA.ai.slice(0, 3)
    : [
        {
          text: `${companyObj?.short} representa ${((baseMod.kpiMul[0] || 0) * 100).toFixed(1).replace('.', ',')}% da receita consolidada no período selecionado.`,
          urgency: 'low',
          action: 'Ver receita',
        },
        {
          text: selectedUnit?.status === 'manutenção'
            ? 'Esta unidade está em manutenção e exige atenção maior para margem, estoque e atendimento.'
            : selectedUnit?.status === 'em expansão'
              ? 'Esta unidade está em expansão. Acompanhe estoque, contratação e fluxo de caixa com prioridade.'
              : 'A operação está ativa. Monitore os indicadores de estoque e contas a receber para manter a margem.',
          urgency: selectedUnit?.status === 'manutenção' ? 'high' : selectedUnit?.status === 'em expansão' ? 'medium' : 'low',
          action: 'Ver operação',
        },
        {
          text: `Margem líquida estimada de ${selectedUnit && selectedUnit.bruto > 0 ? (selectedUnit.liquido / selectedUnit.bruto * 100).toFixed(1).replace('.', ',') : '0,0'}% para ${companyObj?.short}.`,
          urgency: selectedUnit?.status === 'manutenção' ? 'medium' : 'low',
          action: 'Analisar margem',
        },
      ]

  const ranking: Record<string, Array<{ name: string; value: number }>> = {}
  const rankingSource = GROUP_DATA.ranking as Record<string, Array<{ name: string; value: number }>>
  for (const tab of RANKING_TABS) {
    ranking[tab] = (rankingSource[tab] || []).map((item, index) => ({
      ...item,
      value: Math.round(item.value * (isGrupo ? 1 : baseMod.kpiMul[0] || 0.2) * periodMul * stableNoise(`${id}-${periodId}-${tab}-${index}`, 0.88, 1.12)),
    }))
  }

  return { kpis, health, chartData, operations, corporate: GROUP_DATA.corporate, departments: GROUP_DATA.departments, ranking, timeline, ai }
}

const moduleChart = (base: number, variance = 12) => [
  { name: 'D-6', value: base - variance },
  { name: 'D-5', value: base - Math.round(variance * 0.5) },
  { name: 'D-4', value: base - Math.round(variance * 0.7) },
  { name: 'D-3', value: base + Math.round(variance * 0.2) },
  { name: 'D-2', value: base + Math.round(variance * 0.4) },
  { name: 'Ontem', value: base + Math.round(variance * 0.7) },
  { name: 'Hoje', value: base },
]

export const INTELLIGENCE_MODULES: IntelligenceModule[] = [
  {
    id: 'commercial',
    title: 'Inteligência Comercial',
    shortTitle: 'Comercial',
    description: '',
    icon: 'shopping-cart',
    chart: 'bar',
    chartData: units.slice(0, 6).map((unit) => ({ name: unit.name.replace('Premium Lub ', '').replace('Imperatriz ', 'Imp. '), value: Math.round(unit.bruto / 1000) })),
    metrics: [
      { label: 'Meta', value: '91%', tone: 'success' },
      { label: 'Conversão', value: '68%' },
      { label: 'Cancelamentos', value: '23', tone: 'warning' },
      { label: 'Receita / funcionário', value: 'R$ 13K' },
    ],
    decisionLevels: [
      ['Operacional', 'São Luís e Imperatriz concentram a maior receita no período.'],
      ['Analítico', 'A pressão vem de cancelamentos e menor conversão em orçamentos de ticket alto.'],
      ['Preditivo', 'Duas unidades tendem a fechar abaixo de 95% da meta.'],
      ['Prescritivo', 'Redirecionar carteira ativa para vendedores com melhor conversão.'],
    ],
  },
  {
    id: 'stock',
    title: 'Inteligência de Estoque',
    shortTitle: 'Estoque',
    description: '',
    icon: 'package',
    chart: 'area',
    chartData: [{ name: 'Hoje', value: 18 }, { name: '+3d', value: 15 }, { name: '+7d', value: 11 }, { name: '+14d', value: 7 }, { name: '+21d', value: 4 }],
    metrics: [
      { label: 'Cobertura', value: '18 dias' },
      { label: 'Abaixo mínimo', value: '14', tone: 'danger' },
      { label: 'Sem giro', value: '8', tone: 'warning' },
      { label: 'Classe A', value: '72%' },
    ],
    decisionLevels: [
      ['Operacional', '14 itens estão abaixo do mínimo e 8 itens aparecem sem giro.'],
      ['Analítico', 'A ruptura provável está concentrada em óleo 5W30 e diesel 15W40.'],
      ['Preditivo', 'Cobertura cai para 4 dias em 21 dias sem compra antecipada.'],
      ['Prescritivo', 'Transferir estoque entre unidades e antecipar SKUs classe A.'],
    ],
  },
  {
    id: 'products',
    title: 'Inteligência de Produtos',
    shortTitle: 'Produtos',
    description: '',
    icon: 'package',
    chart: 'line',
    chartData: moduleChart(64, 9),
    metrics: [
      { label: 'Margem média', value: '24,8%', tone: 'success' },
      { label: 'Devoluções', value: '8' },
      { label: 'SKUs críticos', value: '17', tone: 'warning' },
      { label: 'Sazonalidade', value: '+12%' },
    ],
    decisionLevels: [
      ['Operacional', 'Linha diesel e filtros puxam o volume da semana.'],
      ['Analítico', 'Produtos de baixa margem cresceram mais que produtos premium.'],
      ['Preditivo', 'Demanda por diesel 15W40 sobe nas próximas duas semanas.'],
      ['Prescritivo', 'Reforçar mix premium e revisar preço dos itens de baixa margem.'],
    ],
  },
  {
    id: 'services',
    title: 'Inteligência de Serviços',
    shortTitle: 'Serviços',
    description: '',
    icon: 'headphones',
    chart: 'bar',
    chartData: [{ name: 'Troca', value: 84 }, { name: 'Filtro', value: 52 }, { name: 'Diag.', value: 31 }, { name: 'Freio', value: 18 }],
    metrics: [
      { label: 'Tempo médio', value: '42 min' },
      { label: 'Retrabalho', value: '3,6%', tone: 'warning' },
      { label: 'Produtividade', value: '87%' },
      { label: 'SLA oficina', value: '94%', tone: 'success' },
    ],
    decisionLevels: [
      ['Operacional', 'Troca de óleo representa o maior volume de serviços.'],
      ['Analítico', 'Retrabalho está concentrado em dois tipos de manutenção.'],
      ['Preditivo', 'Agenda da oficina deve saturar em dois dias úteis.'],
      ['Prescritivo', 'Reservar horários para frota e reforçar checklist técnico.'],
    ],
  },
  {
    id: 'customer',
    title: 'Inteligência do Cliente',
    shortTitle: 'Cliente',
    description: '',
    icon: 'users',
    chart: 'area',
    chartData: [
      { name: 'D-6', value: 74 },
      { name: 'D-5', value: 76 },
      { name: 'D-4', value: 73 },
      { name: 'D-3', value: 78 },
      { name: 'D-2', value: 82 },
      { name: 'Ontem', value: 85 },
      { name: 'Hoje', value: 81 },
    ],
    metrics: [
      { label: 'VIP', value: '184', tone: 'success' },
      { label: 'Fiel', value: '612' },
      { label: 'Em risco', value: '97', tone: 'warning' },
      { label: 'Perdido', value: '41', tone: 'danger' },
    ],
    decisionLevels: [
      ['Operacional', '2.341 clientes ativos, com 184 classificados como VIP.'],
      ['Analítico', 'Clientes em risco reduziram frequência e ticket.'],
      ['Preditivo', '97 clientes podem entrar em churn em 15 dias.'],
      ['Prescritivo', 'Criar lista de recompra priorizada por LTV.'],
    ],
  },
  {
    id: 'fleet',
    title: 'Inteligência de Frota',
    shortTitle: 'Frota',
    description: '',
    icon: 'truck',
    chart: 'line',
    chartData: moduleChart(73, 11),
    metrics: [
      { label: 'Veículos', value: '486' },
      { label: 'Trocas previstas', value: '68', tone: 'warning' },
      { label: 'Atrasadas', value: '11', tone: 'danger' },
      { label: 'Recorrência', value: '76%' },
    ],
    decisionLevels: [
      ['Operacional', '68 veículos devem retornar para troca de óleo.'],
      ['Analítico', 'Atrasos aparecem em clientes com maior quilometragem mensal.'],
      ['Preditivo', '11 veículos entram em atraso crítico na próxima semana.'],
      ['Prescritivo', 'Agendar contato automático com clientes de frota prioritários.'],
    ],
  },
  {
    id: 'finance',
    title: 'Inteligência Financeira',
    shortTitle: 'Financeira',
    description: '',
    icon: 'landmark',
    chart: 'line',
    chartData: moduleChart(82, 10),
    metrics: [
      { label: 'EBITDA', value: '18,4%', tone: 'success' },
      { label: 'Inadimplência', value: '3,1%' },
      { label: 'Margem', value: '14,5%' },
      { label: 'Caixa', value: 'R$ 1,23M' },
    ],
    decisionLevels: [
      ['Operacional', 'Fluxo consolidado em R$ 1,23M.'],
      ['Analítico', 'Margem sofre com compras emergenciais e atraso de recebíveis.'],
      ['Preditivo', 'Caixa pode ficar pressionado em 3 dias.'],
      ['Prescritivo', 'Priorizar cobrança de clientes com maior exposição.'],
    ],
  },
  {
    id: 'purchases',
    title: 'Inteligência de Compras',
    shortTitle: 'Compras',
    description: '',
    icon: 'truck',
    chart: 'bar',
    chartData: [{ name: 'Prazo', value: 82 }, { name: 'Qual.', value: 91 }, { name: 'Custo', value: 76 }, { name: 'Atraso', value: 64 }],
    metrics: [
      { label: 'Pedidos', value: '89' },
      { label: 'Atrasados', value: '4', tone: 'danger' },
      { label: 'Score médio', value: '81%' },
      { label: 'Pendente', value: 'R$ 342K' },
    ],
    decisionLevels: [
      ['Operacional', '12 compras aguardam aprovação e 4 estão atrasadas.'],
      ['Analítico', 'Atrasos se concentram em fornecedor de maior volume.'],
      ['Preditivo', 'Risco de desabastecimento em 5 dias para dois SKUs.'],
      ['Prescritivo', 'Aprovar compra crítica e renegociar SLA do fornecedor.'],
    ],
  },
  {
    id: 'employees',
    title: 'Inteligência de Funcionários',
    shortTitle: 'Funcionários',
    description: '',
    icon: 'users',
    chart: 'area',
    chartData: moduleChart(88, 7),
    metrics: [
      { label: 'Produtividade', value: '88%', tone: 'success' },
      { label: 'Absenteísmo', value: '2,4%' },
      { label: 'Metas batidas', value: '74%' },
      { label: 'Treinamentos', value: '12' },
    ],
    decisionLevels: [
      ['Operacional', '74% dos colaboradores bateram metas da semana.'],
      ['Analítico', 'Quedas aparecem em unidades com maior fila de atendimento.'],
      ['Preditivo', 'Risco de sobrecarga no fechamento do mês.'],
      ['Prescritivo', 'Redistribuir escala e antecipar treinamento de atendimento.'],
    ],
  },
  {
    id: 'logistics',
    title: 'Inteligência Logística',
    shortTitle: 'Logística',
    description: '',
    icon: 'truck',
    chart: 'bar',
    chartData: [{ name: 'Receb.', value: 6 }, { name: 'Sep.', value: 11 }, { name: 'Exp.', value: 8 }, { name: 'Entr.', value: 5 }],
    metrics: [
      { label: 'Entregas', value: '5' },
      { label: 'Atrasos', value: '1', tone: 'warning' },
      { label: 'Custo/entrega', value: 'R$ 42' },
      { label: 'SLA', value: '93%', tone: 'success' },
    ],
    decisionLevels: [
      ['Operacional', 'Há 5 entregas ativas e 1 atraso em rota.'],
      ['Analítico', 'Atraso decorre de separação tardia e janela curta.'],
      ['Preditivo', 'Duas rotas podem perder SLA até o fim do dia.'],
      ['Prescritivo', 'Reordenar expedição e priorizar cliente de maior valor.'],
    ],
  },
  {
    id: 'geographic',
    title: 'Inteligência Geográfica',
    shortTitle: 'Geográfica',
    description: '',
    icon: 'map-pin',
    chart: 'bar',
    chartData: [{ name: 'MA', value: 78 }, { name: 'PA', value: 22 }, { name: 'Sul MA', value: 41 }, { name: 'Norte MA', value: 36 }],
    metrics: [
      { label: 'Regiões', value: '4' },
      { label: 'Hotspots', value: '7' },
      { label: 'Cobertura', value: '82%' },
      { label: 'Potencial', value: '+18%' },
    ],
    decisionLevels: [
      ['Operacional', 'Maranhão concentra a maior parte da demanda.'],
      ['Analítico', 'Regiões com frota pesada compram mais linha diesel.'],
      ['Preditivo', 'Sul do MA tende a crescer 18% no próximo ciclo.'],
      ['Prescritivo', 'Direcionar campanha e estoque para rotas de maior potencial.'],
    ],
  },
  {
    id: 'territorial',
    title: 'Radar Regional',
    shortTitle: 'Regional',
    description: '',
    icon: 'map-pin',
    chart: 'bar',
    chartData: [
      { name: 'Sul MA', value: 88 },
      { name: 'Norte MA', value: 74 },
      { name: 'PA', value: 58 },
      { name: 'Centro', value: 82 },
    ],
    metrics: [
      { label: 'Potencial', value: '+18%', tone: 'success' },
      { label: 'ROAS regional', value: '4,8x', tone: 'success' },
      { label: 'Cobertura', value: '72%', tone: 'warning' },
      { label: 'Ação', value: 'Reforçar Sul MA', tone: 'info' },
    ],
    decisionLevels: [
      ['Operacional', 'Sul do Maranhão combina maior potencial comercial com resposta forte de marketing.'],
      ['Analítico', 'A oportunidade depende de cobertura de estoque antes de ampliar campanha.'],
      ['Preditivo', 'Sem reforço de estoque, a conversão regional deve perder tração nos próximos dias.'],
      ['Prescritivo', 'Aumentar verba regional apenas junto com transferência ou compra de SKUs classe A.'],
    ],
  },
  {
    id: 'marketing',
    title: 'Inteligência de Marketing',
    shortTitle: 'Marketing',
    description: '',
    icon: 'sparkles',
    chart: 'line',
    chartData: moduleChart(66, 8),
    metrics: [
      { label: 'CAC', value: 'R$ 84' },
      { label: 'ROAS', value: '4,2x', tone: 'success' },
      { label: 'Leads', value: '312' },
      { label: 'ROI', value: '27%' },
    ],
    decisionLevels: [
      ['Operacional', 'Campanhas geraram 312 leads no período.'],
      ['Analítico', 'Origem orgânica converte melhor que mídia paga.'],
      ['Preditivo', 'ROAS tende a cair se CAC subir acima de R$ 100.'],
      ['Prescritivo', 'Realocar verba para regiões com maior conversão.'],
    ],
  },
  {
    id: 'predictive',
    title: 'Inteligência Preditiva',
    shortTitle: 'Preditiva',
    description: '',
    icon: 'brain-circuit',
    chart: 'area',
    chartData: moduleChart(71, 14),
    metrics: [
      { label: 'Ruptura', value: '3 dias', tone: 'danger' },
      { label: 'Churn', value: '97 clientes', tone: 'warning' },
      { label: 'Meta risco', value: '2 lojas' },
      { label: 'Atraso compra', value: '5 dias' },
    ],
    decisionLevels: [
      ['Operacional', 'Há riscos ativos em estoque, meta, compra e churn.'],
      ['Analítico', 'Os riscos se conectam por demanda acima do estoque disponível.'],
      ['Preditivo', 'Ruptura de SKU classe A pode ocorrer em 3 dias.'],
      ['Prescritivo', 'Acionar compra, transferência e recuperação de carteira em paralelo.'],
    ],
  },
  {
    id: 'prescriptive',
    title: 'Inteligência Prescritiva',
    shortTitle: 'Prescritiva',
    description: '',
    icon: 'check-circle',
    chart: 'bar',
    chartData: [
      { name: 'Compra', value: 82 },
      { name: 'Cobrança', value: 68 },
      { name: 'Estoque', value: 74 },
      { name: 'Margem', value: 57 },
    ],
    metrics: [
      { label: 'Ações abertas', value: '9' },
      { label: 'Impacto estimado', value: 'R$ 184K' },
      { label: 'Prioridade alta', value: '3', tone: 'danger' },
      { label: 'SLA ação', value: '86%' },
    ],
    decisionLevels: [
      ['Operacional', '9 ações recomendadas aguardam dono/responsável.'],
      ['Analítico', 'Maior impacto vem de compra, cobrança e estoque.'],
      ['Preditivo', 'Sem execução, impacto negativo pode chegar a R$ 184K.'],
      ['Prescritivo', 'Abrir tarefas por dono, prazo e impacto financeiro.'],
    ],
  },
  {
    id: 'regulatory',
    title: 'Inteligência Regulatória e Tributária',
    shortTitle: 'Regulatória',
    description: '',
    icon: 'file-text',
    chart: 'bar',
    chartData: [{ name: 'Coleta', value: 96 }, { name: 'Class.', value: 89 }, { name: 'Impacto', value: 83 }, { name: 'Ação', value: 78 }],
    metrics: [
      { label: 'Compliance', value: '89%' },
      { label: 'Eventos', value: '3', tone: 'warning' },
      { label: 'NF-e pend.', value: '7' },
      { label: 'Rejeições', value: '2', tone: 'danger' },
    ],
    decisionLevels: [
      ['Operacional', '3 eventos fiscais exigem revisão de NCM/CFOP.'],
      ['Analítico', 'Pendências concentram-se em tributação interestadual.'],
      ['Preditivo', 'Rejeições podem atrasar faturamento de duas unidades.'],
      ['Prescritivo', 'Abrir tarefa fiscal e revisar parametrização por UF.'],
    ],
  },
  {
    id: 'strategic',
    title: 'Inteligência Estratégica',
    shortTitle: 'Estratégica',
    description: 'Camada superior cruzando módulos para expansão, capital de giro e rentabilidade.',
    icon: 'brain-circuit',
    chart: 'line',
    chartData: moduleChart(84, 6),
    metrics: [
      { label: 'Rentabilidade', value: '14,5%' },
      { label: 'Capital giro', value: 'R$ 1,2M' },
      { label: 'Expansão', value: '2 regiões' },
      { label: 'Risco geral', value: 'Médio', tone: 'warning' },
    ],
    decisionLevels: [
      ['Operacional', 'Comercial, estoque, financeiro e fiscal estão conectados no painel.'],
      ['Analítico', 'Margem e capital de giro dependem de compra e cobrança.'],
      ['Preditivo', 'Expansão exige cobertura maior nos SKUs classe A.'],
      ['Prescritivo', 'Priorizar ações que preservem margem antes de ampliar estoque.'],
    ],
  },
]
