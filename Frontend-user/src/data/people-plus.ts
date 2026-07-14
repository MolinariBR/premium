export type PeopleView = 'dp' | 'lider' | 'funcionario'
export type EmployeeStatus = 'ativo' | 'ferias' | 'afastado' | 'admissao'
export type EmployeeRisk = 'baixo' | 'medio' | 'alto'
export type PeopleRequestType = 'admissao' | 'ferias' | 'documento' | 'esocial' | 'folha' | 'afastamento'
export type PeopleRequestStatus = 'urgente' | 'pendente' | 'concluido' | 'rascunho'
export type EsocialStatus = 'ok' | 'pendente' | 'erro'
export type PayrollStatus = 'aberta' | 'conferencia' | 'integrada'
export type PayrollVariableType = 'provento' | 'desconto' | 'encargo'
export type WorkItemStatus = 'done' | 'active' | 'pending' | 'blocked'

export interface EmployeeDocument {
  name: string
  status: 'ok' | 'pendente' | 'vence-em-breve'
  due: string
}

export interface EmployeeHistoryItem {
  date: string
  title: string
  description: string
}

export interface EmployeeRecord {
  id: string
  name: string
  username: string
  role: string
  department: string
  unit: string
  city: string
  email: string
  phone: string
  manager: string
  admissionDate: string
  tenure: string
  status: EmployeeStatus
  risk: EmployeeRisk
  salary: number
  payrollCost: number
  lastPayroll: string
  vacationBalance: number
  vacationWindow: string
  vacationDueInDays: number
  hourBank: number
  dependents: number
  documentsPending: number
  esocialStatus: EsocialStatus
  portalLastAccess: string
  portalActive: boolean
  benefits: string[]
  documents: EmployeeDocument[]
  history: EmployeeHistoryItem[]
}

export interface PeopleRequestStep {
  label: string
  done: boolean
  active?: boolean
}

export interface PeopleRequest {
  id: string
  type: PeopleRequestType
  status: PeopleRequestStatus
  employeeId: string
  employeeName: string
  title: string
  description: string
  owner: string
  openedAt: string
  due: string
  risk: string
  progress: number
  missing: string[]
  steps: PeopleRequestStep[]
  actions: string[]
}

export interface PayrollCycle {
  id: string
  title: string
  status: PayrollStatus
  employees: number
  grossAmount: number
  budgetAmount: number
  progress: number
  warnings: number
  nextStep: string
}

export interface PayrollVariable {
  id: string
  label: string
  type: PayrollVariableType
  amount: number
  variation: number
  status: WorkItemStatus
  source: string
}

export interface PayrollDepartmentCost {
  department: string
  employees: number
  amount: number
  budget: number
}

export interface PayrollChecklistItem {
  step: string
  owner: string
  status: WorkItemStatus
  detail: string
}

export interface EsocialEvent {
  id: string
  event: string
  employeeName: string
  status: EsocialStatus
  deadline: string
  message: string
  validationScore: number
  receipt: string
  blockers: string[]
  action: string
}

export interface EsocialValidation {
  label: string
  status: WorkItemStatus
  passed: number
  total: number
  description: string
}

export interface PeopleInsight {
  id: string
  severity: EmployeeRisk
  title: string
  description: string
  action: string
}

export interface DecisionGroup {
  id: string
  name: string
  members: string[]
  companies: string[]
  processes: string[]
}

export interface WorkflowRule {
  process: string
  startsBy: string
  approvesBy: string
  notify: string
  sla: string
}

export interface PermissionRule {
  screen: string
  access: boolean
  generateSummary: boolean
  integrateFinance: boolean
  integrateAccounting: boolean
  closeOrReopen: boolean
  deleteRecords: boolean
}

export interface NotificationRule {
  event: string
  audience: string
  channel: string
  enabled: boolean
}

export const employeeStatusLabels: Record<EmployeeStatus, string> = {
  ativo: 'Ativo',
  ferias: 'Férias',
  afastado: 'Afastado',
  admissao: 'Admissão',
}

export const peopleRequestStatusLabels: Record<PeopleRequestStatus, string> = {
  urgente: 'Urgente',
  pendente: 'Pendente',
  concluido: 'Concluído',
  rascunho: 'Rascunho',
}

export const esocialStatusLabels: Record<EsocialStatus, string> = {
  ok: 'Validado',
  pendente: 'Pendente',
  erro: 'Com erro',
}

