# Spec — Domínio CRM e Relacionamento

Versão: 1.0 · Status: proposta operacional · Data: 20/07/2026
Base: ADR-002, ADR-007, ADR-017, ADR-019B, ADR-019C, ADR-020, Stack.md, Specs/domains/commercial.md, Specs/domains/financial.md, Specs/domains/people-hr.md, Specs/platform-services/permission-security.md, Specs/platform-services/ai-service.md

## 1. Objetivo

Domínio CRM: clientes, parceiros, carteira, contatos, histórico de relacionamento, segmentação, atendimento, pós-venda, recompra, risco de churn, oportunidades de reativação e contexto relacional usado por Comercial, Financeiro, Marketing, Suporte e IA.

Deve responder: quem é este cliente/parceiro, qual relacionamento temos, quem atende, qual carteira pertence, qual histórico comercial existe, qual perfil de compra, qual segmento, qual risco de perder o cliente, quando tende a recomprar, qual contato/canal preferido, qual pendência precisa de atenção, qual oportunidade existe agora.

## 2. Limite de responsabilidade

CRM não deve assumir venda, financeiro, fiscal, pricing, suporte técnico ou marketing operacional.

| Responsabilidade | Dono |
|---|---|
| Cadastro relacional, carteira, contatos, relacionamento, segmentação, pós-venda | Domínio CRM / **Relationship Engine** |
| Venda, orçamento, pedido, PDV | Commercial Engine |
| Crédito financeiro, contas, cobrança, inadimplência | Financial Engine |
| Preço, desconto, margem, comissão, Flex | Pricing Service |
| NF-e, recibos fiscais, documentos fiscais | Fiscal Engine |
| Campanhas, audiência, automações promocionais | Marketing Domain |
| Ticket técnico, incidentes, suporte interno/externo | Support Domain |
| Usuário, vendedor, funcionário | People Engine / Identity |
| Permissão por carteira, unidade e dado sensível | Permission & Security |
| Comunicação por WhatsApp, e-mail e outros canais | Communication Service |
| Integrações externas de contato, chat e portais | Integration Service |
| Anexos, contratos e documentos | File Service |

## 3. Problema

Em muitos ERPs, cliente e parceiro são apenas cadastros burocráticos usados para emitir nota, vender ou cobrar. Isso gera: vendedor sem contexto de recompra, cliente tratado igual em varejo e atacado, histórico comercial espalhado, notas/recibos/atendimento/financeiro sem leitura unificada, cliente em risco percebido tarde, carteira sem dono claro, contato preferido ignorado, oportunidade de upsell/recompra perdida, dados financeiros expostos a quem não deveria, atendimento repetindo perguntas que o sistema já sabe responder.

O CRM deve transformar cadastro em relacionamento acionável.

## 4. Decisão

Relationship Engine como motor especializado para contexto relacional.

**Fluxo:** cliente/parceiro criado ou atualizado → Relationship Engine valida identidade relacional, contatos e carteira → eventos comerciais/financeiros/fiscais/de atendimento alimentam histórico → Read Models calculam RFM, LTV, recompra, risco e segmentação → Permission filtra dados por carteira/unidade/sensibilidade → CRM entrega contexto para PDV, vendas, pós-venda, suporte, marketing e IA.

CRM **não executa a venda** — entrega contexto para a venda ser melhor.

## 5. Princípios

1. **Cliente não é apenas cadastro fiscal** — precisa de identidade, contatos, segmento, carteira, histórico, preferências, canais, risco, oportunidade, relação com unidades e vendedores.
2. **Parceiro é entidade relacional** — fornecedor, cliente, transportadora, oficina parceira e prestador podem compartilhar base de `Party`, mas cada relacionamento tem contexto próprio.
3. **CRM não mostra tudo para todos** — carteira, unidade, papel e permissão definem visibilidade: vendedor vê própria carteira, gerente vê unidade, financeiro vê risco/inadimplência, atendimento vê histórico de contato, IA respeita o mesmo escopo.
4. **Histórico precisa ser multicanal** — consolida venda, orçamento, atendimento, nota, recibo, cobrança, pós-venda, WhatsApp, e-mail, visita, ligação, ocorrência.
5. **Risco e oportunidade precisam ser acionáveis** — não basta dizer que o cliente está em risco; o sistema deve indicar por que, qual ação tomar, quem deve agir, até quando e qual impacto esperado.

## 6. Capacidades

