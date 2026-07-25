let selectedId = crmCustomers[0].id
let viewMode = 'cards'

const stageLabels = {
  Identificada: 'Identificada',
  Contato: 'Em contato',
  Proposta: 'Proposta',
  'Pos-venda': 'Pós-venda',
  Atrasada: 'Atrasada',
}

const $ = (id) => document.getElementById(id)
const money = (value) => value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
const norm = (value) => String(value).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
const current = () => crmCustomers.find((customer) => customer.id === selectedId) || crmCustomers[0]

function setupFilters() {
  addOptions('segmentFilter', [...new Set(crmCustomers.map((customer) => customer.segment))])
  addOptions('statusFilter', [...new Set(crmCustomers.map((customer) => customer.status))])
  addOptions('ownerFilter', [...new Set(crmCustomers.map((customer) => customer.owner))])
}

function addOptions(id, values) {
  $(id).insertAdjacentHTML('beforeend', values.map((value) => `<option value="${value}">${value}</option>`).join(''))
}

function filteredCustomers() {
  const query = norm($('globalSearch').value)

  return crmCustomers.filter((customer) => {
    const segmentOk = $('segmentFilter').value === 'todos' || customer.segment === $('segmentFilter').value
    const statusOk = $('statusFilter').value === 'todos' || customer.status === $('statusFilter').value
    const ownerOk = $('ownerFilter').value === 'todos' || customer.owner === $('ownerFilter').value
    const text = norm([customer.id, customer.name, customer.doc, customer.segment, customer.owner, customer.status, customer.opportunity, customer.channel].join(' '))

    return segmentOk && statusOk && ownerOk && (!query || text.includes(query) || naturalMatch(query, customer))
  })
}

function naturalMatch(query, customer) {
  if (query.includes('vip')) return customer.status === 'VIP'
  if (query.includes('risco') || query.includes('churn')) return customer.risk >= 60
  if (query.includes('recompra') || query.includes('sem contato')) return customer.lastBuyDays > 30
  if (query.includes('atacado')) return customer.segment === 'Atacado'
  if (query.includes('whatsapp')) return customer.channel === 'WhatsApp'
  return false
}

function renderMetrics() {
  const active = crmCustomers.filter((customer) => customer.status !== 'Perdido').length
  const attention = crmCustomers.filter((customer) => customer.risk >= 60 || customer.stage === 'Atrasada').length
  const overdueRepurchase = crmCustomers.filter((customer) => customer.lastBuyDays > 30).length
  const afterSales = crmCustomers.filter((customer) => customer.stage === 'Pos-venda').length
  const portfolios = new Set(crmCustomers.map((customer) => customer.owner)).size
  const channels = new Set(crmCustomers.map((customer) => customer.channel)).size

  $('metricGrid').innerHTML = [
    ['Clientes ativos', active, 'Sem status perdido'],
    ['Em atenção', attention, 'Risco alto ou relacionamento atrasado'],
    ['Recompra vencida', overdueRepurchase, 'Passou do ciclo esperado'],
    ['Pós-venda', afterSales, 'Acompanhamentos previstos'],
    ['Carteiras atendidas', portfolios, 'Responsáveis ativos na base'],
    ['Canais em uso', channels, 'WhatsApp, e-mail, balcão e telefone'],
  ].map(metric).join('')
}

function metric([label, value, hint]) {
  return `<article class="metric"><span>${label}</span><strong>${value}</strong><small>${hint}</small></article>`
}

function renderRoster() {
  const data = filteredCustomers()
  $('countLabel').textContent = `${data.length} registro(s)`
  renderChips()
  $('customerRoster').innerHTML = viewMode === 'table' ? tableView(data) : data.map(cardView).join('')
}

function renderChips() {
  const chips = [
    'Escopo autorizado: Grupo Premium Lub',
    `Carteiras: ${new Set(crmCustomers.map((customer) => customer.owner)).size}`,
    `Busca: ${$('globalSearch').value || 'sem termo'}`,
    `Visão: ${viewMode}`,
  ]

  $('filterChips').innerHTML = chips.map((chip) => `<span class="chip">${chip}</span>`).join('')
}

