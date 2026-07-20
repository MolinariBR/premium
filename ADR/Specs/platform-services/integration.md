# Spec — Integration Service

Versao: 0.1  
Status: Proposta tecnica inicial  
Data: 20/07/2026  
Base arquitetural: ADR-007, ADR-019B, ADR-019C, ADR-020, Stack.md, Specs/platform-services/permission-security.md, Specs/platform-services/tax.md, Specs/platform-services/ai-service.md

## 1. Objetivo

Definir o Integration Service do Premium Lub ERP.

O Integration Service e um Platform Service transversal responsavel por padronizar comunicacao tecnica com sistemas externos.

Ele deve controlar:

- Adapters externos.
- Credenciais.
- Webhooks.
- Retentativas.
- Idempotencia.
- Rate limit.
- Logs.
- Auditoria.
- Reprocessamento.
- Mapeamento de payloads.
- Normalizacao de erros.
- Monitoramento de disponibilidade.

## 2. Escopo

O Integration Service deve atender integracoes com:

- SEFAZ.
- Prefeituras.
- Provedores fiscais.
- Bancos.
- Gateways de pagamento.
- PIX.
- Cartoes.
- WhatsApp.
- E-mail.
- Chatwoot.
- Marketplaces.
- E-commerce.
- Sistemas legados.
- Assinatura digital.
- APIs publicas futuras.

## 3. Problema

Sem uma camada de integracao, cada dominio tende a chamar APIs externas diretamente.

Isso gera:

- Credenciais espalhadas.
- Logs inconsistentes.
- Retentativas duplicadas.
- Webhooks sem rastreabilidade.
- Falhas dificeis de reprocessar.
- Tratamento de erro diferente por modulo.
- Acoplamento entre dominio e fornecedor externo.
- Troca de fornecedor cara.
- Risco de vazamento de dados.
- Baixa confiabilidade operacional.

O Integration Service isola os dominios dos detalhes tecnicos de cada provedor.

## 4. Decisao

O Premium Lub ERP deve implementar um Integration Service baseado em adapters.

Fluxo conceitual:

```text
Dominio / BPO / Platform Service
↓
Integration Service
↓
Adapter especifico
↓
Provider externo
↓
Resposta normalizada
↓
Evento + auditoria + logs
```

Dominios nao devem conhecer endpoint, token, payload especifico ou erro nativo de fornecedor externo.

## 5. Principios

### 5.1 Adapter por fornecedor

Cada provedor externo deve ter adapter proprio.

Exemplos:

- `sefaz_nfe_adapter`
- `prefeitura_nfse_adapter`
- `bank_cnab_adapter`
- `pix_provider_adapter`
- `whatsapp_provider_adapter`
- `resend_email_adapter`
- `chatwoot_adapter`
- `marketplace_adapter`
- `infosimples_adapter`
- `brasilapi_adapter`

### 5.2 Contrato interno estavel

O ERP conversa com contrato interno.

O adapter traduz para o fornecedor.

Se trocar fornecedor, o contrato interno deve mudar o minimo possivel.

### 5.3 Idempotencia obrigatoria

Integracoes que criam, enviam, baixam, cancelam ou confirmam algo devem ser idempotentes.

Isso evita duplicar:

- NF-e.
- Pagamento.
- Cobranca.
- Mensagem.
- Webhook.
- Pedido.
- Baixa financeira.

### 5.4 Retentativa controlada

Falhas externas devem ter politica de retry.

Retry cego pode piorar o problema.  
Retry inexistente torna o ERP fragil.

### 5.5 Reprocessamento visivel

Toda integracao relevante deve permitir reprocessamento controlado por usuario autorizado ou job.

### 5.6 Seguranca por padrao

Tokens, secrets, certificados e chaves nao devem ficar em codigo, frontend ou logs.

### 5.7 Erro externo deve virar erro de negocio compreensivel

