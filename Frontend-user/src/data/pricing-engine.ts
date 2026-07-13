export type CompanyTaxRegime = 'simples' | 'presumido' | 'real'
export type PricingRuleScope = 'global' | 'categoria' | 'marca' | 'produto' | 'servico'
export type PricingRuleStatus = 'ativa' | 'rascunho' | 'revisao' | 'arquivada'

export type CostComponent = {
  id: string
  type: 'direto' | 'indireto'
  name: string
  calcMethod: 'valor_fixo' | 'percentual_custo' | 'rateio'
  value: number
  rateioBase?: {
    totalIndirectCost: number
    totalUnits: number
  }
  appliesTo: 'produto' | 'servico' | 'ambos'
}

export type TaxComponent = {
  id: string
  name: string
  calculationMode: 'por_dentro' | 'por_fora'
  regimeRestriction: CompanyTaxRegime[]
  rateHistory: {
    rate: number
    validFrom: string
    validUntil?: string
    source?: string
  }[]
  active: boolean
}

export type CommissionComponent = {
  id: string
  name: string
  basis: 'preco_final' | 'margem' | 'lucro_excedente' | 'faturamento_categoria'
  rateHistory: { rate: number; validFrom: string; validUntil?: string }[]
  tieredBy?: 'desconto' | 'volume' | 'meta'
  role: 'vendedor' | 'supervisor' | 'gerente' | 'representante' | 'empresa'
}

export type FlexComponent = {
  id: string
  name: string
  companyPercent: number
  sellerPercent: number
  expirationDays: number
}

export type ApprovalComponent = {
  id: string
  name: string
  triggerType: 'desconto_acima_de' | 'margem_abaixo_de'
  threshold: number
  approverRole: string
}

export type PricingRule = {
  id: string
  name: string
  description?: string
  scope: PricingRuleScope
  targetLabel: string
  priority: number
  condition?: string
  companyTaxRegime: CompanyTaxRegime
  costComponentIds: string[]
  taxComponentIds: string[]
  commissionComponentIds: string[]
  flexComponentId?: string
  approvalComponentIds: string[]
  targetMargin?: number
  fallback: 'bloquear' | 'usar_regra_pai' | 'exigir_aprovacao'
  status: PricingRuleStatus
  updatedAt: string
}

export type CommercialPolicy = {
  id: string
  name: string
  description: string
  status: 'ativa' | 'rascunho' | 'pendente' | 'arquivada'
  ruleIds: string[]
  priceTableIds: string[]
  scope: string
  approvalRequired: boolean
  validFrom: string
  validUntil?: string
  owner: string
}

export type PriceTable = {
  id: string
  name: string
  channel: string
  publishedPrices: {
    productId: string
    calculatedPrice: number
    sourceRuleId: string
    calculatedAt: string
  }[]
  status: 'ativa' | 'revisao' | 'expirada'
}

export type Product = {
  id: string
  type: 'produto' | 'servico'
  name: string
  code: string
  sku: string
  category: string
  brand: string
  supplier: string
  stock?: number
  ean?: string
  ncm: string
  cfop?: string
  cst?: string
  cost: {
    value: number
    source: 'manual' | 'xml_import'
    sourceDocumentId?: string
    importedAt?: string
  }
  pricingRuleId: string | null
  policyId?: string
  updatedAt: string
}

export type SupplierProductCode = {
  supplierId: string
  supplierCode: string
  productId: string
}

export type XmlImportItem = {
  id: string
  supplierCode?: string
  name: string
  ean?: string
  ncm: string
  cfop?: string
  cst?: string
  costValue: number
  sourceDocumentId?: string
  matchedProductId?: string
}

export type PricingComponents = {
  costs: CostComponent[]
  taxes: TaxComponent[]
  commissions: CommissionComponent[]
  flex: FlexComponent[]
  approvals: ApprovalComponent[]
}

export const pricingTabs = [
  { id: 'custos', label: 'Custos' },
  { id: 'impostos', label: 'Impostos' },
  { id: 'comissoes', label: 'Comissões' },
  { id: 'flex', label: 'Crédito Flex' },
  { id: 'precificacao', label: 'Regras' },
  { id: 'politicas', label: 'Políticas' },
  { id: 'tabelas', label: 'Tabelas' },
  { id: 'simulador', label: 'Simulador' },
  { id: 'historico', label: 'Histórico' },
  { id: 'configuracoes', label: 'Configurações' },
]

