# Spec — Observability Service

Versão: 0.1
Status: Proposta técnica inicial
Data: 20/07/2026
Base arquitetural: ADR-006, ADR-019A, ADR-019B, ADR-019C, ADR-020, Stack.md, Specs/platform-services/permission-security.md, Specs/platform-services/scheduler.md

## 1. Objetivo

Definir a estratégia de observabilidade do Lub System. O Observability Service é uma capacidade transversal responsável por coletar, correlacionar, consultar e alertar sobre sinais técnicos e operacionais da plataforma.

Cobre: logs estruturados, métricas, traces, erros, health checks, alertas, SLOs, custos de IA, jobs, integrações, eventos, performance de frontend, performance de backend e auditoria técnica de operação.

## 2. Problema

Um ERP sem observabilidade vira uma caixa preta. Quando algo falha, a equipe precisa responder rápido: qual usuário foi afetado, qual endpoint falhou, qual job travou, qual integração está indisponível, qual provider está lento, qual evento não foi projetado, qual consulta está pesada, quanto a IA está custando, e se o erro veio do frontend, backend, banco, fila ou terceiro.

Sem correlação, cada módulo cria seu próprio log e a operação fica lenta, imprecisa e cara.

## 3. Decisão

Adotar observabilidade por padrão usando `Pino + OpenTelemetry + Sentry + Prometheus + Grafana`:

- Pino para logs estruturados.
- OpenTelemetry para traces e correlação.
- Sentry para erros frontend/backend.
- Prometheus para métricas.
- Grafana para dashboards e alertas.

Ferramentas podem evoluir, mas os contratos de sinais devem permanecer.

## 4. Princípios

**4.1 Tudo que importa deve ter correlation_id** — processos compostos carregam `correlation_id`, que atravessa frontend, API, BPO, Platform Services, jobs, filas, eventos, integrações, IA e auditoria.

**4.2 Observabilidade não substitui auditoria** — observabilidade responde "o que aconteceu tecnicamente?"; auditoria responde "quem fez o quê, quando, em qual recurso e com qual permissão?". As duas camadas se complementam.

**4.3 Logs devem ser estruturados** — JSON estruturado, não texto solto.

**4.4 Dados sensíveis não entram em logs** — nunca: senhas, tokens, certificados, chaves privadas, payload fiscal completo, dados bancários completos, documento pessoal completo, prompt completo com dados sensíveis.

**4.5 Alertas devem ser acionáveis** — um bom alerta diz o que falhou, onde, impacto, severidade e próximo passo; um alerta ruim apenas grita que algo está vermelho.

**4.6 UX também deve ser observada** — performance de frontend, erro de tela, falha de busca, dropdown quebrado e chat travado também são incidentes operacionais.

## 5. Sinais

- **Logs** — eventos discretos de aplicação; usados para depuração, análise de erro, auditoria técnica e rastreio de fluxo.
- **Métricas** — valores agregados no tempo; usadas para dashboards, alertas, SLO e tendências.
- **Traces** — rastro distribuído de uma requisição ou processo; usados para ver gargalos e correlacionar API, banco, fila e provider.
- **Events** — eventos de negócio e plataforma; usados para projections, read models, analytics, auditoria e IA.
- **Health checks** — status técnico de serviços e dependências; usados para monitoramento, deploy, alertas e diagnóstico rápido.

## 6. Identificadores padrão

Campos obrigatórios quando aplicável:
```text
request_id
correlation_id
trace_id
span_id
user_id
company_id
unit_id
module
service
operation
resource_type
resource_id
job_id
event_id
provider
```

`request_id` identifica uma requisição HTTP ou entrada individual. `correlation_id` identifica um processo completo (ex.: venda fechada → NF-e → conta a receber → recibo → WhatsApp → analytics). `trace_id` identifica trace técnico gerado por OpenTelemetry. `event_id` identifica evento publicado no Event Bus ou Outbox.

## 7. Logs

**Formato:**
```json
{
  "level": "info",
  "time": "2026-07-20T13:00:00-03:00",
  "service": "api",
  "module": "sales",
  "operation": "close_sale",
  "request_id": "req_123",
  "correlation_id": "corr_456",
  "user_id": "usr_123",
  "company_id": "cmp_001",
  "unit_id": "unit_matriz",
  "message": "Sale closed",
  "metadata": { "sale_id": "sale_123", "amount": 677.76 }
}
```

**Níveis:** `debug, info, warn, error, fatal`

`debug` só em ambientes controlados; `info` para eventos normais importantes; `warn` para comportamento inesperado recuperável; `error` para falha que precisa atenção; `fatal` para falha que compromete processo ou serviço.

## 8. Métricas