Erro tecnico do fornecedor deve ser normalizado para o ERP.

Exemplo ruim:

```text
HTTP 500 Provider X E_90871 payload invalid
```

Exemplo melhor:

```text
A SEFAZ nao aceitou o envio porque o destinatario esta com inscricao estadual invalida.
```

## 6. Limites de responsabilidade

| Responsabilidade | Dono |
|---|---|
| Processo completo de venda, compra, baixa, emissao ou envio | BPO |
| Regra de negocio | Dominio / BRE |
| Calculo fiscal | Tax Service |
| Emissao e lifecycle fiscal | Fiscal Engine |
| Mensagens, templates e canais de comunicacao | Communication Service |
| Comunicacao tecnica com fornecedor externo | Integration Service |
| Auditoria transversal | Audit Service |
| Permissao | Permission & Security Service |

## 7. Tipos de integracao

### 7.1 Request/Response

Chamadas sincronas.

Exemplos:

- Consultar status de nota.
- Validar token.
- Consultar pagamento.
- Consultar CEP.

### 7.2 Assincrona com fila

Chamadas com processamento em background.

Exemplos:

- Enviar NF-e.
- Enviar lote de e-mails.
- Sincronizar marketplace.
- Reprocessar transacoes bancarias.

### 7.3 Webhook recebido

Eventos recebidos de terceiros.

Exemplos:

- Pagamento confirmado.
- PIX recebido.
- Pedido de marketplace criado.
- Mensagem recebida no WhatsApp.
- Status de nota atualizado por provedor.

### 7.4 Webhook enviado

Eventos enviados pelo ERP para terceiros.

Exemplos:

- Pedido faturado.
- Estoque atualizado.
- Venda cancelada.
- Cliente atualizado.

### 7.5 Arquivo

Integracao baseada em arquivos.

Exemplos:

- CNAB.
- XML.
- CSV.
- XLSX.
- Remessa.
- Retorno.

## 8. Contrato de requisicao

### 8.1 Request interna

```json
{
  "integration": "sefaz_nfe",
  "operation": "send_invoice",
  "idempotency_key": "invoice_123_send_v1",
  "correlation_id": "corr_abc",
  "requested_by": {
    "type": "system",
    "id": "bpo"
  },
  "resource": {
    "type": "invoice",
    "id": "inv_123"
  },
  "payload": {
    "document_id": "doc_123"
  },
  "options": {
    "async": true,
    "retry_policy": "fiscal_default"
  }
}
```

### 8.2 Response normalizada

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

### 8.3 Erro normalizado

```json
{
  "status": "failed",
  "error": {
    "code": "EXTERNAL_VALIDATION_ERROR",
    "message": "Destinatario com inscricao estadual invalida.",
    "provider_code": "IE_INVALIDA",
    "retryable": false,
    "requires_user_action": true
  },
  "attempt": 1,
  "idempotency_key": "invoice_123_send_v1"
}
```

## 9. Idempotencia

### 9.1 Chave idempotente

Toda operacao sensivel deve enviar `idempotency_key`.

Exemplos:

```text
invoice:{invoice_id}:issue:v1
transaction:{transaction_id}:settle:v1
message:{message_id}:send:v1
marketplace_order:{order_id}:import:v1
```

### 9.2 Tabela de controle

```text
platform.integration_idempotency_keys
```

Campos:

```text
id
key
operation
resource_type
resource_id
request_hash
status
response_ref
created_at
expires_at
```

### 9.3 Comportamento

Se a mesma chave for recebida:

- Mesmo request: retornar resultado anterior.
- Request diferente: bloquear por conflito.
- Status em processamento: retornar pending.

## 10. Retentativas

### 10.1 Politicas

| Politica | Uso |
|---|---|
| no_retry | Validacao rejeitada ou erro permanente |
| fast_retry | Falha temporaria curta |
| exponential_backoff | Instabilidade externa |
| scheduled_retry | Reprocessamento em janela definida |
| manual_retry | Exige acao humana |

