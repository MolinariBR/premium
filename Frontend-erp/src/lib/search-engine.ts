import type { Product } from '@/data/pricing-engine'
import { departments } from '@/data/departments'
import { getInvoice } from '@/data/invoices'
import {
  employeeRoleLabels,
  searchAttachments,
  searchEmployees,
  searchReceipts,
  searchSales,
  type EmployeeRole,
  type SearchEmployee,
  type SearchSale,
} from '@/data/search-simulator'

export type SearchEntityType = 'usuario' | 'venda' | 'nota' | 'recibo' | 'produto' | 'departamento' | 'anexo'

export type SearchRelation = {
  type: SearchEntityType
  label: string
  value: string
  route?: string
}

export type SearchResult = {
  id: string
  type: SearchEntityType
  title: string
  subtitle: string
  description: string
  route?: string
  tags: string[]
  highlights: string[]
  related: SearchRelation[]
  searchableText: string
  targetRoles: EmployeeRole[]
  priority: number
}

export type SearchContext = {
  products: Product[]
  role: EmployeeRole
}

export const searchResultTypeLabels: Record<SearchEntityType, string> = {
  usuario: 'Pessoas',
  venda: 'Vendas',
  nota: 'Notas',
  recibo: 'Recibos',
  produto: 'Produtos',
  departamento: 'Setores',
  anexo: 'Anexos',
}

const allRoles: EmployeeRole[] = ['vendedor', 'financeiro', 'estoque', 'gerente', 'fiscal', 'rh']

function normalize(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 2,
  }).format(value)
}

function employeeSales(employeeId: string) {
  return searchSales.filter((sale) => sale.sellerId === employeeId)
}

function saleReceipts(sale: SearchSale) {
  return searchReceipts.filter((receipt) => sale.receiptIds.includes(receipt.id))
}

function saleAttachments(sale: SearchSale) {
  return searchAttachments.filter((attachment) => sale.attachmentIds.includes(attachment.id))
}

function saleProducts(sale: SearchSale, products: Product[]) {
  return sale.items
    .map((item) => products.find((product) => product.id === item.productId))
    .filter((product): product is Product => Boolean(product))
}

function roleHighlightsForEmployee(employee: SearchEmployee, sales: SearchSale[], products: Product[], role: EmployeeRole) {
  const total = sales.reduce((sum, sale) => sum + sale.total, 0)
  const receipts = sales.flatMap(saleReceipts)
  const invoices = sales.filter((sale) => sale.invoiceNumber)
  const productNames = [...new Set(sales.flatMap((sale) => saleProducts(sale, products).map((product) => product.name)))].slice(0, 3)

  if (role === 'financeiro') {
    return [
      `${receipts.length} recibos vinculados`,
      `${formatCurrency(receipts.reduce((sum, receipt) => sum + receipt.value, 0))} em recibos`,
      `${sales.filter((sale) => sale.status === 'pendente_financeiro').length} venda(s) com pendência financeira`,
    ]
  }

  if (role === 'estoque') {
    const itemCount = sales.reduce((sum, sale) => sum + sale.items.reduce((itemSum, item) => itemSum + item.quantity, 0), 0)
    return [
      `${itemCount} itens vendidos`,
      `Produtos: ${productNames.join(', ') || 'sem itens vinculados'}`,
      `${sales.filter((sale) => sale.status === 'em_separacao').length} venda(s) em separação`,
    ]
  }

  if (role === 'fiscal') {
    return [
      `${invoices.length} NF-e vinculada(s)`,
      `${sales.flatMap(saleAttachments).filter((attachment) => attachment.type === 'xml').length} XML anexado(s)`,
      `${sales.flatMap(saleAttachments).filter((attachment) => attachment.type === 'danfe').length} DANFE anexado(s)`,
    ]
  }

  if (role === 'rh') {
    return [
      `${employeeRoleLabels[employee.role]} em ${employee.departmentName}`,
      `Unidade ${employee.unit}`,
      `Status ${employee.status}`,
    ]
  }

  return [
    `${formatCurrency(total)} vendido no período`,
    `${sales.length} venda(s) vinculada(s)`,
    `${invoices.length} nota(s) e ${receipts.length} recibo(s)`,
  ]
}

