export interface InvoiceItem {
  num: number
  codigo: string
  descricao: string
  ncm: string
  csosn: string
  cfop: string
  un: string
  qtd: number
  unitario: number
  desconto: number
  total: number
}

export interface InvoiceTax {
  nome: string
  base: number
  aliquota: number
  valor: number
  cor: string
}

export interface InvoicePayment {
  forma: string
  meio: string
  parcelas: number
  valor: number
  vencimento: string
  status: string
}

export interface InvoiceParty {
  nome: string
  fantasia: string
  cnpj: string
  ie: string
  endereco: string
  municipio: string
  uf: string
  cep: string
  telefone: string
  email: string
  im?: string
  cnae?: string
  regime?: string
  crt?: string
  ieDest?: string
  indicadorIE?: string
  suframa?: string
}

export interface InvoiceEvent {
  titulo: string
  descricao: string
  dataHora: string
  tipo: 'success' | 'info' | 'warning' | 'danger'
  detalhes?: string
}

export interface InvoiceTransport {
  nome: string
  cnpj: string
  ie: string
  modal: string
  placa: string
  uf: string
  rntc: string
  cpfMotorista: string
  freteConta: string
}

export interface InvoiceVolume {
  numero: number
  tipo: string
  qtdVolumes: number
  pesoBruto: number
  pesoLiquido: number
  comprimento: number
  largura: number
  altura: number
  marcas: string
}

export interface InvoiceTotals {
  produtos: number
  frete: number
  seguro: number
  desconto: number
  outrasDespesas: number
  ipi: number
  totalNota: number
}

export interface InvoiceData {
  id: string
  numero: string
  serie: string
  chave: string
  status: string
  filial: string
  modelo: string
  tipoMovimento?: string
  top?: string
  natureza?: string
  statusSefaz?: string
  motivoRejeicao?: string
  tempoAutorizacaoMin?: number
  riscoCancelamentoHoras?: number
  certificadoStatus?: string
  insight?: string
  dataEmissao: string
  dataHora: string
  emitente: InvoiceParty
  destinatario: InvoiceParty
  itens: InvoiceItem[]
  totais: InvoiceTotals
  impostos: InvoiceTax[]
  pagamento: InvoicePayment
  transporte: InvoiceTransport
  volumes: InvoiceVolume[]
  historico: InvoiceEvent[]
  xml: string
  protocolo: string
  digestValue: string
  usuario: string
  emailUsuario: string
  ipOrigem: string
  sistema: string
  ambiente: string
}

