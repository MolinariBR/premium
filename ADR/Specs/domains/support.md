# Spec — Dominio Suporte e Atendimento

Versao: 1.0  
Status: proposta operacional  
Data: 20/07/2026  
Base arquitetural: ADR-002, ADR-007, ADR-017, ADR-019B, ADR-019C, ADR-020, Stack.md, Specs/domains/crm.md, Specs/domains/people-hr.md, Specs/platform-services/permission-security.md, Specs/platform-services/ai-service.md

## 1. Objetivo

Definir o Dominio Suporte e Atendimento do Premium Lub ERP.

Este dominio e responsavel por tickets, filas de atendimento, SLA, incidentes, solicitacoes internas, solicitacoes de clientes, atendimento multicanal, base de conhecimento, classificacao, escalonamento, resolucao e satisfacao.

Ele responde:

- Quem pediu ajuda?
- Qual problema existe?
- Qual prioridade?
- Qual SLA?
- Quem deve atender?
- O atendimento esta parado?
- Qual area precisa agir?
- O cliente ja teve esse problema antes?
- Existe artigo ou resposta padrao?
- A solucao foi aceita?
- O problema deve virar tarefa, ocorrencia, devolucao, pos-venda ou melhoria?

## 2. Limite de responsabilidade

Suporte nao deve substituir CRM, Comercial, Logistica, Fiscal, Financeiro, Communication ou IA.

| Responsabilidade | Dono |
|---|---|
| Ticket, fila, SLA, incidente, classificacao e resolucao | Dominio Suporte / Support Engine |
| Cliente, parceiro, carteira e historico relacional | CRM / Relationship Engine |
| Venda, orcamento e pedido | Commercial Engine |
| Entrega, rota e ocorrencia logistica | Logistics Engine |
| NF-e, rejeicao e documento fiscal | Fiscal Engine |
| Transacao, cobranca e baixa | Financial Engine |
| Funcionario, equipe e perfil operacional | People Engine |
| Envio tecnico de mensagens | Communication Service |
| Chatwoot, WhatsApp, e-mail, portal e webhooks externos | Integration Service |
| Artigos, anexos, imagens e evidencias | File Service |
| Busca em tickets e conhecimento | Search Service |
| Permissao e escopo | Permission & Security |
| Auditoria | Audit Service |

## 3. Problema

Atendimento em ERP costuma ficar espalhado entre chat, observacoes em cadastro, conversa de vendedor, suporte interno e tarefas manuais.

Isso gera:

- problema do cliente sem dono;
- conversa sem status;
- SLA invisivel;
- tickets duplicados;
- historico de atendimento desconectado do CRM;
- falta de evidencias;
- resolucao repetida sem base de conhecimento;
- escalonamento informal;
- dificuldade para saber se o problema e fiscal, financeiro, logístico, comercial ou de sistema;
- IA respondendo sem contexto operacional suficiente.

Suporte deve organizar o atendimento como fluxo de trabalho, nao apenas conversa.

## 4. Decisao

O Premium Lub ERP deve implementar um Support Engine como motor especializado para ticket, SLA, fila, classificacao, escalonamento e resolucao.

Fluxo conceitual:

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

Suporte pode acionar outros dominios, mas nao deve executar diretamente suas regras internas.

## 5. Principios

### 5.1 Ticket e mais que mensagem

Um ticket precisa ter:

- solicitante;
- canal;
- categoria;
- prioridade;
- SLA;
- responsavel;
- status;
- contexto;
- evidencias;
- timeline;
- resolucao.

### 5.2 Atendimento precisa de contexto

O atendente deve ver contexto permitido:

- cliente/parceiro;
- venda relacionada;
- nota relacionada;
- entrega relacionada;
- financeiro resumido quando autorizado;
- historico de tickets;
- preferencia de canal;
- ultima interacao.

### 5.3 SLA precisa ser operacional

SLA deve considerar:

- prioridade;
- tipo de cliente;
- canal;
- horario de atendimento;
- unidade;
- equipe;
- bloqueios externos;
- pausas justificadas.

### 5.4 Escalonamento deve ser claro

Escalonar deve indicar:

- area destino;
- motivo;
- responsavel;
- prazo;
- contexto minimo;
- evidencias.

### 5.5 Base de conhecimento nao e deposito

Artigo precisa ter:

- problema;
- solucao;
- categoria;
- publico;
- validade;
- dono;
- versao;
- feedback de uso.

### 5.6 IA apoia, mas nao fecha tudo sozinha

