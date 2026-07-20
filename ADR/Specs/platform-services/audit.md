# Spec — Audit Service

Versao: 0.1  
Status: Proposta tecnica inicial  
Data: 20/07/2026  
Base arquitetural: ADR-006, ADR-008, ADR-009, ADR-010, ADR-017, ADR-019C, ADR-020, Stack.md, Specs/platform-services/permission-security.md, Specs/platform-services/observability.md

## 1. Objetivo

Definir o Audit Service do Premium Lub ERP.

O Audit Service e um Platform Service transversal responsavel por registrar, preservar, consultar e explicar trilhas de auditoria de negocio, seguranca e operacao sensivel.

Ele deve responder:

- Quem fez?
- O que fez?
- Quando fez?
- Onde fez?
- Em qual recurso?
- Com qual permissao?
- Qual era o valor antes?
- Qual ficou depois?
- Qual justificativa?
- Qual processo originou a acao?
- Qual evento ou job executou a acao?

## 2. Problema

Logs tecnicos nao sao auditoria.

Um log pode mostrar que uma rota executou. Auditoria precisa provar uma acao de negocio.

Exemplos:

- Quem aprovou desconto acima da margem?
- Quem baixou uma transacao?
- Quem alterou uma regra fiscal?
- Quem viu um documento sensivel?
- Quem usou saldo Flex?
- Quem executou uma tool de IA?
- Quem exportou uma tabela financeira?
- Quem mudou permissao de usuario?

Sem Audit Service central, cada modulo audita de um jeito e a empresa perde rastreabilidade.

## 3. Decisao

O Premium Lub ERP deve implementar Audit Service como Platform Service transversal.

Fluxo conceitual:

```text
Usuario / Sistema / BPO / Job / IA
↓
Executa acao sensivel
↓
Permission Guard decide acesso
↓
Dominio ou Platform Service executa
↓
Audit Service registra trilha
↓
Evento audit.record.created e publicado
↓
Search/Analytics/IA podem consultar conforme permissao
```

## 4. Principios

### 4.1 Auditoria deve ser append-only

Registros de auditoria nao devem ser alterados em fluxo comum.

Correcoes devem gerar novo registro de correcao.

### 4.2 Auditoria deve ser correlacionavel

Todo registro deve carregar, quando aplicavel:

- `request_id`
- `correlation_id`
- `trace_id`
- `event_id`
- `job_id`
- `permission_decision_id`
- `approval_id`

### 4.3 Auditoria nao substitui evento de negocio

Evento de negocio informa que algo aconteceu no dominio.

Auditoria registra responsabilidade, contexto, decisao e trilha.

### 4.4 Auditoria nao substitui observabilidade

Observabilidade mostra saude tecnica.

Auditoria mostra responsabilidade e historico de acao.

### 4.5 Dados sensiveis devem ser protegidos

Auditoria pode registrar before/after, mas deve evitar expor dados sensiveis completos quando nao necessario.

### 4.6 Auditoria deve ser consultavel

Auditoria invisivel nao ajuda operacao.

Usuarios autorizados devem conseguir consultar trilha por:

- Recurso.
- Usuario.
- Periodo.
- Acao.
- Processo.
- Unidade.
- Modulo.
- Severidade.

## 5. Tipos de auditoria

### 5.1 Auditoria de acesso

Registra acesso a dados sensiveis.

Exemplos:

- Download de XML.
- Visualizacao de payload bruto.
- Consulta de dados financeiros.
- Acesso a documento de RH.
- Uso de contexto sensivel pela IA.

### 5.2 Auditoria de alteracao

Registra mudanca de estado ou dado.

Exemplos:

- Alterar preco.
- Alterar permissao.
- Baixar transacao.
- Cancelar venda.
- Atualizar cadastro fiscal.
- Alterar limite de credito.

### 5.3 Auditoria de decisao

Registra decisao automatica ou assistida.

Exemplos:

- Permission Guard permitiu/negou.
- BRE aplicou regra.
- Pricing exigiu aprovacao.
- Tax bloqueou emissao.
- IA recomendou acao.

### 5.4 Auditoria de aprovacao

Registra fluxo de aprovacao.

Exemplos:

- Solicitacao.
- Aprovador.
- Decisao.
- Justificativa.
- SLA.
- Delegacao.

### 5.5 Auditoria de integracao

