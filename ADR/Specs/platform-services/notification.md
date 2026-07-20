# Spec — Notification Service

Versao: 1.0  
Status: proposta operacional  
Data: 20/07/2026  
Base arquitetural: ADR-006, ADR-017, ADR-019B, ADR-019C, ADR-020, Stack.md, Specs/platform-services/permission-security.md, Specs/platform-services/audit.md, Specs/platform-services/communication.md, Specs/platform-services/approval.md, Specs/platform-services/observability.md

## 1. Objetivo

Definir o Notification Service do Premium Lub ERP.

Este Platform Service e responsavel por notificacoes internas, alertas operacionais, fila de atencao, badges, preferencias de notificacao, leitura, silencio, agrupamento, priorizacao, assinatura por evento e distribuicao de notificacoes dentro das aplicacoes do ERP.

Ele atende:

- alertas de vendas;
- aprovacao pendente;
- transacao vencida;
- estoque em ruptura;
- produto proximo do vencimento;
- NF-e rejeitada;
- entrega atrasada;
- ticket em SLA critico;
- meta em risco;
- evento de seguranca;
- insight de IA;
- comentario, mencao ou atribuicao.

## 2. Limite de responsabilidade

Notification Service organiza atencao interna.

Communication Service envia mensagens por canais externos ou conversacionais.

| Responsabilidade | Dono |
|---|---|
| Criar notificacao in-app, badge, prioridade, leitura e agrupamento | Notification Service |
| Enviar WhatsApp, e-mail, SMS, recibo, cobranca ou mensagem externa | Communication Service |
| Transportar mensagens por provedor externo | Integration Service |
| Definir evento de negocio que gera notificacao | Dominio / BPO |
| Validar quem pode receber ou ver notificacao | Permission & Security |
| Registrar acoes sensiveis | Audit Service |
| Medir entrega, latencia e falhas | Observability |
| Gerar explicacao ou resumo do alerta | AI Service |

## 3. Problema

Sem Notification Service, cada modulo cria seu proprio alerta.

Isso gera:

- badges inconsistentes;
- notificacoes duplicadas;
- alertas sem prioridade;
- ausencia de leitura/silencio;
- fila de atencao espalhada;
- usuario recebendo alerta fora do escopo;
- excesso de ruido operacional;
- dificuldade para saber o que exige acao agora;
- IA sem contexto de eventos recentes;
- comunicacao externa sendo usada para resolver problema interno.

Notification Service deve organizar o que merece atencao dentro do ERP.

## 4. Decisao

O Premium Lub ERP deve implementar Notification Service como Platform Service transversal.

Fluxo conceitual:

```text
Dominio / Platform Service / BPO publica evento
↓
Notification avalia regra de assinatura e prioridade
↓
Permission valida destinatarios elegiveis
↓
Notification cria alerta in-app
↓
Frontend exibe badge, toast, lista ou fila de atencao
↓
Usuario le, silencia, abre detalhe ou executa acao
↓
Audit registra acoes sensiveis
```

Notificacao interna nao deve substituir processo, aprovacao, tarefa, ticket ou comunicacao externa.

## 5. Principios

### 5.1 Notificacao e atencao, nao processo

Notificacao informa que algo exige leitura ou acao.

O processo real continua em Workflow, BPO, dominio ou Platform Service especializado.

### 5.2 Menos ruido, mais prioridade

O servico deve evitar notificacoes repetidas e priorizar o que muda decisao operacional.

### 5.3 Notificacao precisa de destino claro

Toda notificacao deve apontar para:

- recurso;
- modulo;
- rota;
- drawer;
- tarefa;
- aprovacao;
- ticket;
- transacao;
- documento.

### 5.4 Permissao antes da entrega

Usuario nao deve receber notificacao de recurso que nao pode acessar.

### 5.5 Leitura deve ser rastreavel

O sistema deve saber se a notificacao foi:

- criada;
- entregue;
- visualizada;
- aberta;
- arquivada;
- silenciada;
- resolvida.

### 5.6 Agrupamento e essencial

Eventos repetidos devem virar grupo quando fizer sentido.

