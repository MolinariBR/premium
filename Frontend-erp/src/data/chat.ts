export interface ChatUser {
  id: string
  name: string
  initials: string
  role: string
  unitId: string
  unitName: string
  online: boolean
  color: string
}

export interface Conversation {
  id: string
  type: 'direct' | 'group'
  name: string
  participants: string[]
  unitId: string | 'general'
  unitName: string
  avatar: string
  color: string
  lastMessage: string
  lastTime: string
  unread: number
}

export interface Message {
  id: string
  conversationId: string
  senderId: string
  content: string
  time: string
  type: 'text' | 'system'
}

export const users: ChatUser[] = [
  { id: 'u1', name: 'Carlos Menezes', initials: 'CM', role: 'Gerente', unitId: 'matriz', unitName: 'Premium Lub Matriz', online: true, color: '#6366f1' },
  { id: 'u2', name: 'Renata Alves', initials: 'RA', role: 'Gerente', unitId: 'oficina-central', unitName: 'Oficina Central', online: true, color: '#f59e0b' },
  { id: 'u3', name: 'Fernando Dias', initials: 'FD', role: 'Gerente', unitId: 'atacado-sul', unitName: 'Atacado Sul', online: false, color: '#10b981' },
  { id: 'u4', name: 'Patrícia Rocha', initials: 'PR', role: 'Gerente', unitId: 'varejo-leste', unitName: 'Varejo Leste', online: true, color: '#ec4899' },
  { id: 'u5', name: 'João Batista', initials: 'JB', role: 'Gerente', unitId: 'distribuidora-norte', unitName: 'Distribuidora Norte', online: false, color: '#06b6d4' },
  { id: 'u6', name: 'Marcos Vieira', initials: 'MV', role: 'Gerente', unitId: 'pecas-oeste', unitName: 'Peças Oeste', online: true, color: '#8b5cf6' },
  { id: 'u7', name: 'Luciana Martins', initials: 'LM', role: 'TI', unitId: 'matriz', unitName: 'Premium Lub Matriz', online: true, color: '#3b82f6' },
  { id: 'u8', name: 'Tatiane Oliveira', initials: 'TO', role: 'Financeiro', unitId: 'matriz', unitName: 'Premium Lub Matriz', online: false, color: '#14b8a6' },
  { id: 'u9', name: 'Rafael Duarte', initials: 'RD', role: 'Vendas', unitId: 'matriz', unitName: 'Premium Lub Matriz', online: true, color: '#f97316' },
  { id: 'u10', name: 'Carla Nogueira', initials: 'CN', role: 'Serviços', unitId: 'oficina-central', unitName: 'Oficina Central', online: false, color: '#ef4444' },
  { id: 'u11', name: 'Roberto Lima', initials: 'RL', role: 'Gerente', unitId: 'centro-distribuicao', unitName: 'Centro de Distribuição', online: true, color: '#14b8a6' },
  { id: 'u12', name: 'Cláudia Freitas', initials: 'CF', role: 'Gerente', unitId: 'atacado-nordeste', unitName: 'Atacado Nordeste', online: false, color: '#f97316' },
  { id: 'u13', name: 'Thiago Nunes', initials: 'TN', role: 'Gerente', unitId: 'premium-express', unitName: 'Premium Express', online: true, color: '#3b82f6' },
  { id: 'u14', name: 'Aline Souza', initials: 'AS', role: 'Gerente', unitId: 'oficina-litoral', unitName: 'Oficina Litoral', online: false, color: '#ef4444' },
  { id: 'u15', name: 'André Santos', initials: 'AS', role: 'Caixa', unitId: 'matriz', unitName: 'Premium Lub Matriz', online: true, color: '#06b6d4' },
]

