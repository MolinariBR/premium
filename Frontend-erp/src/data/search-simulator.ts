export type EmployeeRole = 'vendedor' | 'financeiro' | 'estoque' | 'gerente' | 'fiscal' | 'rh'

export type SearchEmployee = {
  id: string
  name: string
  email: string
  role: EmployeeRole
  departmentId: string
  departmentName: string
  unit: string
  status: 'ativo' | 'ferias' | 'afastado'
}

export type SearchSaleItem = {
  productId: string
  quantity: number
  total: number
}

export type SearchReceipt = {
  id: string
  saleId: string
  method: 'boleto' | 'pix' | 'cartao' | 'dinheiro'
  status: 'pago' | 'pendente' | 'parcial'
  value: number
  issuedAt: string
}

export type SearchAttachment = {
  id: string
  saleId: string
  type: 'nota' | 'recibo' | 'danfe' | 'xml' | 'boleto'
  label: string
  description: string
  route?: string
}

export type SearchSale = {
  id: string
  sellerId: string
  customer: string
  departmentId: string
  unit: string
  issuedAt: string
  status: 'faturada' | 'em_separacao' | 'pendente_financeiro' | 'cancelada'
  total: number
  invoiceNumber?: string
  invoiceKey?: string
  items: SearchSaleItem[]
  receiptIds: string[]
  attachmentIds: string[]
}

export const employeeRoleLabels: Record<EmployeeRole, string> = {
  vendedor: 'Vendedor',
  financeiro: 'Financeiro',
  estoque: 'Estoque',
  gerente: 'Gerente',
  fiscal: 'Fiscal',
  rh: 'RH',
}

export const employeeRoleSearchFocus: Record<EmployeeRole, string> = {
  vendedor: 'Vendas, clientes, produtos vendidos, notas e recibos ligados ao vendedor.',
  financeiro: 'Recibos, pagamentos, status financeiro, notas e clientes.',
  estoque: 'Produtos, quantidade vendida, separação, fornecedores e movimentações.',
  gerente: 'Visão consolidada por pessoa, venda, departamento, valor e pendência.',
  fiscal: 'NF-e, XML, chave, impostos, eventos fiscais e DANFE.',
  rh: 'Funcionários, cargos, setores e vínculo com departamento.',
}

export const searchEmployees: SearchEmployee[] = [
  {
    id: 'emp-carlos-silva',
    name: 'Carlos Silva',
    email: 'carlos.silva@premiumlub.com.br',
    role: 'vendedor',
    departmentId: 'vendas',
    departmentName: 'Vendas',
    unit: 'Matriz',
    status: 'ativo',
  },
  {
    id: 'emp-mariana-costa',
    name: 'Mariana Costa',
    email: 'mariana.costa@premiumlub.com.br',
    role: 'financeiro',
    departmentId: 'financeiro',
    departmentName: 'Financeiro',
    unit: 'Matriz',
    status: 'ativo',
  },
  {
    id: 'emp-ricardo-barbosa',
    name: 'Ricardo Barbosa',
    email: 'ricardo.barbosa@premiumlub.com.br',
    role: 'estoque',
    departmentId: 'inventario',
    departmentName: 'Inventário',
    unit: 'Imperatriz',
    status: 'ativo',
  },
  {
    id: 'emp-rafael-duarte',
    name: 'Rafael Duarte',
    email: 'rafael.duarte@premiumlub.com.br',
    role: 'gerente',
    departmentId: 'vendas',
    departmentName: 'Vendas',
    unit: 'Matriz',
    status: 'ativo',
  },
  {
    id: 'emp-ana-paula-fiscal',
    name: 'Ana Paula Fiscal',
    email: 'ana.fiscal@premiumlub.com.br',
    role: 'fiscal',
    departmentId: 'financeiro',
    departmentName: 'Fiscal',
    unit: 'Matriz',
    status: 'ativo',
  },
]

export const searchReceipts: SearchReceipt[] = [
  { id: 'REC-2026-0182', saleId: 'VEN-2026-1042', method: 'boleto', status: 'parcial', value: 1680.9, issuedAt: '11/07/2026' },
  { id: 'REC-2026-0183', saleId: 'VEN-2026-1042', method: 'pix', status: 'pago', value: 1301.7, issuedAt: '11/07/2026' },
  { id: 'REC-2026-0201', saleId: 'VEN-2026-1088', method: 'cartao', status: 'pago', value: 745, issuedAt: '10/07/2026' },
  { id: 'REC-2026-0215', saleId: 'VEN-2026-1120', method: 'boleto', status: 'pendente', value: 428, issuedAt: '09/07/2026' },
]

export const searchAttachments: SearchAttachment[] = [
  {
    id: 'ANX-NFE-000123456',
    saleId: 'VEN-2026-1042',
    type: 'nota',
    label: 'NF-e 000123456',
    description: 'Nota fiscal autorizada vinculada à venda de Carlos Silva.',
    route: '/nfe',
  },
  {
    id: 'ANX-DANFE-000123456',
    saleId: 'VEN-2026-1042',
    type: 'danfe',
    label: 'DANFE 000123456',
    description: 'Documento auxiliar da NF-e para impressão e conferência.',
    route: '/nfe',
  },
  {
    id: 'ANX-XML-000123456',
    saleId: 'VEN-2026-1042',
    type: 'xml',
    label: 'XML 000123456',
    description: 'XML fiscal anexado à venda e disponível na aba da nota.',
    route: '/nfe',
  },
  {
    id: 'ANX-REC-0182',
    saleId: 'VEN-2026-1042',
    type: 'recibo',
    label: 'Recibo REC-2026-0182',
    description: 'Recibo parcial do boleto da venda VEN-2026-1042.',
  },
]

export const searchSales: SearchSale[] = [
  {
    id: 'VEN-2026-1042',
    sellerId: 'emp-carlos-silva',
    customer: 'Auto Mecânica Central LTDA',
    departmentId: 'vendas',
    unit: 'Matriz',
    issuedAt: '11/07/2026',
    status: 'faturada',
    total: 2982.6,
    invoiceNumber: '000123456',
    invoiceKey: '35250712345678901234550010001234567890123456',
    items: [
      { productId: '1', quantity: 12, total: 838.8 },
      { productId: '2', quantity: 10, total: 285 },
      { productId: '4', quantity: 1, total: 745 },
    ],
    receiptIds: ['REC-2026-0182', 'REC-2026-0183'],
    attachmentIds: ['ANX-NFE-000123456', 'ANX-DANFE-000123456', 'ANX-XML-000123456', 'ANX-REC-0182'],
  },
  {
    id: 'VEN-2026-1088',
    sellerId: 'emp-carlos-silva',
    customer: 'Posto Trevo Diesel',
    departmentId: 'vendas',
    unit: 'Imperatriz',
    issuedAt: '10/07/2026',
    status: 'em_separacao',
    total: 745,
    items: [{ productId: '4', quantity: 1, total: 745 }],
    receiptIds: ['REC-2026-0201'],
    attachmentIds: [],
  },
  {
    id: 'VEN-2026-1120',
    sellerId: 'emp-carlos-silva',
    customer: 'Frota Norte Transportes',
    departmentId: 'vendas',
    unit: 'Ananindeua',
    issuedAt: '09/07/2026',
    status: 'pendente_financeiro',
    total: 428,
    items: [{ productId: '1', quantity: 1, total: 428 }],
    receiptIds: ['REC-2026-0215'],
    attachmentIds: [],
  },
]