**Globais:**
```text
http_request_duration_ms
http_request_count
http_error_count
db_query_duration_ms
db_connection_pool_usage
queue_size
queue_latency_ms
job_duration_ms
event_publish_count
event_projection_lag_ms
integration_failure_count
ai_estimated_cost
ai_request_latency_ms
frontend_error_count
frontend_web_vitals_lcp
frontend_web_vitals_cls
frontend_web_vitals_inp
```

**Por serviço** — cada Platform Service expõe métricas específicas, ex.: Search (latência, zero results, filtered by permission), AI (tokens, custo, tool errors), Integration (provider availability, retries, failures), Scheduler (queue size, dead letters, drift), Pricing (approval required, below margin), Tax (blocked count, missing NCM, review required), File (downloads sensíveis, upload failures), Reporting (export count, render errors).

**Labels** permitidas: `service, module, operation, status, provider, queue, environment`. Evitar labels de alta cardinalidade (`user_id, customer_id, sale_id, invoice_id`) — esses dados entram em logs/traces, não como label de métrica.

## 9. Tracing

**Spans recomendados:**
```text
http.request
auth.validate
permission.check
bpo.process
bre.evaluate
db.query
queue.publish
job.execute
event.publish
event.project
integration.call
search.query
ai.retrieve
ai.provider_call
file.storage_call
report.render
```

Trace deve atravessar HTTP headers, jobs, eventos, webhooks, calls internas e tools MCP. BPO deve iniciar ou manter `correlation_id` em processos compostos.

## 10. Erros

**Sentry** recebe: erros de frontend, erros de backend, exceções não tratadas, falhas de renderização, falhas de API, falhas de tool AI.

**Contexto mínimo enviado:** `environment, release, service, module, request_id, correlation_id, user_id_hash, unit_id, route, operation` — nunca payload sensível.

**Fingerprint:** erros recorrentes são agrupados por código, operação, provider, rota e stack trace.

## 11. Health checks

```http
GET /health/live
GET /health/ready
GET /health/dependencies
```

Checar: PostgreSQL, Redis, Storage, provider externo crítico, worker, queue, AI provider.

Estados: `healthy, degraded, unhealthy, maintenance`

## 12. Alertas

Severidades: `info, warning, critical, incident`

**Alertas iniciais:** API error rate acima do limite, API latency p95 acima do limite, PostgreSQL/Redis/Storage indisponível, fila crítica crescendo, dead letters crescendo, provider fiscal indisponível, falhas financeiras aumentando, AI cost acima do esperado, frontend errors aumentando, event projection lag alto.

Cada alerta deve conter: `nome, severidade, servico, impacto, periodo, metrica, valor atual, limite, link do dashboard, runbook`.

## 13. Dashboards

**Iniciais:** Platform Overview, API Health, Database Health, Queue & Scheduler, Integration Health, AI Usage & Cost, Frontend Experience, Search Quality, Financial/Fiscal Critical Flows.

**Platform Overview** exibe: uptime, latência API, erros, filas, jobs falhos, provider externo, custo IA, traces lentos.

## 14. Auditoria técnica vs auditoria de negócio

Auditoria técnica foca em sistema, erro, latência, dependência, job e provider. Auditoria de negócio foca em usuário, ação, recurso, permissão, antes/depois e justificativa.

Ambas compartilham: `request_id, correlation_id, resource_type, resource_id, user_id`.

## 15. Frontend

**Observar:** erros JavaScript, falhas de API, rotas lentas, web vitals, componentes que quebram, busca fechando indevidamente, dropdown sem scroll, chat travado, tela sem dados, drawer que não abre.

**Eventos UX** coletáveis quando úteis: `search.opened, search.result.clicked, drawer.opened, dashboard.widget.expanded, ai.message.sent, ai.response.received, pdv.item_added, pdv.checkout_started` — coletar com cuidado para não virar vigilância desnecessária.

## 16. IA

**Custos:** input tokens, output tokens, modelo, provider, tool calls, retrieval size, latência, custo estimado.

**Qualidade:** resposta bloqueada por permissão, tool failed, usuário pediu nova tentativa, usuário ignorou recomendação, resposta marcada como útil/inútil, hallucination report.

**Alertar quando:** custo subir fora do padrão, latência do provider subir, tool falhar repetidamente, retrieval retornar zero contexto em tela crítica, muitos bloqueios por permissão indicarem UX confusa.

## 17. Integrações

Medir por provider: latência, disponibilidade, falha, retry, circuit breaker, webhook invalid signature.

Prioridade de operações críticas: fiscal, financeiro, pagamento, comunicação com cliente, marketplace.

## 18. Scheduler e filas

