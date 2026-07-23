# Spec — Notification Service

Versão: 1.0
Status: proposta operacional
Data: 20/07/2026
Base arquitetural: ADR-006, ADR-017, ADR-019B, ADR-019C, ADR-020, Stack.md, Specs/platform-services/permission-security.md, Specs/platform-services/audit.md, Specs/platform-services/communication.md, Specs/platform-services/approval.md, Specs/platform-services/observability.md

## 1. Objetivo

Definir o Notification Service do Lub System: Platform Service responsável por notificações internas, alertas operacionais, fila de atenção, badges, preferências de notificação, leitura, silêncio, agrupamento, priorização, assinatura por evento e distribuição de notificações dentro das aplicações do ERP.

Atende: alertas de vendas, aprovação pendente, transação vencida, estoque em ruptura, produto próximo do vencimento, NF-e rejeitada, entrega atrasada, ticket em SLA crítico, meta em risco, evento de segurança, insight de IA e comentário/menção/atribuição.

## 2. Limite de responsabilidade

Notification Service organiza atenção interna. Communication Service envia mensagens por canais externos ou conversacionais.

| Responsabilidade | Dono |
|---|---|
| Criar notificação in-app, badge, prioridade, leitura e agrupamento | Notification Service |
| Enviar WhatsApp, e-mail, SMS, recibo, cobrança ou mensagem externa | Communication Service |
| Transportar mensagens por provedor externo | Integration Service |
| Definir evento de negócio que gera notificação | Domínio / BPO |
| Validar quem pode receber ou ver notificação | Permission & Security |
| Registrar ações sensíveis | Audit Service |
| Medir entrega, latência e falhas | Observability |
| Gerar explicação ou resumo do alerta | AI Service |

## 3. Problema

Sem Notification Service, cada módulo cria seu próprio alerta, gerando: badges inconsistentes, notificações duplicadas, alertas sem prioridade, ausência de leitura/silêncio, fila de atenção espalhada, usuário recebendo alerta fora do escopo, excesso de ruído operacional, dificuldade para saber o que exige ação agora, IA sem contexto de eventos recentes e comunicação externa sendo usada para resolver problema interno.

Notification Service deve organizar o que merece atenção dentro do ERP.

## 4. Decisão

Implementar Notification Service como Platform Service transversal.

```text
Domínio / Platform Service / BPO publica evento
↓
Notification avalia regra de assinatura e prioridade
↓
Permission valida destinatários elegíveis
↓
Notification cria alerta in-app
↓
Frontend exibe badge, toast, lista ou fila de atenção
↓
Usuário lê, silencia, abre detalhe ou executa ação
↓
Audit registra ações sensíveis
```

Notificação interna não substitui processo, aprovação, tarefa, ticket ou comunicação externa.

## 5. Princípios

**5.1 Notificação é atenção, não processo** — informa que algo exige leitura ou ação; o processo real continua em Workflow, BPO, domínio ou Platform Service especializado.

**5.2 Menos ruído, mais prioridade** — evitar notificações repetidas e priorizar o que muda decisão operacional.

**5.3 Notificação precisa de destino claro** — toda notificação aponta para recurso, módulo, rota, drawer, tarefa, aprovação, ticket, transação ou documento.

**5.4 Permissão antes da entrega** — usuário não recebe notificação de recurso que não pode acessar.

**5.5 Leitura deve ser rastreável** — o sistema sabe se a notificação foi criada, entregue, visualizada, aberta, arquivada, silenciada ou resolvida.

**5.6 Agrupamento é essencial** — eventos repetidos viram grupo quando fizer sentido (ex.: "7 notas fiscais foram rejeitadas hoje" em vez de sete notificações isoladas).

## 6. Capacidades

**6.1 Notificações in-app** — criar, listar, marcar como lida (individual ou todas), arquivar, silenciar, fixar, abrir recurso relacionado; exibir preview, prioridade, origem, tempo relativo e status de ação.

**6.2 Fila de atenção** — organizar itens por criticidade, prazo, impacto financeiro, risco operacional, módulo, unidade, responsável, tipo de ação, origem e idade do alerta.

**6.3 Badges e contadores** — badge global, por módulo, por recurso e por severidade; contador não lido, pendente de ação e vencido; indicador de evento novo.

**6.4 Preferências** — silenciar tipo de notificação, definir horários, canais internos, digest, prioridade mínima, alertas por unidade/cargo/módulo, restaurar padrão.

**6.5 Assinaturas** — por usuário, papel, equipe, departamento, unidade, recurso, módulo, tipo de evento ou processo BPO.

**6.6 Agrupamento** — por tipo, recurso, cliente, fornecedor, unidade ou janela de tempo; desagrupar ao abrir detalhe; recalcular prioridade do grupo.

**6.7 Digest** — resumos periódicos (início/fim do dia, semanal, por unidade, módulo ou responsável), exibidos in-app e, quando necessário, enviados pelo Communication Service.

## 7. Entidades

**`notification`** — alerta interno. Campos: `id, type, title, summary, severity, priority, status, business_domain, source_event_id, resource_type, resource_id, target_route, target_drawer, organization_scope, created_at, expires_at, resolved_at`

**`notification_recipient`** — destinatário. Campos: `id, notification_id, recipient_type, recipient_id, user_id, role_id, team_id, delivery_status, read_at, opened_at, archived_at, muted_until`

**`notification_rule`** — regra de geração/assinatura. Campos: `id, name, status, event_type, condition_expression, severity_expression, recipient_expression, grouping_key_expression, dedupe_window_seconds, default_ttl_seconds, created_at, updated_at`

**`notification_group`** — agrupamento. Campos: `id, grouping_key, title, summary, severity, status, notification_count, first_notification_at, last_notification_at, resolved_at`