export const invoice: InvoiceData = {
  id: 'nfe-000123456',
  numero: '000123456',
  serie: '001',
  chave: '35250712345678901234550010001234567890123456',
  status: 'Autorizada',
  filial: 'Matriz',
  modelo: 'NF-e — Modelo 55',
  dataEmissao: '15/01/2025',
  dataHora: '15/01/2025 às 14:32',
  emitente: {
    nome: 'Premium Lub Distribuidora LTDA',
    fantasia: 'Premium Lub',
    cnpj: '25.526.515/0001-50',
    ie: '123.456.789.012',
    im: '12.345.678-9',
    cnae: '46.81-4-01',
    endereco: 'Av. Paulista, 1578 — 10º andar — Bela Vista',
    municipio: 'São Paulo',
    uf: 'SP',
    cep: '01.310-100',
    telefone: '(11) 3456-7890',
    email: 'vendas@premiumlub.com.br',
    regime: 'Lucro Real',
    crt: '3 — Regime Normal',
  },
  destinatario: {
    nome: 'Auto Mecânica Central LTDA',
    fantasia: 'Mecânica Central',
    cnpj: '18.392.741/0001-23',
    ie: '987.654.321.098',
    endereco: 'Rua das Indústrias, 432 — Galpão 8',
    municipio: 'Campinas',
    uf: 'SP',
    cep: '13.045-720',
    telefone: '(19) 3456-1234',
    email: 'compras@mecanicacentral.com.br',
    indicadorIE: 'Contribuinte de ICMS',
    suframa: '—',
    ieDest: '987.654.321.098',
  },
  itens: [
    { num: 1, codigo: 'OL050', descricao: 'Óleo Lubrificante 5W30 Sintético 1L', ncm: '2710.19.31', csosn: '101', cfop: '6102', un: 'UN', qtd: 12, unitario: 69.90, desconto: 0, total: 838.80 },
    { num: 2, codigo: 'OL100', descricao: 'Óleo Lubrificante 10W40 Semi-Sintético 1L', ncm: '2710.19.31', csosn: '101', cfop: '6102', un: 'UN', qtd: 20, unitario: 54.90, desconto: 0, total: 1098.00 },
    { num: 3, codigo: 'FT012', descricao: 'Filtro de Óleo Universal FO-128', ncm: '8421.23.00', csosn: '101', cfop: '6102', un: 'UN', qtd: 10, unitario: 28.50, desconto: 15.00, total: 285.00 },
    { num: 4, codigo: 'FT023', descricao: 'Filtro de Ar FA-203', ncm: '8421.31.00', csosn: '101', cfop: '6102', un: 'UN', qtd: 5, unitario: 42.00, desconto: 0, total: 210.00 },
    { num: 5, codigo: 'AD005', descricao: 'Aditivo Radiador Concentrado 500ml', ncm: '3811.90.90', csosn: '101', cfop: '6102', un: 'UN', qtd: 1, unitario: 415.80, desconto: 35.00, total: 415.80 },
  ],
  totais: {
    produtos: 2847.60,
    frete: 185.00,
    seguro: 0,
    desconto: 50.00,
    outrasDespesas: 0,
    ipi: 0,
    totalNota: 2982.60,
  },
  impostos: [
    { nome: 'ICMS', base: 2847.60, aliquota: 18.0, valor: 512.57, cor: '#00D4AA' },
    { nome: 'PIS', base: 2847.60, aliquota: 1.65, valor: 46.99, cor: '#38BDF8' },
    { nome: 'COFINS', base: 2847.60, aliquota: 7.60, valor: 216.42, cor: '#F5A623' },
    { nome: 'ICMS-ST', base: 0, aliquota: 0, valor: 0, cor: '#EF4444' },
    { nome: 'IPI', base: 0, aliquota: 0, valor: 0, cor: '#A78BFA' },
    { nome: 'FCP', base: 2847.60, aliquota: 2.0, valor: 56.95, cor: '#FB7185' },
    { nome: 'Outros', base: 0, aliquota: 0, valor: 59.21, cor: '#6B7280' },
  ],
  pagamento: {
    forma: '01 — Prazo',
    meio: 'Boleto Bancário',
    parcelas: 1,
    valor: 2982.60,
    vencimento: '14/02/2025',
    status: 'Pendente',
  },
  transporte: {
    nome: 'Jadlog Transportes LTDA',
    cnpj: '12.345.678/0001-90',
    ie: '456.789.012.345',
    modal: 'Rodoviário',
    placa: 'ABC-1D23',
    uf: 'SP',
    rntc: 'SP-12345678',
    cpfMotorista: '***.***.***-12',
    freteConta: '0 — Emitente',
  },
  volumes: [
    { numero: 1, tipo: 'Caixa', qtdVolumes: 1, pesoBruto: 18.500, pesoLiquido: 16.200, comprimento: 0.60, largura: 0.40, altura: 0.35, marcas: 'PLB-2025-001234-V1' },
    { numero: 2, tipo: 'Caixa', qtdVolumes: 1, pesoBruto: 12.300, pesoLiquido: 10.800, comprimento: 0.50, largura: 0.40, altura: 0.30, marcas: 'PLB-2025-001234-V2' },
  ],
  historico: [
    { titulo: 'Autorizada pela SEFAZ', descricao: 'Protocolo 13525001234567890123456789012345678901234', dataHora: '15/01/2025 — 14:32:18', tipo: 'success', detalhes: 'Protocolo: 13525001234567890123456789012345678901234\nDigest Value: k8H2dF9gL5mN3pQ7rS1tU4vW6xY0zA2bC4dE6fG8=' },
    { titulo: 'Envio para SEFAZ-SP', descricao: 'Lote: 001 — Recibo: 352500012345678', dataHora: '15/01/2025 — 14:32:15', tipo: 'info' },
    { titulo: 'Assinatura Digital A1', descricao: 'Certificado: CN=PREMIUM LUB DISTRIBUIDORA LTDA, O=ICP-Brasil', dataHora: '15/01/2025 — 14:32:12', tipo: 'info' },
    { titulo: 'Validação de Regras', descricao: '182 regras validadas — 0 alertas — 0 rejeições', dataHora: '15/01/2025 — 14:32:08', tipo: 'info' },
    { titulo: 'Cálculo de Impostos', descricao: 'ICMS, PIS, COFINS, IPI calculados automaticamente', dataHora: '15/01/2025 — 14:32:05', tipo: 'info' },
    { titulo: 'Nota Gerada no Sistema', descricao: 'Usuário: carlos.silva@premiumlub.com.br — Filial: Matriz', dataHora: '15/01/2025 — 14:30:00', tipo: 'info' },
  ],
  xml: `<nfeProc xmlns="http://www.portalfiscal.inf.br/nfe" versao="4.00">
  <NFe>
    <infNFe versao="4.00" Id="NFe35250712345678901234550010001234567890123456">
      <ide>
        <cUF>35</cUF>
        <cNF>12345678</cNF>
        <natOp>Venda de Mercadoria</natOp>
        <mod>55</mod>
        <serie>1</serie>
        <nNF>123456</nNF>
        <dhEmi>2025-01-15T14:30:00-03:00</dhEmi>
        <dhSaiEnt>2025-01-15T14:30:00-03:00</dhSaiEnt>
        <tpNF>1</tpNF>
        <idDest>1</idDest>
        <cMunFG>3550308</cMunFG>
        <tpImp>1</tpImp>
        <tpEmis>1</tpEmis>
        <cDV>6</cDV>
        <tpAmb>1</tpAmb>
        <finNFe>1</finNFe>
        <indFinal>0</indFinal>
        <indPres>0</indPres>
        <procEmi>0</procEmi>
        <verProc>3.2.1</verProc>
      </ide>
      <emit>
        <CNPJ>25526515000150</CNPJ>
        <xNome>Premium Lub Distribuidora LTDA</xNome>
        <xFant>Premium Lub</xFant>
        <enderEmit>
          <xLgr>Av. Paulista</xLgr>
          <nro>1578</nro>
          <xCpl>10 andar</xCpl>
          <xBairro>Bela Vista</xBairro>
          <cMun>3550308</cMun>
          <xMun>Sao Paulo</xMun>
          <UF>SP</UF>
          <CEP>01310100</CEP>
          <cPais>1058</cPais>
          <xPais>Brasil</xPais>
          <fone>1134567890</fone>
        </enderEmit>
        <IE>123456789012</IE>
        <IM>123456789</IM>
        <CNAE>4681401</CNAE>
        <CRT>3</CRT>
      </emit>
      <dest>
        <CNPJ>18392741000123</CNPJ>
        <xNome>Auto Mecanica Central LTDA</xNome>
        <enderDest>
          <xLgr>Rua das Industrias</xLgr>
          <nro>432</nro>
          <xCpl>Galpao 8</xCpl>
          <xBairro>Distrito Industrial</xBairro>
          <cMun>3509502</cMun>
          <xMun>Campinas</xMun>
          <UF>SP</UF>
          <CEP>13045720</CEP>
          <cPais>1058</cPais>
          <xPais>Brasil</xPais>
          <fone>1934561234</fone>
        </enderDest>
        <IE>987654321098</IE>
        <indIEDest>1</indIEDest>
      </dest>
    </infNFe>
  </NFe>
</nfeProc>`,
  protocolo: '13525001234567890123456789012345678901234',
  digestValue: 'k8H2dF9gL5mN3pQ7rS1tU4vW6xY0zA2bC4dE6fG8=',
  usuario: 'Carlos Silva',
  emailUsuario: 'carlos.silva@premiumlub.com.br',
  ipOrigem: '192.168.1.142',
  sistema: 'Premium Lub ERP v3.2.1',
  ambiente: 'Produção',
}

