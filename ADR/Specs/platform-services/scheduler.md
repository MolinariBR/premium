# Spec — Scheduler Service

Versão: 0.1
Status: Proposta técnica inicial
Data: 20/07/2026
Base arquitetural: ADR-019A, ADR-019C, ADR-020, Stack.md, Specs/platform-services/permission-security.md, Specs/platform-services/integration.md, Specs/platform-services/reporting-print.md

## 1. Objetivo

Definir o Scheduler Service do Lub System: Platform Service transversal responsável por agendar, executar, reexecutar, monitorar e auditar tarefas programadas ou diferidas.

Atende: jobs recorrentes, jobs atrasados, jobs assíncronos, reprocessamentos, expiração de arquivos temporários, reindexação de busca, geração de relatórios agendados, retentativas de integração, rotinas fiscais e financeiras, alertas operacionais, sincronizações e tarefas disparadas pelo BPO.

## 2. Problema

Sem um Scheduler central, cada módulo cria seus próprios `cron`, timers, filas e rotinas, gerando: jobs duplicados, rotinas invisíveis, falta de auditoria, reprocessamento manual inseguro, falhas silenciosas, execução fora de horário, concorrência indevida, dificuldade para saber o que rodou e processos críticos dependentes de código escondido.

O Premium Lub precisa de um serviço central para tarefas programadas e assíncronas, com rastreabilidade operacional.

## 3. Decisão

Implementar Scheduler Service como Platform Service. Stack inicial recomendada: `Redis + BullMQ + Workers Node.js/TypeScript`. O contrato deve permitir evolução futura para Temporal, NATS, RabbitMQ ou outro orquestrador se a complexidade justificar.

```text
Domínio / BPO / Platform Service
↓
Scheduler Service registra job
↓
Queue agenda execução
↓
Worker executa handler
↓
Resultado é persistido
↓
Eventos, logs e métricas são publicados
↓
Falha pode gerar retry, alerta ou reprocessamento
```

## 4. Princípios

**4.1 Job deve ser visível** — toda rotina relevante tem registro consultável; nenhuma tarefa crítica deve ficar escondida apenas em código.

**4.2 Job deve ser idempotente quando possível** — executar duas vezes não deve duplicar NF-e, cobrança, mensagem, baixa financeira ou arquivo.

**4.3 Reprocessamento deve ser controlado** — reprocessar job sensível exige permissão e auditoria.

**4.4 Falha deve gerar estado** — falha não deve sumir no log; ela vira status, evento, métrica, alerta quando necessário, e possibilidade de reprocessamento.

**4.5 Scheduler não substitui BPO** — Scheduler executa quando e onde; BPO coordena o processo de negócio.

**4.6 Scheduler não decide regra de negócio** — regras ficam no domínio, BRE ou Platform Service responsável; Scheduler apenas dispara o handler certo no momento certo.

## 5. Tipos de job

- **One-off** (executado uma vez): gerar relatório, enviar documento, processar arquivo, reindexar entidade.
- **Delayed** (após atraso): reconsultar status de NF-e em 2min, revalidar pagamento em 30s, expirar orçamento em 7 dias.
- **Recurring** (agenda recorrente): conciliação bancária diária, verificar certificado vencendo, relatório semanal, recalcular read models.
- **Retry** (reexecutado após falha): integração externa com timeout, webhook temporariamente indisponível, PDF que falhou por indisponibilidade de storage.
- **Manual reprocess** (disparado por usuário autorizado): reenviar integração, reprocessar CNAB, regerar DANFE, reindexar cliente.

## 6. Casos de uso iniciais

- **Integração**: retentar envio fiscal, retentar webhook externo, reprocessar payload, verificar saúde de provider, reconsultar status de pagamento.
- **Arquivos**: expirar upload temporário, processar PDF/XML/JSON, gerar thumbnail, indexar metadados, remover arquivo temporário vencido.
- **Busca**: reindexar entidade/módulo, gerar embeddings, atualizar aliases, recalcular ranking.
- **Relatórios**: gerar relatório assíncrono, agendar relatório recorrente, exportar dashboard, avisar usuário quando pronto.
- **Fiscal**: validar pendências fiscais, verificar rejeições, reconsultar autorização, alertar certificado vencendo, atualizar calendário fiscal.
- **Financeiro**: conciliar extrato, reprocessar retorno bancário, alertar vencimentos, atualizar inadimplência, gerar projeção de caixa.
- **Analytics e IA**: atualizar projeções, recalcular read models, gerar insights programados, resumir fila de atenção, atualizar contexto semântico.

## 7. Contrato de job

**Request:**
```json
{
  "job_type": "integration.retry_request",
  "queue": "integration",
  "schedule": { "type": "delayed", "run_at": "2026-07-20T13:10:00-03:00" },
  "resource": { "type": "integration_request", "id": "int_req_123" },
  "payload": { "attempt_reason": "provider_timeout" },
  "idempotency_key": "integration:int_req_123:retry:2",
  "correlation_id": "corr_abc",
  "requested_by": { "type": "system", "id": "integration_service" },
  "options": { "max_attempts": 5, "priority": "normal" }
}
```

