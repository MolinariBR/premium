const crmCustomers = [
  {
    id: 'CLI-000184', name: 'Auto Mecanica Central LTDA', doc: '18.392.741/0001-23', type: 'Cliente',
    segment: 'Oficina', status: 'Em risco', owner: 'Carlos Silva', unit: 'Matriz', city: 'Sao Luis, MA',
    contact: 'Roberto Lima', phone: '(98) 98842-1030', channel: 'WhatsApp', lastBuyDays: 39, cycle: '30-40 dias',
    ticket: 650, ltv: 42800, rfm: [8, 7, 8], risk: 78, credit: 'Credito ok', flex: 420,
    opportunity: 'Recompra de filtros + 5W30', next: 'Contatar hoje ate 16h', stage: 'Contato',
    financial: '2 notas em aberto, sem atraso vencido', preferences: ['Frota leve', 'Diesel utilitario', 'Prefere boleto'],
    timeline: ['Venda R$ 890 em 05/06', 'Recibo enviado por WhatsApp', 'Campanha filtros ignorada ha 12 dias'],
  },
  {
    id: 'CLI-000221', name: 'Frota Norte Transportes', doc: '07.841.226/0001-10', type: 'Cliente',
    segment: 'Frota', status: 'VIP', owner: 'Ana Ferreira', unit: 'Ananindeua', city: 'Ananindeua, PA',
    contact: 'Marcia Reis', phone: '(91) 98112-8840', channel: 'E-mail', lastBuyDays: 8, cycle: '15 dias',
    ticket: 4900, ltv: 286000, rfm: [9, 9, 10], risk: 18, credit: 'Limite alto', flex: 1250,
    opportunity: 'Contrato recorrente diesel utilitario', next: 'Renovar condicao trimestral', stage: 'Proposta',
    financial: 'Carteira saudavel', preferences: ['Diesel 15W40', 'Filtros', 'Compra programada'],
    timeline: ['Pedido recorrente faturado', 'Contrato vence em 18 dias', 'Avaliacao positiva no pos-venda'],
  },
  {
    id: 'CLI-000312', name: 'Posto Trevo Diesel', doc: '12.458.912/0001-55', type: 'Cliente',
    segment: 'Varejo', status: 'Ativo', owner: 'Roberto Silva', unit: 'Imperatriz', city: 'Imperatriz, MA',
    contact: 'Paulo Neves', phone: '(99) 99188-4410', channel: 'Balcao', lastBuyDays: 14, cycle: '25 dias',
    ticket: 745, ltv: 31200, rfm: [7, 6, 5], risk: 32, credit: 'Venda a vista', flex: 0,
    opportunity: 'Cross-sell de aditivo radiador', next: 'Oferecer combo no proximo atendimento', stage: 'Identificada',
    financial: 'Sem pendencias', preferences: ['Oleos diesel', 'Aditivos', 'Balcao'],
    timeline: ['Compra balcao R$ 745', 'Cliente pediu produto similar', 'Sem retorno de campanha anterior'],
  },
  {
    id: 'CLI-000417', name: 'Construtora Vertente', doc: '03.981.552/0001-80', type: 'Cliente',
    segment: 'Frota', status: 'Perdido', owner: 'Juliana Costa', unit: 'Balsas II', city: 'Balsas, MA',
    contact: 'Eduardo Martins', phone: '(99) 98100-2311', channel: 'Telefone', lastBuyDays: 96, cycle: '45 dias',
    ticket: 2170, ltv: 89400, rfm: [2, 5, 7], risk: 91, credit: 'Revisar limite', flex: 0,
    opportunity: 'Reativacao com proposta para maquinas', next: 'Gerente precisa assumir contato', stage: 'Atrasada',
    financial: 'Cadastro exige revisao', preferences: ['Lubrificantes pesados', 'Graxa', 'Prazo'],
    timeline: ['Ultima venda cancelada', 'Sem contato efetivo ha 44 dias', 'Concorrente citado em atendimento'],
  },
  {
    id: 'PAR-000058', name: 'Oficina Parceira Premium Pneus', doc: '29.445.018/0001-02', type: 'Parceiro',
    segment: 'Oficina', status: 'Ativo', owner: 'Carlos Silva', unit: 'Imperatriz', city: 'Imperatriz, MA',
    contact: 'Renata Alves', phone: '(99) 98422-1884', channel: 'WhatsApp', lastBuyDays: 21, cycle: '30 dias',
    ticket: 1860, ltv: 63700, rfm: [6, 8, 6], risk: 24, credit: 'Parceiro autorizado', flex: 180,
    opportunity: 'Kits de troca para pos-venda', next: 'Alinhar campanha oficina', stage: 'Contato',
    financial: 'Repasse em dia', preferences: ['Servicos', 'Filtros', 'Oleo sintetico'],
    timeline: ['OS vinculada a venda', 'Cliente final indicou recompra', 'Campanha oficina pronta'],
  },
  {
    id: 'CLI-000512', name: 'Agro Pecas Horizonte', doc: '22.118.781/0001-44', type: 'Cliente',
    segment: 'Atacado', status: 'Novo', owner: 'Ana Ferreira', unit: 'Balsas I', city: 'Balsas, MA',
    contact: 'Helio Santana', phone: '(99) 98400-5501', channel: 'WhatsApp', lastBuyDays: 5, cycle: 'novo',
    ticket: 12450, ltv: 12450, rfm: [10, 2, 9], risk: 14, credit: 'Primeira compra', flex: 0,
    opportunity: 'Primeiro pos-venda e recorrencia', next: 'Agendar pos-venda em 48h', stage: 'Pos-venda',
    financial: 'Sem historico de atraso', preferences: ['Atacado', 'Maquinas agricolas', 'Entrega'],
    timeline: ['Primeira compra e-commerce', 'NF-e autorizada', 'Entrega concluida ontem'],
  },
]

const crmStages = ['Identificada', 'Contato', 'Proposta', 'Pos-venda', 'Atrasada']
const crmSavedSearches = ['Clientes VIP sem contato', 'Atacado em risco', 'Recompra vencida', 'Oportunidade sem dono']