### 10.2 Exemplo de backoff

```text
1 tentativa imediata
2 tentativa em 30s
3 tentativa em 2min
4 tentativa em 10min
5 tentativa em 30min
depois manual_retry
```

### 10.3 Erros retryable

Retry recomendado para:

- Timeout.
- HTTP 429.
- HTTP 502/503/504.
- Provider indisponivel.
- Falha temporaria de rede.

Nao retry automatico para:

- Credencial invalida.
- Certificado vencido.
- Payload invalido.
- Documento rejeitado.
- Permissao negada.
- Regra de negocio bloqueante.

## 11. Webhooks

### 11.1 Recebimento

Todo webhook recebido deve:

- Validar assinatura.
- Registrar payload bruto com seguranca.
- Gerar `correlation_id`.
- Ser idempotente.
- Normalizar evento.
- Publicar evento interno.
- Responder rapido ao provedor.

### 11.2 Payload recebido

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

### 11.3 Webhook enviado

Webhooks enviados devem ter:

- Assinatura.
- Retry.
- Logs.
- Idempotencia.
- Historico por endpoint.
- Desativacao automatica em caso de falha persistente.

## 12. Credenciais e secrets

### 12.1 Principios

- Secrets nunca no frontend.
- Secrets nunca em logs.
- Secrets nunca em repositorio.
- Rotacao deve ser possivel.
- Credencial deve ter escopo por ambiente.
- Credencial deve ter escopo por empresa/unidade quando aplicavel.

### 12.2 Tipos

```text
api_key
oauth_client
oauth_token
certificate
private_key
basic_auth
webhook_secret
smtp_credential
```

### 12.3 Armazenamento

Na fase inicial:

- Variaveis de ambiente para credenciais simples.
- Storage seguro para certificados.
- Banco com valores criptografados para configuracoes por tenant, quando necessario.

Fase futura:

- Vault ou Secret Manager dedicado.

## 13. Modelo de dados sugerido

### 13.1 Tabelas principais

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

### 13.2 `platform.integration_providers`

```text
id
code
name
category
status
supports_webhook
supports_oauth
created_at
updated_at
```

### 13.3 `platform.integration_connections`

```text
id
provider_id
company_id
unit_id
environment
status
credential_ref
settings
created_at
updated_at
```

### 13.4 `platform.integration_requests`

```text
id
connection_id
operation
resource_type
resource_id
idempotency_key
correlation_id
status
request_ref
response_ref
error_code
provider_code
retryable
attempt_count
next_retry_at
created_at
updated_at
```

### 13.5 `platform.integration_attempts`

```text
id
request_id
attempt_number
status
http_status
provider_code
latency_ms
error_message
started_at
finished_at
```

## 14. Eventos

### 14.1 Eventos publicados

```text
integration.request.created
integration.request.sent
integration.request.accepted
integration.request.failed
integration.request.retry_scheduled
integration.request.manual_action_required
integration.webhook.received
integration.webhook.normalized
integration.webhook.failed
integration.connection.disabled
integration.credentials.expiring
```

### 14.2 Eventos consumidos

```text
invoice.issue_requested
invoice.cancel_requested
payment.charge_requested
payment.settlement_requested
message.send_requested
marketplace.sync_requested
customer.sync_requested
product.sync_requested
stock.sync_requested
```

## 15. Integracoes fiscais

### 15.1 SEFAZ e provedores fiscais

O Fiscal Engine solicita emissao/cancelamento/consulta.

O Integration Service executa comunicacao tecnica.

O Tax Service calcula e valida tributacao antes.

Fluxo:

```text
Fiscal Engine
↓
Tax Service valida
↓
BPO coordena
↓
Integration Service envia
↓
Provider/SEFAZ responde
↓
Fiscal Engine atualiza lifecycle fiscal
```

