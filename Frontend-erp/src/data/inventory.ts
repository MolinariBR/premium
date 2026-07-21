export type InventoryHealth = 'ok' | 'baixo' | 'excesso' | 'divergente' | 'parado' | 'ruptura'
export type InventoryOccurrenceType = 'avaria' | 'perda' | 'sobra' | 'divergencia' | 'validade' | 'reserva'
export type InventoryOccurrenceSeverity = 'alta' | 'media' | 'baixa'
export type InventoryStepStatus = 'done' | 'active' | 'pending'
export type InventoryShelfLifeStatus = 'ok' | 'vencendo' | 'vencido' | 'sem-validade' | 'bloqueado'
export type InventoryCostTrend = 'subiu' | 'caiu' | 'estavel'

export interface InventoryItem {
  id: string
  sku: string
  product: string
  category: string
  unit: string
  address: string
  erpStock: number
  wmsStock: number
  reserved: number
  minStock: number
  maxStock: number
  averageCost: number
  purchasePrice: number
  previousAverageCost: number
  replacementCost: number
  salePrice: number
  targetMargin: number
  occurrenceImpact: number
  sellableQty: number
  lot: string
  manufacturedAt: string
  expiresAt: string
  daysToExpire: number | null
  shelfLifeStatus: InventoryShelfLifeStatus
  costTrend: InventoryCostTrend
  priceImpactReason: string
  turnover: number
  coverageDays: number
  lastMove: string
  daysWithoutSale: number
  accuracy: number
  health: InventoryHealth
  recommendation: string
}

export interface InventoryCountLine {
  id: string
  sku: string
  product: string
  address: string
  systemQty: number
  firstCount: number | null
  secondCount: number | null
  averageCost: number
}

export interface InventoryOccurrence {
  id: string
  type: InventoryOccurrenceType
  severity: InventoryOccurrenceSeverity
  product: string
  unit: string
  address: string
  quantity: number
  valueImpact: number
  openedAt: string
  owner: string
  status: string
  action: string
}

export interface InventoryReport {
  id: string
  title: string
  description: string
  period: string
  owner: string
  status: string
}

export interface InventoryBlockRecord {
  id: string
  product: string
  unit: string
  contract: string
  quantity: number
  reason: string
  status: 'bloqueado' | 'liberado' | 'analise'
}

export interface InventoryStep {
  id: string
  label: string
  description: string
  status: InventoryStepStatus
}