Outras entidades:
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

```text
info
success
warning
critical
security
```

`info` informa contexto; `success` confirma conclusão relevante; `warning` indica risco ou prazo; `critical` exige ação operacional; `security` exige tratamento de segurança, permissão ou auditoria.

## 9. Lifecycle

**Notificação:**
```text
created → delivered → read → opened → resolved
```
Estados alternativos: `archived, muted, expired, dismissed, failed`

**Grupo:**
```text
open → updated → resolved
```
Estados alternativos: `archived, expired`

## 10. Eventos

**Consumidos:**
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

**Publicados:**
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

## 12. Permissões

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

Regras: usuário só recebe notificações dentro do seu escopo; notificação de dado sensível respeita Permission Guard antes de renderizar resumo; notificação pode revelar existência de recurso apenas quando permitido; administrador de regra não ganha permissão automática para ver conteúdo sensível; ações executadas a partir de notificação passam pela permissão do recurso final.

## 13. UI/UX esperada

**Topbar** — ícone de sino, badge discreto, indicador de severidade quando houver alerta crítico, dropdown compacto, agrupamento por prioridade, link para ver todos.

**Fila de atenção** — abre em drawer: botão `!`, cards compactos por alerta, filtros por severidade/módulo/unidade, cards superiores para totais relevantes, ação primária clara, detalhe completo em drawer ou rota de destino.

**Leitura** — usuário distingue não lidas, entende gravidade, abre recurso relacionado, silencia ruído, resolve item, vê histórico recente.

**Linguagem** — curta, operacional e acionável.

Exemplo ruim: "Foi detectada uma situação que pode demandar uma análise sobre uma condição operacional."
Exemplo bom: "NF-e 000123640 foi rejeitada. Corrija o CFOP antes de reenviar."

## 14. IA e MCP

IA pode: explicar fila de atenção, resumir notificações do período, priorizar alertas, agrupar causas semelhantes, sugerir próxima ação, transformar notificação em tarefa quando permitido, preparar mensagem externa via Communication Service, abrir contexto do recurso relacionado.

IA não deve: ocultar alerta crítico, marcar item como resolvido sem permissão, enviar comunicação externa diretamente, executar aprovação sem Approval Service, ler dado sensível sem Permission Guard.

Tools conceituais:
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

Exemplo de resposta esperada — pergunta: `O que exige minha atenção agora?`

```text
Voce tem 3 itens prioritarios: uma NF-e rejeitada por CFOP, duas transacoes vencidas
acima de R$ 5.000,00 e uma aprovacao de desconto que vence em 40 minutos.
Eu recomendo resolver a NF-e primeiro porque ela bloqueia faturamento e separacao.
```

## 15. Observabilidade

Métricas: notificações criadas por tipo, entregues, lidas, abertas, arquivadas, vencidas, taxa de clique, taxa de ruído por tipo, tempo médio até leitura, tempo médio até resolução, falha de entrega in-app, falha de regra, notificações deduplicadas, grupos criados.

Logs: criação de notificação, regra aplicada, destinatários resolvidos, permissão negada, agrupamento aplicado, notificação entregue, notificação aberta, notificação resolvida, erro de websocket, erro de preferência.

## 16. Auditoria

Auditar: criação de regra, alteração de regra, resolução manual, silenciar tipo crítico, acesso a notificação sensível, ação executada a partir de notificação, exportação, alteração de preferência corporativa.

Nem toda leitura simples precisa de auditoria de negócio — leitura de dado sensível deve ser auditada.

## 17. Relação com Communication Service

**Notification Service**: cria alerta interno, organiza fila, controla leitura, prioriza atenção, exibe badge, direciona usuário.

**Communication Service**: envia mensagem externa, renderiza template, respeita opt-in/opt-out, controla canal, registra conversa, recebe webhook de provedor.

```text
NF-e rejeitada → Notification alerta fiscal internamente → Usuário corrige →
Fiscal autoriza NF-e → Communication envia DANFE ao cliente
```

## 18. Critérios de aceite

1. Notificação interna não chama provedor externo diretamente.
2. Toda notificação possui recurso ou rota de destino.
3. Todo destinatário passa por Permission Guard.
4. Badge global considera apenas notificações visíveis ao usuário.
5. Fila de atenção prioriza severidade, prazo e impacto.
6. Notificações repetidas podem ser agrupadas.
7. Usuário consegue ler, arquivar, silenciar e resolver.
8. Alertas críticos não podem ser silenciados sem permissão.
9. IA explica notificações sem acessar dado sensível indevido.
10. Ações executadas a partir da notificação passam pelo serviço dono.

## 19. Fora do escopo

Não pertence ao Notification Service: enviar WhatsApp, e-mail ou SMS; manter conversa com cliente; gerar recibo ou boleto; aprovar solicitação; executar venda; resolver ticket sozinho; substituir Workflow, BPO ou Communication Service.

## 20. Riscos

| Risco | Mitigação |
|---|---|
| Excesso de notificações | Deduplicação, agrupamento e preferências |
| Alertas invisíveis por permissão errada | Permission Guard antes da entrega |
| Notificação virar processo paralelo | Recurso de destino obrigatório |
| Confusão com Communication | Separar in-app de canal externo |
| Badge inflado | Contar apenas itens acionáveis ou não lidos conforme contexto |
| IA esconder prioridade real | Severidade calculada pelo sistema, IA apenas explica |
| Silêncio indevido de alerta crítico | Permissão específica e auditoria |

## 21. Resultado esperado

Notification Service deve reduzir ruído operacional e melhorar foco do usuário — uma fila de atenção confiável, com alertas internos priorizados, rastreáveis e conectados aos processos reais do ERP.