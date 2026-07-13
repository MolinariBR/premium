export type SalesStatus = 'faturada' | 'em_separacao' | 'pendente_financeiro' | 'cancelada'
export type TransactionType = 'entrada' | 'saida'
export type TransactionStatus = 'conciliada' | 'pendente' | 'atrasada' | 'agendada'
export type UserStatus = 'ativo' | 'ferias' | 'bloqueado' | 'convidado'

export type SaleRecord = {
  id: string
  customer: string
  customerDocument: string
  customerContact: string
  seller: string
  unit: string
  department: string
  status: SalesStatus
  issuedAt: string
  channel: 'Balcão' | 'Atacado' | 'Oficina' | 'E-commerce'
  total: number
  margin: number
  invoiceNumber?: string
  receiptId?: string
  items: number
  products: { name: string; sku: string; quantity: number; unitPrice: number; total: number }[]
  timeline: { label: string; description: string; time: string; status: 'success' | 'info' | 'warning' }[]
  notes: string[]
}

export type TransactionRecord = {
  id: string
  type: TransactionType
  description: string
  category: string
  account: string
  status: TransactionStatus
  dueDate: string
  paidAt?: string
  value: number
  relatedDocument?: string
  owner: string
  counterparty: string
  costCenter: string
  reconciliation: {
    bankReference?: string
    method: string
    matchedBy: string
  }
  timeline: { label: string; description: string; time: string; status: 'success' | 'info' | 'warning' }[]
}

export type UserRecord = {
  id: string
  name: string
  email: string
  role: string
  department: string
  unit: string
  status: UserStatus
  lastAccess: string
  permissions: string[]
  salesTotal?: number
  openTasks: number
  phone: string
  manager: string
  createdAt: string
  security: {
    mfa: boolean
    sessions: number
    lastIp: string
  }
  recentActivity: { label: string; description: string; time: string }[]
}

export const salesStatusLabels: Record<SalesStatus, string> = {
  faturada: 'Faturada',
  em_separacao: 'Em separação',
  pendente_financeiro: 'Pendente financeiro',
  cancelada: 'Cancelada',
}

export const transactionStatusLabels: Record<TransactionStatus, string> = {
  conciliada: 'Conciliada',
  pendente: 'Pendente',
  atrasada: 'Atrasada',
  agendada: 'Agendada',
}

export const userStatusLabels: Record<UserStatus, string> = {
  ativo: 'Ativo',
  ferias: 'Férias',
  bloqueado: 'Bloqueado',
  convidado: 'Convidado',
}