export const initialPricingComponents: PricingComponents = {
  costs: [
    { id: 'cost-compra', type: 'direto', name: 'Custo de compra', calcMethod: 'valor_fixo', value: 0, appliesTo: 'produto' },
    { id: 'cost-frete', type: 'direto', name: 'Frete de entrada', calcMethod: 'percentual_custo', value: 4.5, appliesTo: 'produto' },
    { id: 'cost-operacional-oficina', type: 'direto', name: 'Custo operacional oficina', calcMethod: 'valor_fixo', value: 42, appliesTo: 'servico' },
    {
      id: 'cost-rateio-admin',
      type: 'indireto',
      name: 'Rateio administrativo',
      calcMethod: 'rateio',
      value: 6,
      rateioBase: { totalIndirectCost: 18000, totalUnits: 3000 },
      appliesTo: 'ambos',
    },
  ],
  taxes: [
    {
      id: 'tax-icms',
      name: 'ICMS',
      calculationMode: 'por_dentro',
      regimeRestriction: ['presumido', 'real'],
      rateHistory: [{ rate: 18, validFrom: '2026-01-01', source: 'Tabela fiscal interna 2026' }],
      active: true,
    },
    {
      id: 'tax-pis',
      name: 'PIS',
      calculationMode: 'por_dentro',
      regimeRestriction: ['presumido', 'real'],
      rateHistory: [{ rate: 1.65, validFrom: '2026-01-01', source: 'Tabela fiscal interna 2026' }],
      active: true,
    },
    {
      id: 'tax-cofins',
      name: 'COFINS',
      calculationMode: 'por_dentro',
      regimeRestriction: ['presumido', 'real'],
      rateHistory: [{ rate: 7.6, validFrom: '2026-01-01', source: 'Tabela fiscal interna 2026' }],
      active: true,
    },
    {
      id: 'tax-iss',
      name: 'ISS',
      calculationMode: 'por_fora',
      regimeRestriction: ['simples', 'presumido', 'real'],
      rateHistory: [{ rate: 3, validFrom: '2026-01-01', source: 'Tabela municipal interna 2026' }],
      active: true,
    },
    {
      id: 'tax-ibs',
      name: 'IBS',
      calculationMode: 'por_fora',
      regimeRestriction: ['presumido', 'real'],
      rateHistory: [{ rate: 0.1, validFrom: '2026-01-01', source: 'LC 214/2025 - transição' }],
      active: true,
    },
    {
      id: 'tax-cbs',
      name: 'CBS',
      calculationMode: 'por_fora',
      regimeRestriction: ['presumido', 'real'],
      rateHistory: [{ rate: 0.9, validFrom: '2026-01-01', source: 'LC 214/2025 - transição' }],
      active: true,
    },
  ],
  commissions: [
    { id: 'comm-vendedor', name: 'Comissão vendedor', basis: 'preco_final', role: 'vendedor', rateHistory: [{ rate: 2.8, validFrom: '2026-01-01' }] },
    { id: 'comm-empresa', name: 'Comissão empresa', basis: 'lucro_excedente', role: 'empresa', rateHistory: [{ rate: 4.5, validFrom: '2026-01-01' }] },
    { id: 'comm-supervisor', name: 'Comissão supervisor', basis: 'margem', role: 'supervisor', tieredBy: 'meta', rateHistory: [{ rate: 1.1, validFrom: '2026-01-01' }] },
  ],
  flex: [
    { id: 'flex-varejo', name: 'Flex varejo', companyPercent: 4.5, sellerPercent: 2.8, expirationDays: 90 },
    { id: 'flex-atacado', name: 'Flex atacado', companyPercent: 3, sellerPercent: 1.6, expirationDays: 60 },
  ],
  approvals: [
    { id: 'approval-margem', name: 'Margem abaixo do mínimo', triggerType: 'margem_abaixo_de', threshold: 24, approverRole: 'Gerente comercial' },
    { id: 'approval-desconto', name: 'Desconto acima do limite', triggerType: 'desconto_acima_de', threshold: 8, approverRole: 'Supervisor' },
  ],
}