Exemplo:

```text
7 notas fiscais foram rejeitadas hoje
```

em vez de sete notificacoes isoladas.

## 6. Capacidades

### 6.1 Notificacoes in-app

Deve permitir:

- criar notificacao;
- listar notificacoes;
- marcar como lida;
- marcar todas como lidas;
- arquivar;
- silenciar;
- fixar;
- abrir recurso relacionado;
- exibir preview;
- exibir prioridade;
- exibir origem;
- exibir tempo relativo;
- exibir status de acao.

### 6.2 Fila de atencao

Deve organizar itens por:

- criticidade;
- prazo;
- impacto financeiro;
- risco operacional;
- modulo;
- unidade;
- responsavel;
- tipo de acao;
- origem;
- idade do alerta.

### 6.3 Badges e contadores

Deve suportar:

- badge global;
- badge por modulo;
- badge por recurso;
- badge por severidade;
- contador nao lido;
- contador pendente de acao;
- contador vencido;
- indicador de evento novo.

### 6.4 Preferencias

Deve permitir:

- silenciar tipo de notificacao;
- definir horarios;
- definir canais internos;
- configurar digest;
- configurar prioridade minima;
- configurar alertas por unidade;
- configurar alertas por cargo;
- configurar alertas por modulo;
- restaurar padrao.

### 6.5 Assinaturas

Deve permitir assinatura por:

- usuario;
- papel;
- equipe;
- departamento;
- unidade;
- recurso;
- modulo;
- tipo de evento;
- processo BPO.

### 6.6 Agrupamento

Deve permitir:

- agrupar por tipo;
- agrupar por recurso;
- agrupar por cliente;
- agrupar por fornecedor;
- agrupar por unidade;
- agrupar por janela de tempo;
- desagrupar ao abrir detalhe;
- recalcular prioridade do grupo.

### 6.7 Digest

Deve permitir resumos periodicos:

- inicio do dia;
- fim do dia;
- semanal;
- por unidade;
- por modulo;
- por responsavel.

Digest pode ser exibido in-app e, quando necessario, enviado pelo Communication Service.

## 7. Entidades

### 7.1 notification

Representa alerta interno.

Campos minimos:

- `id`
- `type`
- `title`
- `summary`
- `severity`
- `priority`
- `status`
- `business_domain`
- `source_event_id`
- `resource_type`
- `resource_id`
- `target_route`
- `target_drawer`
- `organization_scope`
- `created_at`
- `expires_at`
- `resolved_at`

### 7.2 notification_recipient

Representa destinatario.

Campos minimos:

- `id`
- `notification_id`
- `recipient_type`
- `recipient_id`
- `user_id`
- `role_id`
- `team_id`
- `delivery_status`
- `read_at`
- `opened_at`
- `archived_at`
- `muted_until`

### 7.3 notification_rule

Representa regra de geracao ou assinatura.

Campos minimos:

- `id`
- `name`
- `status`
- `event_type`
- `condition_expression`
- `severity_expression`
- `recipient_expression`
- `grouping_key_expression`
- `dedupe_window_seconds`
- `default_ttl_seconds`
- `created_at`
- `updated_at`

### 7.4 notification_group

Representa agrupamento.

Campos minimos:

- `id`
- `grouping_key`
- `title`
- `summary`
- `severity`
- `status`
- `notification_count`
- `first_notification_at`
- `last_notification_at`
- `resolved_at`

### 7.5 Outras entidades

```text
notification_preference
notification_subscription
notification_delivery
notification_digest
notification_action
notification_mute
notification_read_state
```

## 8. Severidade

Severidades iniciais:

```text
info
success
warning
critical
security
```

Regras:

- `info` informa contexto.
- `success` confirma conclusao relevante.
- `warning` indica risco ou prazo.
- `critical` exige acao operacional.
- `security` exige tratamento de seguranca, permissao ou auditoria.

## 9. Lifecycle

### 9.1 Notificacao

```text
created
↓
delivered
↓
read
↓
opened
↓
resolved
```

Estados alternativos:

```text
archived
muted
expired
dismissed
failed
```

### 9.2 Grupo

```text
open
↓
updated
↓
resolved
```

Estados alternativos:

```text
archived
expired
```

## 10. Eventos iniciais

### 10.1 Eventos consumidos

```text
approval.request_created
approval.sla_warning
approval.sla_breached
sale.created
sale.cancelled
pricing.margin_exception_required
financial.transaction_overdue
financial.reconciliation_failed
fiscal.invoice_rejected
fiscal.invoice_authorized
inventory.stockout_detected
inventory.expiry_warning
logistics.delivery_delayed
support.ticket_sla_warning
support.ticket_assigned
ai.insight_created
ai.action_requires_approval
security.permission_denied_sensitive
```

### 10.2 Eventos publicados

```text
notification.created
notification.delivered
notification.read
notification.opened
notification.archived
notification.muted
notification.resolved
notification.group_created
notification.group_updated
notification.digest_created
```

## 11. APIs conceituais

```text
GET /notifications
GET /notifications/unread-count
GET /notifications/attention-queue
GET /notifications/groups
POST /notifications/{notification_id}/read
POST /notifications/read-all
POST /notifications/{notification_id}/archive
POST /notifications/{notification_id}/mute
POST /notifications/{notification_id}/resolve
GET /notifications/preferences
PATCH /notifications/preferences
GET /notifications/rules
POST /notifications/rules
PATCH /notifications/rules/{rule_id}
GET /notifications/digests
```

## 12. Permissoes

Permissoes iniciais:

```text
notification.view
notification.read
notification.archive
notification.mute
notification.resolve
notification.preferences.manage
notification.rules.view
notification.rules.manage
notification.queue.view
notification.queue.manage
notification.digest.view
notification.export
```

Regras:

- Usuario so recebe notificacoes dentro do seu escopo.
- Notificacao de dado sensivel deve respeitar Permission Guard antes de renderizar resumo.
- Notificacao pode revelar existencia de recurso apenas quando permitido.
- Administrador de regra nao ganha permissao automatica para ver conteudo sensivel.
- Acoes executadas a partir de notificacao passam por permissao do recurso final.

## 13. UI/UX esperada

### 13.1 Topbar

A topbar deve exibir:

- icone de sino;
- badge discreto;
- indicador de severidade quando houver alerta critico;
- dropdown compacto;
- agrupamento por prioridade;
- link para ver todos.

### 13.2 Fila de atencao

Fila de atencao deve abrir em drawer.

Padrao recomendado:

- botao `!`;
- cards compactos por alerta;
- filtros por severidade, modulo e unidade;
- cards superiores para totais relevantes;
- acao primaria clara;
- detalhe completo em drawer ou rota de destino.

### 13.3 Leitura

O usuario deve conseguir:

- distinguir nao lidas;
- entender gravidade;
- abrir recurso relacionado;
- silenciar ruido;
- resolver item;
- ver historico recente.

### 13.4 Linguagem

Texto deve ser curto, operacional e acionavel.

Exemplo ruim:

```text
Foi detectada uma situacao que pode demandar uma analise sobre uma condicao operacional.
```

Exemplo bom:

```text
NF-e 000123640 foi rejeitada. Corrija o CFOP antes de reenviar.
```

## 14. IA e MCP

### 14.1 Papel da IA

IA pode:

- explicar fila de atencao;
- resumir notificacoes do periodo;
- priorizar alertas;
- agrupar causas semelhantes;
- sugerir proxima acao;
- transformar notificacao em tarefa, quando permitido;
- preparar mensagem externa via Communication Service;
- abrir contexto do recurso relacionado.

IA nao deve:

- ocultar alerta critico;
- marcar item como resolvido sem permissao;
- enviar comunicacao externa diretamente;
- executar aprovacao sem Approval Service;
- ler dado sensivel sem Permission Guard.

### 14.2 Tools conceituais

```text
notification_list
notification_get
notification_list_attention_queue
notification_mark_read
notification_mute
notification_resolve
notification_explain
notification_prioritize
notification_summarize_digest
```