export const salesRecords: SaleRecord[] = [
  {
    id: 'VEN-2026-1042',
    customer: 'Auto Mecânica Central LTDA',
    customerDocument: '18.392.741/0001-23',
    customerContact: 'compras@mecanicacentral.com.br',
    seller: 'Carlos Silva',
    unit: 'Matriz',
    department: 'Vendas',
    status: 'faturada',
    issuedAt: '11/07/2026',
    channel: 'Balcão',
    total: 2982.6,
    margin: 28.4,
    invoiceNumber: '000123456',
    receiptId: 'REC-2026-0182',
    items: 5,
    products: [
      { name: 'Óleo Lubrificante 5W30 Sintético 1L', sku: 'OL050', quantity: 12, unitPrice: 69.9, total: 838.8 },
      { name: 'Filtro Diesel Blindado', sku: 'FLT-DIESEL-PSD', quantity: 10, unitPrice: 28.5, total: 285 },
      { name: 'Bateria Automotiva 60Ah', sku: 'BAT-60AH-PREM', quantity: 1, unitPrice: 745, total: 745 },
    ],
    timeline: [
      { label: 'Venda criada', description: 'Pedido registrado por Carlos Silva.', time: '11/07/2026 08:42', status: 'success' },
      { label: 'NF-e autorizada', description: 'Documento 000123456 autorizado pela SEFAZ.', time: '11/07/2026 08:49', status: 'success' },
      { label: 'Recibo parcial', description: 'Boleto REC-2026-0182 aguardando baixa completa.', time: '11/07/2026 09:10', status: 'warning' },
    ],
    notes: ['Cliente solicitou DANFE por e-mail.', 'Separação conferida por lote e validade.'],
  },
  {
    id: 'VEN-2026-1088',
    customer: 'Posto Trevo Diesel',
    customerDocument: '07.441.830/0001-18',
    customerContact: 'compras@postotrevo.com.br',
    seller: 'Carlos Silva',
    unit: 'Imperatriz',
    department: 'Vendas',
    status: 'em_separacao',
    issuedAt: '10/07/2026',
    channel: 'Atacado',
    total: 745,
    margin: 24.8,
    receiptId: 'REC-2026-0201',
    items: 1,
    products: [{ name: 'Bateria Automotiva 60Ah', sku: 'BAT-60AH-PREM', quantity: 1, unitPrice: 745, total: 745 }],
    timeline: [
      { label: 'Pedido aprovado', description: 'Crédito comercial aprovado.', time: '10/07/2026 15:12', status: 'success' },
      { label: 'Separação iniciada', description: 'Estoque reservou o item para expedição.', time: '10/07/2026 15:31', status: 'info' },
    ],
    notes: ['Aguardando confirmação de retirada no balcão.'],
  },
  {
    id: 'VEN-2026-1120',
    customer: 'Frota Norte Transportes',
    customerDocument: '11.880.212/0001-40',
    customerContact: 'financeiro@frotanorte.com.br',
    seller: 'Carlos Silva',
    unit: 'Ananindeua',
    department: 'Vendas',
    status: 'pendente_financeiro',
    issuedAt: '09/07/2026',
    channel: 'Atacado',
    total: 428,
    margin: 31.1,
    receiptId: 'REC-2026-0215',
    items: 1,
    products: [{ name: 'Óleo Premium 5W30 Sintético', sku: 'OIL-5W30-PREMIUM', quantity: 1, unitPrice: 428, total: 428 }],
    timeline: [
      { label: 'Venda criada', description: 'Pedido liberado comercialmente.', time: '09/07/2026 10:22', status: 'success' },
      { label: 'Boleto vencido', description: 'Financeiro marcou a cobrança como atrasada.', time: '11/07/2026 08:05', status: 'warning' },
    ],
    notes: ['Cliente pediu segunda via do boleto.'],
  },
  {
    id: 'VEN-2026-1184',
    customer: 'Agro Peças Horizonte',
    customerDocument: '31.202.443/0001-90',
    customerContact: 'compras@agrohorizonte.com.br',
    seller: 'Ana Ferreira',
    unit: 'Balsas I',
    department: 'Vendas',
    status: 'faturada',
    issuedAt: '08/07/2026',
    channel: 'E-commerce',
    total: 12450,
    margin: 26.7,
    invoiceNumber: '000123612',
    receiptId: 'REC-2026-0224',
    items: 18,
    products: [
      { name: 'Óleo Diesel 15W40', sku: 'OIL-15W40-DIESEL', quantity: 12, unitPrice: 620, total: 7440 },
      { name: 'Graxa EP2 Balde 20kg', sku: 'GRX-EP2-20KG', quantity: 6, unitPrice: 835, total: 5010 },
    ],
    timeline: [
      { label: 'Compra online', description: 'Pedido importado do canal e-commerce.', time: '08/07/2026 11:04', status: 'success' },
      { label: 'Faturamento concluído', description: 'NF-e 000123612 anexada à venda.', time: '08/07/2026 11:18', status: 'success' },
    ],
    notes: ['Entrega combinada com rota Balsas.'],
  },
  {
    id: 'VEN-2026-1211',
    customer: 'Transportes São Luís',
    customerDocument: '42.914.333/0001-08',
    customerContact: 'operacao@transluis.com.br',
    seller: 'Roberto Silva',
    unit: 'São Luís',
    department: 'Vendas',
    status: 'faturada',
    issuedAt: '07/07/2026',
    channel: 'Balcão',
    total: 6890,
    margin: 29.3,
    invoiceNumber: '000123640',
    receiptId: 'REC-2026-0230',
    items: 9,
    products: [{ name: 'Kit manutenção frota leve', sku: 'KIT-FROTA-LV', quantity: 9, unitPrice: 765.56, total: 6890 }],
    timeline: [
      { label: 'Venda criada', description: 'Pedido balcão confirmado.', time: '07/07/2026 16:20', status: 'success' },
      { label: 'Pagamento recebido', description: 'Recibo conciliado pelo financeiro.', time: '07/07/2026 17:02', status: 'success' },
    ],
    notes: ['Cliente recorrente com tabela balcão.'],
  },
  {
    id: 'VEN-2026-1235',
    customer: 'Premium Pneus Oficina',
    customerDocument: '25.526.515/0002-31',
    customerContact: 'oficina@premiumpneus.com.br',
    seller: 'Juliana Costa',
    unit: 'Premium Pneus (Imperatriz)',
    department: 'Serviços',
    status: 'em_separacao',
    issuedAt: '06/07/2026',
    channel: 'Oficina',
    total: 1860,
    margin: 44.2,
    items: 4,
    products: [{ name: 'Serviço troca de óleo completa', sku: 'SRV-TROCA-OLEO', quantity: 4, unitPrice: 465, total: 1860 }],
    timeline: [
      { label: 'OS vinculada', description: 'Venda originada de ordem de serviço.', time: '06/07/2026 09:40', status: 'success' },
      { label: 'Aguardando execução', description: 'Serviço reservado na agenda da oficina.', time: '06/07/2026 10:05', status: 'info' },
    ],
    notes: ['Venda interna de serviço.'],
  },
  {
    id: 'VEN-2026-1260',
    customer: 'Mecânica Santa Inês',
    customerDocument: '13.908.220/0001-72',
    customerContact: 'mecanica@santaines.com.br',
    seller: 'Fernando Alves',
    unit: 'Santa Inês',
    department: 'Vendas',
    status: 'pendente_financeiro',
    issuedAt: '05/07/2026',
    channel: 'Balcão',
    total: 3520,
    margin: 22.9,
    receiptId: 'REC-2026-0242',
    items: 7,
    products: [{ name: 'Filtros linha diesel', sku: 'KIT-FILTRO-DIESEL', quantity: 7, unitPrice: 502.86, total: 3520 }],
    timeline: [
      { label: 'Venda criada', description: 'Pedido balcão registrado.', time: '05/07/2026 14:45', status: 'success' },
      { label: 'Margem baixa', description: 'Margem abaixo da política comercial recomendada.', time: '05/07/2026 14:46', status: 'warning' },
    ],
    notes: ['Revisar desconto aplicado pelo vendedor.'],
  },
  {
    id: 'VEN-2026-1277',
    customer: 'Construtora Vertente',
    customerDocument: '19.671.002/0001-10',
    customerContact: 'suprimentos@vertente.com.br',
    seller: 'Ana Ferreira',
    unit: 'Balsas II',
    department: 'Vendas',
    status: 'cancelada',
    issuedAt: '04/07/2026',
    channel: 'Atacado',
    total: 2170,
    margin: 0,
    items: 3,
    products: [{ name: 'Fluido hidráulico 46', sku: 'FLU-HID-46', quantity: 3, unitPrice: 723.33, total: 2170 }],
    timeline: [
      { label: 'Venda criada', description: 'Pedido atacado registrado.', time: '04/07/2026 13:30', status: 'info' },
      { label: 'Cancelada', description: 'Cliente desistiu antes do faturamento.', time: '04/07/2026 15:02', status: 'warning' },
    ],
    notes: ['Sem impacto financeiro; não houve faturamento.'],
  },
]