IA pode sugerir resposta, resumir conversa, classificar ticket e buscar artigo.

Acoes sensiveis precisam de permissao, auditoria e confirmacao quando aplicavel.

## 6. Capacidades

### 6.1 Tickets

Deve permitir:

- criar ticket;
- editar ticket;
- vincular cliente/parceiro;
- vincular funcionario;
- vincular venda;
- vincular nota;
- vincular entrega;
- definir categoria;
- definir prioridade;
- definir SLA;
- atribuir responsavel;
- comentar;
- anexar evidencia;
- resolver;
- reabrir;
- cancelar;
- mesclar duplicados.

### 6.2 Filas

Deve permitir:

- fila por area;
- fila por unidade;
- fila por prioridade;
- fila por SLA;
- fila por canal;
- fila por responsavel;
- fila de escalonados;
- fila de pendentes do cliente;
- fila de pendentes internos.

### 6.3 Canais

Deve suportar tickets vindos de:

- chat interno;
- Chatwoot;
- WhatsApp;
- e-mail;
- telefone registrado manualmente;
- portal cliente;
- portal funcionario;
- formulario interno;
- evento automatico de outro dominio.

### 6.4 SLA

Deve permitir:

- definir politica de SLA;
- calcular prazo;
- pausar SLA;
- retomar SLA;
- violar SLA;
- justificar pausa;
- alertar antes de vencer;
- medir cumprimento.

### 6.5 Classificacao

Categorias iniciais:

- comercial;
- financeiro;
- fiscal;
- entrega;
- estoque;
- produto;
- acesso;
- sistema;
- suporte interno;
- pos-venda;
- reclamacao;
- sugestao;
- incidente.

### 6.6 Incidentes

Deve permitir:

- criar incidente;
- vincular varios tickets;
- definir severidade;
- definir impacto;
- definir responsavel;
- comunicar afetados;
- registrar status;
- registrar causa raiz;
- registrar acao corretiva;
- encerrar.

### 6.7 Base de conhecimento

Deve permitir:

- criar artigo;
- revisar artigo;
- publicar;
- arquivar;
- versionar;
- vincular categoria;
- vincular produto/modulo;
- medir uso;
- coletar feedback;
- sugerir artigo em ticket.

### 6.8 Satisfacao

Deve permitir:

- solicitar avaliacao;
- registrar nota;
- registrar comentario;
- relacionar avaliacao ao atendente/equipe;
- identificar atendimento ruim;
- alimentar indicadores.

## 7. Entidades principais

### 7.1 Entidades do dominio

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

### 7.2 Entidades reutilizadas

| Entidade | Origem |
|---|---|
| Cliente/parceiro | CRM |
| Funcionario/equipe | Pessoas+ |
| Venda/orcamento | Comercial |
| Entrega/rota | Logistica |
| Nota fiscal | Fiscal |
| Transacao financeira | Financeiro |
| Produto/servico | Produto/Catalogo |
| Mensagens | Communication Service |
| Arquivos/anexos | File Service |
| Busca | Search Service |
| Permissoes | Permission & Security |

## 8. Lifecycles

### 8.1 Ticket

```text
new
↓
triaged
↓
assigned
↓
in_progress
↓
resolved
↓
closed
```

Estados alternativos:

```text
waiting_customer
waiting_internal
escalated
reopened
cancelled
merged
```

### 8.2 SLA

```text
running
↓
warning
↓
met
```

Estados alternativos:

```text
paused
breached
cancelled
not_applicable
```

### 8.3 Incidente

```text
identified
↓
investigating
↓
mitigating
↓
resolved
↓
postmortem
↓
closed
```

Estados alternativos:

```text
monitoring
reopened
cancelled
```

### 8.4 Artigo

```text
draft
↓
review
↓
published
```

Estados alternativos:

```text
needs_update
archived
deprecated
```

## 9. Processos principais

### 9.1 Criar ticket por atendimento

1. Mensagem chega por canal.
2. Communication/Integration registra payload.
3. Support Engine identifica ou cria ticket.
4. CRM vincula cliente/parceiro quando possivel.
5. Ticket recebe categoria, prioridade e SLA.
6. Fila e responsavel sao definidos.
7. Atendente responde e executa a proxima acao.

### 9.2 Escalonar ticket

1. Atendente identifica dependencia.
2. Seleciona area destino.
3. Informa motivo e contexto.
4. Support Engine registra escalonamento.
5. Area destino recebe fila.
6. SLA pode pausar ou seguir conforme regra.
7. Retorno fica na timeline.

