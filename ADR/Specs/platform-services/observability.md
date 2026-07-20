# Spec — Observability Service

Versao: 0.1  
Status: Proposta tecnica inicial  
Data: 20/07/2026  
Base arquitetural: ADR-006, ADR-019A, ADR-019B, ADR-019C, ADR-020, Stack.md, Specs/platform-services/permission-security.md, Specs/platform-services/scheduler.md

## 1. Objetivo

Definir a estrategia de observabilidade do Premium Lub ERP.

O Observability Service e uma capacidade transversal responsavel por coletar, correlacionar, consultar e alertar sobre sinais tecnicos e operacionais da plataforma.

Ele deve cobrir:

- Logs estruturados.
- Metricas.
- Traces.
- Erros.
- Health checks.
- Alertas.
- SLOs.
- Custos de IA.
- Jobs.
- Integracoes.
- Eventos.
- Performance de frontend.
- Performance de backend.
- Auditoria tecnica de operacao.

## 2. Problema

Um ERP sem observabilidade vira uma caixa preta.

Quando algo falha, a equipe precisa responder rapidamente:

- Qual usuario foi afetado?
- Qual endpoint falhou?
- Qual job travou?
- Qual integracao esta indisponivel?
- Qual provider esta lento?
- Qual evento nao foi projetado?
- Qual consulta esta pesada?
- Quanto a IA esta custando?
- O erro veio do frontend, backend, banco, fila ou terceiro?

Sem correlacao, cada modulo cria seu proprio log e a operacao fica lenta, imprecisa e cara.

## 3. Decisao

O Premium Lub ERP deve adotar observabilidade por padrao usando:

```text
Pino + OpenTelemetry + Sentry + Prometheus + Grafana
```

Na fase inicial:

- Pino para logs estruturados.
- OpenTelemetry para traces e correlacao.
- Sentry para erros frontend/backend.
- Prometheus para metricas.
- Grafana para dashboards e alertas.

Ferramentas podem evoluir, mas os contratos de sinais devem permanecer.

## 4. Principios

### 4.1 Tudo que importa deve ter correlation_id

Processos compostos devem carregar `correlation_id`.

Ele deve atravessar:

- Frontend.
- API.
- BPO.
- Platform Services.
- Jobs.
- Filas.
- Eventos.
- Integracoes.
- IA.
- Auditoria.

### 4.2 Observabilidade nao substitui auditoria

Observabilidade responde:

```text
O que aconteceu tecnicamente?
```

Auditoria responde:

```text
Quem fez o que, quando, em qual recurso e com qual permissao?
```

As duas camadas se complementam.

### 4.3 Logs devem ser estruturados

Logs devem ser JSON estruturado, nao texto solto.

### 4.4 Dados sensiveis nao entram em logs

Logs nao devem conter:

- Senhas.
- Tokens.
- Certificados.
- Chaves privadas.
- Payload fiscal completo.
- Dados bancarios completos.
- Documento pessoal completo.
- Prompt completo com dados sensiveis.

### 4.5 Alertas devem ser acionaveis

Alerta bom diz:

- O que falhou.
- Onde falhou.
- Impacto.
- Severidade.
- Proximo passo.

Alerta ruim apenas grita que algo esta vermelho.

### 4.6 UX tambem deve ser observada

Performance de frontend, erro de tela, falha de busca, dropdown quebrado e chat travado tambem sao incidentes operacionais.

## 5. Sinais

### 5.1 Logs

Eventos discretos de aplicacao.

Usados para:

- Depuracao.
- Analise de erro.
- Auditoria tecnica.
- Rastreio de fluxo.

### 5.2 Metricas

Valores agregados no tempo.

Usadas para:

- Dashboards.
- Alertas.
- SLO.
- Tendencias.

### 5.3 Traces

Rastro distribuido de uma requisicao ou processo.

Usados para:

- Ver gargalos.
- Correlacionar API, banco, fila e provider.
- Entender processos compostos.

### 5.4 Events

Eventos de negocio e plataforma.

Usados para:

- Projections.
- Read models.
- Analytics.
- Auditoria.
- IA.

