# Spec — Integration Service

Versão: 0.1
Status: Proposta técnica inicial
Data: 20/07/2026
Base arquitetural: ADR-007, ADR-019B, ADR-019C, ADR-020, Stack.md, Specs/platform-services/permission-security.md, Specs/platform-services/tax.md, Specs/platform-services/ai-service.md

## 1. Objetivo

Definir o Integration Service do Lub System: Platform Service transversal que padroniza a comunicação técnica com sistemas externos, controlando adapters, credenciais, webhooks, retentativas, idempotência, rate limit, logs, auditoria, reprocessamento, mapeamento de payloads, normalização de erros e monitoramento de disponibilidade.

## 2. Escopo

SEFAZ, prefeituras, provedores fiscais, bancos, gateways de pagamento, PIX, cartões, WhatsApp, e-mail, Chatwoot, marketplaces, e-commerce, sistemas legados, assinatura digital e APIs públicas futuras.

## 3. Problema

Sem uma camada de integração, cada domínio tende a chamar APIs externas diretamente, gerando: credenciais espalhadas, logs inconsistentes, retentativas duplicadas, webhooks sem rastreabilidade, falhas difíceis de reprocessar, tratamento de erro divergente por módulo, acoplamento entre domínio e fornecedor, troca de fornecedor cara, risco de vazamento de dados e baixa confiabilidade operacional.

O Integration Service isola os domínios desses detalhes técnicos.

## 4. Decisão

Implementar um Integration Service baseado em adapters:

```text
Domínio / BPO / Platform Service
↓
Integration Service
↓
Adapter específico
↓
Provider externo
↓
Resposta normalizada
↓
Evento + auditoria + logs
```

Domínios não devem conhecer endpoint, token, payload específico ou erro nativo do fornecedor externo.

## 5. Princípios

**5.1 Adapter por fornecedor** — cada provedor externo tem adapter próprio: `sefaz_nfe_adapter`, `prefeitura_nfse_adapter`, `bank_cnab_adapter`, `pix_provider_adapter`, `whatsapp_provider_adapter`, `resend_email_adapter`, `chatwoot_adapter`, `marketplace_adapter`, `infosimples_adapter`, `brasilapi_adapter`.

**5.2 Contrato interno estável** — o ERP conversa com o contrato interno; o adapter traduz para o fornecedor. Trocar de fornecedor deve alterar o contrato interno o mínimo possível.

**5.3 Idempotência obrigatória** — operações que criam, enviam, baixam, cancelam ou confirmam algo (NF-e, pagamento, cobrança, mensagem, webhook, pedido, baixa financeira) devem ser idempotentes.

**5.4 Retentativa controlada** — falhas externas seguem política de retry; retry cego piora o problema, retry inexistente torna o ERP frágil.

**5.5 Reprocessamento visível** — toda integração relevante permite reprocessamento controlado por usuário autorizado ou job.

**5.6 Segurança por padrão** — tokens, secrets, certificados e chaves nunca ficam em código, frontend ou logs.

**5.7 Erro externo vira erro de negócio compreensível** — erro técnico do fornecedor é normalizado para o ERP.

Exemplo ruim: `HTTP 500 Provider X E_90871 payload invalid`
Exemplo melhor: "A SEFAZ não aceitou o envio porque o destinatário está com inscrição estadual inválida."

## 6. Limites de responsabilidade

| Responsabilidade | Dono |
|---|---|
| Processo completo de venda, compra, baixa, emissão ou envio | BPO |
| Regra de negócio | Domínio / BRE |
| Cálculo fiscal | Tax Service |
| Emissão e lifecycle fiscal | Fiscal Engine |
| Mensagens, templates e canais de comunicação | Communication Service |
| Comunicação técnica com fornecedor externo | Integration Service |
| Auditoria transversal | Audit Service |
| Permissão | Permission & Security Service |

## 7. Tipos de integração

