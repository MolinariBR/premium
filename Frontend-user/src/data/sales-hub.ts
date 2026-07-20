export type Canal = 'balcao' | 'atacado' | 'campo'

export type EstadoVenda =
  | 'cotado'
  | 'reservado'
  | 'reservado_aguardando_fornecedor'
  | 'faturado'
  | 'emitido'
  | 'autorizado'
  | 'rejeitado'
  | 'a_receber'
  | 'recebido'
  | 'comissao_liberada'
  | 'devolvido_parcial'
  | 'devolvido_total'
  | 'cancelado'
  | 'pendente_sincronizacao'

export type DisparadorTransicao = 'usuario' | 'sistema' | 'sefaz' | 'financeiro' | 'sincronizacao'

export type ItemVenda = {
  produtoId: string
  nome: string
  quantidade: number
  precoUnitario: number
  desconto: number
  estoqueNoMomentoDaReserva: 'suficiente' | 'insuficiente'
  fornecedorAcionadoId?: string
  fornecedor?: string
  prazoReposicaoEstimado?: string
}

export type TransicaoEstado = {
  de: EstadoVenda | null
  para: EstadoVenda
  disparadoPor: DisparadorTransicao
  usuarioId?: string
  timestamp: string
  motivo?: string
}

export type Venda = {
  id: string
  canal: Canal
  estado: EstadoVenda
  bloqueadoPorLimite?: boolean
  clienteId: string
  cliente: string
  vendedorId: string
  vendedor: string
  unidade: string
  valor: number
  vencido?: boolean
  documento?: string
  previsao?: string
  proximoEvento?: string
  itens: ItemVenda[]
  historico: TransicaoEstado[]
  criadoEm: string
  atualizadoEm: string
}

export type SalesCounterKey =
  | 'rejeitado'
  | 'aguardando_liberacao'
  | 'aguardando_fornecedor'
  | 'a_receber'
  | 'comissao_liberada'
  | 'pendente_sincronizacao'

export type SalesChannelDefinition = {
  id: Canal
  title: string
  context: string
  primaryAction: string
  listAction: string
  accent: 'primary' | 'sky' | 'emerald'
}

export const salesChannelDefinitions: SalesChannelDefinition[] = [
  {
    id: 'balcao',
    title: 'Balcão',
    context: 'Venda com cliente presente e pagamento no ato.',
    primaryAction: 'Iniciar venda',
    listAction: 'Ver vendas do balcão',
    accent: 'primary',
  },
  {
    id: 'atacado',
    title: 'Atacado',
    context: 'Venda com prazo, análise de crédito ou negociação.',
    primaryAction: 'Iniciar venda atacado',
    listAction: 'Ver vendas do atacado',
    accent: 'sky',
  },
  {
    id: 'campo',
    title: 'Campo',
    context: 'Venda feita por representante fora da loja.',
    primaryAction: 'Iniciar venda de campo',
    listAction: 'Ver vendas de campo',
    accent: 'emerald',
  },
]

export const salesStateLabels: Record<EstadoVenda, string> = {
  cotado: 'Cotado',
  reservado: 'Reservado',
  reservado_aguardando_fornecedor: 'Reservado — aguardando fornecedor',
  faturado: 'Faturado',
  emitido: 'Emitido',
  autorizado: 'Autorizado',
  rejeitado: 'Rejeitado — corrigir',
  a_receber: 'A receber',
  recebido: 'Recebido',
  comissao_liberada: 'Comissão liberada',
  devolvido_parcial: 'Devolvido parcial',
  devolvido_total: 'Devolvido total',
  cancelado: 'Cancelado',
  pendente_sincronizacao: 'Pendente de sincronização',
}

export const salesCounterLabels: Record<SalesCounterKey, string> = {
  rejeitado: 'Rejeitado — corrigir',
  aguardando_liberacao: 'Aguardando liberação',
  aguardando_fornecedor: 'Aguardando fornecedor',
  a_receber: 'A receber',
  comissao_liberada: 'Comissão liberada',
  pendente_sincronizacao: 'Pendente de sincronização',
}