export const inventoryItems: InventoryItem[] = [
  {
    id: 'INV-001',
    sku: 'OL-5W30-1L',
    product: 'Óleo Premium 5W30 Sintético 1L',
    category: 'Lubrificantes',
    unit: 'Imperatriz',
    address: 'A-01-01',
    erpStock: 184,
    wmsStock: 184,
    reserved: 18,
    minStock: 80,
    maxStock: 240,
    averageCost: 38.7,
    purchasePrice: 36.9,
    previousAverageCost: 37.8,
    replacementCost: 41.2,
    salePrice: 69.9,
    targetMargin: 35,
    occurrenceImpact: 0,
    sellableQty: 166,
    lot: 'L2507-5W30',
    manufacturedAt: '01/07/2025',
    expiresAt: '12/2028',
    daysToExpire: 901,
    shelfLifeStatus: 'ok',
    costTrend: 'subiu',
    priceImpactReason: 'Reposição subiu 6,5%; manter venda atual, mas revisar preço na próxima compra.',
    turnover: 4.8,
    coverageDays: 24,
    lastMove: '14/07/2026',
    daysWithoutSale: 1,
    accuracy: 100,
    health: 'ok',
    recommendation: 'Manter reposição automática pelo consumo médio.',
  },
  {
    id: 'INV-002',
    sku: 'OL-15W40-20L',
    product: 'Óleo Premium 15W40 Diesel 20L',
    category: 'Lubrificantes',
    unit: 'Imperatriz',
    address: 'D-02-04',
    erpStock: 42,
    wmsStock: 34,
    reserved: 6,
    minStock: 42,
    maxStock: 80,
    averageCost: 312.5,
    purchasePrice: 305,
    previousAverageCost: 298,
    replacementCost: 329,
    salePrice: 549,
    targetMargin: 34,
    occurrenceImpact: 2500,
    sellableQty: 28,
    lot: 'L2506-D20',
    manufacturedAt: '18/06/2025',
    expiresAt: '10/2028',
    daysToExpire: 839,
    shelfLifeStatus: 'ok',
    costTrend: 'subiu',
    priceImpactReason: 'Divergência de 8 unidades pressiona custo ajustado até a segunda contagem.',
    turnover: 3.9,
    coverageDays: 8,
    lastMove: '14/07/2026',
    daysWithoutSale: 0,
    accuracy: 81,
    health: 'divergente',
    recommendation: 'Recontar endereço D-02-04 antes de liberar compra emergencial.',
  },
  {
    id: 'INV-003',
    sku: 'FH-68-20L',
    product: 'Fluido Hidráulico 68 Balde 20L',
    category: 'Frotas',
    unit: 'Imperatriz',
    address: 'D-03-01',
    erpStock: 4,
    wmsStock: 0,
    reserved: 0,
    minStock: 18,
    maxStock: 60,
    averageCost: 286,
    purchasePrice: 279,
    previousAverageCost: 281,
    replacementCost: 318,
    salePrice: 449,
    targetMargin: 33,
    occurrenceImpact: 1144,
    sellableQty: 1,
    lot: 'Sem lote ativo',
    manufacturedAt: '—',
    expiresAt: '—',
    daysToExpire: null,
    shelfLifeStatus: 'bloqueado',
    costTrend: 'subiu',
    priceImpactReason: 'Ruptura e perda em análise; preço estimado fica travado até entrada física.',
    turnover: 2.7,
    coverageDays: 0,
    lastMove: '13/07/2026',
    daysWithoutSale: 2,
    accuracy: 0,
    health: 'ruptura',
    recommendation: 'Abrir compra imediata com fornecedor de menor lead time.',
  },
  {
    id: 'INV-004',
    sku: 'FT-PSL55',
    product: 'Filtro de Óleo Tecfil PSL55',
    category: 'Filtros',
    unit: 'São Luís',
    address: 'F-02-03',
    erpStock: 96,
    wmsStock: 92,
    reserved: 32,
    minStock: 45,
    maxStock: 140,
    averageCost: 18.4,
    purchasePrice: 17.6,
    previousAverageCost: 18.1,
    replacementCost: 19.2,
    salePrice: 34.9,
    targetMargin: 38,
    occurrenceImpact: 120,
    sellableQty: 60,
    lot: 'F2507-PSL',
    manufacturedAt: '05/07/2025',
    expiresAt: 'Sem validade',
    daysToExpire: null,
    shelfLifeStatus: 'sem-validade',
    costTrend: 'estavel',
    priceImpactReason: 'Reserva alta reduz disponibilidade; margem segue saudável após rateio.',
    turnover: 5.2,
    coverageDays: 18,
    lastMove: '14/07/2026',
    daysWithoutSale: 1,
    accuracy: 96,
    health: 'ok',
    recommendation: 'Saldo saudável; acompanhar reserva alta por vendas abertas.',
  },
  {
    id: 'INV-005',
    sku: 'AD-RAD-1L',
    product: 'Aditivo Radiador Concentrado 1L',
    category: 'Químicos',
    unit: 'Belém',
    address: 'Q-01-04',
    erpStock: 52,
    wmsStock: 48,
    reserved: 0,
    minStock: 30,
    maxStock: 90,
    averageCost: 21.6,
    purchasePrice: 20.2,
    previousAverageCost: 20.9,
    replacementCost: 22.4,
    salePrice: 39.9,
    targetMargin: 36,
    occurrenceImpact: 388.8,
    sellableQty: 30,
    lot: 'Q2505-RAD',
    manufacturedAt: '10/05/2025',
    expiresAt: '05/2027',
    daysToExpire: 295,
    shelfLifeStatus: 'vencendo',
    costTrend: 'subiu',
    priceImpactReason: 'Validade curta e baixo giro pedem campanha antes de nova compra.',
    turnover: 0.9,
    coverageDays: 92,
    lastMove: '29/06/2026',
    daysWithoutSale: 15,
    accuracy: 92,
    health: 'parado',
    recommendation: 'Incluir em campanha regional antes de nova compra.',
  },
  {
    id: 'INV-006',
    sku: 'GR-AZ-1KG',
    product: 'Graxa Azul Alta Temperatura 1kg',
    category: 'Graxas',
    unit: 'Santarém',
    address: 'P-04-02',
    erpStock: 210,
    wmsStock: 210,
    reserved: 24,
    minStock: 60,
    maxStock: 160,
    averageCost: 31.9,
    purchasePrice: 29.7,
    previousAverageCost: 32.4,
    replacementCost: 33.5,
    salePrice: 58.9,
    targetMargin: 35,
    occurrenceImpact: 0,
    sellableQty: 186,
    lot: 'G2507-AZ',
    manufacturedAt: '22/07/2025',
    expiresAt: '07/2029',
    daysToExpire: 1113,
    shelfLifeStatus: 'ok',
    costTrend: 'caiu',
    priceImpactReason: 'Excesso está prendendo capital; transferência preserva margem melhor que desconto amplo.',
    turnover: 1.1,
    coverageDays: 118,
    lastMove: '08/07/2026',
    daysWithoutSale: 6,
    accuracy: 100,
    health: 'excesso',
    recommendation: 'Transferir excedente para unidades com giro em diesel e frotas.',
  },
  {
    id: 'INV-007',
    sku: 'OL-0W20-1L',
    product: 'Óleo Premium 0W20 1L',
    category: 'Lubrificantes',
    unit: 'São Luís',
    address: 'A-02-01',
    erpStock: 36,
    wmsStock: 22,
    reserved: 5,
    minStock: 36,
    maxStock: 90,
    averageCost: 42.1,
    purchasePrice: 41.8,
    previousAverageCost: 39.4,
    replacementCost: 45.5,
    salePrice: 69.9,
    targetMargin: 35,
    occurrenceImpact: 820,
    sellableQty: 17,
    lot: 'L2504-0W20',
    manufacturedAt: '28/04/2025',
    expiresAt: '04/2028',
    daysToExpire: 657,
    shelfLifeStatus: 'ok',
    costTrend: 'subiu',
    priceImpactReason: 'Saída sem baixa derruba margem ajustada; auditar antes de conceder desconto.',
    turnover: 4.1,
    coverageDays: 7,
    lastMove: '14/07/2026',
    daysWithoutSale: 0,
    accuracy: 61,
    health: 'baixo',
    recommendation: 'Repor e auditar saída sem baixa entre ERP e WMS.',
  },
  {
    id: 'INV-008',
    sku: 'PN-18565R15',
    product: 'Pneu 185/65 R15',
    category: 'Pneus',
    unit: 'Pinheiro',
    address: 'PN-02-01',
    erpStock: 9,
    wmsStock: 9,
    reserved: 2,
    minStock: 10,
    maxStock: 36,
    averageCost: 248,
    purchasePrice: 238,
    previousAverageCost: 244,
    replacementCost: 255,
    salePrice: 389,
    targetMargin: 32,
    occurrenceImpact: 0,
    sellableQty: 7,
    lot: 'PN2506-18565',
    manufacturedAt: '02/06/2025',
    expiresAt: 'Sem validade',
    daysToExpire: null,
    shelfLifeStatus: 'sem-validade',
    costTrend: 'subiu',
    priceImpactReason: 'Reposição acima do custo médio; próxima compra deve atualizar preço mínimo.',
    turnover: 1.6,
    coverageDays: 12,
    lastMove: '13/07/2026',
    daysWithoutSale: 1,
    accuracy: 100,
    health: 'baixo',
    recommendation: 'Comprar mínimo de reposição ou transferir de unidade com excesso.',
  },
]

