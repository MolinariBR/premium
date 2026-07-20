# Spec — Dominio CRM e Relacionamento

Versao: 1.0  
Status: proposta operacional  
Data: 20/07/2026  
Base arquitetural: ADR-002, ADR-007, ADR-017, ADR-019B, ADR-019C, ADR-020, Stack.md, Specs/domains/commercial.md, Specs/domains/financial.md, Specs/domains/people-hr.md, Specs/platform-services/permission-security.md, Specs/platform-services/ai-service.md

## 1. Objetivo

Definir o Dominio CRM e Relacionamento do Premium Lub ERP.

Este dominio e responsavel por clientes, parceiros, carteira, contatos, historico de relacionamento, segmentacao, atendimento, pos-venda, recompra, risco de churn, oportunidades de reativacao e contexto relacional usado por Comercial, Financeiro, Marketing, Suporte e IA.

Ele responde:

- Quem e este cliente ou parceiro?
- Qual relacionamento temos com ele?
- Quem atende?
- Qual carteira pertence?
- Qual historico comercial existe?
- Qual perfil de compra?
- Qual segmento?
- Qual risco de perder o cliente?
- Quando tende a recomprar?
- Qual contato e canal preferido?
- Qual pendencia precisa de atencao?
- Qual oportunidade existe agora?

## 2. Limite de responsabilidade

CRM nao deve assumir venda, financeiro, fiscal, pricing, suporte tecnico ou marketing operacional.

| Responsabilidade | Dono |
|---|---|
| Cadastro relacional, carteira, contatos, relacionamento, segmentacao e pos-venda | Dominio CRM / Relationship Engine |
| Venda, orcamento, pedido e PDV | Commercial Engine |
| Credito financeiro, contas, cobranca e inadimplencia | Financial Engine |
| Preco, desconto, margem, comissao e Flex | Pricing Service |
| NF-e, recibos fiscais e documentos fiscais | Fiscal Engine |
| Campanhas, audiencia e automacoes promocionais | Marketing Domain |
| Ticket tecnico, incidentes e suporte interno/externo | Support Domain |
| Usuario, vendedor e funcionario | People Engine / Identity |
| Permissao por carteira, unidade e dado sensivel | Permission & Security |
| Comunicacao por WhatsApp, e-mail e outros canais | Communication Service |
| Integracoes externas de contato, chat e portais | Integration Service |
| Anexos, contratos e documentos | File Service |

## 3. Problema

Em muitos ERPs, cliente e parceiro sao apenas cadastros burocraticos usados para emitir nota, vender ou cobrar.

Isso gera:

- vendedor sem contexto de recompra;
- cliente tratado igual em varejo e atacado;
- historico comercial espalhado;
- notas, recibos, atendimento e financeiro sem leitura unificada;
- cliente em risco percebido tarde;
- carteira sem dono claro;
- contato preferido ignorado;
- oportunidade de upsell/recompra perdida;
- dados financeiros aparecendo para quem nao deveria;
- atendimento repetindo perguntas que o sistema ja sabe responder.

O CRM deve ser o dominio que transforma cadastro em relacionamento acionavel.

## 4. Decisao

O Premium Lub ERP deve implementar um Relationship Engine como motor especializado para contexto relacional.

Fluxo conceitual:

```text
Cliente ou parceiro e criado/atualizado
↓
Relationship Engine valida identidade relacional, contatos e carteira
↓
Eventos comerciais, financeiros, fiscais e de atendimento alimentam historico
↓
Read Models calculam RFM, LTV, recompra, risco e segmentacao
↓
Permission filtra dados por carteira, unidade e sensibilidade
↓
CRM entrega contexto para PDV, vendas, pos-venda, suporte, marketing e IA
```

CRM nao executa a venda. Ele entrega contexto para a venda ser melhor.

## 5. Principios

### 5.1 Cliente nao e apenas cadastro fiscal

Cliente precisa ter:

- identidade;
- contatos;
- segmento;
- carteira;
- historico;
- preferencias;
- canais;
- risco;
- oportunidade;
- relacao com unidades;
- relacao com vendedores.

### 5.2 Parceiro e uma entidade relacional

Fornecedor, cliente, transportadora, oficina parceira e prestador podem compartilhar base de `Party`, mas cada relacionamento tem contexto proprio.

### 5.3 CRM nao mostra tudo para todos

Carteira, unidade, papel e permissao definem o que pode ser visto.

Exemplos:

- vendedor ve propria carteira;
- gerente ve unidade;
- financeiro ve risco e inadimplencia;
- atendimento ve historico de contato;
- IA respeita o mesmo escopo.