**Response:**
```json
{ "job_id": "job_123", "status": "scheduled", "queue": "integration", "run_at": "2026-07-20T13:10:00-03:00" }
```

**Resultado:**
```json
{
  "job_id": "job_123",
  "status": "completed",
  "started_at": "2026-07-20T13:10:00-03:00",
  "finished_at": "2026-07-20T13:10:04-03:00",
  "result": { "external_status": "accepted" }
}
```

**Falha:**
```json
{
  "job_id": "job_123",
  "status": "failed",
  "error": {
    "code": "PROVIDER_TIMEOUT",
    "message": "Provider externo nao respondeu dentro do tempo limite.",
    "retryable": true
  },
  "next_retry_at": "2026-07-20T13:20:00-03:00"
}
```

## 8. Estados

```text
created, scheduled, queued, running, completed, failed, retry_scheduled, cancelled, expired, dead_letter
```

Transições principais:
```text
created -> scheduled
scheduled -> queued
queued -> running
running -> completed
running -> failed
failed -> retry_scheduled
retry_scheduled -> queued
failed -> dead_letter
scheduled -> cancelled
scheduled -> expired
```

## 9. Filas

**Iniciais:** `default, integration, fiscal, finance, files, search, reports, analytics, ai, notifications, maintenance`

**Prioridades:** `critical, high, normal, low, background`

**Concorrência** configurável por fila — ex.: fiscal com baixa concorrência para evitar duplicidade e respeitar provider; search com concorrência maior em reindexações; reports limitada para não pesar banco; AI limitada por custo e provider.

## 10. Agenda recorrente

Formatos: cron expression, intervalo fixo, data/hora específica, evento de negócio + delay.

```text
0 7 * * * -> relatorio diario as 07:00
*/15 * * * * -> checagem a cada 15 minutos
delay: 30m -> executar 30 minutos depois do evento
```

Toda agenda deve ter timezone explícito. Padrão inicial: `America/Belem`.

## 11. APIs conceituais

```http
POST /platform/scheduler/jobs
GET /platform/scheduler/jobs/{job_id}
POST /platform/scheduler/jobs/{job_id}/cancel
POST /platform/scheduler/jobs/{job_id}/retry
GET /platform/scheduler/queues
POST /platform/scheduler/schedules
POST /platform/scheduler/schedules/{schedule_id}/pause
POST /platform/scheduler/schedules/{schedule_id}/resume
```

## 12. Modelo de dados sugerido

Tabelas principais:
```text
platform.scheduler_jobs
platform.scheduler_job_attempts
platform.scheduler_schedules
platform.scheduler_locks
platform.scheduler_dead_letters
platform.scheduler_queue_metrics
```

`scheduler_jobs`: `id, job_type, queue, status, priority, resource_type, resource_id, payload, idempotency_key, correlation_id, requested_by_type, requested_by_id, run_at, started_at, finished_at, attempt_count, max_attempts, error_code, created_at, updated_at`

`scheduler_job_attempts`: `id, job_id, attempt_number, status, worker_id, started_at, finished_at, duration_ms, error_code, error_message, logs_ref, created_at`

`scheduler_schedules`: `id, code, name, job_type, queue, cron_expression, timezone, payload_template, status, next_run_at, last_run_at, created_by, created_at, updated_at`

`scheduler_locks`: `id, lock_key, owner, expires_at, created_at`

## 13. Idempotência e locks

Jobs sensíveis exigem `idempotency_key`, ex.: `report:{report_id}:generate:v1`, `invoice:{invoice_id}:status_check:v1`, `file:{file_id}:process:v1`, `search:{entity_type}:{entity_id}:reindex:v1`.

**Locks** evitam execução concorrente indevida (ex.: conciliar a mesma conta bancária duas vezes, emitir a mesma nota duas vezes, reprocessar o mesmo arquivo em paralelo, reindexar o mesmo lote em paralelo). Todo lock deve ter expiração para evitar travamento permanente.

## 14. Reprocessamento

Tipos: `automatic_retry, manual_retry, bulk_reprocess, dead_letter_reprocess, scheduled_reprocess`

**Manual retry** deve validar permissão, estado do job, risco, idempotência e motivo informado.

**Dead letter** — jobs que excedem tentativas vão para dead letter, permitindo ver erro, ver payload mascarado, reprocessar, cancelar ou marcar como resolvido.

## 15. Permissões

```text
scheduler.view
scheduler.create_job
scheduler.cancel_job
scheduler.retry_job
scheduler.reprocess
scheduler.manage_schedule
scheduler.pause_schedule
scheduler.resume_schedule
scheduler.view_payload
scheduler.view_sensitive_payload
scheduler.manage_queue
```