export const conversations: Conversation[] = [
  { id: 'c1', type: 'direct', name: 'Carlos Menezes', participants: ['me', 'u1'], unitId: 'matriz', unitName: 'Premium Lub Matriz', avatar: 'CM', color: '#6366f1', lastMessage: 'Pode confirmar o relatório?', lastTime: '10:32', unread: 2 },
  { id: 'c2', type: 'direct', name: 'Renata Alves', participants: ['me', 'u2'], unitId: 'oficina-central', unitName: 'Oficina Central', avatar: 'RA', color: '#f59e0b', lastMessage: 'Orçamento aprovado!', lastTime: '10:15', unread: 0 },
  { id: 'c3', type: 'direct', name: 'Fernando Dias', participants: ['me', 'u3'], unitId: 'atacado-sul', unitName: 'Atacado Sul', avatar: 'FD', color: '#10b981', lastMessage: 'Estoque chegou hoje', lastTime: 'Ontem', unread: 0 },
  { id: 'c4', type: 'group', name: 'Matriz Geral', participants: ['me', 'u1', 'u7', 'u8', 'u9', 'u15'], unitId: 'matriz', unitName: 'Premium Lub Matriz', avatar: 'MG', color: '#6366f1', lastMessage: 'Luciana: Servidor atualizado', lastTime: '11:00', unread: 5 },
  { id: 'c5', type: 'group', name: 'Diretoria', participants: ['me', 'u1', 'u2', 'u3', 'u11', 'u12'], unitId: 'general', unitName: 'Diretoria', avatar: 'DR', color: '#8b5cf6', lastMessage: 'Carlos: Reunião amanhã às 9h', lastTime: '11/02', unread: 1 },
  { id: 'c6', type: 'group', name: 'Suporte TI', participants: ['me', 'u7', 'u10', 'u15'], unitId: 'general', unitName: 'Suporte TI', avatar: 'TI', color: '#3b82f6', lastMessage: 'Luciana: Chamado #42 resolvido', lastTime: '09:45', unread: 0 },
  { id: 'c7', type: 'group', name: 'Financeiro', participants: ['me', 'u8', 'u1', 'u3', 'u12'], unitId: 'general', unitName: 'Financeiro', avatar: 'FN', color: '#14b8a6', lastMessage: 'Tatiane: Fechamento do mês', lastTime: '10/02', unread: 3 },
  { id: 'c8', type: 'group', name: 'Vendas Grupo', participants: ['me', 'u9', 'u4', 'u6', 'u3', 'u12'], unitId: 'general', unitName: 'Vendas Grupo', avatar: 'VG', color: '#f97316', lastMessage: 'Rafael: Nova meta batida!', lastTime: '08/02', unread: 0 },
  { id: 'c9', type: 'direct', name: 'Luciana Martins', participants: ['me', 'u7'], unitId: 'matriz', unitName: 'Premium Lub Matriz', avatar: 'LM', color: '#3b82f6', lastMessage: 'Sistema funcionando', lastTime: '08:30', unread: 0 },
  { id: 'c10', type: 'direct', name: 'Rafael Duarte', participants: ['me', 'u9'], unitId: 'matriz', unitName: 'Premium Lub Matriz', avatar: 'RD', color: '#f97316', lastMessage: 'Cliente fechou contrato', lastTime: 'Ontem', unread: 1 },
]