export const initialPricingRules: PricingRule[] = [
  {
    id: 'rule-varejo-lubrificantes',
    name: 'Varejo Lubrificantes',
    description: 'Regra de venda varejo para lubrificantes.',
    scope: 'categoria',
    targetLabel: 'Lubrificantes',
    priority: 80,
    condition: 'Categoria = Lubrificantes',
    companyTaxRegime: 'presumido',
    costComponentIds: ['cost-compra', 'cost-frete', 'cost-rateio-admin'],
    taxComponentIds: ['tax-icms', 'tax-pis', 'tax-cofins', 'tax-ibs', 'tax-cbs'],
    commissionComponentIds: ['comm-vendedor', 'comm-empresa'],
    flexComponentId: 'flex-varejo',
    approvalComponentIds: ['approval-margem', 'approval-desconto'],
    targetMargin: 31,
    fallback: 'exigir_aprovacao',
    status: 'ativa',
    updatedAt: '2026-07-11T08:42:00.000Z',
  },
  {
    id: 'rule-oficina-servicos',
    name: 'Oficina Serviços',
    description: 'Regra para serviços executados em oficina.',
    scope: 'servico',
    targetLabel: 'Serviços de oficina',
    priority: 70,
    companyTaxRegime: 'simples',
    costComponentIds: ['cost-operacional-oficina', 'cost-rateio-admin'],
    taxComponentIds: ['tax-iss'],
    commissionComponentIds: ['comm-vendedor', 'comm-supervisor'],
    approvalComponentIds: ['approval-margem'],
    targetMargin: 45,
    fallback: 'bloquear',
    status: 'ativa',
    updatedAt: '2026-07-11T07:58:00.000Z',
  },
  {
    id: 'rule-atacado-filtros',
    name: 'Atacado Filtros',
    description: 'Regra de distribuição para filtros e peças de giro.',
    scope: 'categoria',
    targetLabel: 'Filtros',
    priority: 60,
    companyTaxRegime: 'real',
    costComponentIds: ['cost-compra', 'cost-frete'],
    taxComponentIds: ['tax-icms', 'tax-pis', 'tax-cofins'],
    commissionComponentIds: ['comm-vendedor'],
    flexComponentId: 'flex-atacado',
    approvalComponentIds: ['approval-desconto'],
    targetMargin: 24,
    fallback: 'usar_regra_pai',
    status: 'ativa',
    updatedAt: '2026-07-10T17:20:00.000Z',
  },
]

export const initialPriceTables: PriceTable[] = [
  {
    id: 'table-varejo',
    name: 'Varejo',
    channel: 'Balcão',
    status: 'ativa',
    publishedPrices: [
      { productId: '1', calculatedPrice: 428, sourceRuleId: 'rule-varejo-lubrificantes', calculatedAt: '2026-07-11T08:42:00.000Z' },
      { productId: '4', calculatedPrice: 745, sourceRuleId: 'rule-varejo-lubrificantes', calculatedAt: '2026-07-11T09:10:00.000Z' },
    ],
  },
  {
    id: 'table-atacado',
    name: 'Atacado',
    channel: 'Distribuição',
    status: 'revisao',
    publishedPrices: [
      { productId: '2', calculatedPrice: 72, sourceRuleId: 'rule-atacado-filtros', calculatedAt: '2026-07-10T17:20:00.000Z' },
    ],
  },
  {
    id: 'table-oficina',
    name: 'Oficina',
    channel: 'Serviços',
    status: 'ativa',
    publishedPrices: [
      { productId: '5', calculatedPrice: 85, sourceRuleId: 'rule-oficina-servicos', calculatedAt: '2026-07-11T07:58:00.000Z' },
    ],
  },
]

export const initialCommercialPolicies: CommercialPolicy[] = [
  {
    id: 'policy-varejo-premium',
    name: 'Política Varejo Premium',
    description: 'Agrupa regras de venda varejo com governança comercial.',
    status: 'ativa',
    ruleIds: ['rule-varejo-lubrificantes'],
    priceTableIds: ['table-varejo'],
    scope: 'Categoria',
    approvalRequired: true,
    validFrom: '2026-01-01',
    owner: 'Comercial',
  },
  {
    id: 'policy-atacado-regional',
    name: 'Política Atacado Regional',
    description: 'Agrupa regras de atacado e distribuição.',
    status: 'ativa',
    ruleIds: ['rule-atacado-filtros'],
    priceTableIds: ['table-atacado'],
    scope: 'Marca/Categoria',
    approvalRequired: true,
    validFrom: '2026-01-01',
    owner: 'Atacado',
  },
  {
    id: 'policy-oficina',
    name: 'Política Oficina',
    description: 'Agrupa regras de serviços de oficina.',
    status: 'ativa',
    ruleIds: ['rule-oficina-servicos'],
    priceTableIds: ['table-oficina'],
    scope: 'Serviço',
    approvalRequired: false,
    validFrom: '2026-01-01',
    owner: 'Oficina',
  },
]