- **Clientes** — cadastrar/editar, identificar PF/PJ, classificar varejo/atacado, associar segmento/unidade principal/vendedor responsável/carteira, definir status, registrar contatos/canal preferido/endereços/observações comerciais/preferências.
- **Parceiros** — cadastrar, classificar tipo de relacionamento, vincular contatos/documentos/contratos, registrar origem/status, acompanhar histórico. Tipos: cliente, fornecedor, transportadora, oficina parceira, prestador, representante, parceiro comercial.
- **Carteiras** — criar, vincular vendedor ou equipe, vincular clientes, definir unidade, transferir, acompanhar performance, registrar histórico de ownership, auditar mudanças.
- **Contatos e canais** — telefone, WhatsApp, e-mail, contato principal/secundários, preferência de canal, horário preferido, consentimento quando aplicável, histórico de interações.
- **Histórico de relacionamento** — consolida vendas, orçamentos, notas, recibos, pagamentos, atrasos, tickets, mensagens, campanhas, visitas, ligações, ocorrências, devoluções, pós-venda. Cada item preserva origem e permissão.
- **Segmentação** — manual, automática, RFM, LTV, cliente VIP/fiel/em risco/perdido/novo/reativado, potencial de compra, categoria de interesse, região.
- **Pós-venda** — criar tarefa de acompanhamento, registrar satisfação/recompra prevista/contato feito, abrir oportunidade, abrir ticket quando houver problema, registrar cliente reativado, vincular campanha ou vendedor.
- **Oportunidades** — recompra, upsell, cross-sell, reativação, vencimento de produto, frota/veículo, campanha, falta de compra recorrente.

## 7. Entidades principais

**Do domínio:** `party, customer_profile, partner_profile, relationship, relationship_contact, relationship_address, customer_portfolio, portfolio_assignment, relationship_interaction, customer_segment, customer_rfm_snapshot, customer_ltv_snapshot, customer_risk_snapshot, customer_repurchase_signal, customer_opportunity, after_sales_task, customer_preference, customer_consent, relationship_note`

**Reutilizadas:**

| Entidade | Origem |
|---|---|
| Venda/orçamento | Commercial Engine |
| Vendedor/funcionário | People Engine |
| Título financeiro/inadimplência | Financial Engine |
| NF-e/recibo | Fiscal / Reporting |
| Mensagens | Communication Service |
| Tickets | Support Domain |
| Campanhas | Marketing Domain |
| Arquivos e contratos | File Service |
| Permissões | Permission & Security |

## 8. Lifecycles

| Entidade | Fluxo principal | Estados alternativos |
|---|---|---|
| Cliente | lead → prospect → active | inactive, at_risk, lost, blocked, duplicate_suspected, archived |
| Oportunidade | identified → assigned → in_contact → proposal_created → won | lost, cancelled, expired, postponed, converted_to_ticket |
| Pós-venda | scheduled → pending_contact → contacted → resolved | no_response, rescheduled, converted_to_opportunity, converted_to_support |
| Carteira | active → under_review → transferred | paused, closed |

## 9. Métricas relacionais

- **RFM** — recência, frequência, valor monetário, período de avaliação, unidade, categoria, canal.
- **LTV** — receita histórica, margem quando permitida, frequência, permanência, churn, custo de atendimento quando disponível.
- **Risco de churn** — dias sem compra acima do padrão, queda de frequência/ticket, inadimplência, reclamação, perda para concorrente, atraso recorrente de entrega, baixa resposta a contato, redução em categoria principal.
- **Recompra** — ciclo médio de compra, consumo estimado, histórico por categoria, frota/veículo quando aplicável, sazonalidade, campanha, disponibilidade de produto.

## 10. Processos principais

1. **Selecionar cliente no PDV** — usuário busca → Search retorna clientes permitidos → CRM carrega contexto resumido → Permission filtra dados sensíveis → Comercial aplica cliente no carrinho → Pricing avalia tabela/Flex/condição → UI exibe cliente carregado abaixo da busca → drawer abre detalhes completos quando solicitado.
2. **Reativar cliente** — CRM identifica janela de recompra perdida → oportunidade é criada → vendedor responsável recebe tarefa → Comercial pode criar orçamento → resultado alimenta histórico e indicadores.
3. **Pós-venda após venda** — venda concluída → CRM agenda pós-venda conforme regra → Communication envia mensagem quando permitido → vendedor/atendimento registra retorno → problema vira ticket → interesse vira oportunidade.
4. **Transferir carteira** — gestor solicita → Permission valida escopo → CRM registra novo responsável → Pessoas+ recebe contexto de equipe → Auditoria registra antes/depois → clientes envolvidos podem gerar tarefas de apresentação.
5. **Cliente com pendência financeira** — Financeiro publica sinal de pendência → CRM atualiza contexto permitido → vendedor pode ver status resumido se autorizado → detalhe financeiro completo permanece no Financeiro → IA não expõe valores sensíveis sem permissão.