function cardView(customer) {
  return `<button class="customer-card ${customer.id === selectedId ? 'active' : ''}" onclick="selectCustomer('${customer.id}')">
    <div class="row"><span class="title">${customer.name}</span>${statusBadge(customer.status)}</div>
    <p class="subline">${customer.type} · ${customer.segment} · ${customer.owner} · ${customer.channel}</p>
    <div class="row"><span>${customer.opportunity}</span><span class="badge">Última compra ${customer.lastBuyDays} dias</span></div>
    <div class="progress" aria-label="Risco"><i style="width:${customer.risk}%"></i></div>
  </button>`
}

function tableView(data) {
  const rows = data.map((customer) => `<tr onclick="selectCustomer('${customer.id}')">
    <td>${customer.name}<br><span class="muted">${customer.type} · ${customer.doc}</span></td><td>${customer.segment}</td><td>${customer.owner}</td><td>${customer.next}</td><td>${statusBadge(customer.status)}</td>
  </tr>`).join('')

  return `<table class="table"><thead><tr><th>Cliente</th><th>Segmento</th><th>Carteira</th><th>Proxima acao</th><th>Status</th></tr></thead><tbody>${rows}</tbody></table>`
}

function statusBadge(status) {
  const tone = status === 'VIP' || status === 'Ativo' ? 'green' : status === 'Perdido' || status === 'Em risco' ? 'red' : 'amber'
  return `<span class="badge ${tone}">${status}</span>`
}

function renderProfile() {
  const customer = current()

  $('profilePanel').innerHTML = `<div class="profile-cover">
    <div class="avatar">${customer.name.split(' ').slice(0, 2).map((part) => part[0]).join('')}</div>
    <div><p class="eyebrow">${customer.type} · ${customer.segment}</p><h2>${customer.name}</h2><p>${customer.doc} · ${customer.city}</p></div>
  </div>
  <div class="info-grid">
    ${field('Responsável', `${customer.owner} · ${customer.unit}`)}${field('Contato preferido', `${customer.contact} · ${customer.channel}`)}
    ${field('Última compra', `${customer.lastBuyDays} dias · ciclo ${customer.cycle}`)}${field('Próxima janela', customer.opportunity)}
    ${field('Status de relacionamento', customer.status)}${field('Resumo financeiro', customer.financial)}
  </div>
  <div class="action-strip">
    <button onclick="openDrawer('Registrar contato', interactionContent())">Registrar contato</button>
    <button onclick="openDrawer('Criar pós-venda', afterSalesContent())">Criar pós-venda</button>
    <button onclick="openDrawer('Abrir oportunidade', opportunityContent())">Abrir oportunidade</button>
    <button onclick="openCustomerDrawer()">Detalhes</button>
  </div>
  <h3>Proxima acao recomendada</h3>${eventBlock(customer.next, `Sugerido para ${customer.contact} via ${customer.channel}. ${customer.opportunity}.`)}
  <h3>Historico recente</h3><div class="timeline">${customer.timeline.map((item) => eventBlock(item, 'Registro preservado no histórico relacional.')).join('')}</div>`
}

function field(label, value) {
  return `<div class="field"><span>${label}</span><strong>${value}</strong></div>`
}

function eventBlock(title, text) {
  return `<div class="event"><b>${title}</b><span class="muted">${text}</span></div>`
}

function renderPipeline() {
  $('pipeline').innerHTML = crmStages.map((stage) => {
    const count = crmCustomers.filter((customer) => customer.stage === stage).length
    return `<div class="stage"><b>${stageLabels[stage] || stage}</b><strong>${count}</strong><span class="muted">relacionamento(s)</span></div>`
  }).join('')
}

function renderInsights() {
  const customer = current()

  $('insights').innerHTML = [
    ['Sinal principal', `${customer.name} precisa de ${customer.next.toLowerCase()}.`],
    ['Canal preferido', `Abordar por ${customer.channel} com ${customer.contact}.`],
    ['O que oferecer', `${customer.opportunity}.`],
    ['Leitura do relacionamento', customer.lastBuyDays > 30 ? 'A janela de recompra já passou e o relacionamento pede ação hoje.' : 'O ciclo está saudável e cabe acompanhar sem pressão comercial.'],
  ].map(([label, text]) => `<div class="insight"><b>${label}</b><span class="muted">${text}</span></div>`).join('')
}

