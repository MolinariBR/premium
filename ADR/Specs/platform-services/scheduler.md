# Spec — Scheduler Service

Versao: 0.1  
Status: Proposta tecnica inicial  
Data: 20/07/2026  
Base arquitetural: ADR-019A, ADR-019C, ADR-020, Stack.md, Specs/platform-services/permission-security.md, Specs/platform-services/integration.md, Specs/platform-services/reporting-print.md

## 1. Objetivo

Definir o Scheduler Service do Premium Lub ERP.

O Scheduler Service e um Platform Service transversal responsavel por agendar, executar, reexecutar, monitorar e auditar tarefas programadas ou diferidas.

Ele deve atender:

- Jobs recorrentes.
- Jobs atrasados.
- Jobs assíncronos.
- Reprocessamentos.
- Expiração de arquivos temporários.
- Reindexação de busca.
- Geração de relatórios agendados.
- Retentativas de integração.
- Rotinas fiscais.
- Rotinas financeiras.
- Alertas operacionais.
- Sincronizações.
- Tarefas disparadas pelo BPO.

## 2. Problema

Sem um Scheduler central, cada módulo cria seus próprios `cron`, timers, filas e rotinas.

Isso gera:

- Jobs duplicados.
- Rotinas invisíveis.
- Falta de auditoria.
- Reprocessamento manual inseguro.
- Falhas silenciosas.
- Execução fora de horário.
- Concorrência indevida.
- Dificuldade para saber o que rodou.
- Processos críticos dependentes de código escondido.

O Premium Lub precisa de um serviço central para tarefas programadas e assíncronas, com rastreabilidade operacional.

## 3. Decisão

O Premium Lub ERP deve implementar Scheduler Service como Platform Service.

Stack inicial recomendada:

```text
Redis + BullMQ + Workers Node.js/TypeScript
```

O contrato deve permitir evolução futura para Temporal, NATS, RabbitMQ ou outro orquestrador se a complexidade justificar.

Fluxo conceitual:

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

### 4.1 Job deve ser visível

Toda rotina relevante deve ter registro consultável.

Nada de tarefas críticas escondidas apenas em código.

### 4.2 Job deve ser idempotente quando possível

Executar duas vezes não deve duplicar NF-e, cobrança, mensagem, baixa financeira ou arquivo.

### 4.3 Reprocessamento deve ser controlado

Reprocessar job sensível exige permissão e auditoria.

### 4.4 Falha deve gerar estado

Falha não deve sumir no log.

Ela deve virar:

- Status.
- Evento.
- Métrica.
- Alerta, quando necessário.
- Possibilidade de reprocessamento.

### 4.5 Scheduler não substitui BPO

Scheduler executa quando e onde.

BPO coordena processo de negócio.

### 4.6 Scheduler não decide regra de negócio

Regras ficam no domínio, BRE ou Platform Service responsável.

Scheduler apenas dispara o handler certo no momento certo.

## 5. Tipos de job

### 5.1 One-off job

Executado uma vez.

Exemplos:

- Gerar relatório.
- Enviar documento.
- Processar arquivo.
- Reindexar entidade.

### 5.2 Delayed job

Executado depois de um atraso.

Exemplos:

- Reconsultar status de NF-e em 2 minutos.
- Revalidar pagamento em 30 segundos.
- Expirar orçamento em 7 dias.

### 5.3 Recurring job

Executado em agenda recorrente.

Exemplos:

- Conciliação bancária diária.
- Verificar certificado próximo do vencimento.
- Gerar relatório semanal.
- Recalcular read models.

### 5.4 Retry job

Reexecutado após falha.

Exemplos:

- Integração externa com timeout.
- Webhook temporariamente indisponível.
- Geração de PDF falhou por indisponibilidade de storage.

### 5.5 Manual reprocess job

Reprocessamento disparado por usuário autorizado.

Exemplos:

- Reenviar integração.
- Reprocessar arquivo CNAB.
- Regerar DANFE.
- Reindexar cliente.