### 5.4 Historico precisa ser multicanal

Relacionamento deve consolidar:

- venda;
- orcamento;
- atendimento;
- nota;
- recibo;
- cobranca;
- pos-venda;
- WhatsApp;
- e-mail;
- visita;
- ligacao;
- ocorrencia.

### 5.5 Risco e oportunidade precisam ser acionaveis

Nao basta dizer que o cliente esta em risco.

O sistema deve indicar:

- por que esta em risco;
- qual acao tomar;
- quem deve agir;
- ate quando agir;
- qual impacto esperado.

## 6. Capacidades

### 6.1 Clientes

Deve permitir:

- cadastrar cliente;
- editar cliente;
- identificar PF/PJ;
- classificar varejo/atacado;
- associar segmento;
- associar unidade principal;
- associar vendedor responsavel;
- associar carteira;
- definir status;
- registrar contatos;
- registrar canal preferido;
- registrar enderecos;
- registrar observacoes comerciais;
- registrar preferencias.

### 6.2 Parceiros

Deve permitir:

- cadastrar parceiro;
- classificar tipo de relacionamento;
- vincular contatos;
- vincular documentos;
- vincular contratos;
- registrar origem;
- registrar status;
- acompanhar historico.

Tipos:

- cliente;
- fornecedor;
- transportadora;
- oficina parceira;
- prestador;
- representante;
- parceiro comercial.

### 6.3 Carteiras

Deve permitir:

- criar carteira;
- vincular vendedor ou equipe;
- vincular clientes;
- definir unidade;
- transferir carteira;
- acompanhar performance;
- registrar historico de ownership;
- auditar mudancas.

### 6.4 Contatos e canais

Deve permitir:

- telefone;
- WhatsApp;
- e-mail;
- contato principal;
- contatos secundarios;
- preferencia de canal;
- horario preferido;
- consentimento quando aplicavel;
- historico de interacoes.

### 6.5 Historico de relacionamento

Deve consolidar:

- vendas;
- orcamentos;
- notas;
- recibos;
- pagamentos;
- atrasos;
- tickets;
- mensagens;
- campanhas;
- visitas;
- ligacoes;
- ocorrencias;
- devolucoes;
- pos-venda.

Cada item deve preservar origem e permissao.

### 6.6 Segmentacao

Deve permitir:

- segmento manual;
- segmento automatico;
- RFM;
- LTV;
- cliente VIP;
- cliente fiel;
- cliente em risco;
- cliente perdido;
- cliente novo;
- cliente reativado;
- potencial de compra;
- categoria de interesse;
- regiao.

### 6.7 Pos-venda

Deve permitir:

- criar tarefa de acompanhamento;
- registrar satisfacao;
- registrar recompra prevista;
- registrar contato feito;
- abrir oportunidade;
- abrir ticket quando houver problema;
- registrar cliente reativado;
- vincular campanha ou vendedor.

### 6.8 Oportunidades

Deve permitir:

- oportunidade de recompra;
- oportunidade de upsell;
- oportunidade de cross-sell;
- oportunidade de reativacao;
- oportunidade por vencimento de produto;
- oportunidade por frota/veiculo;
- oportunidade por campanha;
- oportunidade por falta de compra recorrente.

## 7. Entidades principais

### 7.1 Entidades do dominio

```text
party
customer_profile
partner_profile
relationship
relationship_contact
relationship_address
customer_portfolio
portfolio_assignment
relationship_interaction
customer_segment
customer_rfm_snapshot
customer_ltv_snapshot
customer_risk_snapshot
customer_repurchase_signal
customer_opportunity
after_sales_task
customer_preference
customer_consent
relationship_note
```

### 7.2 Entidades reutilizadas

| Entidade | Origem |
|---|---|
| Venda/orcamento | Commercial Engine |
| Vendedor/funcionario | People Engine |
| Titulo financeiro/inadimplencia | Financial Engine |
| NF-e/recibo | Fiscal / Reporting |
| Mensagens | Communication Service |
| Tickets | Support Domain |
| Campanhas | Marketing Domain |
| Arquivos e contratos | File Service |
| Permissoes | Permission & Security |

## 8. Lifecycles

### 8.1 Cliente

```text
lead
↓
prospect
↓
active
```

Estados alternativos:

```text
inactive
at_risk
lost
blocked
duplicate_suspected
archived
```

### 8.2 Oportunidade

```text
identified
↓
assigned
↓
in_contact
↓
proposal_created
↓
won
```

Estados alternativos:

```text
lost
cancelled
expired
postponed
converted_to_ticket
```

### 8.3 Pos-venda