export const salesTrend = [
  { day: 'Seg', receita: 18600, pedidos: 8, margem: 27.4 },
  { day: 'Ter', receita: 22400, pedidos: 11, margem: 28.1 },
  { day: 'Qua', receita: 19800, pedidos: 9, margem: 26.8 },
  { day: 'Qui', receita: 31200, pedidos: 14, margem: 29.2 },
  { day: 'Sex', receita: 27800, pedidos: 12, margem: 30.1 },
  { day: 'Sáb', receita: 14200, pedidos: 6, margem: 25.6 },
]

export const transactions: TransactionRecord[] = [
  {
    id: 'TRX-2026-4401',
    type: 'entrada',
    description: 'Recebimento venda VEN-2026-1042',
    category: 'Vendas',
    account: 'Banco do Brasil',
    status: 'conciliada',
    dueDate: '11/07/2026',
    paidAt: '11/07/2026',
    value: 1680.9,
    relatedDocument: 'REC-2026-0182',
    owner: 'Financeiro',
    counterparty: 'Auto Mecânica Central LTDA',
    costCenter: 'Vendas / Matriz',
    reconciliation: { bankReference: 'BB-774118', method: 'boleto', matchedBy: 'Conciliação automática por valor e documento' },
    timeline: [
      { label: 'Título criado', description: 'Recibo gerado a partir da venda VEN-2026-1042.', time: '11/07/2026 08:50', status: 'success' },
      { label: 'Baixa parcial', description: 'Banco retornou pagamento parcial do boleto.', time: '11/07/2026 10:12', status: 'success' },
    ],
  },
  {
    id: 'TRX-2026-4402',
    type: 'entrada',
    description: 'PIX venda VEN-2026-1042',
    category: 'Vendas',
    account: 'Caixa Matriz',
    status: 'conciliada',
    dueDate: '11/07/2026',
    paidAt: '11/07/2026',
    value: 1301.7,
    relatedDocument: 'REC-2026-0183',
    owner: 'Financeiro',
    counterparty: 'Auto Mecânica Central LTDA',
    costCenter: 'Vendas / Matriz',
    reconciliation: { bankReference: 'PIX-E2E-99818', method: 'pix', matchedBy: 'Chave PIX e valor exato' },
    timeline: [
      { label: 'PIX recebido', description: 'Crédito instantâneo identificado no caixa.', time: '11/07/2026 09:18', status: 'success' },
      { label: 'Conciliação', description: 'Movimento vinculado ao recibo REC-2026-0183.', time: '11/07/2026 09:19', status: 'success' },
    ],
  },
  {
    id: 'TRX-2026-4410',
    type: 'saida',
    description: 'Fornecedor Petrobras Lubrificantes',
    category: 'Compras',
    account: 'Itaú Empresas',
    status: 'agendada',
    dueDate: '15/07/2026',
    value: 42890,
    relatedDocument: 'NF-e compra 91284',
    owner: 'Compras',
    counterparty: 'Petrobras Lubrificantes',
    costCenter: 'Compras / Estoque',
    reconciliation: { method: 'ted', matchedBy: 'Aguardando liquidação bancária' },
    timeline: [
      { label: 'Pagamento agendado', description: 'Título aprovado por Compras.', time: '10/07/2026 16:40', status: 'info' },
      { label: 'Aguardando vencimento', description: 'Liquidação prevista para 15/07/2026.', time: '11/07/2026 08:00', status: 'info' },
    ],
  },
  {
    id: 'TRX-2026-4416',
    type: 'saida',
    description: 'Frete Jadlog Transportes',
    category: 'Logística',
    account: 'Itaú Empresas',
    status: 'pendente',
    dueDate: '12/07/2026',
    value: 185,
    relatedDocument: 'CT-e 77821',
    owner: 'Logística',
    counterparty: 'Jadlog Transportes LTDA',
    costCenter: 'Logística / Matriz',
    reconciliation: { method: 'boleto', matchedBy: 'Aguardando aprovação financeira' },
    timeline: [
      { label: 'CT-e anexado', description: 'Documento de transporte recebido.', time: '11/07/2026 07:48', status: 'success' },
      { label: 'Pendente aprovação', description: 'Financeiro ainda não liberou pagamento.', time: '11/07/2026 08:12', status: 'warning' },
    ],
  },
  {
    id: 'TRX-2026-4420',
    type: 'entrada',
    description: 'Recebimento Posto Trevo Diesel',
    category: 'Vendas',
    account: 'Banco do Brasil',
    status: 'conciliada',
    dueDate: '10/07/2026',
    paidAt: '10/07/2026',
    value: 745,
    relatedDocument: 'REC-2026-0201',
    owner: 'Financeiro',
    counterparty: 'Posto Trevo Diesel',
    costCenter: 'Vendas / Imperatriz',
    reconciliation: { bankReference: 'BB-774220', method: 'cartao', matchedBy: 'NSU do cartão' },
    timeline: [
      { label: 'Cartão capturado', description: 'Recebimento confirmado pela adquirente.', time: '10/07/2026 15:25', status: 'success' },
      { label: 'Conciliação automática', description: 'NSU vinculado ao recibo REC-2026-0201.', time: '10/07/2026 16:01', status: 'success' },
    ],
  },
  {
    id: 'TRX-2026-4428',
    type: 'saida',
    description: 'Folha parcial oficina',
    category: 'Folha',
    account: 'Bradesco Folha',
    status: 'conciliada',
    dueDate: '05/07/2026',
    paidAt: '05/07/2026',
    value: 18420,
    owner: 'RH',
    counterparty: 'Equipe Oficina',
    costCenter: 'RH / Serviços',
    reconciliation: { bankReference: 'BRAD-FOLHA-711', method: 'arquivo_remessa', matchedBy: 'Arquivo de folha importado' },
    timeline: [
      { label: 'Remessa enviada', description: 'Arquivo de folha transmitido ao banco.', time: '05/07/2026 08:10', status: 'success' },
      { label: 'Pagamento liquidado', description: 'Banco confirmou liquidação da remessa.', time: '05/07/2026 14:20', status: 'success' },
    ],
  },
  {
    id: 'TRX-2026-4432',
    type: 'entrada',
    description: 'Boleto Frota Norte Transportes',
    category: 'Vendas',
    account: 'Banco do Brasil',
    status: 'atrasada',
    dueDate: '09/07/2026',
    value: 428,
    relatedDocument: 'REC-2026-0215',
    owner: 'Financeiro',
    counterparty: 'Frota Norte Transportes',
    costCenter: 'Vendas / Ananindeua',
    reconciliation: { method: 'boleto', matchedBy: 'Sem retorno bancário até o momento' },
    timeline: [
      { label: 'Boleto emitido', description: 'Cobrança enviada ao cliente.', time: '09/07/2026 10:30', status: 'success' },
      { label: 'Atraso identificado', description: 'Título sem pagamento após vencimento.', time: '11/07/2026 08:05', status: 'warning' },
    ],
  },
  {
    id: 'TRX-2026-4440',
    type: 'saida',
    description: 'Aluguel unidade Ananindeua',
    category: 'Administrativo',
    account: 'Itaú Empresas',
    status: 'pendente',
    dueDate: '14/07/2026',
    value: 8200,
    owner: 'Administrativo',
    counterparty: 'Imobiliária Norte',
    costCenter: 'Administrativo / Ananindeua',
    reconciliation: { method: 'boleto', matchedBy: 'Aguardando aprovação do gestor' },
    timeline: [
      { label: 'Título lançado', description: 'Despesa recorrente cadastrada.', time: '10/07/2026 12:11', status: 'info' },
      { label: 'Pendente aprovação', description: 'Gestor da unidade ainda não aprovou.', time: '11/07/2026 09:30', status: 'warning' },
    ],
  },
]