## 6. Casos de uso iniciais

### 6.1 Integração

- Retentar envio fiscal.
- Retentar webhook externo.
- Reprocessar payload.
- Verificar saúde de provider.
- Reconsultar status de pagamento.

### 6.2 Arquivos

- Expirar upload temporário.
- Processar PDF/XML/JSON.
- Gerar thumbnail.
- Indexar metadados.
- Remover arquivo temporário vencido.

### 6.3 Busca

- Reindexar entidade.
- Reindexar módulo.
- Gerar embeddings.
- Atualizar aliases.
- Recalcular ranking.

### 6.4 Relatórios

- Gerar relatório assíncrono.
- Agendar relatório recorrente.
- Exportar dashboard.
- Avisar usuário quando pronto.

### 6.5 Fiscal

- Validar pendências fiscais.
- Verificar rejeições.
- Reconsultar autorização.
- Alertar certificado vencendo.
- Atualizar calendário fiscal.

### 6.6 Financeiro

- Conciliar extrato.
- Reprocessar retorno bancário.
- Alertar vencimentos.
- Atualizar inadimplência.
- Gerar projeção de caixa.

### 6.7 Analytics e IA

- Atualizar projeções.
- Recalcular read models.
- Gerar insights programados.
- Resumir fila de atenção.
- Atualizar contexto semântico.

## 7. Contrato de job

### 7.1 Request

```json
{
  "job_type": "integration.retry_request",
  "queue": "integration",
  "schedule": {
    "type": "delayed",
    "run_at": "2026-07-20T13:10:00-03:00"
  },
  "resource": {
    "type": "integration_request",
    "id": "int_req_123"
  },
  "payload": {
    "attempt_reason": "provider_timeout"
  },
  "idempotency_key": "integration:int_req_123:retry:2",
  "correlation_id": "corr_abc",
  "requested_by": {
    "type": "system",
    "id": "integration_service"
  },
  "options": {
    "max_attempts": 5,
    "priority": "normal"
  }
}
```

### 7.2 Response

```json
{
  "job_id": "job_123",
  "status": "scheduled",
  "queue": "integration",
  "run_at": "2026-07-20T13:10:00-03:00"
}
```

### 7.3 Resultado

```json
{
  "job_id": "job_123",
  "status": "completed",
  "started_at": "2026-07-20T13:10:00-03:00",
  "finished_at": "2026-07-20T13:10:04-03:00",
  "result": {
    "external_status": "accepted"
  }
}
```

### 7.4 Falha

```json
{
  "job_id": "job_123",
  "status": "failed",
  "error": {
    "code": "PROVIDER_TIMEOUT",
    "message": "Provider externo não respondeu dentro do tempo limite.",
    "retryable": true
  },
  "next_retry_at": "2026-07-20T13:20:00-03:00"
}
```

## 8. Estados

### 8.1 Estados de job

```text
created
scheduled
queued
running
completed
failed
retry_scheduled
cancelled
expired
dead_letter
```

### 8.2 Transições principais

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

### 9.1 Filas iniciais

```text
default
integration
fiscal
finance
files
search
reports
analytics
ai
notifications
maintenance
```

### 9.2 Prioridades

```text
critical
high
normal
low
background
```

### 9.3 Concorrência

Cada fila deve ter limite de concorrência configurável.

Exemplos:

- Fiscal: baixa concorrência para evitar duplicidade e respeitar provider.
- Search: concorrência maior em reindexações.
- Reports: concorrência limitada para não pesar banco.
- AI: limite por custo e provider.

## 10. Agenda recorrente

### 10.1 Formatos

Agenda pode usar:

- Cron expression.
- Intervalo fixo.
- Data/hora específica.
- Evento de negócio + delay.

### 10.2 Exemplos

```text
0 7 * * * -> relatório diário às 07:00
*/15 * * * * -> checagem a cada 15 minutos
delay: 30m -> executar 30 minutos depois do evento
```

