import { Building2, Factory, Layers3, Ruler, Tags } from 'lucide-react'

export type AuxiliaryType = 'categories' | 'brands' | 'suppliers' | 'manufacturers' | 'units'
export type AuxiliaryStatus = 'ativo' | 'em revisão' | 'inativo'

export interface AuxiliaryRecord {
  id: string
  name: string
  code: string
  description: string
  status: AuxiliaryStatus
  linkedItems: number
  owner: string
  updatedAt: string
}

export const auxiliaryGroups = [
  { id: 'categories', label: 'Categorias', singular: 'categoria', icon: Layers3 },
  { id: 'brands', label: 'Marcas', singular: 'marca', icon: Tags },
  { id: 'suppliers', label: 'Fornecedores', singular: 'fornecedor', icon: Building2 },
  { id: 'manufacturers', label: 'Fabricantes', singular: 'fabricante', icon: Factory },
  { id: 'units', label: 'Unidades de Medida', singular: 'unidade de medida', icon: Ruler },
] as const

export const auxiliaryRecords: Record<AuxiliaryType, AuxiliaryRecord[]> = {
  categories: [
    { id: 'cat-lub', name: 'Lubrificantes', code: 'CAT-001', description: 'Óleos, fluidos e lubrificantes automotivos.', status: 'ativo', linkedItems: 1284, owner: 'Produtos', updatedAt: 'Hoje 08:42' },
    { id: 'cat-fil', name: 'Filtros', code: 'CAT-002', description: 'Filtros de óleo, ar, combustível e cabine.', status: 'ativo', linkedItems: 482, owner: 'Produtos', updatedAt: 'Ontem 17:20' },
    { id: 'cat-bat', name: 'Baterias', code: 'CAT-003', description: 'Baterias automotivas e linha pesada.', status: 'ativo', linkedItems: 92, owner: 'Compras', updatedAt: '09/07/2026' },
    { id: 'cat-flu', name: 'Fluidos', code: 'CAT-004', description: 'Fluidos hidráulicos, freio e arrefecimento.', status: 'em revisão', linkedItems: 214, owner: 'Fiscal', updatedAt: '08/07/2026' },
    { id: 'cat-gra', name: 'Graxas', code: 'CAT-005', description: 'Graxas industriais, agrícolas e automotivas.', status: 'ativo', linkedItems: 156, owner: 'Produtos', updatedAt: '06/07/2026' },
    { id: 'cat-man', name: 'Manutenção', code: 'CAT-006', description: 'Serviços de oficina e manutenção preventiva.', status: 'ativo', linkedItems: 38, owner: 'Oficina', updatedAt: 'Hoje 07:58' },
    { id: 'cat-st', name: 'Serviços Técnicos', code: 'CAT-007', description: 'Serviços especializados, diagnóstico e instalação.', status: 'ativo', linkedItems: 27, owner: 'Oficina', updatedAt: '09/07/2026' },
  ],
  brands: [
    { id: 'brand-premium', name: 'Premium Lub', code: 'MAR-001', description: 'Marca própria e serviços internos Premium Lub.', status: 'ativo', linkedItems: 416, owner: 'Marketing', updatedAt: 'Hoje 08:42' },
    { id: 'brand-mobil', name: 'Mobil', code: 'MAR-002', description: 'Linha Mobil de lubrificantes e graxas.', status: 'ativo', linkedItems: 342, owner: 'Compras', updatedAt: 'Ontem 16:10' },
    { id: 'brand-shell', name: 'Shell', code: 'MAR-003', description: 'Produtos Shell para linha leve, pesada e industrial.', status: 'ativo', linkedItems: 298, owner: 'Compras', updatedAt: '08/07/2026' },
    { id: 'brand-tecfil', name: 'Tecfil', code: 'MAR-004', description: 'Filtros automotivos e linha diesel.', status: 'ativo', linkedItems: 184, owner: 'Produtos', updatedAt: '09/07/2026' },
    { id: 'brand-moura', name: 'Moura', code: 'MAR-005', description: 'Baterias automotivas e linha pesada.', status: 'em revisão', linkedItems: 62, owner: 'Compras', updatedAt: '07/07/2026' },
    { id: 'brand-pneus', name: 'Premium Pneus', code: 'MAR-006', description: 'Marca comercial ligada à operação de pneus.', status: 'ativo', linkedItems: 74, owner: 'Comercial', updatedAt: 'Hoje 09:10' },
  ],
  suppliers: [
    { id: 'sup-petrobras', name: 'Petrobras Lubrificantes', code: 'FOR-001', description: 'Fornecedor estratégico de lubrificantes e linha diesel.', status: 'ativo', linkedItems: 892, owner: 'Compras', updatedAt: 'Hoje 08:42' },
    { id: 'sup-shell', name: 'Shell Lubrificantes', code: 'FOR-002', description: 'Fornecedor linha Shell e fluidos especiais.', status: 'ativo', linkedItems: 378, owner: 'Compras', updatedAt: '08/07/2026' },
    { id: 'sup-mobil', name: 'Mobil Comercial', code: 'FOR-003', description: 'Distribuição Mobil para atacado e varejo.', status: 'ativo', linkedItems: 445, owner: 'Compras', updatedAt: 'Ontem 17:20' },
    { id: 'sup-tecfil', name: 'Tecfil Distribuição', code: 'FOR-004', description: 'Fornecedor principal da linha de filtros.', status: 'ativo', linkedItems: 287, owner: 'Compras', updatedAt: '09/07/2026' },
    { id: 'sup-castrol', name: 'Castrol Distribuidora', code: 'FOR-005', description: 'Fornecedor alternativo de lubrificantes premium.', status: 'em revisão', linkedItems: 126, owner: 'Compras', updatedAt: '06/07/2026' },
    { id: 'sup-valvoline', name: 'Valvoline Brasil', code: 'FOR-006', description: 'Linha complementar e produtos especiais.', status: 'ativo', linkedItems: 94, owner: 'Compras', updatedAt: '05/07/2026' },
    { id: 'sup-moura', name: 'Moura Distribuidora', code: 'FOR-007', description: 'Fornecedor de baterias automotivas.', status: 'ativo', linkedItems: 62, owner: 'Compras', updatedAt: 'Hoje 09:10' },
  ],
  manufacturers: [
    { id: 'fab-premium', name: 'Premium Lub', code: 'FAB-001', description: 'Fabricante/execução interna para itens e serviços próprios.', status: 'ativo', linkedItems: 416, owner: 'Produtos', updatedAt: 'Hoje 08:42' },
    { id: 'fab-petrobras', name: 'Petrobras', code: 'FAB-002', description: 'Fabricante Petrobras para lubrificantes e fluidos.', status: 'ativo', linkedItems: 640, owner: 'Compras', updatedAt: 'Ontem 17:20' },
    { id: 'fab-shell', name: 'Shell', code: 'FAB-003', description: 'Fabricante Shell para lubrificantes e linha industrial.', status: 'ativo', linkedItems: 298, owner: 'Compras', updatedAt: '08/07/2026' },
    { id: 'fab-mobil', name: 'Mobil', code: 'FAB-004', description: 'Fabricante Mobil para lubrificantes e graxas.', status: 'ativo', linkedItems: 342, owner: 'Compras', updatedAt: '09/07/2026' },
    { id: 'fab-tecfil', name: 'Tecfil', code: 'FAB-005', description: 'Fabricante da linha de filtros automotivos.', status: 'ativo', linkedItems: 184, owner: 'Produtos', updatedAt: '07/07/2026' },
  ],
  units: [
    { id: 'unit-un', name: 'Unidade', code: 'UN', description: 'Item contado por unidade.', status: 'ativo', linkedItems: 1480, owner: 'Produtos', updatedAt: 'Hoje 08:42' },
    { id: 'unit-lt', name: 'Litro', code: 'LT', description: 'Medição para óleos e fluidos.', status: 'ativo', linkedItems: 820, owner: 'Produtos', updatedAt: '08/07/2026' },
    { id: 'unit-bd', name: 'Balde', code: 'BD', description: 'Embalagens de maior volume.', status: 'ativo', linkedItems: 156, owner: 'Produtos', updatedAt: '07/07/2026' },
    { id: 'unit-cx', name: 'Caixa', code: 'CX', description: 'Produtos vendidos por caixa fechada.', status: 'ativo', linkedItems: 312, owner: 'Atacado', updatedAt: '09/07/2026' },
    { id: 'unit-kit', name: 'Kit', code: 'KIT', description: 'Combinação de produtos ou serviços.', status: 'em revisão', linkedItems: 48, owner: 'Comercial', updatedAt: '06/07/2026' },
  ],
}

export const getAuxiliaryNames = (type: AuxiliaryType) =>
  auxiliaryRecords[type].map((record) => record.name)

export const getAuxiliaryGroup = (type: AuxiliaryType) =>
  auxiliaryGroups.find((group) => group.id === type)