export const employees: EmployeeRecord[] = [
  {
    id: 'EMP-001',
    name: 'Maria Silva',
    username: '@maria.silva',
    role: 'Vendedora Senior',
    department: 'Vendas',
    unit: 'Imperatriz',
    city: 'Imperatriz, MA',
    email: 'maria.silva@premiumlub.com.br',
    phone: '(99) 98821-2201',
    manager: 'Carlos Silva',
    admissionDate: '02/03/2022',
    tenure: '4 anos e 4 meses',
    status: 'ativo',
    risk: 'alto',
    salary: 4200,
    payrollCost: 6890,
    lastPayroll: 'Junho/2026',
    vacationBalance: 12,
    vacationWindow: '01/08 a 30/09',
    vacationDueInDays: 24,
    hourBank: 18,
    dependents: 2,
    documentsPending: 1,
    esocialStatus: 'pendente',
    portalLastAccess: 'há 2 dias',
    portalActive: true,
    benefits: ['Plano de saúde', 'Vale alimentação', 'Comissão variável'],
    documents: [
      { name: 'CTPS digital', status: 'pendente', due: 'vence em 30 dias' },
      { name: 'Exame periódico', status: 'ok', due: 'válido até 12/2026' },
      { name: 'Contrato assinado', status: 'ok', due: 'arquivado' },
    ],
    history: [
      { date: '01/07/2026', title: 'Meta comercial atualizada', description: 'Nova meta mensal enviada para aprovação.' },
      { date: '14/06/2026', title: 'Banco de horas revisado', description: 'Saldo confirmado pelo líder direto.' },
      { date: '01/01/2025', title: 'Promoção registrada', description: 'Cargo alterado para Vendedora Senior.' },
    ],
  },
  {
    id: 'EMP-002',
    name: 'João Santos',
    username: '@joao.santos',
    role: 'Estoquista',
    department: 'Inventário',
    unit: 'São Luís',
    city: 'São Luís, MA',
    email: 'joao.santos@premiumlub.com.br',
    phone: '(98) 99110-8420',
    manager: 'Renata Costa',
    admissionDate: '15/09/2021',
    tenure: '4 anos e 10 meses',
    status: 'ferias',
    risk: 'medio',
    salary: 3150,
    payrollCost: 4970,
    lastPayroll: 'Junho/2026',
    vacationBalance: 8,
    vacationWindow: '15/07 a 28/07',
    vacationDueInDays: 0,
    hourBank: -2,
    dependents: 1,
    documentsPending: 0,
    esocialStatus: 'ok',
    portalLastAccess: 'hoje',
    portalActive: true,
    benefits: ['Plano de saúde', 'Vale transporte'],
    documents: [
      { name: 'ASO periódico', status: 'ok', due: 'válido até 03/2027' },
      { name: 'Ficha EPI', status: 'ok', due: 'assinada em 07/2026' },
      { name: 'Contrato assinado', status: 'ok', due: 'arquivado' },
    ],
    history: [
      { date: '15/07/2026', title: 'Férias iniciadas', description: 'Período aprovado pelo líder e DP.' },
      { date: '28/06/2026', title: 'Treinamento WMS', description: 'Concluiu reciclagem de contagem física.' },
    ],
  },
  {
    id: 'EMP-003',
    name: 'Carlos Lima',
    username: '@carlos.lima',
    role: 'Mecânico',
    department: 'Serviços',
    unit: 'Belém',
    city: 'Belém, PA',
    email: 'carlos.lima@premiumlub.com.br',
    phone: '(91) 98840-3201',
    manager: 'Paula Nunes',
    admissionDate: '11/01/2026',
    tenure: '6 meses',
    status: 'ativo',
    risk: 'medio',
    salary: 3650,
    payrollCost: 5810,
    lastPayroll: 'Junho/2026',
    vacationBalance: 0,
    vacationWindow: 'a partir de 01/2027',
    vacationDueInDays: 170,
    hourBank: 42,
    dependents: 0,
    documentsPending: 1,
    esocialStatus: 'erro',
    portalLastAccess: 'há 39 dias',
    portalActive: false,
    benefits: ['Plano de saúde', 'Vale alimentação', 'Adicional técnico'],
    documents: [
      { name: 'Exame admissional', status: 'ok', due: 'arquivado' },
      { name: 'CNH', status: 'vence-em-breve', due: 'vence em 22 dias' },
      { name: 'Comprovante residência', status: 'pendente', due: 'solicitado' },
    ],
    history: [
      { date: '12/07/2026', title: 'Erro no evento S-2200', description: 'Divergência de endereço bloqueou transmissão.' },
      { date: '09/07/2026', title: 'Banco de horas crítico', description: 'Saldo acima do limite interno.' },
    ],
  },
  {
    id: 'EMP-004',
    name: 'Ana Costa',
    username: '@ana.costa',
    role: 'Analista de DP',
    department: 'RH',
    unit: 'Matriz',
    city: 'Imperatriz, MA',
    email: 'ana.costa@premiumlub.com.br',
    phone: '(99) 98112-7734',
    manager: 'Diretoria Administrativa',
    admissionDate: '04/05/2019',
    tenure: '7 anos e 2 meses',
    status: 'ativo',
    risk: 'baixo',
    salary: 5200,
    payrollCost: 8220,
    lastPayroll: 'Junho/2026',
    vacationBalance: 20,
    vacationWindow: '01/10 a 30/11',
    vacationDueInDays: 78,
    hourBank: 6,
    dependents: 1,
    documentsPending: 0,
    esocialStatus: 'ok',
    portalLastAccess: 'hoje',
    portalActive: true,
    benefits: ['Plano de saúde', 'Vale alimentação', 'Participação em resultados'],
    documents: [
      { name: 'Contrato assinado', status: 'ok', due: 'arquivado' },
      { name: 'Exame periódico', status: 'ok', due: 'válido até 02/2027' },
    ],
    history: [
      { date: '14/07/2026', title: 'Fechamento de folha iniciado', description: 'Ciclo de julho em conferência.' },
      { date: '10/07/2026', title: 'Grupo decisor atualizado', description: 'Ana adicionada ao fluxo de admissões.' },
    ],
  },
  {
    id: 'EMP-005',
    name: 'Pedro Rocha',
    username: '@pedro.rocha',
    role: 'Vendedor',
    department: 'Vendas',
    unit: 'Santarém',
    city: 'Santarém, PA',
    email: 'pedro.rocha@premiumlub.com.br',
    phone: '(93) 99141-9987',
    manager: 'Carlos Silva',
    admissionDate: '21/08/2023',
    tenure: '2 anos e 10 meses',
    status: 'ativo',
    risk: 'baixo',
    salary: 3600,
    payrollCost: 5770,
    lastPayroll: 'Junho/2026',
    vacationBalance: 24,
    vacationWindow: '01/09 a 31/10',
    vacationDueInDays: 49,
    hourBank: 9,
    dependents: 0,
    documentsPending: 0,
    esocialStatus: 'ok',
    portalLastAccess: 'há 4 dias',
    portalActive: true,
    benefits: ['Plano de saúde', 'Vale alimentação', 'Comissão variável'],
    documents: [
      { name: 'Contrato assinado', status: 'ok', due: 'arquivado' },
      { name: 'ASO periódico', status: 'ok', due: 'válido até 11/2026' },
    ],
    history: [
      { date: '06/07/2026', title: 'Meta ajustada', description: 'Meta comercial recalculada por sazonalidade.' },
    ],
  },
  {
    id: 'EMP-006',
    name: 'Larissa Mendes',
    username: '@larissa.mendes',
    role: 'Assistente Financeira',
    department: 'Financeiro',
    unit: 'Matriz',
    city: 'Imperatriz, MA',
    email: 'larissa.mendes@premiumlub.com.br',
    phone: '(99) 98777-1102',
    manager: 'Marcos Freitas',
    admissionDate: '01/07/2026',
    tenure: '13 dias',
    status: 'admissao',
    risk: 'alto',
    salary: 2850,
    payrollCost: 4510,
    lastPayroll: 'Sem folha',
    vacationBalance: 0,
    vacationWindow: 'a partir de 07/2027',
    vacationDueInDays: 350,
    hourBank: 0,
    dependents: 0,
    documentsPending: 2,
    esocialStatus: 'pendente',
    portalLastAccess: 'nunca acessou',
    portalActive: false,
    benefits: ['Vale alimentação', 'Vale transporte'],
    documents: [
      { name: 'Exame admissional', status: 'pendente', due: 'obrigatório' },
      { name: 'Conta bancária', status: 'pendente', due: 'obrigatório' },
      { name: 'Contrato assinado', status: 'ok', due: 'arquivado' },
    ],
    history: [
      { date: '14/07/2026', title: 'Admissão aguardando documentos', description: 'Cadastro básico preenchido, pendente exame e banco.' },
    ],
  },
]