## 11. UI/UX operacional

**Página de clientes/parceiros:** busca natural, filtros por unidade/vendedor/segmento/status/risco, lista/tabela, alternativa em cards quando fizer sentido, drawer de detalhes, fila de atenção `!`, leitura de relacionamento `?`, indicadores compactos.

**Contexto do cliente no PDV** — mostrar apenas resumo acionável: nome, CPF/CNPJ, tipo, tabela, status de crédito resumido, canal preferido, última compra, saldo Flex quando permitido, botão Detalhes. Detalhes completos ficam no drawer.

**Drawer do cliente:** identidade, contatos, endereços, carteira, segmento, histórico de compras, notas e recibos, pós-venda, oportunidades, financeiro resumido autorizado, preferências, documentos, timeline, auditoria.

**Perfil de cliente/parceiro** (contas importantes) — hub relacional: capa, responsável, atividade, vendas, financeiro permitido, documentos, oportunidades, atendimento, previsões, ações.

**Fila de atenção `!`:** clientes em risco, recompra vencida, pós-venda pendente, contato sem retorno, carteira sem responsável, cliente duplicado, cliente com pendência impeditiva, oportunidade sem dono, cliente VIP sem acompanhamento recente.

**Leitura de relacionamento `?`:** explica por que cliente está em risco, por que sugerir recompra, qual canal preferido, o que aconteceu desde a última compra, qual oportunidade existe, o que impede venda, qual próxima ação recomendada.

## 12. APIs conceituais

```http
GET   /crm/customers
POST  /crm/customers
GET   /crm/customers/{customer_id}
PATCH /crm/customers/{customer_id}
GET   /crm/customers/{customer_id}/context
GET   /crm/customers/{customer_id}/timeline
GET   /crm/customers/{customer_id}/opportunities
POST  /crm/customers/{customer_id}/interactions
GET   /crm/partners
POST  /crm/partners
GET   /crm/portfolios
POST  /crm/portfolios
POST  /crm/portfolios/{portfolio_id}/assign
POST  /crm/portfolios/{portfolio_id}/transfer
GET   /crm/opportunities
POST  /crm/opportunities
POST  /crm/opportunities/{opportunity_id}/assign
POST  /crm/opportunities/{opportunity_id}/close
GET   /crm/after-sales
POST  /crm/after-sales
POST  /crm/after-sales/{task_id}/complete
```

## 13. Eventos

**Publicados:** `crm.customer_created/updated/activated/blocked, crm.customer_segment_updated, crm.customer_risk_updated, crm.customer_repurchase_signal_created, crm.customer_opportunity_created/assigned/won/lost, crm.after_sales_task_created/completed, crm.interaction_recorded, crm.portfolio_assigned/transferred, crm.partner_created/updated`

**Consumidos:** `commercial.sale_closed, commercial.quote_created/converted, financial.title_overdue/settled, fiscal.document_authorized, people.employee_transferred/terminated, support.ticket_created/resolved, marketing.campaign_sent, communication.message_delivered/failed`

## 14. Permissões

**Mínimas:** `crm.customer.view/create/update/block, crm.customer.view_financial_summary/view_sensitive, crm.partner.view/create/update, crm.portfolio.view/manage, crm.opportunity.view/create/assign/close, crm.after_sales.view/manage, crm.interaction.create, crm.export`

**Sensíveis:** ver limite de crédito, ver inadimplência detalhada, transferir carteira, bloquear cliente, exportar base de clientes, ver clientes de outra unidade, ver carteira de outro vendedor, acessar documentos de cliente, enviar comunicação em massa.

## 15. Inteligência artificial

Copiloto de CRM deve responder com contexto de cliente, carteira, histórico, risco e oportunidade, respeitando permissão.

**Perguntas esperadas:** "Por que este cliente está em risco?", "Qual cliente devo reativar hoje?", "O que vender para este cliente?", "Por que ele parou de comprar?", "Qual foi a última compra?", "Esse cliente costuma comprar por WhatsApp ou balcão?", "Quais clientes VIP estão sem contato?", "Qual carteira está mais desassistida?"