### 5.5 Health checks

Status tecnico de servicos e dependencias.

Usados para:

- Monitoramento.
- Deploy.
- Alertas.
- Diagnostico rapido.

## 6. Identificadores padrao

### 6.1 Campos obrigatorios quando aplicavel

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

### 6.2 request_id

Identifica uma requisicao HTTP ou entrada individual.

### 6.3 correlation_id

Identifica um processo completo.

Exemplo:

```text
Venda fechada -> NF-e -> conta a receber -> recibo -> WhatsApp -> analytics
```

### 6.4 trace_id

Identifica trace tecnico gerado por OpenTelemetry.

### 6.5 event_id

Identifica evento publicado no Event Bus ou Outbox.

## 7. Logs

### 7.1 Formato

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
  "metadata": {
    "sale_id": "sale_123",
    "amount": 677.76
  }
}
```

### 7.2 Niveis

```text
debug
info
warn
error
fatal
```

### 7.3 Regras

- `debug` somente em ambientes controlados.
- `info` para eventos normais importantes.
- `warn` para comportamento inesperado recuperavel.
- `error` para falha que precisa atencao.
- `fatal` para falha que compromete processo ou servico.

## 8. Metricas

### 8.1 Metricas globais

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

### 8.2 Metricas por servico

Cada Platform Service deve expor metricas especificas.

Exemplos:

- Search: latencia, zero results, filtered by permission.
- AI: tokens, custo, tool errors.
- Integration: provider availability, retries, failures.
- Scheduler: queue size, dead letters, drift.
- Pricing: approval required, below margin.
- Tax: blocked count, missing NCM, review required.
- File: downloads sensiveis, upload failures.
- Reporting: export count, render errors.

### 8.3 Labels

Labels devem ser uteis, mas controladas.

Permitidas:

```text
service
module
operation
status
provider
queue
environment
```

Evitar labels de alta cardinalidade:

```text
user_id
customer_id
sale_id
invoice_id
```

Esses dados entram em logs/traces, nao como label de metrica.

## 9. Tracing

### 9.1 Spans recomendados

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

### 9.2 Propagacao

Trace deve atravessar:

- HTTP headers.
- Jobs.
- Eventos.
- Webhooks.
- Calls internas.
- Tools MCP.

### 9.3 Processos compostos

BPO deve iniciar ou manter correlation_id em processos compostos.

## 10. Erros

### 10.1 Sentry

Sentry deve receber:

- Erros de frontend.
- Erros de backend.
- Excecoes nao tratadas.
- Falhas de renderizacao.
- Falhas de API.
- Falhas de tool AI.

### 10.2 Contexto minimo

Enviar:

```text
environment
release
service
module
request_id
correlation_id
user_id_hash
unit_id
route
operation
```

Nao enviar payload sensivel.

### 10.3 Fingerprint

Erros recorrentes devem ser agrupados por:

- Codigo.
- Operacao.
- Provider.
- Rota.
- Stack trace.

## 11. Health checks

### 11.1 Endpoints

```http
GET /health/live
GET /health/ready
GET /health/dependencies
```

### 11.2 Dependencias

Checar:

- PostgreSQL.
- Redis.
- Storage.
- Provider externo critico.
- Worker.
- Queue.
- AI provider.

### 11.3 Estados

```text
healthy
degraded
unhealthy
maintenance
```

## 12. Alertas

### 12.1 Severidades

```text
info
warning
critical
incident
```

### 12.2 Alertas iniciais

```text
API error rate acima do limite
API latency p95 acima do limite
PostgreSQL indisponivel
Redis indisponivel
Fila critica crescendo
Dead letters crescendo
Provider fiscal indisponivel
Falhas financeiras aumentando
AI cost acima do esperado
Frontend errors aumentando
Event projection lag alto
Storage indisponivel
```

### 12.3 Alerta acionavel

Cada alerta deve conter:

```text
nome
severidade
servico
impacto
periodo
metrica
valor atual
limite
link do dashboard
runbook
```

## 13. Dashboards

### 13.1 Dashboards iniciais

```text
Platform Overview
API Health
Database Health
Queue & Scheduler
Integration Health
AI Usage & Cost
Frontend Experience
Search Quality
Financial/Fiscal Critical Flows
```

### 13.2 Dashboard Platform Overview

Deve exibir:

- Uptime.
- Latencia API.
- Erros.
- Filas.
- Jobs falhos.
- Provider externo.
- Custo IA.
- Traces lentos.

## 14. Auditoria tecnica vs auditoria de negocio

### 14.1 Auditoria tecnica

Foco:

- Sistema.
- Erro.
- Latencia.
- Dependencia.
- Job.
- Provider.

### 14.2 Auditoria de negocio

Foco:

- Usuario.
- Acao.
- Recurso.
- Permissao.
- Antes/depois.
- Justificativa.

### 14.3 Relacao

Ambas devem compartilhar:

```text
request_id
correlation_id
resource_type
resource_id
user_id
```

## 15. Frontend

### 15.1 O que observar

- Erros JavaScript.
- Falhas de API.
- Rotas lentas.
- Web vitals.
- Componentes que quebram.
- Busca fechando indevidamente.
- Dropdown sem scroll.
- Chat travado.
- Tela sem dados.
- Drawer que nao abre.

### 15.2 Eventos UX

Eventos de UX podem ser coletados quando uteis:

```text
search.opened
search.result.clicked
drawer.opened
dashboard.widget.expanded
ai.message.sent
ai.response.received
pdv.item_added
pdv.checkout_started
```

Coletar com cuidado para nao virar vigilancia desnecessaria.

## 16. IA

### 16.1 Custos

Medir:

- Input tokens.
- Output tokens.
- Modelo.
- Provider.
- Tool calls.
- Retrieval size.
- Latencia.
- Custo estimado.

### 16.2 Qualidade

Sinais iniciais:

- Resposta bloqueada por permissao.
- Tool failed.
- Usuario pediu nova tentativa.
- Usuario ignorou recomendacao.
- Resposta marcada como util/inutil.
- Hallucination report.

### 16.3 Alertas de IA

Alertar quando:

- Custo subir fora do padrao.
- Latencia do provider subir.
- Tool falhar repetidamente.
- Retrieval retornar zero contexto em tela critica.
- Muitos bloqueios por permissao indicarem UX confusa.

## 17. Integracoes

### 17.1 Provider health

Medir por provider:

- Latencia.
- Disponibilidade.
- Falha.
- Retry.
- Circuit breaker.
- Webhook invalid signature.

### 17.2 Operacoes criticas

Prioridade:

- Fiscal.
- Financeiro.
- Pagamento.
- Comunicação com cliente.
- Marketplace.

## 18. Scheduler e filas

### 18.1 Medir

- Queue size.
- Queue latency.
- Job duration.
- Fail count.
- Retry count.
- Dead letters.
- Schedule drift.
- Worker heartbeat.

### 18.2 Alertar

- Job fiscal falhou.
- Job financeiro falhou.
- Dead letter acima do limite.
- Schedule critico nao executou.
- Worker offline.

## 19. Eventos e projections

### 19.1 Projection lag

Read models e projections devem expor atraso.

Exemplo:

```text
projection.analytics_sales lag = 90s
```

### 19.2 Eventos nao processados

Eventos presos ou falhando devem ser visiveis.

## 20. APIs conceituais

### 20.1 Registrar evento customizado

```http
POST /platform/observability/events
```

### 20.2 Consultar status

```http
GET /platform/observability/status
```

### 20.3 Consultar correlation

```http
GET /platform/observability/correlations/{correlation_id}
```

### 20.4 Listar incidentes

```http
GET /platform/observability/incidents
```

### 20.5 Consultar custo IA

```http
GET /platform/observability/ai-costs
```

## 21. Modelo de dados sugerido

Observabilidade primaria deve ir para ferramentas especializadas quando possivel.

PostgreSQL pode armazenar indices operacionais e referencias.

### 21.1 Tabelas

```text
platform.observability_incidents
platform.observability_alerts
platform.observability_correlations
platform.observability_runbooks
platform.observability_ai_costs
platform.observability_service_status
```

### 21.2 `platform.observability_correlations`

```text
id
correlation_id
root_type
root_id
status
started_at
finished_at
summary
created_at
updated_at
```

### 21.3 `platform.observability_incidents`

```text
id
code
title
severity
status
service
module
correlation_id
started_at
resolved_at
runbook_ref
created_at
updated_at
```

## 22. Eventos

### 22.1 Eventos publicados

```text
observability.alert.triggered
observability.alert.resolved
observability.incident.created
observability.incident.resolved
observability.service.degraded
observability.service.recovered
observability.cost.threshold_exceeded
```

### 22.2 Eventos consumidos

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

## 23. Retencao

### 23.1 Sugestao inicial

| Sinal | Retencao |
|---|---|
| Logs debug | 7 dias |
| Logs info | 30 dias |
| Logs error | 90 dias |
| Traces | 7 a 30 dias |
| Metricas agregadas | 1 a 2 anos |
| Incidentes | 2 a 5 anos |
| Auditoria de negocio | Conforme politica especifica |
| Custos IA agregados | 1 a 2 anos |

## 24. Seguranca

### 24.1 Redacao de dados sensiveis

Campos sensiveis devem ser mascarados antes do log.

Exemplos:

```text
password
token
authorization
cookie
certificate
private_key
cpf
cnpj
bank_account
credit_card
raw_xml
raw_payload
prompt
```

### 24.2 Acesso aos dashboards

Dashboards tecnicos e operacionais devem respeitar permissao.

Nem todo usuario pode ver:

- Erros internos.
- Payload.
- Custos de IA.
- Falhas fiscais detalhadas.
- Dados financeiros agregados.

## 25. Runbooks

### 25.1 Objetivo

Cada alerta critico deve apontar para um runbook.

Runbook deve conter:

- Sintoma.
- Impacto.
- Como confirmar.
- Como mitigar.
- Como resolver.
- Como escalar.

### 25.2 Runbooks iniciais

```text
api-high-error-rate
postgres-unavailable
redis-unavailable
fiscal-provider-down
payment-provider-down
queue-dead-letter-growth
ai-cost-spike
storage-unavailable
projection-lag-high
```

## 26. Riscos

| Risco | Mitigacao |
|---|---|
| Logs vazarem dados sensiveis | Redacao e politica de campos proibidos |
| Metric cardinality explodir | Labels controladas |
| Alertas demais serem ignorados | Severidade e runbooks acionaveis |
| Falha sem correlation_id | Middleware obrigatorio |
| Observabilidade virar auditoria incompleta | Separar tecnica e negocio |
| Custo IA invisivel | Medir tokens, provider e custo estimado |
| Frontend parecer bom mas estar quebrando | Sentry e eventos UX essenciais |

## 27. Fora de escopo nesta versao

Nao sera definido agora:

- Provedor definitivo de logs centralizados.
- SIEM completo.
- SOC.
- APM pago especifico.
- Data lake de observabilidade.
- Monitoramento multi-regiao.
- Runbooks completos de todos os incidentes.
- Politica final de retencao legal.

## 28. Criterios de aceite

Este Spec sera considerado implementado quando:

- APIs gerarem request_id e correlation_id.
- Logs forem estruturados.
- Erros frontend/backend forem capturados.
- Metricas basicas estiverem disponiveis.
- Traces existirem para fluxos criticos.
- Health checks existirem.
- Scheduler, Integration, AI, Search, File e Reporting emitirem metricas.
- Custos de IA forem medidos.
- Alertas criticos tiverem runbook.
- Dados sensiveis forem mascarados.
- Dashboards iniciais existirem.

## 29. Proximos passos

1. Definir middleware de `request_id` e `correlation_id`.
2. Definir configuracao inicial de Pino.
3. Definir instrumentacao OpenTelemetry.
4. Definir Sentry frontend/backend.
5. Definir metricas Prometheus iniciais.
6. Criar dashboards Grafana iniciais.
7. Criar runbooks para API, PostgreSQL, Redis, filas, fiscal provider e AI cost.
8. Criar Spec complementar de `audit.md` ou `testing-ci-cd.md`.
