# Spec — Domínio Suporte e Atendimento

Versão: 1.0
Status: proposta operacional
Data: 20/07/2026
Base arquitetural: ADR-002, ADR-007, ADR-017, ADR-019B, ADR-019C, ADR-020, Stack.md, Specs/domains/crm.md, Specs/domains/people-hr.md, Specs/platform-services/permission-security.md, Specs/platform-services/ai-service.md

## 1. Objetivo

Definir o Domínio Suporte e Atendimento do Lub System: responsável por tickets, filas de atendimento, SLA, incidentes, solicitações internas, solicitações de clientes, atendimento multicanal, base de conhecimento, classificação, escalonamento, resolução e satisfação.

Responde: quem pediu ajuda, qual problema existe, qual prioridade e SLA, quem deve atender, o atendimento está parado, qual área precisa agir, o cliente já teve esse problema antes, existe artigo ou resposta padrão, a solução foi aceita, e se o problema deve virar tarefa, ocorrência, devolução, pós-venda ou melhoria.

## 2. Limite de responsabilidade

Suporte não substitui CRM, Comercial, Logística, Fiscal, Financeiro, Communication ou IA.

| Responsabilidade | Dono |
|---|---|
| Ticket, fila, SLA, incidente, classificação e resolução | Domínio Suporte / Support Engine |
| Cliente, parceiro, carteira e histórico relacional | CRM / Relationship Engine |
| Venda, orçamento e pedido | Commercial Engine |
| Entrega, rota e ocorrência logística | Logistics Engine |
| NF-e, rejeição e documento fiscal | Fiscal Engine |
| Transação, cobrança e baixa | Financial Engine |
| Funcionário, equipe e perfil operacional | People Engine |
| Envio técnico de mensagens | Communication Service |
| Chatwoot, WhatsApp, e-mail, portal e webhooks externos | Integration Service |
| Artigos, anexos, imagens e evidências | File Service |
| Busca em tickets e conhecimento | Search Service |
| Permissão e escopo | Permission & Security |
| Auditoria | Audit Service |

## 3. Problema

Atendimento em ERP costuma ficar espalhado entre chat, observações em cadastro, conversa de vendedor, suporte interno e tarefas manuais. Isso gera: problema do cliente sem dono, conversa sem status, SLA invisível, tickets duplicados, histórico de atendimento desconectado do CRM, falta de evidências, resolução repetida sem base de conhecimento, escalonamento informal, dificuldade para saber se o problema é fiscal/financeiro/logístico/comercial/de sistema, e IA respondendo sem contexto operacional suficiente.

Suporte deve organizar o atendimento como fluxo de trabalho, não apenas conversa.

## 4. Decisão

Implementar um Support Engine como motor especializado para ticket, SLA, fila, classificação, escalonamento e resolução.

```text
Solicitacao entra por canal
↓
Communication/Integration registra mensagem
↓
Support Engine cria ou atualiza ticket
↓
CRM vincula cliente/parceiro quando aplicavel
↓
Permission valida acesso ao contexto
↓
Ticket e classificado e roteado
↓
Equipe atende, resolve ou escala
↓
Eventos alimentam CRM, Comercial, Logistica, Fiscal, Financeiro, Search, Analytics e IA
↓
Base de conhecimento aprende com resolucoes aprovadas
```

Suporte pode acionar outros domínios, mas não deve executar diretamente suas regras internas.

## 5. Princípios

**5.1 Ticket é mais que mensagem** — precisa de solicitante, canal, categoria, prioridade, SLA, responsável, status, contexto, evidências, timeline e resolução.

**5.2 Atendimento precisa de contexto** — o atendente vê contexto permitido: cliente/parceiro, venda relacionada, nota relacionada, entrega relacionada, financeiro resumido quando autorizado, histórico de tickets, preferência de canal, última interação.

**5.3 SLA precisa ser operacional** — considera prioridade, tipo de cliente, canal, horário de atendimento, unidade, equipe, bloqueios externos e pausas justificadas.

**5.4 Escalonamento deve ser claro** — indica área destino, motivo, responsável, prazo, contexto mínimo e evidências.

**5.5 Base de conhecimento não é depósito** — artigo precisa de problema, solução, categoria, público, validade, dono, versão e feedback de uso.