### 10.3 Timezone

Toda agenda deve ter timezone explícito.

Padrão inicial:

```text
America/Belem
```

## 11. APIs conceituais

### 11.1 Criar job

```http
POST /platform/scheduler/jobs
```

### 11.2 Consultar job

```http
GET /platform/scheduler/jobs/{job_id}
```

### 11.3 Cancelar job

```http
POST /platform/scheduler/jobs/{job_id}/cancel
```

### 11.4 Reprocessar job

```http
POST /platform/scheduler/jobs/{job_id}/retry
```

### 11.5 Listar filas

```http
GET /platform/scheduler/queues
```

### 11.6 Criar agenda recorrente

```http
POST /platform/scheduler/schedules
```

### 11.7 Pausar agenda

```http
POST /platform/scheduler/schedules/{schedule_id}/pause
```

### 11.8 Retomar agenda

```http
POST /platform/scheduler/schedules/{schedule_id}/resume
```

## 12. Modelo de dados sugerido

### 12.1 Tabelas principais

```text
platform.scheduler_jobs
platform.scheduler_job_attempts
platform.scheduler_schedules
platform.scheduler_locks
platform.scheduler_dead_letters
platform.scheduler_queue_metrics
```

### 12.2 `platform.scheduler_jobs`

```text
id
job_type
queue
status
priority
resource_type
resource_id
payload
idempotency_key
correlation_id
requested_by_type
requested_by_id
run_at
started_at
finished_at
attempt_count
max_attempts
error_code
created_at
updated_at
```

### 12.3 `platform.scheduler_job_attempts`

```text
id
job_id
attempt_number
status
worker_id
started_at
finished_at
duration_ms
error_code
error_message
logs_ref
created_at
```

### 12.4 `platform.scheduler_schedules`

```text
id
code
name
job_type
queue
cron_expression
timezone
payload_template
status
next_run_at
last_run_at
created_by
created_at
updated_at
```

### 12.5 `platform.scheduler_locks`

```text
id
lock_key
owner
expires_at
created_at
```

## 13. Idempotência e locks

### 13.1 Idempotência

Jobs sensíveis devem exigir `idempotency_key`.

Exemplos:

```text
report:{report_id}:generate:v1
invoice:{invoice_id}:status_check:v1
file:{file_id}:process:v1
search:{entity_type}:{entity_id}:reindex:v1
```

### 13.2 Locks

Locks evitam execução concorrente indevida.

Exemplos:

- Conciliar mesma conta bancária duas vezes.
- Emitir a mesma nota duas vezes.
- Reprocessar o mesmo arquivo ao mesmo tempo.
- Reindexar o mesmo lote em paralelo.

### 13.3 Expiração de locks

Todo lock deve ter expiração para evitar travamento permanente.

## 14. Reprocessamento

### 14.1 Tipos

```text
automatic_retry
manual_retry
bulk_reprocess
dead_letter_reprocess
scheduled_reprocess
```

### 14.2 Manual retry

Manual retry deve validar:

- Permissão.
- Estado do job.
- Risco.
- Idempotência.
- Motivo informado.

### 14.3 Dead letter

Jobs que excedem tentativas devem ir para dead letter.

Dead letter deve permitir:

- Ver erro.
- Ver payload mascarado.
- Reprocessar.
- Cancelar.
- Marcar como resolvido.

## 15. Permissões

### 15.1 Permissões recomendadas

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

### 15.2 Dados sensíveis

Nem todo usuário deve ver:

- Payload de job.
- Erro bruto.
- Tokens ou headers.
- Payload de integração.
- Dados financeiros.
- Dados fiscais.
- Dados de RH.

## 16. Auditoria

### 16.1 Auditar

- Criação manual de job.
- Cancelamento.
- Reprocessamento.
- Alteração de schedule.
- Pausa/retomada de schedule.
- Consulta de payload sensível.
- Dead letter resolvido.