**Medir:** queue size, queue latency, job duration, fail count, retry count, dead letters, schedule drift, worker heartbeat.

**Alertar:** job fiscal falhou, job financeiro falhou, dead letter acima do limite, schedule crítico não executou, worker offline.

## 19. Eventos e projections

Read models e projections devem expor atraso (ex.: `projection.analytics_sales lag = 90s`). Eventos presos ou falhando devem ser visíveis.

## 20. APIs conceituais

```http
POST /platform/observability/events
GET /platform/observability/status
GET /platform/observability/correlations/{correlation_id}
GET /platform/observability/incidents
GET /platform/observability/ai-costs
```

## 21. Modelo de dados sugerido

Observabilidade primária deve ir para ferramentas especializadas quando possível; PostgreSQL armazena índices operacionais e referências.

Tabelas:
```text
platform.observability_incidents
platform.observability_alerts
platform.observability_correlations
platform.observability_runbooks
platform.observability_ai_costs
platform.observability_service_status
```

`observability_correlations`: `id, correlation_id, root_type, root_id, status, started_at, finished_at, summary, created_at, updated_at`

`observability_incidents`: `id, code, title, severity, status, service, module, correlation_id, started_at, resolved_at, runbook_ref, created_at, updated_at`

## 22. Eventos

**Publicados:**
```text
observability.alert.triggered
observability.alert.resolved
observability.incident.created
observability.incident.resolved
observability.service.degraded
observability.service.recovered
observability.cost.threshold_exceeded
```

**Consumidos:**
```text
scheduler.job.failed
integration.request.failed
ai.tool.failed
search.query.executed
file.upload.failed
report.job.failed
pricing.exception.detected
tax.validation.blocked
event.projection.failed
```

## 23. Retenção

| Sinal | Retenção |
|---|---|
| Logs debug | 7 dias |
| Logs info | 30 dias |
| Logs error | 90 dias |
| Traces | 7 a 30 dias |
| Métricas agregadas | 1 a 2 anos |
| Incidentes | 2 a 5 anos |
| Auditoria de negócio | Conforme política específica |
| Custos IA agregados | 1 a 2 anos |

## 24. Segurança

**Redação de dados sensíveis** — mascarar antes do log: `password, token, authorization, cookie, certificate, private_key, cpf, cnpj, bank_account, credit_card, raw_xml, raw_payload, prompt`.

**Acesso aos dashboards** deve respeitar permissão — nem todo usuário pode ver erros internos, payload, custos de IA, falhas fiscais detalhadas ou dados financeiros agregados.

## 25. Runbooks

Cada alerta crítico deve apontar para um runbook contendo: sintoma, impacto, como confirmar, como mitigar, como resolver, como escalar.

**Runbooks iniciais:** `api-high-error-rate, postgres-unavailable, redis-unavailable, fiscal-provider-down, payment-provider-down, queue-dead-letter-growth, ai-cost-spike, storage-unavailable, projection-lag-high`.

## 26. Riscos

| Risco | Mitigação |
|---|---|
| Logs vazarem dados sensíveis | Redação e política de campos proibidos |
| Metric cardinality explodir | Labels controladas |
| Alertas demais serem ignorados | Severidade e runbooks acionáveis |
| Falha sem correlation_id | Middleware obrigatório |
| Observabilidade virar auditoria incompleta | Separar técnica e negócio |
| Custo IA invisível | Medir tokens, provider e custo estimado |
| Frontend parecer bom mas estar quebrando | Sentry e eventos UX essenciais |

## 27. Fora de escopo nesta versão

Provedor definitivo de logs centralizados, SIEM completo, SOC, APM pago específico, data lake de observabilidade, monitoramento multi-região, runbooks completos de todos os incidentes, política final de retenção legal.

## 28. Critérios de aceite

- APIs geram `request_id` e `correlation_id`.
- Logs são estruturados.
- Erros frontend/backend são capturados.
- Métricas básicas estão disponíveis.
- Traces existem para fluxos críticos.
- Health checks existem.
- Scheduler, Integration, AI, Search, File e Reporting emitem métricas.
- Custos de IA são medidos.
- Alertas críticos têm runbook.
- Dados sensíveis são mascarados.
- Dashboards iniciais existem.

## 29. Próximos passos

1. Definir middleware de `request_id` e `correlation_id`.
2. Definir configuração inicial de Pino.
3. Definir instrumentação OpenTelemetry.
4. Definir Sentry frontend/backend.
5. Definir métricas Prometheus iniciais.
6. Criar dashboards Grafana iniciais.
7. Criar runbooks para API, PostgreSQL, Redis, filas, fiscal provider e AI cost.
8. Criar Spec complementar de `audit.md` ou `testing-ci-cd.md`.