**5.6 IA apoia, mas não fecha tudo sozinha** — pode sugerir resposta, resumir conversa, classificar ticket e buscar artigo; ações sensíveis precisam de permissão, auditoria e confirmação quando aplicável.

## 6. Capacidades

**6.1 Tickets** — criar, editar, vincular cliente/parceiro/funcionário/venda/nota/entrega, definir categoria/prioridade/SLA, atribuir responsável, comentar, anexar evidência, resolver, reabrir, cancelar, mesclar duplicados.

**6.2 Filas** — por área, unidade, prioridade, SLA, canal, responsável, escalonados, pendentes do cliente, pendentes internos.

**6.3 Canais suportados** — chat interno, Chatwoot, WhatsApp, e-mail, telefone registrado manualmente, portal cliente, portal funcionário, formulário interno, evento automático de outro domínio.

**6.4 SLA** — definir política, calcular prazo, pausar/retomar, violar, justificar pausa, alertar antes de vencer, medir cumprimento.

**6.5 Classificação** — categorias iniciais: comercial, financeiro, fiscal, entrega, estoque, produto, acesso, sistema, suporte interno, pós-venda, reclamação, sugestão, incidente.

**6.6 Incidentes** — criar, vincular vários tickets, definir severidade/impacto/responsável, comunicar afetados, registrar status/causa raiz/ação corretiva, encerrar.

**6.7 Base de conhecimento** — criar, revisar, publicar, arquivar, versionar artigo; vincular categoria/produto-módulo; medir uso; coletar feedback; sugerir artigo em ticket.

**6.8 Satisfação** — solicitar avaliação, registrar nota e comentário, relacionar avaliação ao atendente/equipe, identificar atendimento ruim, alimentar indicadores.

## 7. Entidades principais

```text
support_ticket
support_ticket_message
support_ticket_comment
support_ticket_assignment
support_queue
support_sla_policy
support_sla_clock
support_category
support_priority
support_escalation
support_incident
support_incident_ticket
support_resolution
support_knowledge_article
support_article_feedback
support_customer_satisfaction
support_macro
support_tag
support_attachment
```

Entidades reutilizadas:

| Entidade | Origem |
|---|---|
| Cliente/parceiro | CRM |
| Funcionário/equipe | Pessoas+ |
| Venda/orçamento | Comercial |
| Entrega/rota | Logística |
| Nota fiscal | Fiscal |
| Transação financeira | Financeiro |
| Produto/serviço | Produto/Catálogo |
| Mensagens | Communication Service |
| Arquivos/anexos | File Service |
| Busca | Search Service |
| Permissões | Permission & Security |

## 8. Lifecycles

**Ticket:** `new → triaged → assigned → in_progress → resolved → closed`
Estados alternativos: `waiting_customer, waiting_internal, escalated, reopened, cancelled, merged`

**SLA:** `running → warning → met`
Estados alternativos: `paused, breached, cancelled, not_applicable`

**Incidente:** `identified → investigating → mitigating → resolved → postmortem → closed`
Estados alternativos: `monitoring, reopened, cancelled`

**Artigo:** `draft → review → published`
Estados alternativos: `needs_update, archived, deprecated`

## 9. Processos principais

**Criar ticket por atendimento:** mensagem chega por canal → Communication/Integration registra payload → Support Engine identifica ou cria ticket → CRM vincula cliente/parceiro quando possível → ticket recebe categoria/prioridade/SLA → fila e responsável são definidos → atendente responde e executa a próxima ação.

**Escalonar ticket:** atendente identifica dependência → seleciona área destino → informa motivo e contexto → Support Engine registra escalonamento → área destino recebe fila → SLA pode pausar ou seguir conforme regra → retorno fica na timeline.

**Resolver ticket:** atendente registra solução → Support Engine valida campos obrigatórios → cliente/solicitante recebe retorno quando aplicável → ticket muda para resolvido → se aprovado, solução pode virar artigo → satisfação pode ser solicitada.

**Abrir incidente:** vários tickets indicam causa comum → Support Engine cria incidente → tickets são vinculados → responsável acompanha causa raiz → afetados são comunicados → incidente fecha com postmortem.