```text
scheduled
↓
pending_contact
↓
contacted
↓
resolved
```

Estados alternativos:

```text
no_response
rescheduled
converted_to_opportunity
converted_to_support
```

### 8.4 Carteira

```text
active
↓
under_review
↓
transferred
```

Estados alternativos:

```text
paused
closed
```

## 9. Metricas relacionais

### 9.1 RFM

RFM deve considerar:

- recencia;
- frequencia;
- valor monetario;
- periodo de avaliacao;
- unidade;
- categoria;
- canal.

### 9.2 LTV

LTV deve considerar:

- receita historica;
- margem quando permitida;
- frequencia;
- permanencia;
- churn;
- custo de atendimento quando disponivel.

### 9.3 Risco de churn

Sinais:

- dias sem compra acima do padrao;
- queda de frequencia;
- queda de ticket;
- inadimplencia;
- reclamacao;
- perda para concorrente;
- atraso recorrente de entrega;
- baixa resposta a contato;
- reducao em categoria principal.

### 9.4 Recompra

Sinais:

- ciclo medio de compra;
- consumo estimado;
- historico por categoria;
- frota/veiculo quando aplicavel;
- sazonalidade;
- campanha;
- disponibilidade de produto.

## 10. Processos principais

### 10.1 Selecionar cliente no PDV

1. Usuario busca cliente.
2. Search retorna clientes permitidos.
3. CRM carrega contexto resumido.
4. Permission filtra dados sensiveis.
5. Comercial aplica cliente no carrinho.
6. Pricing avalia tabela, Flex e condicao.
7. UI exibe cliente carregado abaixo da busca.
8. Drawer abre detalhes completos quando solicitado.

### 10.2 Reativar cliente

1. CRM identifica janela de recompra perdida.
2. Oportunidade e criada.
3. Vendedor responsavel recebe tarefa.
4. Comercial pode criar orcamento.
5. Resultado alimenta historico e indicadores.

### 10.3 Pos-venda apos venda

1. Venda e concluida.
2. CRM agenda pos-venda conforme regra.
3. Communication envia mensagem quando permitido.
4. Vendedor ou atendimento registra retorno.
5. Problema vira ticket.
6. Interesse vira oportunidade.

### 10.4 Transferir carteira

1. Gestor solicita transferencia.
2. Permission valida escopo.
3. CRM registra novo responsavel.
4. Pessoas+ recebe contexto de equipe.
5. Auditoria registra antes/depois.
6. Clientes envolvidos podem gerar tarefas de apresentacao.

### 10.5 Cliente com pendencia financeira

1. Financeiro publica sinal de pendencia.
2. CRM atualiza contexto permitido.
3. Vendedor pode ver status resumido, se autorizado.
4. Detalhe financeiro completo permanece no Financeiro.
5. IA nao expõe valores sensiveis sem permissao.

## 11. UI/UX operacional

### 11.1 Pagina de clientes/parceiros

Deve conter:

- busca natural;
- filtros por unidade, vendedor, segmento, status e risco;
- lista/tabela de clientes;
- alternativa em cards quando fizer sentido;
- drawer de detalhes;
- fila de atencao `!`;
- leitura de relacionamento `?`;
- indicadores compactos.

### 11.2 Contexto do cliente no PDV

Quando cliente for carregado no PDV, mostrar apenas resumo acionavel:

- nome;
- CPF/CNPJ;
- tipo;
- tabela;
- status de credito resumido;
- canal preferido;
- ultima compra;
- saldo Flex quando permitido;
- botao Detalhes.

Detalhes completos devem ficar no drawer.

### 11.3 Drawer do cliente

Blocos:

- identidade;
- contatos;
- enderecos;
- carteira;
- segmento;
- historico de compras;
- notas e recibos;
- pos-venda;
- oportunidades;
- financeiro resumido autorizado;
- preferencias;
- documentos;
- timeline;
- auditoria.

### 11.4 Perfil de cliente/parceiro

Pode existir pagina dedicada para contas importantes.

Deve funcionar como hub relacional:

- capa;
- responsavel;
- atividade;
- vendas;
- financeiro permitido;
- documentos;
- oportunidades;
- atendimento;
- previsoes;
- acoes.

### 11.5 Fila de atencao

Botao compacto `!` abre drawer com:

- clientes em risco;
- recompra vencida;
- pos-venda pendente;
- contato sem retorno;
- carteira sem responsavel;
- cliente duplicado;
- cliente com pendencia impeditiva;
- oportunidade sem dono;
- cliente VIP sem acompanhamento recente.

### 11.6 Leitura de relacionamento