export const peopleRequests: PeopleRequest[] = [
  {
    id: 'REQ-1048',
    type: 'admissao',
    status: 'urgente',
    employeeId: 'EMP-006',
    employeeName: 'Larissa Mendes',
    title: 'Admissão em atraso documental',
    description: 'Cadastro financeiro aguardando exame admissional e dados bancários.',
    owner: 'Ana Costa',
    openedAt: 'há 5 dias',
    due: 'vence hoje',
    risk: 'S-2200 pode atrasar se não transmitir em até 24h.',
    progress: 62,
    missing: ['Exame médico', 'Conta bancária'],
    steps: [
      { label: 'Dados', done: true },
      { label: 'Endereço', done: true },
      { label: 'Docs', done: false, active: true },
      { label: 'Banco', done: false },
      { label: 'Contrato', done: true },
      { label: 'eSocial', done: false },
    ],
    actions: ['Solicitar docs', 'Aprovar parcial', 'Enviar lembrete'],
  },
  {
    id: 'REQ-1049',
    type: 'ferias',
    status: 'pendente',
    employeeId: 'EMP-001',
    employeeName: 'Maria Silva',
    title: 'Férias aguardando líder',
    description: 'Período sugerido entre 01/08 e 30/09 com saldo de 12 dias.',
    owner: 'Carlos Silva',
    openedAt: 'há 5h',
    due: 'vence em 3 dias',
    risk: 'Período concessivo vence em 24 dias.',
    progress: 48,
    missing: ['Aprovação do líder'],
    steps: [
      { label: 'Solicitação', done: true },
      { label: 'DP', done: true },
      { label: 'Líder', done: false, active: true },
      { label: 'Aviso', done: false },
    ],
    actions: ['Notificar líder', 'Aprovar direto', 'Reprogramar'],
  },
  {
    id: 'REQ-1050',
    type: 'esocial',
    status: 'urgente',
    employeeId: 'EMP-003',
    employeeName: 'Carlos Lima',
    title: 'Evento S-2200 com erro',
    description: 'Divergência cadastral bloqueia envio ao eSocial.',
    owner: 'DP',
    openedAt: 'há 2 dias',
    due: 'prazo legal em 48h',
    risk: 'Risco de multa por atraso na admissão.',
    progress: 35,
    missing: ['Comprovante de residência', 'Correção endereço'],
    steps: [
      { label: 'Validação', done: true },
      { label: 'Correção', done: false, active: true },
      { label: 'Transmissão', done: false },
      { label: 'Recibo', done: false },
    ],
    actions: ['Corrigir cadastro', 'Solicitar documento', 'Enviar evento'],
  },
  {
    id: 'REQ-1051',
    type: 'folha',
    status: 'pendente',
    employeeId: 'EMP-004',
    employeeName: 'Ana Costa',
    title: 'Folha julho em conferência',
    description: 'Conferência de variáveis, horas extras e integração financeira.',
    owner: 'Controladoria',
    openedAt: 'hoje',
    due: 'fecha em 4 dias',
    risk: 'Orçamento 3,1% acima do previsto.',
    progress: 71,
    missing: ['Conferir horas extras', 'Validar comissões'],
    steps: [
      { label: 'Cálculo', done: true },
      { label: 'Resumo', done: true },
      { label: 'Conferência', done: false, active: true },
      { label: 'Financeiro', done: false },
    ],
    actions: ['Abrir conferência', 'Simular impacto', 'Integrar financeiro'],
  },
]