**Atendimento com IA:** usuário abre ticket → IA resume histórico → IA sugere categoria e prioridade → IA busca artigos → IA sugere resposta → atendente revisa e envia → ação fica auditada.

## 10. UI/UX operacional

**Página Suporte** — mesa de atendimento: fila principal, filtros por status/SLA/prioridade/unidade/área/responsável, busca por cliente/ticket/venda/nota ou frase natural, indicadores compactos, drawer de ticket, área de conversa, timeline, fila de atenção `!`, leitura de suporte `?`.

**Tabela/lista de tickets** — colunas: ticket, solicitante, categoria, prioridade, SLA, status, responsável, última atualização, detalhes, ações. Vão para drawer: conversa completa, contexto do cliente, venda/nota/entrega vinculada, anexos, SLA detalhado, escalonamentos, artigos sugeridos, timeline, auditoria.

**Drawer do ticket** — blocos: resumo, solicitante, contexto, conversa, classificação, SLA, responsável, anexos, escalonamentos, artigos, resolução, satisfação, auditoria.

**Fila de atenção `!`** — tickets vencidos ou perto de vencer, tickets sem responsável, tickets escalonados sem retorno, cliente VIP esperando, incidente aberto, baixa satisfação, artigo desatualizado usado recentemente.

**Leitura de suporte `?`** — por que ticket está atrasado, qual área está bloqueando, o que responder, qual artigo usar, por que um incidente foi criado, qual prioridade aplicar, qual próxima ação.

## 11. APIs conceituais

```http
GET /support/tickets
POST /support/tickets
GET /support/tickets/{ticket_id}
PATCH /support/tickets/{ticket_id}
POST /support/tickets/{ticket_id}/assign
POST /support/tickets/{ticket_id}/comment
POST /support/tickets/{ticket_id}/message
POST /support/tickets/{ticket_id}/escalate
POST /support/tickets/{ticket_id}/resolve
POST /support/tickets/{ticket_id}/reopen
POST /support/tickets/{ticket_id}/merge
GET /support/queues
GET /support/incidents
POST /support/incidents
POST /support/incidents/{incident_id}/link-ticket
POST /support/incidents/{incident_id}/close
GET /support/knowledge
POST /support/knowledge
POST /support/knowledge/{article_id}/publish
POST /support/satisfaction
```

## 12. Eventos

**Publicados:**
```text
support.ticket_created
support.ticket_triaged
support.ticket_assigned
support.ticket_updated
support.ticket_escalated
support.ticket_resolved
support.ticket_closed
support.ticket_reopened
support.sla_warning
support.sla_breached
support.incident_created
support.incident_updated
support.incident_closed
support.knowledge_article_published
support.satisfaction_recorded
```

**Consumidos:**
```text
crm.customer_updated
crm.customer_risk_updated
commercial.sale_closed
commercial.sale_cancelled
logistics.delivery_failed
logistics.delivery_partial
fiscal.document_rejected
financial.title_overdue
people.employee_transferred
communication.message_received
communication.message_failed
integration.chatwoot_message_received
file.available
```

## 13. Permissões

Mínimas: `support.ticket.view, support.ticket.create, support.ticket.update, support.ticket.assign, support.ticket.comment, support.ticket.message, support.ticket.escalate, support.ticket.resolve, support.ticket.reopen, support.ticket.merge, support.queue.view, support.queue.manage, support.incident.view, support.incident.manage, support.knowledge.view, support.knowledge.manage, support.satisfaction.view, support.export`.

Sensíveis: ver tickets de outra unidade, ver contexto financeiro do cliente, mesclar tickets, encerrar incidente, editar SLA, assumir ticket de outra equipe, apagar/anular mensagem, exportar atendimento, publicar artigo.

## 14. Inteligência artificial

O Copiloto de Suporte responde com contexto do ticket, cliente, histórico e base de conhecimento autorizada.

Perguntas esperadas: "Resuma este ticket.", "Qual prioridade aplicar?", "Por que o SLA estourou?", "Qual artigo responde isso?", "Esse problema já aconteceu com este cliente?", "Devo escalar para qual área?", "Monte uma resposta para o cliente.", "Quais tickets indicam incidente?"