export const initialProducts: Product[] = [
  {
    id: '1',
    type: 'produto',
    name: 'Óleo Premium 5W30 Sintético',
    code: 'PRD-001284',
    sku: 'OIL-5W30-PREMIUM',
    category: 'Lubrificantes',
    brand: 'Premium Lub',
    supplier: 'Petrobras Lubrificantes',
    stock: 428,
    ean: '7890000000011',
    ncm: '27101932',
    cfop: '5102',
    cst: '00',
    cost: { value: 184, source: 'manual' },
    pricingRuleId: 'rule-varejo-lubrificantes',
    policyId: 'policy-varejo-premium',
    updatedAt: 'Hoje 08:42',
  },
  {
    id: '2',
    type: 'produto',
    name: 'Filtro Diesel Blindado',
    code: 'PRD-001311',
    sku: 'FLT-DIESEL-PSD',
    category: 'Filtros',
    brand: 'Tecfil',
    supplier: 'Tecfil Distribuição',
    stock: 34,
    ean: '7890000000028',
    ncm: '84212300',
    cfop: '5102',
    cst: '00',
    cost: { value: 31, source: 'manual' },
    pricingRuleId: 'rule-atacado-filtros',
    policyId: 'policy-atacado-regional',
    updatedAt: 'Ontem 17:20',
  },
  {
    id: '3',
    type: 'produto',
    name: 'Graxa EP2 Balde 20kg',
    code: 'PRD-001457',
    sku: 'GRX-EP2-20KG',
    category: 'Graxas',
    brand: 'Mobil',
    supplier: 'Mobil Comercial',
    stock: 8,
    ean: '7890000000035',
    ncm: '27101999',
    cost: { value: 287, source: 'manual' },
    pricingRuleId: null,
    updatedAt: '08/07/2026',
  },
  {
    id: '4',
    type: 'produto',
    name: 'Bateria Automotiva 60Ah',
    code: 'PRD-001590',
    sku: 'BAT-60AH-PREM',
    category: 'Baterias',
    brand: 'Moura',
    supplier: 'Moura Distribuidora',
    stock: 0,
    ean: '7890000000042',
    ncm: '85071010',
    cost: { value: 418, source: 'manual' },
    pricingRuleId: 'rule-varejo-lubrificantes',
    policyId: 'policy-varejo-premium',
    updatedAt: 'Hoje 09:10',
  },
  {
    id: '5',
    type: 'servico',
    name: 'Troca de Óleo Completa',
    code: 'SRV-000118',
    sku: 'SRV-TROCA-OLEO',
    category: 'Manutenção',
    brand: 'Premium Lub',
    supplier: 'Oficina interna',
    ncm: '00000000',
    cost: { value: 42, source: 'manual' },
    pricingRuleId: 'rule-oficina-servicos',
    policyId: 'policy-oficina',
    updatedAt: 'Hoje 07:58',
  },
  {
    id: '6',
    type: 'servico',
    name: 'Alinhamento e Balanceamento',
    code: 'SRV-000142',
    sku: 'SRV-ALIN-BAL',
    category: 'Serviços Técnicos',
    brand: 'Premium Pneus',
    supplier: 'Equipe técnica',
    ncm: '00000000',
    cost: { value: 56, source: 'manual' },
    pricingRuleId: 'rule-oficina-servicos',
    policyId: 'policy-oficina',
    updatedAt: '09/07/2026',
  },
]

export const initialSupplierProductCodes: SupplierProductCode[] = [
  { supplierId: 'Petrobras Lubrificantes', supplierCode: 'PET-5W30-1L', productId: '1' },
  { supplierId: 'Tecfil Distribuição', supplierCode: 'TECFIL-PSD', productId: '2' },
]

export const pricingEngineSettings = [
  { id: 'pricing-method', label: 'Método de cálculo', value: 'markup_divisor', scope: 'global' },
  { id: 'missing-rule-policy', label: 'Produto sem regra', value: 'bloquear_publicacao', scope: 'global' },
  { id: 'tax-effective-date', label: 'Data fiscal padrão', value: 'data_calculo', scope: 'global' },
]

export const pricingRuleScopeLabels: Record<PricingRuleScope, string> = {
  global: 'Global',
  categoria: 'Categoria',
  marca: 'Marca',
  produto: 'Produto',
  servico: 'Serviço',
}

export function formatPricingCurrency(value?: number) {
  if (value === undefined || Number.isNaN(value)) return 'Não calculado'

  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value)
}