Botao compacto `?` explica:

- por que cliente esta em risco;
- por que sugerir recompra;
- qual canal preferido;
- o que aconteceu desde a ultima compra;
- qual oportunidade existe;
- o que impede venda;
- qual proxima acao recomendada.

## 12. APIs conceituais

```http
GET /crm/customers
POST /crm/customers
GET /crm/customers/{customer_id}
PATCH /crm/customers/{customer_id}
GET /crm/customers/{customer_id}/context
GET /crm/customers/{customer_id}/timeline
GET /crm/customers/{customer_id}/opportunities
POST /crm/customers/{customer_id}/interactions
GET /crm/partners
POST /crm/partners
GET /crm/portfolios
POST /crm/portfolios
POST /crm/portfolios/{portfolio_id}/assign
POST /crm/portfolios/{portfolio_id}/transfer
GET /crm/opportunities
POST /crm/opportunities
POST /crm/opportunities/{opportunity_id}/assign
POST /crm/opportunities/{opportunity_id}/close
GET /crm/after-sales
POST /crm/after-sales
POST /crm/after-sales/{task_id}/complete
```

## 13. Eventos

### 13.1 Eventos publicados

```text
crm.customer_created
crm.customer_updated
crm.customer_activated
crm.customer_blocked
crm.customer_segment_updated
crm.customer_risk_updated
crm.customer_repurchase_signal_created
crm.customer_opportunity_created
crm.customer_opportunity_assigned
crm.customer_opportunity_won
crm.customer_opportunity_lost
crm.after_sales_task_created
crm.after_sales_task_completed
crm.interaction_recorded
crm.portfolio_assigned
crm.portfolio_transferred
crm.partner_created
crm.partner_updated
```

### 13.2 Eventos consumidos

```text
commercial.sale_closed
commercial.quote_created
commercial.quote_converted
financial.title_overdue
financial.title_settled
fiscal.document_authorized
people.employee_transferred
people.employee_terminated
support.ticket_created
support.ticket_resolved
marketing.campaign_sent
communication.message_delivered
communication.message_failed
```

## 14. Permissoes

Permissoes minimas:

- `crm.customer.view`
- `crm.customer.create`
- `crm.customer.update`
- `crm.customer.block`
- `crm.customer.view_financial_summary`
- `crm.customer.view_sensitive`
- `crm.partner.view`
- `crm.partner.create`
- `crm.partner.update`
- `crm.portfolio.view`
- `crm.portfolio.manage`
- `crm.opportunity.view`
- `crm.opportunity.create`
- `crm.opportunity.assign`
- `crm.opportunity.close`
- `crm.after_sales.view`
- `crm.after_sales.manage`
- `crm.interaction.create`
- `crm.export`

Permissoes sensiveis:

- ver limite de credito;
- ver inadimplencia detalhada;
- transferir carteira;
- bloquear cliente;
- exportar base de clientes;
- ver clientes de outra unidade;
- ver carteira de outro vendedor;
- acessar documentos de cliente;
- enviar comunicacao em massa.

## 15. Inteligencia artificial

O Copiloto de CRM deve responder com contexto de cliente, carteira, historico, risco e oportunidade, respeitando permissao.

Perguntas esperadas:

- "Por que este cliente esta em risco?"
- "Qual cliente devo reativar hoje?"
- "O que vender para este cliente?"
- "Por que ele parou de comprar?"
- "Qual foi a ultima compra?"
- "Esse cliente costuma comprar por WhatsApp ou balcão?"
- "Quais clientes VIP estao sem contato?"
- "Qual carteira esta mais desassistida?"

Tools candidatas:

```text
crm_get_customer_context
crm_get_customer_timeline
crm_get_purchase_pattern
crm_get_rfm
crm_get_ltv
crm_predict_churn
crm_predict_repurchase
crm_list_reactivation_opportunities
crm_get_portfolio_health
crm_explain_customer_status
```

Resposta ruim:

```text
O cliente apresenta comportamento que exige atencao.
```

Resposta melhor:

```text
Auto Mecanica Central esta em janela de recompra: costuma comprar filtros e lubrificantes a cada 30 a 40 dias e esta ha 39 dias sem compra. A melhor abordagem e oferecer o kit de filtros junto com 5W30, usando WhatsApp, que e o canal preferido do contato Roberto.
```

## 16. Indicadores

Indicadores minimos:

- clientes ativos;
- clientes novos;
- clientes reativados;
- clientes perdidos;
- clientes em risco;
- clientes VIP;
- recompra prevista;
- pos-vendas pendentes;
- oportunidades abertas;
- oportunidades ganhas;
- taxa de conversao de oportunidade;
- LTV medio;
- RFM por segmento;
- carteira por vendedor;
- carteira sem contato;
- contatos sem retorno;
- churn previsto;
- clientes com pendencia impeditiva;
- ticket medio por segmento;
- frequencia de compra.

## 17. Auditoria

Auditar:

- criacao de cliente;
- alteracao cadastral;
- alteracao de contato;
- alteracao de carteira;
- transferencia de carteira;
- bloqueio/desbloqueio;
- consulta de dado sensivel;
- exportacao;
- criacao de oportunidade;
- fechamento de oportunidade;
- registro de interacao;
- alteracao de consentimento;
- acesso a financeiro resumido.

Dados obrigatorios:

- usuario;
- cliente/parceiro;
- campo alterado;
- valor anterior;
- valor novo;
- motivo quando sensivel;
- unidade/carteira;
- horario;
- correlation id.

## 18. Observabilidade

Metricas:

```text
crm_customer_context_latency_ms
crm_customer_search_latency_ms
crm_opportunity_created_count
crm_opportunity_conversion_rate
crm_after_sales_pending_count
crm_churn_risk_count
crm_repurchase_signal_count
crm_portfolio_transfer_count
crm_sensitive_access_count
crm_duplicate_customer_candidate_count
```

Alertas:

- muitos clientes em risco sem dono;
- pos-venda atrasado;
- oportunidade vencida;
- carteira sem responsavel;
- cliente VIP sem contato;
- alta tentativa de acesso sensivel;
- cliente duplicado;
- queda de recompra em segmento importante;
- falha de comunicacao com cliente.

## 19. Regras de consistencia

- Cliente ativo precisa ter identidade minima e canal de contato quando aplicavel.
- Cliente PJ deve ter documento valido quando for usado em operacao fiscal.
- Carteira precisa ter responsavel.
- Transferencia de carteira deve ser auditada.
- Dados financeiros detalhados pertencem ao Financeiro.
- CRM pode exibir resumo financeiro apenas com permissao.
- Venda pertence ao Comercial.
- Oportunidade nao e venda ate ser convertida.
- Historico deve preservar origem.
- IA nao pode usar dado fora do escopo do usuario.
- Exportacao deve ser auditada.
- Cliente duplicado deve ser sinalizado antes de criar novo.

## 20. UI/UX esperada

CRM deve priorizar contexto e proxima acao.

Deve conter:

- busca por nome, CPF/CNPJ, telefone, e-mail, cidade, vendedor ou frase natural;
- filtros por unidade, carteira, segmento, status e risco;
- lista/tabela com dados essenciais;
- drawer rico para detalhes;
- perfil dedicado para contas relevantes;
- resumo do cliente no PDV sem poluir a busca;
- historico de compras e interacoes;
- oportunidades acionaveis;
- fila `!` e leitura `?`;
- respeito forte a permissoes.

O que evitar:

- mostrar detalhe financeiro completo na tabela;
- colocar historico enorme no dropdown de busca;
- duplicar contexto do cliente em varios cards;
- confundir oportunidade com venda;
- exibir LTV/RFM sem explicar o que fazer;
- expor clientes fora da carteira sem permissao;
- transformar cadastro em tela burocratica.

## 21. Criterios de aceite

Este Spec sera considerado implementado quando:

- Relationship Engine controlar cliente/parceiro, carteira, contatos, historico, segmentacao, pos-venda e oportunidades.
- Cliente for tratado como Party/Resource com contexto relacional.
- PDV conseguir carregar cliente com resumo e drawer.
- Dados financeiros sensiveis dependerem de Permission.
- Oportunidades tiverem lifecycle claro.
- RFM, LTV, churn e recompra alimentarem read models.
- Pos-venda gerar tarefas e historico.
- Carteira tiver responsavel e auditoria.
- IA responder com contexto relacional especifico.
- Eventos alimentarem Search, Analytics, Comercial, Marketing e Suporte.

## 22. Fora de escopo nesta versao

Nao sera definido agora:

- Marketing Automation completo.
- Helpdesk/Suporte completo.
- Portal cliente completo.
- Enriquecimento externo de CNPJ.
- Motor final de consentimento LGPD.
- Campanhas multicanal avancadas.
- CDP completo.

## 23. Proximos passos

1. Criar Spec do Dominio Marketing.
2. Criar Spec do Dominio Suporte/Atendimento.
3. Criar Spec do Dominio Oficina.
4. Mapear pagina futura de clientes/parceiros contra este spec.
5. Revisar PDV para garantir que o contexto do cliente segue este contrato.