export const payrollCycles: PayrollCycle[] = [
  {
    id: 'PAY-2026-07',
    title: 'Folha Julho/2026',
    status: 'conferencia',
    employees: 142,
    grossAmount: 890420,
    budgetAmount: 864000,
    progress: 71,
    warnings: 6,
    nextStep: 'Conferir horas extras e comissões antes da integração financeira.',
  },
  {
    id: 'PAY-2026-06',
    title: 'Folha Junho/2026',
    status: 'integrada',
    employees: 139,
    grossAmount: 861200,
    budgetAmount: 858000,
    progress: 100,
    warnings: 0,
    nextStep: 'Fechada e integrada ao financeiro.',
  },
]

export const payrollVariables: PayrollVariable[] = [
  { id: 'VAR-001', label: 'Salários base', type: 'provento', amount: 612400, variation: 1.8, status: 'done', source: 'Contratos ativos' },
  { id: 'VAR-002', label: 'Comissões vendas', type: 'provento', amount: 84600, variation: 12.4, status: 'active', source: 'Vendas fechadas' },
  { id: 'VAR-003', label: 'Horas extras', type: 'provento', amount: 31870, variation: 18.2, status: 'blocked', source: 'Ponto eletrônico' },
  { id: 'VAR-004', label: 'Banco de horas pago', type: 'provento', amount: 12640, variation: 6.1, status: 'pending', source: 'Acordo liderança' },
  { id: 'VAR-005', label: 'INSS / IRRF', type: 'desconto', amount: 102900, variation: 3.2, status: 'done', source: 'Tabela legal' },
  { id: 'VAR-006', label: 'FGTS + encargos', type: 'encargo', amount: 46380, variation: 2.9, status: 'active', source: 'Folha calculada' },
]