Registra acao externa sensivel.

Exemplos:

- Envio de NF-e.
- Retorno bancario processado.
- Webhook reprocessado.
- Mensagem enviada ao cliente.
- Pedido importado de marketplace.

### 5.6 Auditoria de IA

Registra uso de IA em contexto sensivel.

Exemplos:

- Tool chamada.
- Dados recuperados.
- Relatorio gerado.
- Simulacao executada.
- Acao bloqueada.
- Acao encaminhada ao BPO.

## 6. Eventos auditaveis iniciais

### 6.1 Identidade e seguranca

```text
auth.login
auth.logout
auth.login_failed
auth.password_changed
permission.role_assigned
permission.role_removed
permission.policy_changed
permission.decision_denied
```

### 6.2 Comercial e Pricing

```text
sale.created
sale.closed
sale.cancelled
quote.created
quote.converted
pricing.discount_applied
pricing.margin_exception_detected
pricing.flex_used
pricing.flex_generated
pricing.policy_changed
```

### 6.3 Financeiro

```text
transaction.created
transaction.updated
transaction.settled
transaction.reopened
transaction.exported
bank_reconciliation.executed
payment.webhook_processed
```

### 6.4 Fiscal e Tax

```text
invoice.issued
invoice.cancelled
invoice.xml_downloaded
invoice.danfe_downloaded
tax.rule_changed
tax.classification_changed
tax.override_applied
tax.validation_blocked
```

### 6.5 Arquivos e relatórios

```text
file.uploaded
file.downloaded
file.deleted
file.sensitive_previewed
report.generated
report.exported
report.downloaded
print.executed
```

### 6.6 IA, MCP e Scheduler

```text
ai.message_sensitive
ai.tool_called
ai.tool_denied
ai.simulation_created
mcp.tool_executed
scheduler.job_retried
scheduler.job_cancelled
scheduler.schedule_changed
```

## 7. Contrato de registro

### 7.1 Payload minimo

```json
{
  "actor": {
    "type": "user",
    "id": "usr_123"
  },
  "action": "pricing.discount_applied",
  "resource": {
    "type": "sale",
    "id": "sale_456"
  },
  "scope": {
    "company_id": "cmp_001",
    "unit_id": "unit_matriz"
  },
  "decision": {
    "permission_decision_id": "pdc_789",
    "allowed": true
  },
  "correlation_id": "corr_abc",
  "metadata": {
    "discount_percent": 8,
    "margin_after": 28.4
  }
}
```

### 7.2 Payload com before/after

```json
{
  "actor": {
    "type": "user",
    "id": "usr_manager_01"
  },
  "action": "pricing.policy_changed",
  "resource": {
    "type": "pricing_policy",
    "id": "policy_123"
  },
  "change": {
    "before": {
      "seller_discount_limit": 8
    },
    "after": {
      "seller_discount_limit": 10
    },
    "changed_fields": ["seller_discount_limit"]
  },
  "reason": "Ajuste de campanha atacado Julho.",
  "correlation_id": "corr_456"
}
```

### 7.3 Payload de acesso sensivel

```json
{
  "actor": {
    "type": "user",
    "id": "usr_fiscal_01"
  },
  "action": "invoice.xml_downloaded",
  "resource": {
    "type": "invoice",
    "id": "inv_123"
  },
  "sensitivity": "high",
  "access": {
    "channel": "web",
    "ip_address": "192.0.2.10",
    "user_agent": "Mozilla/5.0"
  },
  "correlation_id": "corr_789"
}
```

## 8. Modelo de dados sugerido

### 8.1 Tabelas principais

```text
platform.audit_records
platform.audit_changes
platform.audit_access_logs
platform.audit_retention_policies
platform.audit_exports
platform.audit_integrity_checks
```

### 8.2 `platform.audit_records`

```text
id
occurred_at
actor_type
actor_id
actor_display
action
category
module
resource_type
resource_id
company_id
unit_id
department_id
severity
sensitivity
decision
permission_decision_id
approval_id
request_id
correlation_id
trace_id
event_id
job_id
reason
metadata
hash
previous_hash
created_at
```

### 8.3 `platform.audit_changes`

```text
id
audit_record_id
field_path
before_value
after_value
before_hash
after_hash
masked
created_at
```

### 8.4 `platform.audit_exports`

