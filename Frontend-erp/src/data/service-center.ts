export type SupportPriority = 'baixa' | 'media' | 'alta' | 'critica'
export type SupportStatus = 'aberto' | 'em_atendimento' | 'aguardando_cliente' | 'resolvido'
export type NotificationPriority = 'baixa' | 'normal' | 'alta' | 'critica'
export type NotificationStatus = 'nao_lida' | 'lida' | 'arquivada'

export type SupportTicket = {
  id: string
  title: string
  requester: string
  requesterRole: string
  department: string
  category: string
  priority: SupportPriority
  status: SupportStatus
  sla: string
  createdAt: string
  assignee: string
  channel: 'Portal' | 'Chat' | 'Telefone' | 'E-mail'
  description: string
  timeline: { label: string; description: string; time: string }[]
}

export type SupportArticle = {
  id: string
  title: string
  category: string
  views: number
  helpful: number
  updatedAt: string
  summary: string
}

export type NotificationRecord = {
  id: string
  title: string
  description: string
  module: string
  priority: NotificationPriority
  status: NotificationStatus
  createdAt: string
  owner: string
  actionLabel: string
  route?: string
}

export const supportStatusLabels: Record<SupportStatus, string> = {
  aberto: 'Aberto',
  em_atendimento: 'Em atendimento',
  aguardando_cliente: 'Aguardando cliente',
  resolvido: 'Resolvido',
}

export const supportPriorityLabels: Record<SupportPriority, string> = {
  baixa: 'Baixa',
  media: 'Média',
  alta: 'Alta',
  critica: 'Crítica',
}

export const notificationStatusLabels: Record<NotificationStatus, string> = {
  nao_lida: 'Não lida',
  lida: 'Lida',
  arquivada: 'Arquivada',
}

export const notificationPriorityLabels: Record<NotificationPriority, string> = {
  baixa: 'Baixa',
  normal: 'Normal',
  alta: 'Alta',
  critica: 'Crítica',
}

export const supportTickets: SupportTicket[] = [
  {
    id: 'SUP-2026-1184',
    title: 'Falha ao anexar XML em venda faturada',
    requester: 'Ana Paula Fiscal',
    requesterRole: 'Analista fiscal',
    department: 'Fiscal',
    category: 'NF-e / XML',
    priority: 'alta',
    status: 'em_atendimento',
    sla: '2h 15min',
    createdAt: 'Hoje 09:12',
    assignee: 'Luciana Martins',
    channel: 'Portal',
    description: 'Usuária consegue abrir a NF-e, mas o anexo XML não aparece no histórico da venda.',
    timeline: [
      { label: 'Chamado aberto', description: 'Solicitação recebida pelo portal de suporte.', time: '09:12' },
      { label: 'Triagem concluída', description: 'Classificado como incidente fiscal com impacto operacional.', time: '09:18' },
      { label: 'Em atendimento', description: 'CPD verificando vínculo entre nota e anexos.', time: '09:34' },
    ],
  },
  {
    id: 'SUP-2026-1190',
    title: 'Usuário bloqueado após troca de aparelho',
    requester: 'Fernando Alves',
    requesterRole: 'Vendedor',
    department: 'Vendas',
    category: 'Acesso',
    priority: 'media',
    status: 'aguardando_cliente',
    sla: '5h 40min',
    createdAt: 'Hoje 08:20',
    assignee: 'Marina Costa',
    channel: 'Chat',
    description: 'Vendedor perdeu acesso após troca de celular e precisa reativar MFA.',
    timeline: [
      { label: 'Chamado aberto', description: 'Solicitação criada via chat.', time: '08:20' },
      { label: 'Validação solicitada', description: 'RH pediu confirmação do gestor direto.', time: '08:47' },
    ],
  },
  {
    id: 'SUP-2026-1201',
    title: 'Divergência no saldo de estoque reservado',
    requester: 'Ricardo Barbosa',
    requesterRole: 'Coordenador de estoque',
    department: 'Inventário',
    category: 'Estoque',
    priority: 'critica',
    status: 'aberto',
    sla: '45min',
    createdAt: 'Hoje 10:05',
    assignee: 'CPD',
    channel: 'Telefone',
    description: 'Reserva da venda VEN-2026-1088 aparece duplicada no painel de separação.',
    timeline: [
      { label: 'Chamado aberto', description: 'Incidente reportado por telefone.', time: '10:05' },
      { label: 'SLA crítico iniciado', description: 'Impacto em expedição e faturamento.', time: '10:06' },
    ],
  },
  {
    id: 'SUP-2026-1142',
    title: 'Como revisar margem mínima na precificação',
    requester: 'Rafael Duarte',
    requesterRole: 'Gerente comercial',
    department: 'Vendas',
    category: 'Precificação',
    priority: 'baixa',
    status: 'resolvido',
    sla: 'Concluído',
    createdAt: 'Ontem 16:40',
    assignee: 'Suporte Comercial',
    channel: 'E-mail',
    description: 'Dúvida operacional sobre leitura do markup divisor e regra ativa.',
    timeline: [
      { label: 'Chamado aberto', description: 'Pergunta recebida por e-mail.', time: 'Ontem 16:40' },
      { label: 'Base indicada', description: 'Artigo de precificação enviado ao solicitante.', time: 'Ontem 17:05' },
      { label: 'Resolvido', description: 'Solicitante confirmou entendimento.', time: 'Ontem 17:22' },
    ],
  },
]