export const salesHubRecords: Venda[] = [
  {
    id: 'VEN-2026-1481',
    canal: 'balcao',
    estado: 'rejeitado',
    clienteId: 'joao-paulo',
    cliente: 'João Paulo Ferreira',
    vendedorId: 'carlos-silva',
    vendedor: 'Carlos Silva',
    unidade: 'São Luís',
    valor: 418.6,
    documento: 'NF-e 000124018',
    proximoEvento: 'Corrigir CFOP do item de serviço',
    itens: [
      { produtoId: 'PRD-0014', nome: 'Óleo Premium 5W30 Sintético', quantidade: 1, precoUnitario: 154.56, desconto: 0, estoqueNoMomentoDaReserva: 'suficiente' },
      { produtoId: 'SRV-0543', nome: 'Troca de óleo completa', quantidade: 1, precoUnitario: 264.04, desconto: 0, estoqueNoMomentoDaReserva: 'suficiente' },
    ],
    historico: [
      { de: null, para: 'reservado', disparadoPor: 'usuario', usuarioId: 'carlos-silva', timestamp: '18/07/2026 09:12' },
      { de: 'reservado', para: 'emitido', disparadoPor: 'usuario', usuarioId: 'carlos-silva', timestamp: '18/07/2026 09:15' },
      { de: 'emitido', para: 'rejeitado', disparadoPor: 'sefaz', timestamp: '18/07/2026 09:16', motivo: 'CFOP incompatível com item de serviço.' },
    ],
    criadoEm: '18/07/2026 09:12',
    atualizadoEm: '18/07/2026 09:16',
  },
  {
    id: 'VEN-2026-1474',
    canal: 'balcao',
    estado: 'recebido',
    clienteId: 'cliente-balcao',
    cliente: 'Cliente balcão',
    vendedorId: 'ana-ferreira',
    vendedor: 'Ana Ferreira',
    unidade: 'Imperatriz',
    valor: 312.9,
    documento: 'Cupom 003184',
    proximoEvento: 'Finalizado no caixa',
    itens: [
      { produtoId: 'PRD-0021', nome: 'Filtro Diesel Blindado', quantidade: 2, precoUnitario: 59.52, desconto: 0, estoqueNoMomentoDaReserva: 'suficiente' },
      { produtoId: 'PRD-0033', nome: 'Aditivo Radiador Premium', quantidade: 1, precoUnitario: 193.86, desconto: 0, estoqueNoMomentoDaReserva: 'suficiente' },
    ],
    historico: [
      { de: null, para: 'reservado', disparadoPor: 'usuario', usuarioId: 'ana-ferreira', timestamp: '18/07/2026 08:42' },
      { de: 'reservado', para: 'emitido', disparadoPor: 'usuario', usuarioId: 'ana-ferreira', timestamp: '18/07/2026 08:44' },
      { de: 'emitido', para: 'autorizado', disparadoPor: 'sefaz', timestamp: '18/07/2026 08:45' },
      { de: 'autorizado', para: 'recebido', disparadoPor: 'financeiro', timestamp: '18/07/2026 08:46' },
    ],
    criadoEm: '18/07/2026 08:42',
    atualizadoEm: '18/07/2026 08:46',
  },
  {
    id: 'VEN-2026-1468',
    canal: 'atacado',
    estado: 'reservado',
    bloqueadoPorLimite: true,
    clienteId: 'auto-mecanica-central',
    cliente: 'Auto Mecânica Central LTDA',
    vendedorId: 'carlos-silva',
    vendedor: 'Carlos Silva',
    unidade: 'Matriz',
    valor: 7280,
    previsao: '18/07/2026 15:00',
    proximoEvento: 'Liberação de crédito pela gerência',
    itens: [
      { produtoId: 'PRD-0014', nome: 'Óleo Premium 5W30 Sintético', quantidade: 24, precoUnitario: 154.56, desconto: 0.03, estoqueNoMomentoDaReserva: 'suficiente' },
      { produtoId: 'PRD-0021', nome: 'Filtro Diesel Blindado', quantidade: 36, precoUnitario: 59.52, desconto: 0.02, estoqueNoMomentoDaReserva: 'suficiente' },
    ],
    historico: [
      { de: null, para: 'cotado', disparadoPor: 'usuario', usuarioId: 'carlos-silva', timestamp: '17/07/2026 14:20' },
      { de: 'cotado', para: 'reservado', disparadoPor: 'sistema', timestamp: '18/07/2026 08:35', motivo: 'Limite excedido em R$ 1.620,00.' },
    ],
    criadoEm: '17/07/2026 14:20',
    atualizadoEm: '18/07/2026 08:35',
  },
  {
    id: 'VEN-2026-1462',
    canal: 'atacado',
    estado: 'reservado_aguardando_fornecedor',
    clienteId: 'transportes-norte',
    cliente: 'Transportes Norte Brasil S/A',
    vendedorId: 'roberto-silva',
    vendedor: 'Roberto Silva',
    unidade: 'Ananindeua',
    valor: 12450,
    previsao: '22/07/2026',
    proximoEvento: 'Fornecedor confirma chegada em 4 dias',
    itens: [
      {
        produtoId: 'PRD-0048',
        nome: 'Bateria 60Ah Heavy Duty',
        quantidade: 18,
        precoUnitario: 691.67,
        desconto: 0,
        estoqueNoMomentoDaReserva: 'insuficiente',
        fornecedorAcionadoId: 'forn-horizon',
        fornecedor: 'Horizon Auto Parts',
        prazoReposicaoEstimado: '22/07/2026',
      },
    ],
    historico: [
      { de: null, para: 'cotado', disparadoPor: 'usuario', usuarioId: 'roberto-silva', timestamp: '16/07/2026 11:02' },
      { de: 'cotado', para: 'reservado_aguardando_fornecedor', disparadoPor: 'sistema', timestamp: '17/07/2026 10:20', motivo: 'Saldo físico insuficiente; reposição acionada.' },
    ],
    criadoEm: '16/07/2026 11:02',
    atualizadoEm: '17/07/2026 10:20',
  },
  {
    id: 'VEN-2026-1457',
    canal: 'atacado',
    estado: 'a_receber',
    clienteId: 'posto-trevo',
    cliente: 'Posto Trevo Diesel',
    vendedorId: 'ana-ferreira',
    vendedor: 'Ana Ferreira',
    unidade: 'Balsas I',
    valor: 5890,
    vencido: true,
    documento: 'NF-e 000123982',
    previsao: '16/07/2026',
    proximoEvento: 'Título vencido há 2 dias',
    itens: [
      { produtoId: 'PRD-0031', nome: 'Graxa Azul EP2 Balde 20kg', quantidade: 10, precoUnitario: 589, desconto: 0, estoqueNoMomentoDaReserva: 'suficiente' },
    ],
    historico: [
      { de: null, para: 'cotado', disparadoPor: 'usuario', usuarioId: 'ana-ferreira', timestamp: '10/07/2026 13:14' },
      { de: 'cotado', para: 'reservado', disparadoPor: 'sistema', timestamp: '10/07/2026 13:18' },
      { de: 'reservado', para: 'faturado', disparadoPor: 'usuario', usuarioId: 'ana-ferreira', timestamp: '11/07/2026 09:00' },
      { de: 'faturado', para: 'emitido', disparadoPor: 'usuario', usuarioId: 'ana-ferreira', timestamp: '11/07/2026 09:12' },
      { de: 'emitido', para: 'autorizado', disparadoPor: 'sefaz', timestamp: '11/07/2026 09:13' },
      { de: 'autorizado', para: 'a_receber', disparadoPor: 'sistema', timestamp: '11/07/2026 09:14' },
    ],
    criadoEm: '10/07/2026 13:14',
    atualizadoEm: '18/07/2026 08:00',
  },
  {
    id: 'VEN-2026-1450',
    canal: 'atacado',
    estado: 'comissao_liberada',
    clienteId: 'agro-pecas-horizonte',
    cliente: 'Agro Peças Horizonte',
    vendedorId: 'ana-ferreira',
    vendedor: 'Ana Ferreira',
    unidade: 'Balsas II',
    valor: 10320,
    documento: 'NF-e 000123904',
    proximoEvento: 'Pagamento de comissão em 20/07/2026',
    itens: [
      { produtoId: 'PRD-0014', nome: 'Óleo Premium 5W30 Sintético', quantidade: 40, precoUnitario: 154.56, desconto: 0.02, estoqueNoMomentoDaReserva: 'suficiente' },
      { produtoId: 'PRD-0021', nome: 'Filtro Diesel Blindado', quantidade: 70, precoUnitario: 59.52, desconto: 0.01, estoqueNoMomentoDaReserva: 'suficiente' },
    ],
    historico: [
      { de: null, para: 'cotado', disparadoPor: 'usuario', usuarioId: 'ana-ferreira', timestamp: '08/07/2026 15:20' },
      { de: 'cotado', para: 'reservado', disparadoPor: 'sistema', timestamp: '08/07/2026 15:26' },
      { de: 'reservado', para: 'faturado', disparadoPor: 'usuario', usuarioId: 'ana-ferreira', timestamp: '09/07/2026 09:30' },
      { de: 'faturado', para: 'emitido', disparadoPor: 'usuario', usuarioId: 'ana-ferreira', timestamp: '09/07/2026 09:41' },
      { de: 'emitido', para: 'autorizado', disparadoPor: 'sefaz', timestamp: '09/07/2026 09:42' },
      { de: 'autorizado', para: 'a_receber', disparadoPor: 'sistema', timestamp: '09/07/2026 09:43' },
      { de: 'a_receber', para: 'recebido', disparadoPor: 'financeiro', timestamp: '12/07/2026 16:12' },
      { de: 'recebido', para: 'comissao_liberada', disparadoPor: 'sistema', timestamp: '15/07/2026 20:00' },
    ],
    criadoEm: '08/07/2026 15:20',
    atualizadoEm: '15/07/2026 20:00',
  },
  {
    id: 'VEN-2026-1444',
    canal: 'campo',
    estado: 'pendente_sincronizacao',
    clienteId: 'frota-cerrado',
    cliente: 'Frota Cerrado Ltda',
    vendedorId: 'mariana-costa',
    vendedor: 'Mariana Costa',
    unidade: 'Balsas I',
    valor: 8640,
    previsao: 'Assim que o representante conectar',
    proximoEvento: 'Sincronizar venda feita offline',
    itens: [
      { produtoId: 'PRD-0014', nome: 'Óleo Premium 5W30 Sintético', quantidade: 28, precoUnitario: 154.56, desconto: 0.02, estoqueNoMomentoDaReserva: 'suficiente' },
      { produtoId: 'PRD-0031', nome: 'Graxa Azul EP2 Balde 20kg', quantidade: 7, precoUnitario: 589, desconto: 0, estoqueNoMomentoDaReserva: 'suficiente' },
    ],
    historico: [
      { de: null, para: 'pendente_sincronizacao', disparadoPor: 'sincronizacao', usuarioId: 'mariana-costa', timestamp: '18/07/2026 07:48', motivo: 'Venda registrada em modo offline.' },
    ],
    criadoEm: '18/07/2026 07:48',
    atualizadoEm: '18/07/2026 07:48',
  },
  {
    id: 'VEN-2026-1439',
    canal: 'campo',
    estado: 'reservado_aguardando_fornecedor',
    clienteId: 'transportes-serra',
    cliente: 'Transportes Serra Norte',
    vendedorId: 'mariana-costa',
    vendedor: 'Mariana Costa',
    unidade: 'Marabá',
    valor: 15890,
    previsao: '23/07/2026',
    proximoEvento: 'Compra vinculada ao fornecedor Nortelub',
    itens: [
      {
        produtoId: 'PRD-0054',
        nome: 'Óleo Diesel 15W40 Galão',
        quantidade: 44,
        precoUnitario: 361.14,
        desconto: 0.015,
        estoqueNoMomentoDaReserva: 'insuficiente',
        fornecedorAcionadoId: 'forn-nortelub',
        fornecedor: 'Nortelub Distribuidora',
        prazoReposicaoEstimado: '23/07/2026',
      },
    ],
    historico: [
      { de: null, para: 'cotado', disparadoPor: 'usuario', usuarioId: 'mariana-costa', timestamp: '15/07/2026 17:30' },
      { de: 'cotado', para: 'reservado_aguardando_fornecedor', disparadoPor: 'sistema', timestamp: '16/07/2026 08:20', motivo: 'Reposição necessária antes da entrega.' },
    ],
    criadoEm: '15/07/2026 17:30',
    atualizadoEm: '16/07/2026 08:20',
  },
  {
    id: 'VEN-2026-1430',
    canal: 'campo',
    estado: 'a_receber',
    clienteId: 'posto-rio-capim',
    cliente: 'Posto Rio Capim',
    vendedorId: 'paula-nunes',
    vendedor: 'Paula Nunes',
    unidade: 'Paragominas',
    valor: 4320,
    vencido: false,
    documento: 'NF-e 000123771',
    previsao: '24/07/2026',
    proximoEvento: 'Aguardar vencimento do título',
    itens: [
      { produtoId: 'PRD-0021', nome: 'Filtro Diesel Blindado', quantidade: 40, precoUnitario: 59.52, desconto: 0.02, estoqueNoMomentoDaReserva: 'suficiente' },
      { produtoId: 'PRD-0033', nome: 'Aditivo Radiador Premium', quantidade: 12, precoUnitario: 161.5, desconto: 0, estoqueNoMomentoDaReserva: 'suficiente' },
    ],
    historico: [
      { de: null, para: 'cotado', disparadoPor: 'usuario', usuarioId: 'paula-nunes', timestamp: '12/07/2026 10:20' },
      { de: 'cotado', para: 'reservado', disparadoPor: 'sistema', timestamp: '12/07/2026 10:24' },
      { de: 'reservado', para: 'faturado', disparadoPor: 'usuario', usuarioId: 'paula-nunes', timestamp: '13/07/2026 09:00' },
      { de: 'faturado', para: 'emitido', disparadoPor: 'usuario', usuarioId: 'paula-nunes', timestamp: '13/07/2026 09:10' },
      { de: 'emitido', para: 'autorizado', disparadoPor: 'sefaz', timestamp: '13/07/2026 09:11' },
      { de: 'autorizado', para: 'a_receber', disparadoPor: 'sistema', timestamp: '13/07/2026 09:12' },
    ],
    criadoEm: '12/07/2026 10:20',
    atualizadoEm: '13/07/2026 09:12',
  },
  {
    id: 'COT-2026-0877',
    canal: 'balcao',
    estado: 'cotado',
    clienteId: 'joao-paulo',
    cliente: 'João Paulo Ferreira',
    vendedorId: 'carlos-silva',
    vendedor: 'Carlos Silva',
    unidade: 'São Luís',
    valor: 958.4,
    previsao: 'Válido até 19/07/2026',
    proximoEvento: 'Cliente avaliando kit completo',
    itens: [
      { produtoId: 'PRD-0014', nome: 'Óleo Premium 5W30 Sintético', quantidade: 4, precoUnitario: 154.56, desconto: 0, estoqueNoMomentoDaReserva: 'suficiente' },
      { produtoId: 'PRD-0021', nome: 'Filtro Diesel Blindado', quantidade: 4, precoUnitario: 59.52, desconto: 0, estoqueNoMomentoDaReserva: 'suficiente' },
    ],
    historico: [
      { de: null, para: 'cotado', disparadoPor: 'usuario', usuarioId: 'carlos-silva', timestamp: '18/07/2026 10:02' },
    ],
    criadoEm: '18/07/2026 10:02',
    atualizadoEm: '18/07/2026 10:02',
  },
  {
    id: 'COT-2026-0871',
    canal: 'atacado',
    estado: 'cotado',
    clienteId: 'premium-pneus',
    cliente: 'Premium Pneus Oficina',
    vendedorId: 'juliana-costa',
    vendedor: 'Juliana Costa',
    unidade: 'Imperatriz',
    valor: 4360,
    previsao: 'Válido até 21/07/2026',
    proximoEvento: 'Aguardar aprovação do comprador',
    itens: [
      { produtoId: 'PRD-0048', nome: 'Bateria 60Ah Heavy Duty', quantidade: 6, precoUnitario: 691.67, desconto: 0.04, estoqueNoMomentoDaReserva: 'suficiente' },
    ],
    historico: [
      { de: null, para: 'cotado', disparadoPor: 'usuario', usuarioId: 'juliana-costa', timestamp: '17/07/2026 16:44' },
    ],
    criadoEm: '17/07/2026 16:44',
    atualizadoEm: '17/07/2026 16:44',
  },
  {
    id: 'COT-2026-0865',
    canal: 'campo',
    estado: 'cotado',
    clienteId: 'frota-amazonia',
    cliente: 'Frota Amazônia Logística',
    vendedorId: 'paula-nunes',
    vendedor: 'Paula Nunes',
    unidade: 'Ananindeua',
    valor: 11980,
    previsao: 'Válido até 20/07/2026',
    proximoEvento: 'Representante retorna amanhã',
    itens: [
      { produtoId: 'PRD-0054', nome: 'Óleo Diesel 15W40 Galão', quantidade: 30, precoUnitario: 361.14, desconto: 0.02, estoqueNoMomentoDaReserva: 'suficiente' },
      { produtoId: 'PRD-0021', nome: 'Filtro Diesel Blindado', quantidade: 20, precoUnitario: 59.52, desconto: 0, estoqueNoMomentoDaReserva: 'suficiente' },
    ],
    historico: [
      { de: null, para: 'cotado', disparadoPor: 'usuario', usuarioId: 'paula-nunes', timestamp: '16/07/2026 14:08' },
    ],
    criadoEm: '16/07/2026 14:08',
    atualizadoEm: '16/07/2026 14:08',
  },
]

export const nextCommissionBatch = '20/07/2026 20:00'

export function formatSalesCurrency(value: number) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 2,
  }).format(value)
}

export function getSalesChannelLabel(channel: Canal) {
  return salesChannelDefinitions.find((definition) => definition.id === channel)?.title || channel
}