export const payrollDepartmentCosts: PayrollDepartmentCost[] = [
  { department: 'Vendas', employees: 48, amount: 318600, budget: 302000 },
  { department: 'Serviços', employees: 31, amount: 171400, budget: 166000 },
  { department: 'Inventário', employees: 26, amount: 128200, budget: 132000 },
  { department: 'Financeiro', employees: 14, amount: 94600, budget: 91000 },
  { department: 'RH / DP', employees: 8, amount: 64200, budget: 65000 },
]

export const payrollChecklist: PayrollChecklistItem[] = [
  { step: 'Importar ponto', owner: 'DP', status: 'done', detail: '142 registros importados sem divergência estrutural.' },
  { step: 'Validar horas extras', owner: 'Líderes', status: 'blocked', detail: '3 colaboradores acima do limite interno.' },
  { step: 'Conferir comissões', owner: 'Vendas', status: 'active', detail: 'Comissões de julho em cruzamento com vendas emitidas.' },
  { step: 'Gerar resumo', owner: 'DP', status: 'active', detail: 'Resumo parcial disponível para conferência.' },
  { step: 'Integrar financeiro', owner: 'Financeiro', status: 'pending', detail: 'Aguardando aceite da controladoria.' },
  { step: 'Integrar contabilidade', owner: 'Contabilidade', status: 'pending', detail: 'Liberado após fechamento financeiro.' },
]

export const esocialEvents: EsocialEvent[] = [
  { id: 'S-2200-991', event: 'S-2200', employeeName: 'Larissa Mendes', status: 'pendente', deadline: '14/07/2026', message: 'Aguardando exame admissional e dados bancários.', validationScore: 68, receipt: 'sem recibo', blockers: ['Exame admissional', 'Conta bancária'], action: 'Solicitar documentos' },
  { id: 'S-2200-992', event: 'S-2200', employeeName: 'Carlos Lima', status: 'erro', deadline: '16/07/2026', message: 'Endereço divergente do comprovante enviado.', validationScore: 41, receipt: 'rejeitado', blockers: ['Endereço', 'Comprovante residência'], action: 'Corrigir cadastro' },
  { id: 'S-2230-114', event: 'S-2230', employeeName: 'João Santos', status: 'ok', deadline: '15/07/2026', message: 'Férias transmitidas com recibo retornado.', validationScore: 100, receipt: 'REC-2230-114', blockers: [], action: 'Ver recibo' },
  { id: 'S-1200-077', event: 'S-1200', employeeName: 'Folha Julho', status: 'pendente', deadline: '20/07/2026', message: 'Aguardando fechamento da folha mensal.', validationScore: 76, receipt: 'sem recibo', blockers: ['Resumo da folha', 'Integração financeira'], action: 'Abrir folha' },
]

export const esocialValidations: EsocialValidation[] = [
  { label: 'Dados pessoais', status: 'active', passed: 138, total: 142, description: 'CPF, PIS, nome da mãe, nascimento e dados cadastrais.' },
  { label: 'Documentos obrigatórios', status: 'blocked', passed: 136, total: 142, description: 'Exames, contrato, CTPS digital e comprovantes.' },
  { label: 'Eventos de admissão', status: 'blocked', passed: 4, total: 6, description: 'S-2200 e vínculos pendentes de transmissão.' },
  { label: 'Eventos de afastamento/férias', status: 'done', passed: 12, total: 12, description: 'S-2230 retornou recibos esperados.' },
  { label: 'Remuneração mensal', status: 'pending', passed: 0, total: 1, description: 'S-1200 será liberado após fechamento da folha.' },
]