export const inventoryCountLines: InventoryCountLine[] = [
  { id: 'CNT-001', sku: 'OL-15W40-20L', product: 'Óleo Premium 15W40 Diesel 20L', address: 'D-02-04', systemQty: 42, firstCount: 34, secondCount: null, averageCost: 312.5 },
  { id: 'CNT-002', sku: 'FH-68-20L', product: 'Fluido Hidráulico 68 Balde 20L', address: 'D-03-01', systemQty: 4, firstCount: 0, secondCount: null, averageCost: 286 },
  { id: 'CNT-003', sku: 'OL-0W20-1L', product: 'Óleo Premium 0W20 1L', address: 'A-02-01', systemQty: 36, firstCount: 22, secondCount: 22, averageCost: 42.1 },
  { id: 'CNT-004', sku: 'AD-RAD-1L', product: 'Aditivo Radiador Concentrado 1L', address: 'Q-01-04', systemQty: 52, firstCount: 48, secondCount: 48, averageCost: 21.6 },
  { id: 'CNT-005', sku: 'FT-PSL55', product: 'Filtro de Óleo Tecfil PSL55', address: 'F-02-03', systemQty: 96, firstCount: 92, secondCount: null, averageCost: 18.4 },
]

export const inventoryOccurrences: InventoryOccurrence[] = [
  { id: 'OCC-1042', type: 'divergencia', severity: 'alta', product: 'Óleo Premium 15W40 Diesel 20L', unit: 'Imperatriz', address: 'D-02-04', quantity: -8, valueImpact: 2500, openedAt: '14/07/2026 09:18', owner: 'Ricardo Barbosa', status: '2ª contagem pendente', action: 'Recontar antes de gerar ajuste fiscal.' },
  { id: 'OCC-1043', type: 'perda', severity: 'alta', product: 'Fluido Hidráulico 68 Balde 20L', unit: 'Imperatriz', address: 'D-03-01', quantity: -4, valueImpact: 1144, openedAt: '14/07/2026 10:06', owner: 'Compras', status: 'Ajuste em análise', action: 'Verificar recebimento e saída sem baixa.' },
  { id: 'OCC-1044', type: 'validade', severity: 'media', product: 'Aditivo Radiador Concentrado 1L', unit: 'Belém', address: 'Q-01-04', quantity: 18, valueImpact: 388.8, openedAt: '13/07/2026 15:40', owner: 'Estoque', status: 'Campanha sugerida', action: 'Priorizar venda por validade e baixo giro.' },
  { id: 'OCC-1045', type: 'reserva', severity: 'media', product: 'Filtro de Óleo Tecfil PSL55', unit: 'São Luís', address: 'F-02-03', quantity: 32, valueImpact: 588.8, openedAt: '14/07/2026 11:12', owner: 'Vendas', status: 'Reserva duplicada possível', action: 'Conferir vendas em aberto antes de nova separação.' },
]