- **7.1 Request/Response** (síncronas): consultar status de nota, validar token, consultar pagamento, consultar CEP.
- **7.2 Assíncrona com fila**: enviar NF-e, enviar lote de e-mails, sincronizar marketplace, reprocessar transações bancárias.
- **7.3 Webhook recebido**: pagamento confirmado, PIX recebido, pedido de marketplace criado, mensagem recebida no WhatsApp, status de nota atualizado por provedor.
- **7.4 Webhook enviado**: pedido faturado, estoque atualizado, venda cancelada, cliente atualizado.
- **7.5 Arquivo**: CNAB, XML, CSV, XLSX, remessa, retorno.

## 8. Contrato de requisição

**Request interna:**
```json
{
  "integration": "sefaz_nfe",
  "operation": "send_invoice",
  "idempotency_key": "invoice_123_send_v1",
  "correlation_id": "corr_abc",
  "requested_by": { "type": "system", "id": "bpo" },
  "resource": { "type": "invoice", "id": "inv_123" },
  "payload": { "document_id": "doc_123" },
  "options": { "async": true, "retry_policy": "fiscal_default" }
}
```

**Response normalizada:**
```json
{
  "status": "accepted",
  "integration": "sefaz_nfe",
  "operation": "send_invoice",
  "external_id": "nfe_352607...",
  "protocol": "135260000000000",
  "idempotency_key": "invoice_123_send_v1",
  "attempt": 1,
  "raw_response_ref": "file://integration-responses/...",
  "events": ["integration.request.accepted"]
}
```

**Erro normalizado:**
```json
{
  "status": "failed",
  "error": {
    "code": "EXTERNAL_VALIDATION_ERROR",
    "message": "Destinatário com inscrição estadual inválida.",
    "provider_code": "IE_INVALIDA",
    "retryable": false,
    "requires_user_action": true
  },
  "attempt": 1,
  "idempotency_key": "invoice_123_send_v1"
}
```

## 9. Idempotência

Toda operação sensível envia `idempotency_key`, ex.: `invoice:{invoice_id}:issue:v1`, `transaction:{transaction_id}:settle:v1`, `message:{message_id}:send:v1`, `marketplace_order:{order_id}:import:v1`.

Tabela de controle `platform.integration_idempotency_keys`: `id, key, operation, resource_type, resource_id, request_hash, status, response_ref, created_at, expires_at`.

Comportamento: mesmo request → retorna resultado anterior; request diferente com mesma chave → bloqueia por conflito; status em processamento → retorna pending.

## 10. Retentativas

| Política | Uso |
|---|---|
| no_retry | Validação rejeitada ou erro permanente |
| fast_retry | Falha temporária curta |
| exponential_backoff | Instabilidade externa |
| scheduled_retry | Reprocessamento em janela definida |
| manual_retry | Exige ação humana |

Backoff exemplo: `imediata → 30s → 2min → 10min → 30min → manual_retry`.

Retryable: timeout, HTTP 429, HTTP 502/503/504, provider indisponível, falha temporária de rede.
Não retryable: credencial inválida, certificado vencido, payload inválido, documento rejeitado, permissão negada, regra de negócio bloqueante.

## 11. Webhooks

**Recebimento** deve: validar assinatura, registrar payload bruto com segurança, gerar `correlation_id`, ser idempotente, normalizar evento, publicar evento interno e responder rápido ao provedor.

```json
{
  "provider": "pix_provider",
  "event_type": "payment.confirmed",
  "external_id": "evt_123",
  "received_at": "2026-07-20T13:00:00-03:00",
  "signature_valid": true,
  "payload_ref": "file://webhooks/pix/evt_123.json"
}
```

**Envio** exige: assinatura, retry, logs, idempotência, histórico por endpoint e desativação automática em caso de falha persistente.

## 12. Credenciais e secrets

Princípios: nunca no frontend, nunca em logs, nunca em repositório; rotação deve ser possível; escopo por ambiente e, quando aplicável, por empresa/unidade.

Tipos: `api_key, oauth_client, oauth_token, certificate, private_key, basic_auth, webhook_secret, smtp_credential`.