Dados sensíveis (acesso restrito): payload de job, erro bruto, tokens/headers, payload de integração, dados financeiros, fiscais ou de RH.

## 16. Auditoria

Auditar: criação manual de job, cancelamento, reprocessamento, alteração de schedule, pausa/retomada de schedule, consulta de payload sensível, dead letter resolvido.

Campos: `id, user_id, action, job_id, schedule_id, queue, resource_type, resource_id, permission_decision_id, created_at, metadata`.

## 17. Eventos

**Publicados:**
```text
scheduler.job.created
scheduler.job.scheduled
scheduler.job.started
scheduler.job.completed
scheduler.job.failed
scheduler.job.retry_scheduled
scheduler.job.cancelled
scheduler.job.dead_lettered
scheduler.schedule.created
scheduler.schedule.paused
scheduler.schedule.resumed
scheduler.schedule.executed
```

**Consumidos:**
```text
integration.request.retry_scheduled
file.upload.confirmed
file.temporary.expired
search.document.reindex_requested
report.job.created
tax.review.required
invoice.issue_requested
payment.reconciliation_requested
analytics.refresh_requested
```

## 18. Integração com Platform Services

- **Integration Service**: retentativas, reprocessamentos, checagem de provider, webhook retry.
- **File Service**: expiração de upload temporário, processamento de arquivo, limpeza de temporários, retenção.
- **Search Service**: reindexação, embeddings, atualização de índices, reprocessamento de documentos.
- **Reporting Service**: relatórios assíncronos e recorrentes, jobs de impressão.
- **AI Service**: insights programados, resumos, atualização de contexto, tarefas de baixo risco previamente autorizadas.

## 19. Observabilidade

Métricas: `scheduler_job_created_count, scheduler_job_completed_count, scheduler_job_failed_count, scheduler_job_retry_count, scheduler_dead_letter_count, scheduler_queue_size, scheduler_queue_latency_ms, scheduler_job_duration_ms, scheduler_schedule_drift_ms, scheduler_worker_heartbeat_age_ms`.

Alertar quando: fila crescer acima do normal, job crítico falhar, dead letters aumentarem, schedule não executar, worker ficar sem heartbeat, drift de agenda ficar alto, retry entrar em loop.

## 20. Segurança

Proteções: Permission Guard para ações manuais, payload mascarado por padrão, idempotência, locks, rate limit para criação manual, auditoria, separação por fila e escopo, cancelamento controlado.

**Jobs disparados por IA** — a IA pode sugerir ou solicitar job, mas jobs sensíveis exigem permissão, confirmação, BPO (quando houver processo de negócio) e auditoria.

## 21. Performance

| Fluxo | Meta |
|---|---:|
| Registrar job | até 100ms p95 |
| Enfileirar job | até 150ms p95 |
| Consultar status | até 100ms p95 |
| Cancelar job | até 200ms p95 |
| Reprocessar job | até 300ms p95 |
| Detectar schedule atrasado | até 60s |

**Retenção de histórico:**

| Tipo | Retenção |
|---|---|
| Job concluído comum | 30 a 90 dias |
| Job fiscal/financeiro | 1 a 5 anos conforme política |
| Job com falha | até resolução + retenção mínima |
| Auditoria | conforme política de auditoria |

## 22. Riscos

| Risco | Mitigação |
|---|---|
| Job duplicar ação sensível | Idempotência e locks |
| Rotina invisível falhar | Registro, métricas e alertas |
| Retry virar tempestade | Backoff, limite e circuit breaker |
| Payload sensível vazar | Mascaramento e permissão |
| Scheduler virar BPO | Limite de responsabilidade explícito |
| Schedule executar no timezone errado | Timezone obrigatório |
| Reprocessamento indevido | Permission Guard e auditoria |

## 23. Fora de escopo nesta versão

Temporal como engine principal, Kubernetes CronJobs, UI final de administração de filas, linguagem visual de workflows, scheduler distribuído multi-região, SLA definitivo por fila, auto-scaling de workers.

## 24. Critérios de aceite

- Jobs podem ser criados e consultados.
- Jobs recorrentes podem ser definidos.
- Jobs atrasados podem ser agendados.
- Falhas geram estado persistente.
- Retentativas são configuráveis.
- Dead letter existe.
- Reprocessamento manual exige permissão.
- Jobs sensíveis usam idempotência.
- Filas têm métricas básicas.
- Scheduler publica eventos.
- Integration, File, Search e Reporting podem usar Scheduler.

## 25. Próximos passos

1. Definir schema Prisma/PostgreSQL das tabelas do Scheduler.
2. Definir filas iniciais BullMQ.
3. Criar contrato OpenAPI de jobs, schedules, retry e cancelamento.
4. Implementar idempotência e locks.
5. Integrar Scheduler com Integration Service.
6. Integrar Scheduler com File Service.
7. Criar Spec complementar de `observability.md`.