function buildEmployeeResults(products: Product[], role: EmployeeRole): SearchResult[] {
  return searchEmployees.map((employee) => {
    const sales = employeeSales(employee.id)
    const highlights = roleHighlightsForEmployee(employee, sales, products, role)
    const related = sales.slice(0, 3).map<SearchRelation>((sale) => ({
      type: 'venda',
      label: sale.id,
      value: `${sale.customer} - ${formatCurrency(sale.total)}`,
    }))

    return {
      id: employee.id,
      type: 'usuario',
      title: employee.name,
      subtitle: `${employeeRoleLabels[employee.role]} - ${employee.departmentName} - ${employee.unit}`,
      description: highlights.join(' | '),
      route: '/usuarios',
      tags: [employee.role, employee.departmentName, employee.unit, employee.email],
      highlights,
      related,
      searchableText: [
        employee.name,
        employee.email,
        employee.role,
        employee.departmentName,
        employee.unit,
        ...sales.map((sale) => `${sale.id} ${sale.customer} ${sale.invoiceNumber || ''}`),
      ].join(' '),
      targetRoles: allRoles,
      priority: employee.role === role ? 16 : 10,
    }
  })
}

function buildSaleResults(products: Product[]): SearchResult[] {
  return searchSales.map((sale) => {
    const seller = searchEmployees.find((employee) => employee.id === sale.sellerId)
    const receipts = saleReceipts(sale)
    const attachments = saleAttachments(sale)
    const relatedProducts = saleProducts(sale, products)

    return {
      id: sale.id,
      type: 'venda',
      title: sale.id,
      subtitle: `${sale.customer} - ${seller?.name || 'Vendedor não informado'}`,
      description: `${formatCurrency(sale.total)} - ${sale.status.replaceAll('_', ' ')} - ${sale.issuedAt}`,
      route: '/vendas',
      tags: [sale.customer, sale.status, sale.unit, seller?.name || '', sale.invoiceNumber || ''],
      highlights: [
        `${relatedProducts.length} produto(s) na venda`,
        `${receipts.length} recibo(s)`,
        `${attachments.length} anexo(s)`,
      ],
      related: [
        ...(sale.invoiceNumber ? [{ type: 'nota' as const, label: `NF-e ${sale.invoiceNumber}`, value: sale.invoiceKey || '', route: '/nfe' }] : []),
        ...receipts.map((receipt) => ({ type: 'recibo' as const, label: receipt.id, value: `${receipt.status} - ${formatCurrency(receipt.value)}` })),
        ...relatedProducts.map((product) => ({ type: 'produto' as const, label: product.name, value: product.sku, route: '/produtos-servicos' })),
      ],
      searchableText: [
        sale.id,
        sale.customer,
        sale.status,
        sale.unit,
        sale.invoiceNumber,
        sale.invoiceKey,
        seller?.name,
        ...relatedProducts.map((product) => `${product.name} ${product.code} ${product.sku}`),
        ...receipts.map((receipt) => `${receipt.id} ${receipt.status} ${receipt.method}`),
      ].join(' '),
      targetRoles: ['vendedor', 'financeiro', 'estoque', 'gerente', 'fiscal'],
      priority: 14,
    }
  })
}

function buildInvoiceResults(): SearchResult[] {
  const invoice = getInvoice()
  return [
    {
      id: `nota-${invoice.numero}`,
      type: 'nota',
      title: `NF-e ${invoice.numero}`,
      subtitle: `${invoice.destinatario.nome} - ${invoice.status}`,
      description: `${formatCurrency(invoice.totais.totalNota)} - emitida por ${invoice.usuario}`,
      route: '/nfe',
      tags: [invoice.numero, invoice.chave, invoice.status, invoice.usuario, invoice.destinatario.nome],
      highlights: [
        `${invoice.itens.length} itens na nota`,
        `${invoice.impostos.length} grupos tributários`,
        `Recibo ${invoice.pagamento.status.toLowerCase()}`,
      ],
      related: [
        { type: 'usuario', label: invoice.usuario, value: invoice.emailUsuario },
        { type: 'anexo', label: 'XML da NF-e', value: invoice.chave, route: '/nfe' },
        { type: 'recibo', label: invoice.pagamento.forma, value: formatCurrency(invoice.pagamento.valor) },
      ],
      searchableText: [
        invoice.numero,
        invoice.chave,
        invoice.usuario,
        invoice.emailUsuario,
        invoice.destinatario.nome,
        invoice.destinatario.fantasia,
        invoice.pagamento.forma,
        ...invoice.itens.map((item) => `${item.codigo} ${item.descricao}`),
      ].join(' '),
      targetRoles: ['vendedor', 'financeiro', 'gerente', 'fiscal'],
      priority: 15,
    },
  ]
}