```text
id
requested_by
filters
file_id
status
reason
created_at
finished_at
```

## 9. Integridade

### 9.1 Hash

Registros sensiveis devem possuir hash.

```text
hash = sha256(canonical_payload)
```

### 9.2 Encadeamento

Para trilhas críticas, usar `previous_hash`.

Isso dificulta alteração silenciosa de histórico.

### 9.3 Correção

Auditoria não deve ser editada diretamente.

Correção deve gerar:

```text
audit.record.corrected
```

## 10. Mascaramento

### 10.1 Campos sensiveis

Mascarar por padrão:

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

### 10.2 Before/after sensivel

Para campos sensiveis, gravar:

- Hash.
- Indicador de mudança.
- Valor mascarado.

Exemplo:

```json
{
  "field_path": "bank_account.number",
  "before_value": "***1234",
  "after_value": "***9876",
  "masked": true
}
```

## 11. Permissões

### 11.1 Permissões recomendadas

```text
audit.view
audit.search
audit.export
audit.view_sensitive
audit.view_changes
audit.view_access_logs
audit.verify_integrity
audit.manage_retention
audit.correct_record
```

### 11.2 Acesso por escopo

Consulta de auditoria deve respeitar:

- Empresa.
- Unidade.
- Departamento.
- Recurso.
- Sensibilidade.
- Papel.
- Motivo da consulta.

### 11.3 Exportação

Exportar auditoria é ação sensível.

Deve exigir:

- Permissão.
- Justificativa.
- Auditoria da própria exportação.

## 12. APIs conceituais

### 12.1 Registrar auditoria

```http
POST /platform/audit/records
```

### 12.2 Buscar auditoria

```http
GET /platform/audit/records
```

### 12.3 Buscar por recurso

```http
GET /platform/audit/resources/{resource_type}/{resource_id}
```

### 12.4 Buscar por correlation

```http
GET /platform/audit/correlations/{correlation_id}
```

### 12.5 Verificar integridade

```http
POST /platform/audit/integrity/check
```

### 12.6 Exportar auditoria

```http
POST /platform/audit/export
```

## 13. Integração com Platform Services

### 13.1 Permission Service

Audit registra:

- Decisões negadas.
- Ações permitidas sensíveis.
- Mudanças de papéis.
- Mudanças de políticas.

### 13.2 BPO

BPO deve propagar `correlation_id` e registrar etapas críticas do processo.

### 13.3 Pricing

Audit registra:

- Desconto.
- Acréscimo.
- Margem abaixo do limite.
- Uso de Flex.
- Política alterada.

### 13.4 Tax e Fiscal

Audit registra:

- Regra fiscal alterada.
- Classificação alterada.
- Override.
- Emissão.
- Cancelamento.
- Download XML/DANFE.

### 13.5 Integration

Audit registra:

- Reprocessamento manual.
- Retry manual.
- Credencial alterada.
- Payload sensível acessado.
- Operação financeira/fiscal externa.

### 13.6 AI e MCP

Audit registra:

- Tool chamada.
- Tool negada.
- Contexto sensível acessado.
- Simulação.
- Relatório gerado.
- Ação encaminhada ao BPO.

## 14. Search, Analytics e IA

### 14.1 Search

Search Service pode indexar metadados de auditoria, não payload sensível completo.

### 14.2 Analytics

Analytics pode usar auditoria para:

- Exceções por usuário.
- Descontos acima da margem.
- Downloads sensíveis.
- Reprocessamentos.
- Tentativas negadas.
- Atividade de IA.

### 14.3 IA

IA pode explicar trilhas de auditoria somente se o usuário tiver permissão.

Exemplo:

```text
Explique por que esta venda exigiu aprovação.
```

Resposta deve usar registros auditáveis, permission decisions e events.

## 15. Eventos

### 15.1 Eventos publicados

```text
audit.record.created
audit.record.corrected
audit.record.export_requested
audit.record.export_completed
audit.integrity.checked
audit.sensitive_access.recorded
```

### 15.2 Eventos consumidos

```text
permission.decision.created
approval.completed
pricing.exception.detected
tax.validation.blocked
invoice.issued
invoice.cancelled
file.downloaded
report.exported
integration.request.failed
ai.tool.called
scheduler.job.retried
```

## 16. Retenção e LGPD

### 16.1 Retenção por categoria