### 9.3 Resolver ticket

1. Atendente registra solucao.
2. Support Engine valida campos obrigatorios.
3. Cliente ou solicitante recebe retorno quando aplicavel.
4. Ticket muda para resolvido.
5. Se aprovado, solucao pode virar artigo.
6. Satisfacao pode ser solicitada.

### 9.4 Abrir incidente

1. Varios tickets indicam causa comum.
2. Support Engine cria incidente.
3. Tickets sao vinculados.
4. Responsavel acompanha causa raiz.
5. Afetados sao comunicados.
6. Incidente fecha com postmortem.

### 9.5 Atendimento com IA

1. Usuario abre ticket.
2. IA resume historico.
3. IA sugere categoria e prioridade.
4. IA busca artigos.
5. IA sugere resposta.
6. Atendente revisa e envia.
7. Acao fica auditada.

## 10. UI/UX operacional

### 10.1 Pagina Suporte

Deve ser uma mesa de atendimento.

Deve conter:

- fila principal;
- filtros por status, SLA, prioridade, unidade, area e responsavel;
- busca por cliente, ticket, venda, nota ou frase natural;
- indicadores compactos;
- drawer de ticket;
- area de conversa;
- timeline;
- fila de atencao `!`;
- leitura de suporte `?`.

### 10.2 Tabela/lista de tickets

Colunas recomendadas:

- ticket;
- solicitante;
- categoria;
- prioridade;
- SLA;
- status;
- responsavel;
- ultima atualizacao;
- detalhes;
- acoes.

Campos para drawer:

- conversa completa;
- contexto do cliente;
- venda/nota/entrega vinculada;
- anexos;
- SLA detalhado;
- escalonamentos;
- artigos sugeridos;
- timeline;
- auditoria.

### 10.3 Drawer do ticket

Blocos:

- resumo;
- solicitante;
- contexto;
- conversa;
- classificacao;
- SLA;
- responsavel;
- anexos;
- escalonamentos;
- artigos;
- resolucao;
- satisfacao;
- auditoria.

### 10.4 Fila de atencao

Botao compacto `!` abre drawer com:

- tickets vencidos;
- tickets perto de vencer;
- tickets sem responsavel;
- tickets escalonados sem retorno;
- cliente VIP esperando;
- incidente aberto;
- baixa satisfacao;
- artigo desatualizado usado recentemente.

### 10.5 Leitura de suporte

Botao compacto `?` explica:

- por que ticket esta atrasado;
- qual area esta bloqueando;
- o que responder;
- qual artigo usar;
- por que um incidente foi criado;
- qual prioridade aplicar;
- qual proxima acao.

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

### 12.1 Eventos publicados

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

### 12.2 Eventos consumidos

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

## 13. Permissoes

Permissoes minimas:

- `support.ticket.view`
- `support.ticket.create`
- `support.ticket.update`
- `support.ticket.assign`
- `support.ticket.comment`
- `support.ticket.message`
- `support.ticket.escalate`
- `support.ticket.resolve`
- `support.ticket.reopen`
- `support.ticket.merge`
- `support.queue.view`
- `support.queue.manage`
- `support.incident.view`
- `support.incident.manage`
- `support.knowledge.view`
- `support.knowledge.manage`
- `support.satisfaction.view`
- `support.export`

Permissoes sensiveis:

- ver tickets de outra unidade;
- ver contexto financeiro do cliente;
- mesclar tickets;
- encerrar incidente;
- editar SLA;
- assumir ticket de outra equipe;
- apagar/anular mensagem;
- exportar atendimento;
- publicar artigo.

## 14. Inteligencia artificial

O Copiloto de Suporte deve responder com contexto do ticket, cliente, historico e base de conhecimento autorizada.

Perguntas esperadas:

- "Resuma este ticket."
- "Qual prioridade aplicar?"
- "Por que o SLA estourou?"
- "Qual artigo responde isso?"
- "Esse problema ja aconteceu com este cliente?"
- "Devo escalar para qual area?"
- "Monte uma resposta para o cliente."
- "Quais tickets indicam incidente?"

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

Resposta ruim:

```text
O ticket precisa de acompanhamento pela equipe responsavel.
```

Resposta melhor:

```text
Este ticket deve ir para Logistica. O cliente relata entrega parcial, e a venda VEN-2026-1211 tem uma ocorrencia de entrega com 2 itens pendentes. Sugiro responder que estamos conferindo a separacao e dar prazo de retorno ate 15h, antes do SLA vencer.
```