export const inventoryReports: InventoryReport[] = [
  { id: 'REP-001', title: 'Registro de Inventário - Bloco H', description: 'Posição fiscal com custo médio e fechamento por unidade.', period: 'Julho/2026', owner: 'Fiscal', status: 'Pronto para conferência' },
  { id: 'REP-002', title: 'Kardex analítico', description: 'Movimentação por produto, TOP, lote e usuário.', period: 'Últimos 30 dias', owner: 'Inventário', status: 'Atualizado hoje' },
  { id: 'REP-003', title: 'Conciliação ERP x WMS', description: 'Comparativo entre saldo lógico e físico endereçado.', period: 'Tempo real', owner: 'Estoque', status: '5 divergências ativas' },
  { id: 'REP-004', title: 'Perdas e avarias', description: 'Impacto financeiro por causa, setor e responsável.', period: 'Julho/2026', owner: 'Controladoria', status: 'R$ 4,6 mil em impacto' },
  { id: 'REP-005', title: 'Posição estoque fiscal armazenado', description: 'Saldo fiscal por empresa, parceiro, produto e contrato.', period: 'Saldo até 14/07/2026', owner: 'Fiscal', status: 'Disponível em grade' },
]

export const inventoryBlockRecords: InventoryBlockRecord[] = [
  { id: 'BLQ-221', product: 'Aditivo Radiador Concentrado 1L', unit: 'Belém', contract: 'CTR-QUIM-2026', quantity: 18, reason: 'Validade curta para venda regular', status: 'analise' },
  { id: 'BLQ-222', product: 'Pneus 185/65 R15', unit: 'Pinheiro', contract: 'CTR-PNEU-2026', quantity: 2, reason: 'Reserva comercial vinculada', status: 'bloqueado' },
  { id: 'BLQ-223', product: 'Filtro de Óleo Tecfil PSL55', unit: 'São Luís', contract: 'CTR-FILT-2026', quantity: 12, reason: 'Reserva duplicada em validação', status: 'analise' },
]

export const inventorySteps: InventoryStep[] = [
  { id: 'snapshot', label: 'Cópia', description: 'Base de estoque congelada em 14/07/2026 08:00.', status: 'done' },
  { id: 'count', label: 'Contagem', description: 'Contagem física em andamento com segunda contagem para divergências.', status: 'active' },
  { id: 'adjustment', label: 'Ajustes', description: 'Aguardando validação das divergências críticas.', status: 'pending' },
  { id: 'fiscal', label: 'Registro fiscal', description: 'Será liberado após confirmação dos ajustes.', status: 'pending' },
]

export function formatInventoryCurrency(value: number) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 2,
  }).format(value)
}