### 14.3 Exemplo de resposta esperada

Pergunta:

```text
O que exige minha atencao agora?
```

Resposta esperada:

```text
Voce tem 3 itens prioritarios: uma NF-e rejeitada por CFOP, duas transacoes vencidas
acima de R$ 5.000,00 e uma aprovacao de desconto que vence em 40 minutos.
Eu recomendo resolver a NF-e primeiro porque ela bloqueia faturamento e separacao.
```

## 15. Observabilidade

Metricas minimas:

- notificacoes criadas por tipo;
- notificacoes entregues;
- notificacoes lidas;
- notificacoes abertas;
- notificacoes arquivadas;
- notificacoes vencidas;
- taxa de clique;
- taxa de ruido por tipo;
- tempo medio ate leitura;
- tempo medio ate resolucao;
- falha de entrega in-app;
- falha de regra;
- notificacoes deduplicadas;
- grupos criados.

Logs minimos:

- criacao de notificacao;
- regra aplicada;
- destinatarios resolvidos;
- permissao negada;
- agrupamento aplicado;
- notificacao entregue;
- notificacao aberta;
- notificacao resolvida;
- erro de websocket;
- erro de preferencia.

## 16. Auditoria

Deve auditar:

- criacao de regra;
- alteracao de regra;
- resolucao manual;
- silenciar tipo critico;
- acesso a notificacao sensivel;
- acao executada a partir de notificacao;
- exportacao;
- alteracao de preferencia corporativa.

Nem toda leitura simples precisa de auditoria de negocio.

Leitura de dado sensivel deve ser auditada.

## 17. Relacao com Communication Service

Notification Service:

- cria alerta interno;
- organiza fila;
- controla leitura;
- prioriza atencao;
- exibe badge;
- direciona usuario.

Communication Service:

- envia mensagem externa;
- renderiza template;
- respeita opt-in/opt-out;
- controla canal;
- registra conversa;
- recebe webhook de provedor.

Exemplo:

```text
NF-e rejeitada
↓
Notification alerta fiscal internamente
↓
Usuario corrige
↓
Fiscal autoriza NF-e
↓
Communication envia DANFE ao cliente
```

## 18. Criterios de aceite

1. Notificacao interna nao chama provedor externo diretamente.
2. Toda notificacao possui recurso ou rota de destino.
3. Todo destinatario passa por Permission Guard.
4. Badge global considera apenas notificacoes visiveis ao usuario.
5. Fila de atencao prioriza severidade, prazo e impacto.
6. Notificacoes repetidas podem ser agrupadas.
7. Usuario consegue ler, arquivar, silenciar e resolver.
8. Alertas criticos nao podem ser silenciados sem permissao.
9. IA explica notificacoes sem acessar dado sensivel indevido.
10. Acoes executadas a partir da notificacao passam pelo servico dono.

## 19. Fora do escopo

Nao pertence ao Notification Service:

- enviar WhatsApp;
- enviar e-mail;
- enviar SMS;
- manter conversa com cliente;
- gerar recibo;
- gerar boleto;
- aprovar solicitacao;
- executar venda;
- resolver ticket sozinho;
- substituir Workflow;
- substituir BPO;
- substituir Communication Service.

## 20. Riscos

| Risco | Mitigacao |
|---|---|
| Excesso de notificacoes | Deduplicacao, agrupamento e preferencias |
| Alertas invisiveis por permissao errada | Permission Guard antes da entrega |
| Notificacao virar processo paralelo | Recurso de destino obrigatorio |
| Confusao com Communication | Separar in-app de canal externo |
| Badge inflado | Contar apenas itens acionaveis ou nao lidos conforme contexto |
| IA esconder prioridade real | Severidade calculada pelo sistema, IA apenas explica |
| Silencio indevido de alerta critico | Permissao especifica e auditoria |

## 21. Resultado esperado

Notification Service deve reduzir ruido operacional e melhorar foco do usuario.

O resultado esperado e uma fila de atencao confiavel, com alertas internos priorizados, rastreaveis e conectados aos processos reais do ERP.