Tools candidatas:
```text
support_get_ticket
support_get_customer_ticket_history
support_summarize_ticket
support_classify_ticket
support_suggest_priority
support_suggest_response
support_search_knowledge
support_explain_sla
support_list_sla_risks
support_detect_incident_candidates
```

Resposta ruim: "O ticket precisa de acompanhamento pela equipe responsável."
Resposta melhor: "Este ticket deve ir para Logística. O cliente relata entrega parcial, e a venda VEN-2026-1211 tem uma ocorrência de entrega com 2 itens pendentes. Sugiro responder que estamos conferindo a separação e dar prazo de retorno até 15h, antes do SLA vencer."

## 15. Indicadores

Tickets abertos/novos/em atendimento/resolvidos/vencidos/perto de vencer, tempo médio de primeira resposta, tempo médio de resolução, SLA cumprido/violado, tickets por categoria/canal/unidade/responsável, tickets escalonados, incidentes abertos, satisfação média, artigos usados, taxa de reabertura.

## 16. Auditoria

Auditar: criação de ticket, alteração de prioridade/categoria, atribuição, escalonamento, comentário interno, resposta ao cliente, resolução, reabertura, mescla, alteração de SLA, criação/fechamento de incidente, publicação de artigo, consulta de dado sensível, exportação.

Dados obrigatórios: usuário, ticket, cliente/solicitante quando aplicável, status anterior, status novo, campo alterado, valor anterior, valor novo, motivo quando sensível, horário, correlation id.

## 17. Observabilidade

Métricas: `support_ticket_create_latency_ms, support_ticket_first_response_minutes, support_ticket_resolution_minutes, support_sla_breach_count, support_queue_waiting_count, support_escalation_count, support_reopen_rate, support_incident_open_count, support_knowledge_search_latency_ms, support_ai_suggestion_latency_ms`.

Alertas: SLA perto de vencer ou violado, fila com excesso, ticket VIP sem responsável, incidente aberto sem dono, taxa de reabertura alta, falha no canal de atendimento, IA com erro ao sugerir resposta, base de conhecimento com artigo vencido.

## 18. Regras de consistência

Ticket precisa ter solicitante ou origem automática. Ticket em atendimento precisa de responsável; resolvido precisa de resolução. SLA pausado precisa de motivo. Escalonamento precisa de área destino. Incidente precisa de severidade e responsável. Artigo publicado precisa de dono e categoria. Mensagem enviada preserva canal e origem. Anexo é armazenado via File Service. Dados de cliente respeitam Permission. IA não pode responder com dado fora do escopo do atendente.

## 19. UI/UX esperada na página `/suporte`

Orientada a atendimento rápido e resolução: fila principal clara, busca natural, filtros compactos, SLA visível, prioridade visual, drawer completo, conversa/timeline organizada, sugestões de IA discretas, ações principais padronizadas, `!` para fila crítica, `?` para leitura e explicação.

Evitar: cards demais competindo com a fila, texto longo em cards pequenos, conversa misturada com auditoria, contexto de cliente exagerado na lista, botão sem função real, modais cobrindo a fila, IA genérica sem contexto do ticket.

## 20. Critérios de aceite

- Support Engine controla tickets, filas, SLA, incidentes e base de conhecimento.
- Tickets têm lifecycle claro.
- SLA é calculado, pausado, violado e auditado.
- CRM fornece contexto relacional sem Suporte assumir cliente.
- Communication/Integration executam canais técnicos.
- Drawer de ticket concentra detalhes.
- IA resume, classifica e sugere respostas com contexto autorizado.
- Eventos alimentam CRM, Analytics, Search e Auditoria.
- Atendimento pode escalar para outros domínios sem quebrar fronteiras.

## 21. Fora de escopo nesta versão

Chatwoot como implementação final obrigatória, omnichannel completo, chatbot autônomo de atendimento, portal cliente completo, SLA jurídico contratual completo, ITSM completo, motor completo de pesquisa semântica de conhecimento.

## 22. Próximos passos

1. Criar Spec do Domínio Oficina.
2. Criar Spec do Domínio BI/Analytics.
3. Criar Spec do Domínio Comunicação, caso seja detalhado como Platform Service.
4. Mapear página atual de `/suporte` contra este spec.
5. Definir mocks de tickets, SLA, incidentes, filas e artigos.