function openCustomerDrawer() {
  const customer = current()

  openDrawer('Detalhe do relacionamento', `<p>${customer.name} · ${customer.type} · ${customer.segment}</p><div class="info-grid">
    ${field('Contato principal', `${customer.contact} · ${customer.phone}`)}${field('Canal preferido', customer.channel)}
    ${field('Resumo financeiro autorizado', customer.financial)}${field('Próxima ação', customer.next)}
    ${field('Carteira', `${customer.owner} · ${customer.unit}`)}${field('Documentos vinculados', 'NF-e, recibos e contratos')}
  </div><h3>Historico de compras</h3><table class="table"><tr><th>Data</th><th>Origem</th><th>Valor</th></tr><tr><td>05/06/2026</td><td>Balcão</td><td>R$ 890,00</td></tr><tr><td>22/04/2026</td><td>Atacado</td><td>R$ 1.420,00</td></tr></table>
  ${eventBlock('Observação', 'Dados sensíveis permanecem resumidos; detalhes completos ficam disponíveis conforme permissão.')}`)
}

function interactionContent() {
  return `${field('Canal', 'WhatsApp / ligação / visita')}${field('Objetivo', 'Registrar contato e atualizar o histórico')}${eventBlock('Resultado', 'A interação fica vinculada ao cliente, ao responsável e à próxima ação.')}`
}

function afterSalesContent() {
  return `${field('Prazo', '48h após venda ou fim do ciclo')}${field('Responsável', current().owner)}${eventBlock('Ação', 'Se houver problema, encaminhar para suporte; se houver interesse, abrir oportunidade.')}`
}

function opportunityContent() {
  return `${field('Origem', 'Sinal de recompra, expansão ou reativação')}${field('Etapa', 'identificada → contato → proposta → ganho')}${eventBlock('Ação', 'A oportunidade existe para orientar a conversa; a venda acontece no Comercial.')}`
}

function openAttention() {
  const attentionList = crmCustomers.filter((customer) => customer.risk >= 60 || customer.stage === 'Atrasada' || (customer.status === 'VIP' && customer.lastBuyDays > 15))
  openDrawer('Fila de atenção', attentionList.map((customer) => eventBlock(customer.name, `${customer.status} · ${customer.opportunity} · ${customer.next}`)).join(''))
}

function openHelp() {
  openDrawer('Leitura de relacionamento', `${eventBlock('Como ler', 'CRM transforma cadastro em relacionamento acionável: carteira, contato, histórico, risco, recompra e oportunidade.')}
  ${eventBlock('Fronteiras', 'Venda pertence ao Comercial, detalhe financeiro ao Financeiro, documentos fiscais ao Fiscal e campanhas ao Marketing.')}`)
}

function openSaved() {
  openDrawer('Focos salvos', crmSavedSearches.map((item) => eventBlock(item, 'Filtro salvo por usuário ou cargo com escopo autorizado.')).join(''))
}

function openDrawer(title, html) {
  $('drawerBackdrop').hidden = false
  $('drawer').classList.add('open')
  $('drawer').innerHTML = `<div class="drawer-head"><div><p class="eyebrow">CRM</p><h2>${title}</h2></div><button class="close" onclick="closeDrawer()">×</button></div>${html}`
}

function closeDrawer() {
  $('drawerBackdrop').hidden = true
  $('drawer').classList.remove('open')
}

function selectCustomer(id) {
  selectedId = id
  render()
}

function render() {
  renderMetrics()
  renderRoster()
  renderProfile()
  renderPipeline()
  renderInsights()
}

setupFilters()
render()

$('globalSearch').addEventListener('input', renderRoster)
$('segmentFilter').addEventListener('change', renderRoster)
$('statusFilter').addEventListener('change', renderRoster)
$('ownerFilter').addEventListener('change', renderRoster)
$('attentionButton').addEventListener('click', openAttention)
$('helpButton').addEventListener('click', openHelp)
$('savedSearchesButton').addEventListener('click', openSaved)
$('newOpportunityButton').addEventListener('click', () => openDrawer('Nova oportunidade', opportunityContent()))
$('naturalButton').addEventListener('click', () => openDrawer('Busca natural interpretada', eventBlock('Exemplo', 'clientes VIP sem contato vira: status VIP + ausência de retorno recente + escopo permitido.')))
$('drawerBackdrop').addEventListener('click', closeDrawer)

document.querySelectorAll('.view-toggle button').forEach((button) => {
  button.addEventListener('click', () => {
    viewMode = button.dataset.view
    document.querySelectorAll('.view-toggle button').forEach((candidate) => candidate.classList.toggle('active', candidate === button))
    renderRoster()
  })
})