function buildReceiptResults(): SearchResult[] {
  return searchReceipts.map((receipt) => {
    const sale = searchSales.find((entry) => entry.id === receipt.saleId)
    const seller = searchEmployees.find((employee) => employee.id === sale?.sellerId)

    return {
      id: receipt.id,
      type: 'recibo',
      title: receipt.id,
      subtitle: `${receipt.status} - ${receipt.method}`,
      description: `${formatCurrency(receipt.value)} vinculado à venda ${receipt.saleId}`,
      route: '/transacoes',
      tags: [receipt.status, receipt.method, receipt.saleId, sale?.customer || '', seller?.name || ''],
      highlights: [
        `Venda ${receipt.saleId}`,
        sale?.customer || 'Cliente não informado',
        seller ? `Vendedor ${seller.name}` : 'Sem vendedor',
      ],
      related: [
        { type: 'venda', label: receipt.saleId, value: sale?.customer || '' },
        ...(seller ? [{ type: 'usuario' as const, label: seller.name, value: seller.email }] : []),
      ],
      searchableText: [receipt.id, receipt.status, receipt.method, receipt.saleId, sale?.customer, seller?.name].join(' '),
      targetRoles: ['financeiro', 'vendedor', 'gerente'],
      priority: 12,
    }
  })
}

function buildProductResults(products: Product[]): SearchResult[] {
  return products.map((product) => {
    const sales = searchSales.filter((sale) => sale.items.some((item) => item.productId === product.id))
    const sellers = [...new Set(sales.map((sale) => searchEmployees.find((employee) => employee.id === sale.sellerId)?.name).filter(Boolean))]
    const soldTotal = sales.reduce((sum, sale) => {
      const item = sale.items.find((entry) => entry.productId === product.id)
      return sum + (item?.total || 0)
    }, 0)

    return {
      id: product.id,
      type: 'produto',
      title: product.name,
      subtitle: `${product.code} - ${product.category}`,
      description: `${formatCurrency(product.cost.value)} de custo - ${product.pricingRuleId ? 'com regra de preço' : 'pendente de regra'}`,
      route: '/produtos-servicos',
      tags: [product.code, product.sku, product.category, product.brand, product.supplier, product.ean || ''],
      highlights: [
        `${sales.length} venda(s) vinculada(s)`,
        `${formatCurrency(soldTotal)} vendido no simulador`,
        sellers.length ? `Vendido por ${sellers.join(', ')}` : 'Sem venda vinculada',
      ],
      related: sales.map((sale) => ({ type: 'venda' as const, label: sale.id, value: sale.customer })),
      searchableText: [
        product.name,
        product.code,
        product.sku,
        product.category,
        product.brand,
        product.supplier,
        product.ean,
        product.ncm,
        ...sales.map((sale) => `${sale.id} ${sale.customer}`),
        ...sellers,
      ].join(' '),
      targetRoles: ['vendedor', 'estoque', 'gerente', 'fiscal'],
      priority: 11,
    }
  })
}