### 15.2 Responsabilidades

Integration Service cuida de:

- Certificado.
- Endpoint.
- SOAP/REST quando aplicavel.
- Timeout.
- Protocolo.
- Payload tecnico.
- Resposta bruta.
- Retentativa.

Fiscal Engine cuida de:

- Estado fiscal.
- Documento.
- Rejeicao.
- Cancelamento.
- Carta de correcao.
- Compliance.

## 16. Integracoes financeiras

### 16.1 Bancos e pagamentos

O Integration Service deve apoiar:

- PIX.
- Boleto.
- Cartao.
- CNAB.
- Extrato.
- Conciliacao.
- Baixa.
- Retorno bancario.

### 16.2 Cuidados

Operacoes financeiras exigem:

- Idempotencia forte.
- Auditoria.
- Permission Guard.
- Reconciliacao.
- Protecao de dados bancarios.
- Retentativa cuidadosa.

## 17. Comunicacao

### 17.1 WhatsApp, e-mail e Chatwoot

Communication Service define:

- Mensagem.
- Template.
- Destinatario.
- Canal.
- Preferencia do cliente.
- Evento de negocio.

Integration Service executa:

- Chamada externa.
- Credencial.
- Webhook de status.
- Retry.
- Erro tecnico.

### 17.2 Limite

Integration Service nao decide o conteudo da mensagem.

Ele so transporta pelo adapter.

## 18. Marketplaces e e-commerce

### 18.1 Casos

- Importar pedido.
- Exportar produto.
- Atualizar estoque.
- Atualizar preco.
- Receber cancelamento.
- Enviar status de faturamento.

### 18.2 Normalizacao

Pedido externo deve virar contrato interno antes de chegar ao dominio.

Exemplo:

```text
marketplace.order.created
↓
Integration normaliza
↓
BPO inicia processo de venda
```

## 19. Permissoes

### 19.1 Permissoes recomendadas

```text
integration.view
integration.manage_connection
integration.update_credentials
integration.execute
integration.retry
integration.reprocess
integration.view_payload
integration.view_sensitive_payload
integration.disable_connection
integration.export_logs
```

### 19.2 Dados sensiveis

Nem todo usuario deve ver:

- Payload bruto.
- Tokens.
- Certificados.
- Dados bancarios.
- Respostas fiscais completas.
- Headers HTTP.
- Assinaturas de webhook.

## 20. Auditoria

### 20.1 Auditar

- Alteracao de credencial.
- Criacao de conexao.
- Desativacao de integracao.
- Reprocessamento manual.
- Retry manual.
- Consulta de payload sensivel.
- Falha fiscal relevante.
- Operacao financeira externa.
- Webhook rejeitado.

### 20.2 Campos

```text
id
user_id
action
provider
operation
resource_type
resource_id
connection_id
request_id
attempt_id
decision_id
created_at
metadata
```

## 21. Observabilidade

### 21.1 Metricas

```text
integration_request_latency_ms
integration_success_count
integration_failure_count
integration_retry_count
integration_manual_action_required_count
integration_webhook_received_count
integration_webhook_invalid_signature_count
integration_provider_availability
integration_queue_size
integration_reprocess_count
```

### 21.2 Alertas

Alertar quando:

- Provedor indisponivel.
- Certificado proximo do vencimento.
- Credencial invalida.
- Fila de integracao crescendo.
- Webhook com assinatura invalida.
- Falhas fiscais aumentam.
- Falhas financeiras aumentam.
- Endpoint externo retorna 429 com frequencia.

## 22. Segurança

### 22.1 Protecoes

- Validacao de assinatura de webhook.
- Rate limit por provider.
- Mascara de payload sensivel.
- Criptografia de credenciais.
- Rotacao de secrets.
- Controle de acesso a payload bruto.
- Idempotencia.
- Timeout.
- Circuit breaker por provider.

### 22.2 Circuit breaker

