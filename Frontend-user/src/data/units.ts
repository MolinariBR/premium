export interface UnitFinance {
  month: string
  bruto: number
  liquido: number
}

export interface Unit {
  id: string
  name: string
  segment: string
  city: string
  manager: string
  bruto: number
  liquido: number
  date: string
  employees: number
  status: 'ativa' | 'em expansão' | 'manutenção'
  color: string
  goal: number
  pendingIssues: number
  stockAlerts: number
  salesToday: number
  history: UnitFinance[]
}

const gen = (
  id: string,
  name: string,
  segment: string,
  city: string,
  manager: string,
  bruto: number,
  liquido: number,
  employees: number,
  status: Unit['status'],
  color: string,
  goal: number,
  pendingIssues: number,
  stockAlerts: number,
  salesToday: number,
): Unit => {
  const months = ['Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out']
  const history = months.map((m, i) => {
    const factor = 0.72 + i * 0.055
    return {
      month: m,
      bruto: Math.round(bruto * factor),
      liquido: Math.round(liquido * factor),
    }
  })
  return {
    id,
    name,
    segment,
    city,
    manager,
    bruto,
    liquido,
    date: '15/10/2024',
    employees,
    status,
    color,
    goal,
    pendingIssues,
    stockAlerts,
    salesToday,
    history,
  }
}

export const units: Unit[] = [
  gen('imperatriz', 'Imperatriz (Premium Lub)', 'Premium Lubrificantes', 'Imperatriz - MA', 'Carlos Menezes', 1284500, 412300, 48, 'ativa', '#6366f1', 1220000, 3, 5, 47),
  gen('premium-pneus-imperatriz', 'Premium Pneus (Imperatriz)', 'Premium Lub Pneus', 'Imperatriz - MA', 'Renata Alves', 642800, 198400, 32, 'ativa', '#f59e0b', 620000, 2, 3, 28),
  gen('ananindeua', 'Ananindeua', 'Premium Lub', 'Ananindeua - PA', 'Fernando Dias', 987200, 301600, 27, 'ativa', '#10b981', 940000, 1, 4, 36),
  gen('bacabal', 'Bacabal', 'Premium Lub', 'Bacabal - MA', 'Patrícia Rocha', 428900, 132700, 19, 'ativa', '#ec4899', 455000, 4, 7, 18),
  gen('balsas-i', 'Balsas I', 'Premium Lub', 'Balsas - MA', 'João Batista', 756300, 221900, 24, 'em expansão', '#06b6d4', 780000, 2, 4, 31),
  gen('balsas-ii', 'Balsas II', 'Premium Lubrificantes', 'Balsas - MA', 'Marcos Vieira', 512400, 164800, 21, 'ativa', '#8b5cf6', 540000, 5, 8, 22),
  gen('pinheiro', 'Pinheiro', 'Premium Lub', 'Pinheiro - MA', 'Aline Souza', 389600, 118200, 16, 'manutenção', '#ef4444', 430000, 7, 11, 13),
  gen('santa-ines', 'Santa Inês', 'Premium Lub', 'Santa Inês - MA', 'Roberto Lima', 1102700, 358400, 41, 'ativa', '#14b8a6', 1040000, 2, 5, 43),
  gen('sao-luis', 'São Luís', 'Premium Lub', 'São Luís - MA', 'Cláudia Freitas', 673500, 205100, 23, 'em expansão', '#f97316', 700000, 3, 6, 25),
  gen('acailandia', 'Trevo Lub (Açailândia)', 'Trevo Lub', 'Açailândia - MA', 'Thiago Nunes', 341200, 108900, 14, 'ativa', '#3b82f6', 360000, 2, 5, 16),
]

export const getUnit = (id: string) => units.find((u) => u.id === id)

export const formatCurrency = (value: number) =>
  new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0,
  }).format(value)
