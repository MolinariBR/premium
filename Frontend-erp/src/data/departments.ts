import {
  Monitor,
  PackageSearch,
  BadgeDollarSign,
  Users,
  Wallet,
  TrendingUp,
  Wrench,
  type LucideIcon,
} from 'lucide-react'

export interface Department {
  id: string
  name: string
  description: string
  manager: string
  employees: number
  budget: number
  expenses: number
  result: number
  date: string
  status: 'ativo' | 'em expansão' | 'manutenção'
  color: string
  icon: LucideIcon
}

const gen = (
  id: string,
  name: string,
  description: string,
  manager: string,
  employees: number,
  budget: number,
  expenses: number,
  status: Department['status'],
  color: string,
  icon: LucideIcon,
): Department => ({
  id,
  name,
  description,
  manager,
  employees,
  budget,
  expenses,
  result: budget - expenses,
  date: '15/10/2024',
  status,
  color,
  icon,
})

export const departments: Department[] = [
  gen('cpd', 'CPD', 'Tecnologia da Informação e Suporte Técnico', 'Luciana Martins', 12, 320000, 285000, 'ativo', '#6366f1', Monitor),
  gen('inventario', 'Inventário', 'Controle de Estoque e Suprimentos', 'Ricardo Barbosa', 18, 180000, 142000, 'ativo', '#10b981', PackageSearch),
  gen('financeiro', 'Financeiro', 'Gestão Financeira e Contas a Pagar/Receber', 'Tatiane Oliveira', 9, 250000, 198000, 'ativo', '#f59e0b', BadgeDollarSign),
  gen('rh', 'RH (Recursos Humanos)', 'Recrutamento, Folha e Benefícios', 'Marina Costa', 7, 210000, 176000, 'ativo', '#ec4899', Users),
  gen('caixa', 'Caixa', 'Movimentação de Caixa e Faturamento', 'André Santos', 6, 150000, 98000, 'ativo', '#06b6d4', Wallet),
  gen('vendas', 'Vendas', 'Equipe Comercial e Novos Negócios', 'Rafael Duarte', 22, 520000, 410000, 'em expansão', '#f97316', TrendingUp),
  gen('servicos', 'Serviços', 'Ordem de Serviço e Atendimento ao Cliente', 'Carla Nogueira', 15, 280000, 215000, 'ativo', '#8b5cf6', Wrench),
]

export const getDepartment = (id: string) => departments.find((d) => d.id === id)

export const formatCurrency = (value: number) =>
  new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0,
  }).format(value)