export const messages: Record<string, Message[]> = {
  c1: [
    { id: 'm1', conversationId: 'c1', senderId: 'u1', content: 'Bom dia! O relatório do mês está pronto?', time: '09:00', type: 'text' },
    { id: 'm2', conversationId: 'c1', senderId: 'me', content: 'Bom dia! Sim, estou finalizando os ajustes.', time: '09:05', type: 'text' },
    { id: 'm3', conversationId: 'c1', senderId: 'u1', content: 'Ótimo. Precisamos enviar para diretoria hoje.', time: '09:10', type: 'text' },
    { id: 'm4', conversationId: 'c1', senderId: 'me', content: 'OK, envio até às 14h.', time: '09:12', type: 'text' },
    { id: 'm5', conversationId: 'c1', senderId: 'u1', content: 'Pode confirmar o relatório?', time: '10:32', type: 'text' },
  ],
  c4: [
    { id: 'm20', conversationId: 'c4', senderId: 'system', content: 'Bem-vindos ao grupo Matriz Geral!', time: '01/10', type: 'system' },
    { id: 'm21', conversationId: 'c4', senderId: 'u7', content: 'Pessoal, vou atualizar o servidor hoje às 18h.', time: '10:30', type: 'text' },
    { id: 'm22', conversationId: 'c4', senderId: 'u8', content: 'Ok, sem problemas. O fechamento já foi.', time: '10:35', type: 'text' },
    { id: 'm23', conversationId: 'c4', senderId: 'u9', content: 'Algum impacto no sistema de vendas?', time: '10:40', type: 'text' },
    { id: 'm24', conversationId: 'c4', senderId: 'u7', content: 'Não, apenas o servidor de arquivos.', time: '10:42', type: 'text' },
    { id: 'm25', conversationId: 'c4', senderId: 'u7', content: 'Servidor atualizado com sucesso!', time: '11:00', type: 'text' },
  ],
  c5: [
    { id: 'm30', conversationId: 'c5', senderId: 'system', content: 'Grupo da Diretoria criado', time: '01/10', type: 'system' },
    { id: 'm31', conversationId: 'c5', senderId: 'u1', content: 'Bom dia a todos. Temos reunião amanhã às 9h.', time: '11:00', type: 'text' },
    { id: 'm32', conversationId: 'c5', senderId: 'u2', content: 'Confirmado. Pauta?', time: '11:05', type: 'text' },
    { id: 'm33', conversationId: 'c5', senderId: 'u1', content: 'Resultados do trimestre e planejamento 2025.', time: '11:02', type: 'text' },
    { id: 'm34', conversationId: 'c5', senderId: 'u11', content: 'Ok, preparando os dados do CD.', time: '11:10', type: 'text' },
  ],
  c7: [
    { id: 'm40', conversationId: 'c7', senderId: 'u8', content: 'Pessoal, estamos fechando o mês.', time: '14:00', type: 'text' },
    { id: 'm41', conversationId: 'c7', senderId: 'u4', content: 'Vou enviar os relatórios do varejo.', time: '14:10', type: 'text' },
    { id: 'm42', conversationId: 'c7', senderId: 'me', content: 'OK, aguardando.', time: '14:15', type: 'text' },
    { id: 'm43', conversationId: 'c7', senderId: 'u8', content: 'Preciso dos dados até sexta.', time: '14:30', type: 'text' },
  ],
  c8: [
    { id: 'm50', conversationId: 'c8', senderId: 'u9', content: 'Gente, batermos a meta do trimestre!', time: '16:00', type: 'text' },
    { id: 'm51', conversationId: 'c8', senderId: 'u4', content: 'Que notícia! Varejo contribuiu bem.', time: '16:05', type: 'text' },
    { id: 'm52', conversationId: 'c8', senderId: 'u3', content: 'Atacado Sul também fechou boa parte.', time: '16:10', type: 'text' },
    { id: 'm53', conversationId: 'c8', senderId: 'u9', content: 'Todos estão de parabéns!', time: '16:15', type: 'text' },
  ],
  c2: [
    { id: 'm60', conversationId: 'c2', senderId: 'u2', content: 'O orçamento da oficina foi aprovado!', time: '10:00', type: 'text' },
    { id: 'm61', conversationId: 'c2', senderId: 'me', content: 'Boa! Qual o valor final?', time: '10:05', type: 'text' },
    { id: 'm62', conversationId: 'c2', senderId: 'u2', content: 'R$ 50 mil para reforma.', time: '10:10', type: 'text' },
    { id: 'm63', conversationId: 'c2', senderId: 'me', content: 'Orçamento aprovado!', time: '10:15', type: 'text' },
  ],
  c9: [
    { id: 'm70', conversationId: 'c9', senderId: 'u7', content: 'Sistema estável após atualização.', time: '08:00', type: 'text' },
    { id: 'm71', conversationId: 'c9', senderId: 'me', content: 'Sem erros reportados?', time: '08:10', type: 'text' },
    { id: 'm72', conversationId: 'c9', senderId: 'u7', content: 'Zero erros. Pode ficar tranquilo.', time: '08:30', type: 'text' },
  ],
  c10: [
    { id: 'm80', conversationId: 'c10', senderId: 'u9', content: 'Cliente ABC fechou contrato conosco!', time: '15:00', type: 'text' },
    { id: 'm81', conversationId: 'c10', senderId: 'me', content: 'Parabéns! Qual o valor?', time: '15:10', type: 'text' },
    { id: 'm82', conversationId: 'c10', senderId: 'u9', content: 'R$ 120 mil anuais.', time: '15:20', type: 'text' },
  ],
}

export const getConversationsByUnit = () => {
  const grouped: Record<string, Conversation[]> = {}
  for (const c of conversations) {
    const key = c.unitId === 'general' ? 'Geral' : c.unitName
    if (!grouped[key]) grouped[key] = []
    grouped[key].push(c)
  }
  return grouped
}

export const getConversation = (id: string) => conversations.find((c) => c.id === id)

export const getUser = (id: string) => users.find((u) => u.id === id)

export const getMessages = (conversationId: string) => messages[conversationId] || []

export const formatChatTime = (time: string) => time

export const me: ChatUser = { id: 'me', name: 'Você', initials: 'VC', role: 'Usuário', unitId: 'matriz', unitName: 'Premium Lub Matriz', online: true, color: '#10b981' }