### 16.2 Campos

```text
id
user_id
action
job_id
schedule_id
queue
resource_type
resource_id
permission_decision_id
created_at
metadata
```

## 17. Eventos

### 17.1 Eventos publicados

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

### 17.2 Eventos consumidos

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

### 18.1 Integration Service

Scheduler executa:

- Retentativas.
- Reprocessamentos.
- Checagem de provider.
- Webhook retry.

### 18.2 File Service

Scheduler executa:

- Expiração de upload temporário.
- Processamento de arquivo.
- Limpeza de temporários.
- Retenção.

### 18.3 Search Service

Scheduler executa:

- Reindexação.
- Embeddings.
- Atualização de índices.
- Reprocessamento de documentos.

### 18.4 Reporting Service

Scheduler executa:

- Relatórios assíncronos.
- Relatórios recorrentes.
- Jobs de impressão.

### 18.5 AI Service

Scheduler executa:

- Insights programados.
- Resumos.
- Atualização de contexto.
- Tarefas de baixo risco previamente autorizadas.

## 19. Observabilidade

### 19.1 Métricas

```text
scheduler_job_created_count
scheduler_job_completed_count
scheduler_job_failed_count
scheduler_job_retry_count
scheduler_dead_letter_count
scheduler_queue_size
scheduler_queue_latency_ms
scheduler_job_duration_ms
scheduler_schedule_drift_ms
scheduler_worker_heartbeat_age_ms
```

### 19.2 Alertas

Alertar quando:

- Fila crescer acima do normal.
- Job crítico falhar.
- Dead letters aumentarem.
- Schedule não executar.
- Worker ficar sem heartbeat.
- Drift de agenda ficar alto.
- Retry entrar em loop.

## 20. Segurança

### 20.1 Proteções

- Permission Guard para ações manuais.
- Payload mascarado por padrão.
- Idempotência.
- Locks.
- Rate limit para criação manual.
- Auditoria.
- Separação por fila e escopo.
- Cancelamento controlado.

### 20.2 Jobs disparados por IA

IA pode sugerir ou solicitar job.

Mas jobs sensíveis devem exigir:

- Permissão.
- Confirmação.
- BPO, quando houver processo de negócio.
- Auditoria.

## 21. Performance

### 21.1 Metas iniciais

| Fluxo | Meta |
|---|---:|
| Registrar job | até 100ms p95 |
| Enfileirar job | até 150ms p95 |
| Consultar status | até 100ms p95 |
| Cancelar job | até 200ms p95 |
| Reprocessar job | até 300ms p95 |
| Detectar schedule atrasado | até 60s |

### 21.2 Retenção de histórico

Histórico completo pode crescer muito.

Retenção inicial sugerida:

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

Não será definido agora:

- Temporal como engine principal.
- Kubernetes CronJobs.
- UI final de administração de filas.
- Linguagem visual de workflows.
- Scheduler distribuído multi-região.
- SLA definitivo por fila.
- Auto-scaling de workers.

## 24. Critérios de aceite

Este Spec será considerado implementado quando:

- Jobs puderem ser criados e consultados.
- Jobs recorrentes puderem ser definidos.
- Jobs atrasados puderem ser agendados.
- Falhas gerarem estado persistente.
- Retentativas forem configuráveis.
- Dead letter existir.
- Reprocessamento manual exigir permissão.
- Jobs sensíveis usarem idempotência.
- Filas tiverem métricas básicas.
- Scheduler publicar eventos.
- Integration, File, Search e Reporting puderem usar Scheduler.

## 25. Próximos passos

1. Definir schema Prisma/PostgreSQL das tabelas do Scheduler.
2. Definir filas iniciais BullMQ.
3. Criar contrato OpenAPI de jobs, schedules, retry e cancelamento.
4. Implementar idempotência e locks.
5. Integrar Scheduler com Integration Service.
6. Integrar Scheduler com File Service.
7. Criar Spec complementar de `observability.md`.