export const peopleInsights: PeopleInsight[] = [
  {
    id: 'INS-001',
    severity: 'alto',
    title: 'eSocial com risco de atraso',
    description: '2 eventos S-2200 ainda não foram transmitidos ou retornaram erro.',
    action: 'Corrigir admissões e transmitir hoje.',
  },
  {
    id: 'INS-002',
    severity: 'medio',
    title: 'Férias vencendo',
    description: 'Maria Silva tem período concessivo vencendo em 24 dias.',
    action: 'Aprovar ou reprogramar com o líder.',
  },
  {
    id: 'INS-003',
    severity: 'medio',
    title: 'Banco de horas acima do limite',
    description: 'Carlos Lima acumulou 42h e não acessa o portal há 39 dias.',
    action: 'Sugerir folga programada ou pagamento.',
  },
  {
    id: 'INS-004',
    severity: 'baixo',
    title: 'Portal RH inativo',
    description: '5 funcionários não acessaram o portal nos últimos 30 dias.',
    action: 'Enviar lembrete de primeiro acesso.',
  },
]

export const decisionGroups: DecisionGroup[] = [
  { id: 'GRP-001', name: 'DP', members: ['Ana Costa', 'Marcos Freitas'], companies: ['Matriz', 'Imperatriz'], processes: ['Admissão', 'Folha', 'eSocial'] },
  { id: 'GRP-002', name: 'Líderes Vendas', members: ['Carlos Silva', 'Paula Nunes'], companies: ['Todas'], processes: ['Férias', 'Banco de horas', 'Metas'] },
  { id: 'GRP-003', name: 'Diretoria', members: ['Diretoria Administrativa'], companies: ['Grupo Premium Lub'], processes: ['Orçamento folha', 'Promoções'] },
]

export const workflowRules: WorkflowRule[] = [
  { process: 'Admissão', startsBy: 'Líder + DP', approvesBy: 'DP', notify: 'Líder, DP e funcionário', sla: '5 dias' },
  { process: 'Férias', startsBy: 'Funcionário', approvesBy: 'Líder + DP', notify: 'Todos os envolvidos', sla: '72h' },
  { process: 'Folha', startsBy: 'DP', approvesBy: 'Controladoria', notify: 'Financeiro e contabilidade', sla: 'D-4' },
  { process: 'eSocial', startsBy: 'Sistema', approvesBy: 'DP', notify: 'DP', sla: '48h' },
]

export const permissionRules: PermissionRule[] = [
  { screen: 'Gerenciador de DP', access: true, generateSummary: true, integrateFinance: false, integrateAccounting: false, closeOrReopen: false, deleteRecords: false },
  { screen: 'Cálculo de folha', access: true, generateSummary: true, integrateFinance: true, integrateAccounting: true, closeOrReopen: true, deleteRecords: false },
  { screen: 'eSocial', access: true, generateSummary: true, integrateFinance: false, integrateAccounting: false, closeOrReopen: false, deleteRecords: false },
  { screen: 'Admissões', access: true, generateSummary: false, integrateFinance: false, integrateAccounting: false, closeOrReopen: false, deleteRecords: true },
  { screen: 'Férias e afastamentos', access: true, generateSummary: true, integrateFinance: false, integrateAccounting: false, closeOrReopen: true, deleteRecords: false },
]

export const notificationRules: NotificationRule[] = [
  { event: 'Admissão pendente há mais de 48h', audience: 'DP + Líder', channel: 'App e e-mail', enabled: true },
  { event: 'Férias vencendo em 30 dias', audience: 'DP + Líder + Funcionário', channel: 'App', enabled: true },
  { event: 'Banco de horas acima do limite', audience: 'Líder + DP', channel: 'App', enabled: true },
  { event: 'Folha pronta para integração', audience: 'Financeiro + Contabilidade', channel: 'App e e-mail', enabled: true },
  { event: 'Portal RH sem acesso há 30 dias', audience: 'Funcionário', channel: 'WhatsApp interno', enabled: false },
]

export const admissionSteps = [
  'Dados',
  'Endereço',
  'Documentos',
  'Banco',
  'Dependentes',
  'Admissão',
  'Contrato',
  'Anexos',
]

export function formatPeopleCurrency(value: number) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0,
  }).format(value)
}