const withInvoiceOverrides = (overrides: Partial<InvoiceData>): InvoiceData => ({
  ...invoice,
  ...overrides,
  emitente: { ...invoice.emitente, ...overrides.emitente },
  destinatario: { ...invoice.destinatario, ...overrides.destinatario },
  totais: { ...invoice.totais, ...overrides.totais },
  pagamento: { ...invoice.pagamento, ...overrides.pagamento },
  transporte: { ...invoice.transporte, ...overrides.transporte },
  itens: overrides.itens ?? invoice.itens,
  impostos: overrides.impostos ?? invoice.impostos,
  volumes: overrides.volumes ?? invoice.volumes,
  historico: overrides.historico ?? invoice.historico,
})

export const invoices: InvoiceData[] = [
  withInvoiceOverrides({
    id: 'nfe-000123456',
    tipoMovimento: 'Nota Venda',
    top: '1101 - Venda lubrificantes',
    natureza: 'Venda de mercadoria adquirida de terceiros',
    statusSefaz: 'Autorizada',
    tempoAutorizacaoMin: 2,
    certificadoStatus: 'A1 válido até 18/11/2026',
    insight: 'Autorização dentro do tempo normal.',
  }),
  withInvoiceOverrides({
    id: 'nfe-000123612',
    numero: '000123612',
    chave: '35250712345678901234550010001236127890123456',
    status: 'Pendente',
    filial: 'São Luís',
    dataEmissao: '14/07/2026',
    dataHora: '14/07/2026 às 11:18',
    tipoMovimento: 'Nota Venda',
    top: '1102 - Venda atacado',
    natureza: 'Venda atacado com entrega futura',
    statusSefaz: 'Aguardando autorização',
    tempoAutorizacaoMin: 36,
    certificadoStatus: 'A1 válido até 18/11/2026',
    insight: 'Acima do tempo médio. Verificar retorno SEFAZ-MA.',
    destinatario: {
      nome: 'Posto Avenida Norte LTDA',
      fantasia: 'Posto Avenida Norte',
      cnpj: '11.240.882/0001-45',
      municipio: 'São Luís',
      uf: 'MA',
      email: 'compras@avenidanorte.com.br',
    },
    totais: { produtos: 8420.9, frete: 320, seguro: 0, desconto: 180, outrasDespesas: 0, ipi: 0, totalNota: 8560.9 },
    pagamento: { forma: '01 — Prazo', meio: 'Boleto Bancário', parcelas: 3, valor: 8560.9, vencimento: '14/08/2026', status: 'Aguardando faturamento' },
    historico: [
      { titulo: 'Aguardando retorno SEFAZ', descricao: 'Lote recebido, sem autorização final.', dataHora: '14/07/2026 — 11:21:40', tipo: 'warning' },
      { titulo: 'Envio para SEFAZ-MA', descricao: 'Lote: 041 — Recibo: 212600012345612', dataHora: '14/07/2026 — 11:21:03', tipo: 'info' },
      { titulo: 'Nota Gerada no Sistema', descricao: 'Usuário: carlos.silva@premiumlub.com.br — Filial: São Luís', dataHora: '14/07/2026 — 11:18:00', tipo: 'info' },
    ],
  }),
  withInvoiceOverrides({
    id: 'nfe-000123640',
    numero: '000123640',
    chave: '35250712345678901234550010001236407890123456',
    status: 'Rejeitada',
    filial: 'Imperatriz',
    dataEmissao: '14/07/2026',
    dataHora: '14/07/2026 às 09:44',
    tipoMovimento: 'Nota Venda',
    top: '1205 - Venda interestadual',
    natureza: 'Venda interestadual para contribuinte',
    statusSefaz: 'Rejeição 778',
    motivoRejeicao: 'Informado NCM inexistente no item 3.',
    tempoAutorizacaoMin: 1,
    certificadoStatus: 'A1 válido até 18/11/2026',
    insight: 'Corrigir cadastro fiscal do produto antes de reenviar.',
    destinatario: {
      nome: 'Transportes Tocantins EIRELI',
      fantasia: 'Tocantins Log',
      cnpj: '04.885.771/0001-62',
      municipio: 'Araguaína',
      uf: 'TO',
      email: 'fiscal@tocantinslog.com.br',
    },
    totais: { produtos: 3210, frete: 0, seguro: 0, desconto: 0, outrasDespesas: 0, ipi: 0, totalNota: 3210 },
    historico: [
      { titulo: 'Rejeitada pela SEFAZ', descricao: 'Rejeição 778 — NCM informado inexistente.', dataHora: '14/07/2026 — 09:45:12', tipo: 'danger', detalhes: 'Item 3: NCM 8421.31.99 não localizado na tabela vigente.' },
      { titulo: 'Envio para SEFAZ-MA', descricao: 'Lote: 042 — Recibo: 212600012345640', dataHora: '14/07/2026 — 09:45:00', tipo: 'info' },
      { titulo: 'Nota Gerada no Sistema', descricao: 'Usuário: ana.fiscal@premiumlub.com.br — Filial: Imperatriz', dataHora: '14/07/2026 — 09:44:00', tipo: 'info' },
    ],
  }),
  withInvoiceOverrides({
    id: 'nfe-000123701',
    numero: '000123701',
    chave: '35250712345678901234550010001237017890123456',
    status: 'Autorizada',
    filial: 'Belém',
    dataEmissao: '13/07/2026',
    dataHora: '13/07/2026 às 16:08',
    tipoMovimento: 'Nota Venda',
    top: '1101 - Venda lubrificantes',
    natureza: 'Venda de mercadoria adquirida de terceiros',
    statusSefaz: 'Autorizada',
    tempoAutorizacaoMin: 4,
    riscoCancelamentoHoras: 19,
    certificadoStatus: 'A1 válido até 18/11/2026',
    insight: 'Prazo de cancelamento próximo. Conferir solicitação do cliente.',
    destinatario: {
      nome: 'Oficina Tapajós Serviços LTDA',
      fantasia: 'Oficina Tapajós',
      cnpj: '27.915.330/0001-18',
      municipio: 'Belém',
      uf: 'PA',
      email: 'financeiro@oficinatapajos.com.br',
    },
    totais: { produtos: 1240.5, frete: 80, seguro: 0, desconto: 40, outrasDespesas: 0, ipi: 0, totalNota: 1280.5 },
  }),
  withInvoiceOverrides({
    id: 'nfe-000123820',
    numero: '000123820',
    chave: '35250712345678901234550010001238207890123456',
    status: 'Cancelada',
    filial: 'Teresina',
    dataEmissao: '12/07/2026',
    dataHora: '12/07/2026 às 10:25',
    tipoMovimento: 'Devolução',
    top: '2201 - Devolução cliente',
    natureza: 'Devolução de venda',
    statusSefaz: 'Cancelada',
    motivoRejeicao: 'Cancelamento homologado por duplicidade operacional.',
    tempoAutorizacaoMin: 3,
    certificadoStatus: 'A1 válido até 18/11/2026',
    insight: 'Cancelamento concluído. XML e evento disponíveis.',
    destinatario: {
      nome: 'Auto Peças Delta LTDA',
      fantasia: 'Delta Auto Peças',
      cnpj: '35.182.904/0001-70',
      municipio: 'Teresina',
      uf: 'PI',
      email: 'nfe@deltaautopecas.com.br',
    },
    totais: { produtos: 920, frete: 0, seguro: 0, desconto: 0, outrasDespesas: 0, ipi: 0, totalNota: 920 },
    historico: [
      { titulo: 'Cancelamento homologado', descricao: 'Evento 110111 registrado na SEFAZ.', dataHora: '12/07/2026 — 10:38:12', tipo: 'success' },
      { titulo: 'Cancelamento solicitado', descricao: 'Justificativa: duplicidade operacional.', dataHora: '12/07/2026 — 10:35:44', tipo: 'warning' },
      { titulo: 'Autorizada pela SEFAZ', descricao: 'Protocolo 13525001234567890123456789012345678901234', dataHora: '12/07/2026 — 10:28:18', tipo: 'success' },
    ],
  }),
  withInvoiceOverrides({
    id: 'nfe-000124010',
    numero: '000124010',
    chave: '35250712345678901234550010001240107890123456',
    status: 'Denegada',
    filial: 'Parauapebas',
    dataEmissao: '11/07/2026',
    dataHora: '11/07/2026 às 15:40',
    tipoMovimento: 'Nota Venda',
    top: '1102 - Venda atacado',
    natureza: 'Venda atacado com entrega imediata',
    statusSefaz: 'Denegada',
    motivoRejeicao: 'Destinatário com irregularidade fiscal na UF.',
    tempoAutorizacaoMin: 2,
    certificadoStatus: 'A1 válido até 18/11/2026',
    insight: 'Não reenviar sem revisão cadastral do parceiro.',
    destinatario: {
      nome: 'Mineração Serra Norte SA',
      fantasia: 'Serra Norte',
      cnpj: '07.440.192/0001-09',
      municipio: 'Parauapebas',
      uf: 'PA',
      email: 'fiscal@serranorte.com.br',
    },
    totais: { produtos: 18750, frete: 650, seguro: 0, desconto: 500, outrasDespesas: 0, ipi: 0, totalNota: 18900 },
  }),
  withInvoiceOverrides({
    id: 'nfe-000124082',
    numero: '000124082',
    chave: '35250712345678901234550010001240827890123456',
    status: 'Autorizada',
    filial: 'Marabá',
    dataEmissao: '10/07/2026',
    dataHora: '10/07/2026 às 13:12',
    tipoMovimento: 'Nota Venda',
    top: '1301 - Venda balcão',
    natureza: 'Venda presencial varejo',
    statusSefaz: 'Autorizada',
    tempoAutorizacaoMin: 1,
    certificadoStatus: 'A1 válido até 18/11/2026',
    insight: 'Venda varejo sem pendência fiscal.',
    destinatario: {
      nome: 'Cliente Consumidor Identificado',
      fantasia: 'Consumidor final',
      cnpj: '***.***.***-**',
      municipio: 'Marabá',
      uf: 'PA',
      email: 'cliente@premiumlub.com.br',
    },
    totais: { produtos: 486.9, frete: 0, seguro: 0, desconto: 12, outrasDespesas: 0, ipi: 0, totalNota: 474.9 },
  }),
  withInvoiceOverrides({
    id: 'nfe-000124170',
    numero: '000124170',
    chave: '35250712345678901234550010001241707890123456',
    status: 'Pendente',
    filial: 'Santarém',
    dataEmissao: '09/07/2026',
    dataHora: '09/07/2026 às 17:55',
    tipoMovimento: 'Nota Venda',
    top: '1101 - Venda lubrificantes',
    natureza: 'Venda de mercadoria adquirida de terceiros',
    statusSefaz: 'Contingência',
    tempoAutorizacaoMin: 148,
    certificadoStatus: 'A1 válido até 18/11/2026',
    insight: 'Nota em contingência. Monitorar transmissão de retorno.',
    destinatario: {
      nome: 'Agrícola Rio Tapajós LTDA',
      fantasia: 'Rio Tapajós Agro',
      cnpj: '23.104.551/0001-90',
      municipio: 'Santarém',
      uf: 'PA',
      email: 'compras@riotapajosagro.com.br',
    },
    totais: { produtos: 6420, frete: 250, seguro: 0, desconto: 120, outrasDespesas: 0, ipi: 0, totalNota: 6550 },
  }),
]

export const formatCurrency = (value: number) =>
  new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 2,
  }).format(value)

export const formatChave = (chave: string) =>
  chave.replace(/(.{4})/g, '$1 ').trim()

export const getInvoices = () => invoices

export const getInvoice = (id?: string) =>
  invoices.find((item) => item.id === id || item.numero === id || item.chave === id) ?? invoices[0]