Armazenamento inicial: variáveis de ambiente para credenciais simples, storage seguro para certificados, banco com valores criptografados para configurações por tenant. Fase futura: Vault ou Secret Manager dedicado.

## 13. Modelo de dados sugerido

Tabelas principais:
```text
platform.integration_providers
platform.integration_connections
platform.integration_operations
platform.integration_requests
platform.integration_attempts
platform.integration_webhooks
platform.integration_webhook_deliveries
platform.integration_idempotency_keys
platform.integration_credentials
platform.integration_mappings
platform.integration_reprocess_jobs
```

`integration_providers`: `id, code, name, category, status, supports_webhook, supports_oauth, created_at, updated_at`

`integration_connections`: `id, provider_id, company_id, unit_id, environment, status, credential_ref, settings, created_at, updated_at`

`integration_requests`: `id, connection_id, operation, resource_type, resource_id, idempotency_key, correlation_id, status, request_ref, response_ref, error_code, provider_code, retryable, attempt_count, next_retry_at, created_at, updated_at`

`integration_attempts`: `id, request_id, attempt_number, status, http_status, provider_code, latency_ms, error_message, started_at, finished_at`

## 14. Eventos

**Publicados:** `integration.request.created`, `.sent`, `.accepted`, `.failed`, `.retry_scheduled`, `.manual_action_required`; `integration.webhook.received`, `.normalized`, `.failed`; `integration.connection.disabled`; `integration.credentials.expiring`.

**Consumidos:** `invoice.issue_requested`, `invoice.cancel_requested`, `payment.charge_requested`, `payment.settlement_requested`, `message.send_requested`, `marketplace.sync_requested`, `customer.sync_requested`, `product.sync_requested`, `stock.sync_requested`.

## 15. Integrações fiscais

O Fiscal Engine solicita emissão/cancelamento/consulta; o Tax Service calcula e valida tributação antes; o Integration Service executa a comunicação técnica.

```text
Fiscal Engine → Tax Service valida → BPO coordena → Integration Service envia → Provider/SEFAZ responde → Fiscal Engine atualiza lifecycle fiscal
```

Integration Service cuida de: certificado, endpoint, SOAP/REST, timeout, protocolo, payload técnico, resposta bruta, retentativa.
Fiscal Engine cuida de: estado fiscal, documento, rejeição, cancelamento, carta de correção, compliance.

## 16. Integrações financeiras

Suporte a: PIX, boleto, cartão, CNAB, extrato, conciliação, baixa, retorno bancário.

Exigências: idempotência forte, auditoria, Permission Guard, reconciliação, proteção de dados bancários, retentativa cuidadosa.

## 17. Comunicação

Communication Service define mensagem, template, destinatário, canal, preferência do cliente e evento de negócio. Integration Service executa a chamada externa, credencial, webhook de status, retry e erro técnico — não decide o conteúdo da mensagem, apenas transporta pelo adapter.

## 18. Marketplaces e e-commerce

Casos: importar pedido, exportar produto, atualizar estoque/preço, receber cancelamento, enviar status de faturamento.

Pedido externo vira contrato interno antes de chegar ao domínio:
```text
marketplace.order.created → Integration normaliza → BPO inicia processo de venda
```

## 19. Permissões

`integration.view`, `integration.manage_connection`, `integration.update_credentials`, `integration.execute`, `integration.retry`, `integration.reprocess`, `integration.view_payload`, `integration.view_sensitive_payload`, `integration.disable_connection`, `integration.export_logs`.

Dados sensíveis (acesso restrito): payload bruto, tokens, certificados, dados bancários, respostas fiscais completas, headers HTTP, assinaturas de webhook.

## 20. Auditoria

Auditar: alteração de credencial, criação de conexão, desativação de integração, reprocessamento manual, retry manual, consulta de payload sensível, falha fiscal relevante, operação financeira externa, webhook rejeitado.

Campos: `id, user_id, action, provider, operation, resource_type, resource_id, connection_id, request_id, attempt_id, decision_id, created_at, metadata`.