function buildDepartmentResults(): SearchResult[] {
  return departments.map((department) => {
    const employees = searchEmployees.filter((employee) => employee.departmentId === department.id)
    const sales = searchSales.filter((sale) => sale.departmentId === department.id)
    const total = sales.reduce((sum, sale) => sum + sale.total, 0)

    return {
      id: department.id,
      type: 'departamento',
      title: department.name,
      subtitle: department.description,
      description: `${department.employees} funcionários - gestor ${department.manager}`,
      route: '/departamentos',
      tags: [department.name, department.description, department.manager, department.status],
      highlights: [
        `${employees.length} pessoa(s) no simulador`,
        `${sales.length} venda(s) relacionada(s)`,
        `${formatCurrency(total)} em vendas relacionadas`,
      ],
      related: employees.map((employee) => ({ type: 'usuario' as const, label: employee.name, value: employeeRoleLabels[employee.role] })),
      searchableText: [
        department.name,
        department.description,
        department.manager,
        department.status,
        ...employees.map((employee) => `${employee.name} ${employee.email}`),
      ].join(' '),
      targetRoles: ['gerente', 'rh', 'vendedor', 'financeiro', 'estoque'],
      priority: 9,
    }
  })
}

function buildAttachmentResults(): SearchResult[] {
  return searchAttachments.map((attachment) => {
    const sale = searchSales.find((entry) => entry.id === attachment.saleId)
    const seller = searchEmployees.find((employee) => employee.id === sale?.sellerId)

    return {
      id: attachment.id,
      type: 'anexo',
      title: attachment.label,
      subtitle: `${attachment.type.toUpperCase()} - venda ${attachment.saleId}`,
      description: attachment.description,
      route: attachment.route,
      tags: [attachment.type, attachment.saleId, sale?.customer || '', seller?.name || ''],
      highlights: [
        sale?.customer || 'Cliente não informado',
        seller ? `Vendedor ${seller.name}` : 'Sem vendedor',
        attachment.route ? 'Abre detalhe da nota' : 'Arquivo demonstrativo',
      ],
      related: [
        { type: 'venda', label: attachment.saleId, value: sale?.customer || '' },
        ...(seller ? [{ type: 'usuario' as const, label: seller.name, value: seller.email }] : []),
      ],
      searchableText: [attachment.label, attachment.description, attachment.type, attachment.saleId, sale?.customer, seller?.name].join(' '),
      targetRoles: ['fiscal', 'financeiro', 'vendedor', 'gerente'],
      priority: 8,
    }
  })
}

export function buildGlobalSearchIndex({ products, role }: SearchContext): SearchResult[] {
  return [
    ...buildEmployeeResults(products, role),
    ...buildSaleResults(products),
    ...buildInvoiceResults(),
    ...buildReceiptResults(),
    ...buildProductResults(products),
    ...buildDepartmentResults(),
    ...buildAttachmentResults(),
  ]
}

function scoreResult(result: SearchResult, query: string, role: EmployeeRole) {
  const normalizedQuery = normalize(query)
  const tokens = normalizedQuery.split(/\s+/).filter(Boolean)
  const title = normalize(result.title)
  const subtitle = normalize(result.subtitle)
  const tags = normalize(result.tags.join(' '))
  const text = normalize(result.searchableText)
  const roleBoost = result.targetRoles.includes(role) ? 6 : -4

  if (!tokens.length) {
    return result.priority + roleBoost
  }

  return tokens.reduce((score, token) => {
    if (title.includes(token)) return score + 16
    if (subtitle.includes(token)) return score + 10
    if (tags.includes(token)) return score + 8
    if (text.includes(token)) return score + 4
    return score - 6
  }, result.priority + roleBoost)
}

export function searchGlobal(query: string, context: SearchContext, limit = 18) {
  const index = buildGlobalSearchIndex(context)
  const normalizedQuery = normalize(query.trim())
  const scored = index
    .map((result) => ({ result, score: scoreResult(result, normalizedQuery, context.role) }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || b.result.priority - a.result.priority)
    .map(({ result }) => result)

  if (normalizedQuery.length === 0) {
    return scored
      .filter((result) => result.targetRoles.includes(context.role))
      .slice(0, 8)
  }

  return scored.slice(0, limit)
}

export function groupSearchResults(results: SearchResult[]) {
  return results.reduce<Record<SearchEntityType, SearchResult[]>>((groups, result) => {
    groups[result.type] = [...(groups[result.type] || []), result]
    return groups
  }, {} as Record<SearchEntityType, SearchResult[]>)
}