| Categoria | Retenção inicial sugerida |
|---|---|
| Segurança | 1 a 5 anos |
| Fiscal | Conforme obrigação legal |
| Financeiro | Conforme obrigação legal/política interna |
| RH | Conforme obrigação legal |
| IA sensível | 1 a 2 anos ou política específica |
| Acesso comum | 90 dias a 1 ano |
| Erro técnico não sensível | Observability, não Audit |

### 16.2 LGPD

Auditoria pode conter dados pessoais.

Deve haver:

- Minimização.
- Mascaramento.
- Controle de acesso.
- Justificativa de consulta.
- Retenção definida.
- Exportação controlada.

### 16.3 Direito de eliminação

Quando houver obrigação legal de manter auditoria, os dados podem ser pseudonimizados em vez de removidos.

## 17. Observabilidade

### 17.1 Métricas

```text
audit_record_created_count
audit_sensitive_access_count
audit_export_count
audit_permission_denied_count
audit_integrity_check_failed_count
audit_write_latency_ms
audit_queue_size
```

### 17.2 Alertas

Alertar quando:

- Falha ao gravar auditoria.
- Acesso sensível aumenta fora do padrão.
- Exportações aumentam fora do padrão.
- Integridade falha.
- Permissões negadas sobem muito em tela crítica.

## 18. Performance

### 18.1 Metas iniciais

| Fluxo | Meta |
|---|---:|
| Registrar auditoria síncrona leve | até 100ms p95 |
| Registrar auditoria assíncrona | enfileirar até 100ms p95 |
| Buscar auditoria por recurso | até 500ms p95 |
| Exportar auditoria | assíncrono |
| Verificar integridade | assíncrono |

### 18.2 Síncrono vs assíncrono

Auditoria crítica pode precisar ser síncrona.

Exemplos:

- Baixa financeira.
- Cancelamento fiscal.
- Alteração de permissão.
- Uso de Flex.

Auditoria de leitura comum pode ser assíncrona.

## 19. Segurança

### 19.1 Proteções

- Append-only.
- Permission Guard para consulta.
- Mascaramento.
- Hash.
- previous_hash em trilhas críticas.
- Exportação auditada.
- Retenção.
- Backup.
- Separação de dados técnicos e dados de negócio.

### 19.2 Acesso administrativo

Mesmo administradores devem ter ações auditadas.

Administrar o sistema não deve significar invisibilidade.

## 20. Riscos

| Risco | Mitigação |
|---|---|
| Auditoria virar log genérico | Contrato específico de ação/recurso/decisão |
| Dados sensíveis vazarem na auditoria | Mascaramento e hash |
| Registro ser alterado | Append-only e integrity hash |
| Auditoria travar fluxo crítico | Estratégia síncrona/assíncrona por risco |
| Consulta de auditoria virar vazamento | Permission Guard e escopo |
| Eventos sem correlation_id | Middleware e BPO propagando contexto |
| IA explicar ação sem fonte | IA usa audit records e events autorizados |

## 21. Fora de escopo nesta versão

Não será definido agora:

- SIEM completo.
- WORM storage definitivo.
- Assinatura digital de auditoria.
- Retenção legal final por categoria.
- DLP avançado.
- Portal externo de auditoria.
- Relatórios legais finais.

## 22. Critérios de aceite

Este Spec será considerado implementado quando:

- Ações sensíveis gerarem audit record.
- Audit record possuir actor, action, resource, scope e correlation_id.
- Alterações relevantes registrarem before/after ou hash.
- Permission decisions puderem ser ligadas à auditoria.
- Exportação de auditoria for auditada.
- Consulta de auditoria respeitar permissão.
- Registros sensíveis forem mascarados.
- Trilhas críticas tiverem integridade verificável.
- BPO, AI, MCP, Integration, File, Reporting, Pricing e Tax puderem registrar auditoria.
- IA puder explicar trilhas somente com dados autorizados.

## 23. Próximos passos

1. Definir schema Prisma/PostgreSQL das tabelas de Audit.
2. Definir contrato OpenAPI de criação, busca, exportação e integridade.
3. Definir lista inicial de ações sensíveis por módulo.
4. Definir estratégia síncrona/assíncrona por severidade.
5. Integrar Permission Service com Audit Service.
6. Integrar BPO com correlation_id obrigatório.
7. Criar Spec complementar de `testing-ci-cd.md`.