**Tools candidatas:** `crm_get_customer_context, crm_get_customer_timeline, crm_get_purchase_pattern, crm_get_rfm, crm_get_ltv, crm_predict_churn, crm_predict_repurchase, crm_list_reactivation_opportunities, crm_get_portfolio_health, crm_explain_customer_status`

**Qualidade de resposta** — evitar genérico ("O cliente apresenta comportamento que exige atenção"); preferir específico e acionável:
> "Auto Mecânica Central está em janela de recompra: costuma comprar filtros e lubrificantes a cada 30 a 40 dias e está há 39 dias sem compra. A melhor abordagem é oferecer o kit de filtros junto com 5W30, usando WhatsApp, que é o canal preferido do contato Roberto."

## 16. Indicadores

Clientes ativos, novos, reativados, perdidos, em risco, VIP; recompra prevista; pós-vendas pendentes; oportunidades abertas/ganhas; taxa de conversão de oportunidade; LTV médio; RFM por segmento; carteira por vendedor; carteira sem contato; contatos sem retorno; churn previsto; clientes com pendência impeditiva; ticket médio por segmento; frequência de compra.

## 17. Auditoria

**Auditar:** criação de cliente, alteração cadastral, alteração de contato, alteração de carteira, transferência de carteira, bloqueio/desbloqueio, consulta de dado sensível, exportação, criação/fechamento de oportunidade, registro de interação, alteração de consentimento, acesso a financeiro resumido.

**Dados obrigatórios:** `usuário, cliente/parceiro, campo alterado, valor anterior, valor novo, motivo (quando sensível), unidade/carteira, horário, correlation_id`

## 18. Observabilidade

**Métricas:** `crm_customer_context_latency_ms, crm_customer_search_latency_ms, crm_opportunity_created_count, crm_opportunity_conversion_rate, crm_after_sales_pending_count, crm_churn_risk_count, crm_repurchase_signal_count, crm_portfolio_transfer_count, crm_sensitive_access_count, crm_duplicate_customer_candidate_count`

**Alertas:** muitos clientes em risco sem dono, pós-venda atrasado, oportunidade vencida, carteira sem responsável, cliente VIP sem contato, alta tentativa de acesso sensível, cliente duplicado, queda de recompra em segmento importante, falha de comunicação com cliente.

## 19. Regras de consistência

Cliente ativo precisa de identidade mínima e canal de contato quando aplicável. Cliente PJ deve ter documento válido quando usado em operação fiscal. Carteira precisa ter responsável; transferência é auditada. Dados financeiros detalhados pertencem ao Financeiro — CRM exibe resumo apenas com permissão. Venda pertence ao Comercial; oportunidade não é venda até ser convertida. Histórico deve preservar origem. IA não usa dado fora do escopo do usuário. Exportação é auditada. Cliente duplicado deve ser sinalizado antes de criar novo.

## 20. UI/UX esperada — o que evitar

Mostrar detalhe financeiro completo na tabela; colocar histórico enorme no dropdown de busca; duplicar contexto do cliente em vários cards; confundir oportunidade com venda; exibir LTV/RFM sem explicar o que fazer; expor clientes fora da carteira sem permissão; transformar cadastro em tela burocrática.

## 21. Critérios de aceite

- Relationship Engine controla cliente/parceiro, carteira, contatos, histórico, segmentação, pós-venda e oportunidades.
- Cliente é tratado como Party/Resource com contexto relacional; PDV carrega cliente com resumo e drawer.
- Dados financeiros sensíveis dependem de Permission; oportunidades têm lifecycle claro.
- RFM, LTV, churn e recompra alimentam read models; pós-venda gera tarefas e histórico.
- Carteira tem responsável e auditoria; IA responde com contexto relacional específico.
- Eventos alimentam Search, Analytics, Comercial, Marketing e Suporte.

## 22. Fora de escopo nesta versão

Marketing Automation completo, Helpdesk/Suporte completo, portal cliente completo, enriquecimento externo de CNPJ, motor final de consentimento LGPD, campanhas multicanal avançadas, CDP completo.

## 23. Próximos passos

1. Criar Spec do Domínio Marketing.
2. Criar Spec do Domínio Suporte/Atendimento.
3. Criar Spec do Domínio Oficina.
4. Mapear página futura de clientes/parceiros contra este spec.
5. Revisar PDV para garantir que o contexto do cliente segue este contrato.