## 21. Observabilidade

Métricas: `integration_request_latency_ms, integration_success_count, integration_failure_count, integration_retry_count, integration_manual_action_required_count, integration_webhook_received_count, integration_webhook_invalid_signature_count, integration_provider_availability, integration_queue_size, integration_reprocess_count`.

Alertar quando: provedor indisponível, certificado próximo do vencimento, credencial inválida, fila crescendo, webhook com assinatura inválida, falhas fiscais/financeiras aumentam, endpoint retorna 429 com frequência.

## 22. Segurança

Proteções: validação de assinatura de webhook, rate limit por provider, máscara de payload sensível, criptografia de credenciais, rotação de secrets, controle de acesso a payload bruto, idempotência, timeout, circuit breaker por provider.

**Circuit breaker**: quando um provider falha repetidamente, o circuito abre — novas requisições ficam em fila ou são bloqueadas, o usuário vê status de indisponibilidade, jobs não fazem retry agressivo e um alerta operacional é disparado.

## 23. Performance

| Fluxo | Meta |
|---|---:|
| Registrar request de integração | até 100ms p95 |
| Consulta simples externa | até 2000ms p95 |
| Enfileirar operação assíncrona | até 150ms p95 |
| Processar webhook recebido | ack até 500ms |
| Normalizar webhook | até 2000ms p95 |
| Reprocessamento em lote | assíncrono |

Operações lentas/instáveis são assíncronas por padrão: emissão fiscal, sincronização de marketplace, envio em massa, importação de arquivo, conciliação bancária.

## 24. IA e MCP

IA pode: consultar status de integração, explicar falha, sugerir reprocessamento, identificar provider instável, resumir erro de webhook — mas não deve executar integração sensível sem confirmação (reenviar NF-e, cancelar documento, reprocessar baixa financeira, atualizar estoque em marketplace, enviar mensagem ao cliente).

Tools candidatas: `integration_get_status, integration_explain_failure, integration_list_failed_requests, integration_retry_request, integration_reprocess_webhook, integration_check_provider_health`.

## 25. Riscos

| Risco | Mitigação |
|---|---|
| Domínio chamar provider direto | Contrato arquitetural proibindo acesso direto |
| Duplicar NF-e/pagamento/mensagem | Idempotência obrigatória |
| Falha externa travar processo | Fila, retry e status operacional |
| Webhook falso | Validação de assinatura |
| Payload sensível vazado | Máscara, permissão e auditoria |
| Troca de fornecedor cara | Adapter e contrato interno estável |
| Retry piorar indisponibilidade | Backoff e circuit breaker |
| Usuário não entender erro técnico | Erro normalizado e explicação |

## 26. Fora de escopo nesta versão

Provedor final de WhatsApp, provedor fiscal definitivo, banco/gateway definitivo, implementação completa de CNAB, marketplace específico, Vault definitivo, API pública externa completa, portal de desenvolvedores — viram Specs específicos quando a decisão de fornecedor for tomada.

## 27. Critérios de aceite

- Registro central de providers e connections existe.
- Operações externas usam adapters.
- Request externa gera log e status.
- Idempotência obrigatória para operações sensíveis.
- Retry e manual retry suportados.
- Webhook recebido valida assinatura e gera evento interno.
- Payload sensível protegido.
- BPO e domínios não chamam providers diretamente.
- Fiscal Engine usa Integration Service para SEFAZ/provedor fiscal.
- Communication Service usa Integration Service para envio externo.
- Operações financeiras externas são auditadas.
- Métricas básicas e alertas existem.

## 28. Próximos passos

1. Definir schema Prisma/PostgreSQL das tabelas de Integration.
2. Criar contrato OpenAPI de request, status, retry e webhook.
3. Definir primeiro adapter fiscal.
4. Definir primeiro adapter de e-mail.
5. Definir política de idempotência por tipo de operação.
6. Definir mascaramento de payload sensível.
7. Criar Spec complementar de `files-storage.md`.