export const cashFlowTrend = [
  { day: 'Seg', entradas: 16800, saidas: 9200, saldo: 7600 },
  { day: 'Ter', entradas: 22400, saidas: 18500, saldo: 3900 },
  { day: 'Qua', entradas: 12800, saidas: 5400, saldo: 7400 },
  { day: 'Qui', entradas: 36200, saidas: 42890, saldo: -6690 },
  { day: 'Sex', entradas: 27800, saidas: 18420, saldo: 9380 },
  { day: 'Sáb', entradas: 8200, saidas: 1850, saldo: 6350 },
]

export const users: UserRecord[] = [
  {
    id: 'USR-001',
    name: 'Carlos Silva',
    email: 'carlos.silva@premiumlub.com.br',
    role: 'Vendedor',
    department: 'Vendas',
    unit: 'Matriz',
    status: 'ativo',
    lastAccess: 'Hoje 10:42',
    permissions: ['vendas', 'produtos', 'nfe_leitura'],
    salesTotal: 4155.6,
    openTasks: 3,
    phone: '(99) 98122-4401',
    manager: 'Rafael Duarte',
    createdAt: '12/03/2024',
    security: { mfa: true, sessions: 2, lastIp: '192.168.1.142' },
    recentActivity: [
      { label: 'Venda criada', description: 'Criou VEN-2026-1042 para Auto Mecânica Central.', time: 'Hoje 08:42' },
      { label: 'Consulta de produto', description: 'Abriu detalhes de Óleo Premium 5W30.', time: 'Hoje 08:20' },
    ],
  },
  {
    id: 'USR-002',
    name: 'Mariana Costa',
    email: 'mariana.costa@premiumlub.com.br',
    role: 'Analista financeiro',
    department: 'Financeiro',
    unit: 'Matriz',
    status: 'ativo',
    lastAccess: 'Hoje 09:18',
    permissions: ['financeiro', 'transacoes', 'relatorios'],
    openTasks: 7,
    phone: '(99) 98122-4402',
    manager: 'Tatiane Oliveira',
    createdAt: '02/01/2023',
    security: { mfa: true, sessions: 1, lastIp: '192.168.1.88' },
    recentActivity: [
      { label: 'Conciliação', description: 'Conciliou TRX-2026-4402 por PIX.', time: 'Hoje 09:19' },
      { label: 'Cobrança', description: 'Marcado REC-2026-0215 como atrasado.', time: 'Hoje 08:05' },
    ],
  },
  {
    id: 'USR-003',
    name: 'Ricardo Barbosa',
    email: 'ricardo.barbosa@premiumlub.com.br',
    role: 'Coordenador de estoque',
    department: 'Inventário',
    unit: 'Imperatriz',
    status: 'ativo',
    lastAccess: 'Ontem 17:52',
    permissions: ['estoque', 'logistica', 'produtos'],
    openTasks: 5,
    phone: '(99) 98122-4403',
    manager: 'Diretoria Operacional',
    createdAt: '18/09/2022',
    security: { mfa: false, sessions: 1, lastIp: '192.168.2.44' },
    recentActivity: [
      { label: 'Separação', description: 'Reservou item da venda VEN-2026-1088.', time: 'Ontem 17:32' },
      { label: 'Inventário', description: 'Ajustou saldo de filtros diesel.', time: 'Ontem 16:50' },
    ],
  },
  {
    id: 'USR-004',
    name: 'Rafael Duarte',
    email: 'rafael.duarte@premiumlub.com.br',
    role: 'Gerente comercial',
    department: 'Vendas',
    unit: 'Matriz',
    status: 'ativo',
    lastAccess: 'Hoje 11:03',
    permissions: ['vendas', 'precificacao', 'usuarios', 'relatorios'],
    salesTotal: 28600,
    openTasks: 2,
    phone: '(99) 98122-4404',
    manager: 'Diretoria Comercial',
    createdAt: '05/06/2021',
    security: { mfa: true, sessions: 3, lastIp: '192.168.1.12' },
    recentActivity: [
      { label: 'Aprovação', description: 'Revisou política de preço varejo.', time: 'Hoje 10:58' },
      { label: 'Usuários', description: 'Consultou permissões do time comercial.', time: 'Hoje 10:30' },
    ],
  },
  {
    id: 'USR-005',
    name: 'Ana Paula Fiscal',
    email: 'ana.fiscal@premiumlub.com.br',
    role: 'Analista fiscal',
    department: 'Fiscal',
    unit: 'Matriz',
    status: 'ferias',
    lastAccess: '05/07/2026',
    permissions: ['nfe', 'fiscal', 'xml'],
    openTasks: 0,
    phone: '(99) 98122-4405',
    manager: 'Tatiane Oliveira',
    createdAt: '14/04/2023',
    security: { mfa: true, sessions: 0, lastIp: '192.168.1.90' },
    recentActivity: [
      { label: 'NF-e', description: 'Validou XML da nota 000123456.', time: '05/07/2026 15:12' },
      { label: 'Evento fiscal', description: 'Consultou protocolo SEFAZ.', time: '05/07/2026 14:40' },
    ],
  },
  {
    id: 'USR-006',
    name: 'Juliana Costa',
    email: 'juliana.costa@premiumlub.com.br',
    role: 'Vendedora oficina',
    department: 'Serviços',
    unit: 'Premium Pneus (Imperatriz)',
    status: 'ativo',
    lastAccess: 'Hoje 08:41',
    permissions: ['vendas', 'servicos'],
    salesTotal: 1860,
    openTasks: 1,
    phone: '(99) 98122-4406',
    manager: 'Carla Nogueira',
    createdAt: '22/02/2024',
    security: { mfa: false, sessions: 1, lastIp: '192.168.3.23' },
    recentActivity: [
      { label: 'OS vinculada', description: 'Criou venda VEN-2026-1235 a partir da oficina.', time: 'Hoje 08:41' },
      { label: 'Serviço', description: 'Consultou agenda da oficina.', time: 'Hoje 08:10' },
    ],
  },
  {
    id: 'USR-007',
    name: 'Fernando Alves',
    email: 'fernando.alves@premiumlub.com.br',
    role: 'Vendedor',
    department: 'Vendas',
    unit: 'Santa Inês',
    status: 'bloqueado',
    lastAccess: '03/07/2026',
    permissions: ['vendas'],
    salesTotal: 3520,
    openTasks: 4,
    phone: '(99) 98122-4407',
    manager: 'Rafael Duarte',
    createdAt: '19/11/2024',
    security: { mfa: false, sessions: 0, lastIp: '192.168.4.55' },
    recentActivity: [
      { label: 'Bloqueio aplicado', description: 'Acesso bloqueado após revisão administrativa.', time: '03/07/2026 18:20' },
      { label: 'Venda com alerta', description: 'VEN-2026-1260 criada com margem abaixo da política.', time: '03/07/2026 14:45' },
    ],
  },
]

export const userActivityTrend = [
  { day: 'Seg', acessos: 42, acoes: 284 },
  { day: 'Ter', acessos: 48, acoes: 318 },
  { day: 'Qua', acessos: 45, acoes: 302 },
  { day: 'Qui', acessos: 51, acoes: 354 },
  { day: 'Sex', acessos: 57, acoes: 392 },
  { day: 'Sáb', acessos: 21, acoes: 118 },
]

export function formatBusinessCurrency(value: number) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 2,
  }).format(value)
}