Quando um provider falhar de forma repetida, o Integration Service pode abrir circuito.

Enquanto aberto:

- Novas requisicoes ficam em fila ou sao bloqueadas.
- Usuario ve status de indisponibilidade.
- Jobs nao fazem retry agressivo.
- Alerta operacional e disparado.

## 23. Performance

### 23.1 Metas iniciais

| Fluxo | Meta |
|---|---:|
| Registrar request de integracao | ate 100ms p95 |
| Consulta simples externa | ate 2000ms p95 |
| Enfileirar operacao assincrona | ate 150ms p95 |
| Processar webhook recebido | ack ate 500ms |
| Normalizar webhook | ate 2000ms p95 |
| Reprocessamento em lote | assincrono |

### 23.2 Assincrono por padrao

Operacoes lentas ou instaveis devem ser assincronas.

Exemplos:

- Emissao fiscal.
- Sincronizacao de marketplace.
- Envio em massa.
- Importacao de arquivo.
- Conciliacao bancaria.

## 24. IA e MCP

### 24.1 IA pode consultar status

AI Service pode usar tools para:

- Consultar status de integracao.
- Explicar falha.
- Sugerir reprocessamento.
- Identificar provider instavel.
- Resumir erro de webhook.

### 24.2 IA nao deve executar integracao sensivel sem confirmacao

Exemplos que exigem controle:

- Reenviar NF-e.
- Cancelar documento.
- Reprocessar baixa financeira.
- Atualizar estoque em marketplace.
- Enviar mensagem para cliente.

### 24.3 Tools candidatas

```text
integration_get_status
integration_explain_failure
integration_list_failed_requests
integration_retry_request
integration_reprocess_webhook
integration_check_provider_health
```

## 25. Riscos

| Risco | Mitigacao |
|---|---|
| Dominio chamar provider direto | Contrato arquitetural proibindo acesso direto |
| Duplicar NF-e/pagamento/mensagem | Idempotencia obrigatoria |
| Falha externa travar processo | Fila, retry e status operacional |
| Webhook falso | Validacao de assinatura |
| Payload sensivel vazado | Mascara, permissao e auditoria |
| Troca de fornecedor cara | Adapter e contrato interno estavel |
| Retry piorar indisponibilidade | Backoff e circuit breaker |
| Usuario nao entender erro tecnico | Erro normalizado e explicacao |

## 26. Fora de escopo nesta versao

Nao sera definido agora:

- Provedor final de WhatsApp.
- Provedor fiscal definitivo.
- Banco/gateway definitivo.
- Implementacao completa de CNAB.
- Marketplace especifico.
- Vault definitivo.
- API publica externa completa.
- Portal de desenvolvedores.

Esses temas podem virar Specs especificos quando a decisao de fornecedor for tomada.

## 27. Criterios de aceite

Este Spec sera considerado implementado quando:

- Existir registro central de providers e connections.
- Operacoes externas usarem adapters.
- Request externa gerar log e status.
- Idempotencia for obrigatoria para operacoes sensiveis.
- Retry e manual retry forem suportados.
- Webhook recebido validar assinatura e gerar evento interno.
- Payload sensivel for protegido.
- BPO e dominios nao chamarem providers diretamente.
- Fiscal Engine usar Integration Service para SEFAZ/provedor fiscal.
- Communication Service usar Integration Service para envio externo.
- Operacoes financeiras externas forem auditadas.
- Metricas basicas e alertas existirem.

## 28. Proximos passos

1. Definir schema Prisma/PostgreSQL das tabelas de Integration.
2. Criar contrato OpenAPI de request, status, retry e webhook.
3. Definir primeiro adapter fiscal.
4. Definir primeiro adapter de e-mail.
5. Definir politica de idempotencia por tipo de operacao.
6. Definir mascaramento de payload sensivel.
7. Criar Spec complementar de `files-storage.md`.