export const supportArticles: SupportArticle[] = [
  { id: 'ART-001', title: 'Como abrir e acompanhar um chamado', category: 'Suporte', views: 1240, helpful: 94, updatedAt: '09/07/2026', summary: 'Fluxo para registrar incidente, acompanhar SLA e anexar evidências.' },
  { id: 'ART-002', title: 'Reemitir DANFE, XML e recibos vinculados', category: 'Fiscal', views: 842, helpful: 91, updatedAt: '08/07/2026', summary: 'Onde encontrar documentos anexados a vendas e NF-e autorizadas.' },
  { id: 'ART-003', title: 'Reativação de MFA e acesso bloqueado', category: 'Acesso', views: 672, helpful: 89, updatedAt: '05/07/2026', summary: 'Procedimento seguro para recuperar acesso sem expor credenciais.' },
  { id: 'ART-004', title: 'Conferir reserva de estoque em separação', category: 'Estoque', views: 530, helpful: 86, updatedAt: '03/07/2026', summary: 'Passos para identificar reserva, lote, venda e responsável.' },
]

export const supportTrend = [
  { day: 'Seg', abertos: 8, resolvidos: 6, sla: 91 },
  { day: 'Ter', abertos: 10, resolvidos: 9, sla: 93 },
  { day: 'Qua', abertos: 7, resolvidos: 8, sla: 95 },
  { day: 'Qui', abertos: 12, resolvidos: 10, sla: 90 },
  { day: 'Sex', abertos: 9, resolvidos: 11, sla: 96 },
  { day: 'Sáb', abertos: 4, resolvidos: 5, sla: 98 },
]

export const notifications: NotificationRecord[] = [
  {
    id: 'NOT-2026-3101',
    title: 'Venda com pendência financeira',
    description: 'VEN-2026-1120 está com boleto atrasado e precisa de ação do financeiro.',
    module: 'Vendas',
    priority: 'alta',
    status: 'nao_lida',
    createdAt: 'Hoje 08:05',
    owner: 'Financeiro',
    actionLabel: 'Abrir transação',
    route: '/transacoes',
  },
  {
    id: 'NOT-2026-3102',
    title: 'Reserva de estoque duplicada',
    description: 'Venda VEN-2026-1088 gerou alerta de reserva duplicada no inventário.',
    module: 'Estoque',
    priority: 'critica',
    status: 'nao_lida',
    createdAt: 'Hoje 10:06',
    owner: 'Inventário',
    actionLabel: 'Ver chamado',
    route: '/suporte',
  },
  {
    id: 'NOT-2026-3103',
    title: 'NF-e autorizada',
    description: 'NF-e 000123456 autorizada e anexada à venda VEN-2026-1042.',
    module: 'Fiscal',
    priority: 'normal',
    status: 'lida',
    createdAt: 'Hoje 08:49',
    owner: 'Fiscal',
    actionLabel: 'Abrir NF-e',
    route: '/nfe',
  },
  {
    id: 'NOT-2026-3104',
    title: 'Revisão de permissões pendente',
    description: 'Usuário Fernando Alves permanece bloqueado e precisa de decisão do gestor.',
    module: 'Usuários',
    priority: 'alta',
    status: 'nao_lida',
    createdAt: 'Ontem 18:20',
    owner: 'RH',
    actionLabel: 'Ver usuário',
    route: '/usuarios',
  },
  {
    id: 'NOT-2026-3098',
    title: 'Relatório de suporte fechado',
    description: 'SLA semanal ficou em 96% com 11 chamados resolvidos na sexta.',
    module: 'Suporte',
    priority: 'baixa',
    status: 'arquivada',
    createdAt: 'Sexta 18:00',
    owner: 'CPD',
    actionLabel: 'Abrir suporte',
    route: '/suporte',
  },
]