## 15. Indicadores

Indicadores minimos:

- tickets abertos;
- tickets novos;
- tickets em atendimento;
- tickets resolvidos;
- tickets vencidos;
- tickets perto de vencer;
- tempo medio de primeira resposta;
- tempo medio de resolucao;
- SLA cumprido;
- SLA violado;
- tickets por categoria;
- tickets por canal;
- tickets por unidade;
- tickets por responsavel;
- tickets escalonados;
- incidentes abertos;
- satisfacao media;
- artigos usados;
- taxa de reabertura.

## 16. Auditoria

Auditar:

- criacao de ticket;
- alteracao de prioridade;
- alteracao de categoria;
- atribuicao;
- escalonamento;
- comentario interno;
- resposta ao cliente;
- resolucao;
- reabertura;
- mescla;
- alteracao de SLA;
- criacao/fechamento de incidente;
- publicacao de artigo;
- consulta de dado sensivel;
- exportacao.

Dados obrigatorios:

- usuario;
- ticket;
- cliente/solicitante quando aplicavel;
- status anterior;
- status novo;
- campo alterado;
- valor anterior;
- valor novo;
- motivo quando sensivel;
- horario;
- correlation id.

## 17. Observabilidade

Metricas:

```text
support_ticket_create_latency_ms
support_ticket_first_response_minutes
support_ticket_resolution_minutes
support_sla_breach_count
support_queue_waiting_count
support_escalation_count
support_reopen_rate
support_incident_open_count
support_knowledge_search_latency_ms
support_ai_suggestion_latency_ms
```

Alertas:

- SLA perto de vencer;
- SLA violado;
- fila com excesso;
- ticket VIP sem responsavel;
- incidente aberto sem dono;
- taxa de reabertura alta;
- falha no canal de atendimento;
- IA com erro ao sugerir resposta;
- base de conhecimento com artigo vencido.

## 18. Regras de consistencia

- Ticket precisa ter solicitante ou origem automatica.
- Ticket em atendimento precisa ter responsavel.
- Ticket resolvido precisa ter resolucao.
- SLA pausado precisa ter motivo.
- Escalonamento precisa ter area destino.
- Incidente precisa ter severidade e responsavel.
- Artigo publicado precisa ter dono e categoria.
- Mensagem enviada deve preservar canal e origem.
- Anexo deve ser armazenado via File Service.
- Dados de cliente devem respeitar Permission.
- IA nao pode responder com dado fora do escopo do atendente.

## 19. UI/UX esperada na pagina `/suporte`

A pagina deve ser orientada a atendimento rapido e resolucao.

Deve conter:

- fila principal clara;
- busca natural;
- filtros compactos;
- SLA visivel;
- prioridade visual;
- drawer completo;
- conversa/timeline organizada;
- sugestoes de IA discretas;
- acoes principais padronizadas;
- `!` para fila critica;
- `?` para leitura e explicacao.

O que evitar:

- cards demais competindo com a fila;
- texto longo em cards pequenos;
- conversa misturada com auditoria;
- contexto de cliente exagerado na lista;
- botao sem funcao real;
- modais cobrindo a fila;
- IA generica sem contexto do ticket.

## 20. Criterios de aceite

Este Spec sera considerado implementado quando:

- Support Engine controlar tickets, filas, SLA, incidentes e base de conhecimento.
- Tickets tiverem lifecycle claro.
- SLA for calculado, pausado, violado e auditado.
- CRM fornecer contexto relacional sem Suporte assumir cliente.
- Communication/Integration executarem canais tecnicos.
- Drawer de ticket concentrar detalhes.
- IA resumir, classificar e sugerir respostas com contexto autorizado.
- Eventos alimentarem CRM, Analytics, Search e Auditoria.
- Atendimento puder escalar para outros dominios sem quebrar fronteiras.

## 21. Fora de escopo nesta versao

Nao sera definido agora:

- Chatwoot como implementacao final obrigatoria;
- omnichannel completo;
- chatbot autonomo de atendimento;
- portal cliente completo;
- SLA juridico contratual completo;
- ITSM completo;
- motor completo de pesquisa semantica de conhecimento.

## 22. Proximos passos

1. Criar Spec do Dominio Oficina.
2. Criar Spec do Dominio BI/Analytics.
3. Criar Spec do Dominio Comunicacao, caso seja detalhado como Platform Service.
4. Mapear pagina atual de `/suporte` contra este spec.
5. Definir mocks de tickets, SLA, incidentes, filas e artigos.
