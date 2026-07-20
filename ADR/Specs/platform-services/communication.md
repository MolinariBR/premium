# Spec — Communication Service

Versao: 1.0  
Status: proposta operacional  
Data: 20/07/2026  
Base arquitetural: ADR-007, ADR-019B, ADR-019C, ADR-020, Stack.md, Specs/platform-services/permission-security.md, Specs/platform-services/integration.md, Specs/platform-services/files-storage.md

## 1. Objetivo

Definir o Communication Service do Premium Lub ERP.

Este Platform Service e responsavel por mensagens, templates, canais, destinatarios, preferencias, envio transacional, recibos enviados, conversas de atendimento, historico de comunicacao e status de entrega.

Ele atende:

- WhatsApp.
- E-mail.
- SMS, se necessario.
- Chat.
- Chatwoot.
- Entrega externa de notificacoes quando solicitada pelo Notification Service.
- Recibos.
- Orcamentos.
- Avisos de NF-e.
- Cobrancas.
- Pos-venda.
- Campanhas.
- Alertas operacionais.

## 2. Limite de responsabilidade

Communication Service decide mensagem, canal e estado da comunicacao.

Integration Service executa comunicacao tecnica com provedores externos.

| Responsabilidade | Dono |
|---|---|
| Conteudo da mensagem, template, destinatario, canal e preferencia | Communication Service |
| Chamada externa, credencial, webhook, retry tecnico e erro de provedor | Integration Service |
| Processo de negocio que dispara comunicacao | Dominio / BPO |
| Permissao para enviar, ver ou exportar comunicacao | Permission & Security |
| Auditoria de acoes sensiveis | Audit Service |
| Arquivos anexados, recibos, PDFs e comprovantes | File Service |
| Geracao de PDF/recibo/orcamento/DANFE | Reporting & Print |
| Busca em mensagens e conversas | Search Service |
| IA para sugerir texto ou resumir conversa | AI Service |

## 3. Problema

Sem uma camada de comunicacao, cada modulo tende a implementar seu proprio envio de WhatsApp, e-mail, recibo ou mensagem externa.

Isso gera:

- templates duplicados;
- mensagens inconsistentes;
- envio sem rastreabilidade;
- retry duplicado;
- preferencias do cliente ignoradas;
- opt-out desrespeitado;
- comprovantes perdidos;
- falta de historico por cliente/venda/ticket;
- dificuldade para trocar provedor;
- IA sem contexto de conversa;
- dominios chamando WhatsApp ou e-mail diretamente.

Communication Service deve centralizar a logica de comunicacao sem acoplar o ERP a um provedor especifico.

## 4. Decisao

O Premium Lub ERP deve implementar Communication Service como Platform Service transversal.

Fluxo conceitual:

```text
Dominio ou BPO solicita comunicacao
↓
Communication valida canal, template, destinatario e permissao
↓
Communication renderiza ou prepara conteudo
↓
File/Reporting anexam documentos quando necessario
↓
Integration Service executa envio externo
↓
Webhook externo retorna status
↓
Communication atualiza lifecycle da mensagem
↓
Eventos alimentam CRM, Suporte, Marketing, Auditoria, Search e IA
```

Dominios nao devem chamar provedores externos diretamente para enviar mensagens.

## 5. Principios

### 5.1 Mensagem tem ciclo de vida

Mensagem nao e apenas texto enviado.

Ela precisa ter:

- origem;
- destinatario;
- canal;
- template;
- status;
- tentativa;
- erro;
- comprovante;
- vinculacao ao processo;
- auditoria.

### 5.2 Canal respeita preferencia e permissao

Antes de enviar, o sistema deve considerar:

- preferencia do cliente/usuario;
- opt-in;
- opt-out;
- canal permitido;
- horario permitido;
- escopo organizacional;
- sensibilidade do conteudo;
- custo do canal.

### 5.3 Template precisa ser versionado

Template deve ter versao, dono, status e variaveis esperadas.

Mensagem enviada deve preservar snapshot do conteudo gerado.

### 5.4 Communication nao e Integration

Communication define o que enviar e para quem.

Integration transporta pelo provedor.

### 5.5 Communication nao e Marketing

Marketing cria campanha e audiencia.

Communication executa mensagens de campanha quando autorizado.

### 5.6 Communication nao e Suporte

Suporte controla ticket, fila e SLA.

Communication registra mensagens e conversas.

### 5.7 IA pode sugerir, mas usuario decide

IA pode preparar resposta, resumo ou texto.

Envio sensivel deve ser autorizado por usuario ou regra formal.

## 6. Capacidades

### 6.1 Mensagens transacionais

Deve permitir enviar:

- recibo;
- orcamento;
- NF-e/DANFE;
- cobranca;
- comprovante;
- status de pedido;
- status de entrega;
- aviso de atraso;
- pos-venda;
- aprovacao pendente;
- alerta interno;
- redefinicao de senha quando aplicavel.

### 6.2 Templates

Deve permitir:

- criar template;
- editar template;
- versionar;
- aprovar;
- publicar;
- arquivar;
- definir variaveis;
- definir canal;
- definir idioma;
- definir escopo;
- testar renderizacao;
- validar dados obrigatorios.

### 6.3 Canais

Deve suportar:

- WhatsApp;
- e-mail;
- SMS se necessario;
- chat interno;
- Chatwoot;
- notificacao in-app;
- webhook interno;
- push mobile futuro.

### 6.4 Preferencias

Deve permitir:

- canal preferido;
- horario preferido;
- opt-in;
- opt-out;
- bloqueio por canal;
- preferencia por tipo de mensagem;
- consentimento quando aplicavel;
- fallback de canal.

### 6.5 Conversas

Deve permitir:

- agrupar mensagens por conversa;
- vincular cliente;
- vincular ticket;
- vincular venda;
- vincular nota;
- vincular usuario interno;
- registrar mensagens recebidas;
- registrar mensagens enviadas;
- preservar canal;
- preservar origem.

### 6.6 Anexos

Deve permitir anexar:

- recibo;
- orcamento;
- DANFE;
- XML quando permitido;
- comprovante;
- foto;
- laudo;
- relatorio;
- boleto;
- contrato.

Arquivo pertence ao File Service.

### 6.7 Envio em lote

Deve permitir:

- envio transacional em lote;
- envio de campanha por Marketing;
- rate limit;
- janela de envio;
- controle de falha;
- retry;
- cancelamento antes do envio;
- relatorio de entrega.

### 6.8 Acionamentos a partir de notificacoes

Deve permitir:

- receber solicitacao do Notification Service;
- preparar mensagem externa relacionada ao alerta;
- renderizar template;
- respeitar canal preferido;
- enviar para destinatario autorizado;
- registrar status de entrega;
- vincular mensagem ao processo de origem.

## 7. Entidades principais

### 7.1 Entidades do servico

```text
communication_message
communication_conversation
communication_channel
communication_template
communication_template_version
communication_recipient
communication_preference
communication_consent
communication_delivery_attempt
communication_delivery_status
communication_attachment
communication_batch
communication_render_snapshot
communication_webhook_event
```

### 7.2 Entidades reutilizadas

| Entidade | Origem |
|---|---|
| Cliente/parceiro | CRM |
| Usuario/funcionario | Identity / Pessoas+ |
| Venda/orcamento | Comercial |
| NF-e/DANFE | Fiscal / Reporting |
| Recibo/boleto/comprovante | Financeiro / Reporting / File |
| Ticket | Suporte |
| Campanha/audiencia | Marketing |
| Entrega/rota | Logistica |
| Arquivo | File Service |
| Adapter externo | Integration Service |

## 8. Lifecycles

### 8.1 Mensagem

```text
draft
↓
ready
↓
queued
↓
sending
↓
sent
↓
delivered
```

Estados alternativos:

```text
failed
cancelled
blocked_by_permission
blocked_by_preference
blocked_by_template
expired
read
responded
```

### 8.2 Template

```text
draft
↓
review
↓
approved
↓
published
```

Estados alternativos:

```text
rejected
deprecated
archived
provider_pending
provider_rejected
```

### 8.3 Conversa

```text
open
↓
active
↓
closed
```

Estados alternativos:

```text
waiting_response
transferred_to_support
archived
spam
blocked
```

### 8.4 Notificacao interna

```text
created
↓
delivered
↓
read
```

Estados alternativos:

```text
dismissed
expired
actioned
```

## 9. Processos principais

### 9.1 Enviar recibo de venda

1. Comercial/Financeiro solicita envio.
2. Reporting gera recibo quando necessario.
3. File Service disponibiliza arquivo.
4. Communication seleciona template e canal.
5. Permission valida envio.
6. Integration envia pelo provedor.
7. Communication registra status.
8. CRM recebe evento de interacao.

### 9.2 Enviar NF-e/DANFE

1. Fiscal autoriza documento.
2. Reporting gera DANFE.
3. File Service armazena XML/DANFE.
4. Communication prepara mensagem.
5. Preferencia do cliente e validada.
6. Integration envia.
7. Status de entrega e registrado.

### 9.3 Enviar campanha

1. Marketing cria campanha.
2. Audiencia e validada.
3. Communication cria lote.
4. Preferencias e opt-out sao aplicados.
5. Integration executa envios.
6. Status alimenta Marketing e CRM.

### 9.4 Receber mensagem do WhatsApp/Chat

1. Integration recebe webhook.
2. Communication normaliza mensagem.
3. Conversa e criada ou atualizada.
4. CRM tenta vincular cliente.
5. Suporte pode criar ticket quando aplicavel.
6. Search indexa conversa autorizada.

### 9.5 Notificar aprovador

1. BPO/Approval solicita notificacao.
2. Communication identifica destinatario.
3. Notificacao interna e criada.
4. Canal externo pode ser usado se configurado.
5. Usuario aciona processo de aprovacao.

## 10. APIs conceituais

```http
GET /communication/messages
POST /communication/messages
GET /communication/messages/{message_id}
POST /communication/messages/{message_id}/send
POST /communication/messages/{message_id}/cancel
GET /communication/conversations
GET /communication/conversations/{conversation_id}
POST /communication/conversations/{conversation_id}/messages
GET /communication/templates
POST /communication/templates
GET /communication/templates/{template_id}
PATCH /communication/templates/{template_id}
POST /communication/templates/{template_id}/publish
POST /communication/templates/{template_id}/render
GET /communication/preferences/{recipient_id}
PATCH /communication/preferences/{recipient_id}
POST /communication/batches
POST /communication/batches/{batch_id}/send
GET /communication/notifications
POST /communication/notifications/{notification_id}/read
POST /communication/webhooks/provider-status
```

## 11. Eventos

### 11.1 Eventos publicados

```text
communication.message_created
communication.message_queued
communication.message_sent
communication.message_delivered
communication.message_failed
communication.message_read
communication.message_received
communication.conversation_created
communication.conversation_updated
communication.template_created
communication.template_published
communication.preference_updated
communication.batch_created
communication.batch_sent
communication.notification_created
communication.notification_read
```

### 11.2 Eventos consumidos

```text
commercial.sale_closed
commercial.quote_created
financial.title_overdue
financial.payment_settled
fiscal.document_authorized
logistics.delivery_failed
logistics.delivery_completed
crm.customer_repurchase_signal_created
marketing.campaign_activated
support.ticket_created
support.ticket_resolved
people.commission_approved
approval.request_created
file.available
integration.webhook_received
```

## 12. Permissoes

Permissoes minimas:

- `communication.message.view`
- `communication.message.create`
- `communication.message.send`
- `communication.message.cancel`
- `communication.conversation.view`
- `communication.conversation.reply`
- `communication.template.view`
- `communication.template.create`
- `communication.template.update`
- `communication.template.approve`
- `communication.template.publish`
- `communication.preference.view`
- `communication.preference.update`
- `communication.batch.view`
- `communication.batch.create`
- `communication.batch.send`
- `communication.notification.view`
- `communication.export`

Permissoes sensiveis:

- enviar mensagem em massa;
- enviar documento fiscal;
- enviar cobranca;
- ver conversa de outro vendedor/equipe;
- publicar template;
- alterar preferencia de cliente;
- exportar conversas;
- reenviar mensagem falha;
- enviar mensagem via IA.

## 13. Inteligencia artificial

O AI Service pode usar Communication para sugerir, resumir e preparar mensagens.

Perguntas/acoes esperadas:

- "Resuma esta conversa."
- "Prepare uma resposta para este cliente."
- "Explique por que a mensagem falhou."
- "Qual canal devo usar para este cliente?"
- "Crie uma mensagem de recompra."
- "Envie o recibo para o cliente."
- "Quais mensagens de cobranca falharam?"

Tools candidatas:

```text
communication_get_conversation
communication_summarize_conversation
communication_suggest_reply
communication_render_template
communication_get_recipient_preferences
communication_prepare_message
communication_send_message
communication_get_delivery_status
communication_list_failed_messages
```

Resposta ruim:

```text
A mensagem pode ser enviada por um canal adequado.
```

Resposta melhor:

```text
O cliente prefere WhatsApp e respondeu por esse canal nas ultimas duas interacoes. Posso preparar o recibo com o template de venda finalizada e anexar o PDF gerado pelo Reporting.
```

## 14. Indicadores

Indicadores minimos:

- mensagens enviadas;
- mensagens entregues;
- mensagens lidas;
- mensagens falhas;
- taxa de entrega;
- taxa de leitura;
- tempo medio de entrega;
- conversas abertas;
- mensagens externas originadas por notificacoes;
- templates ativos;
- falhas por canal;
- opt-out por canal;
- custo por canal quando disponivel;
- envios em lote;
- respostas recebidas.

## 15. Auditoria

Auditar:

- mensagem enviada;
- mensagem cancelada;
- reenvio;
- envio de documento fiscal;
- envio de cobranca;
- envio em massa;
- conversa acessada;
- template criado;
- template publicado;
- preferencia alterada;
- exportacao;
- envio por IA.

Dados obrigatorios:

- usuario;
- destinatario;
- canal;
- template;
- processo de origem;
- arquivo/anexo quando houver;
- status anterior;
- status novo;
- motivo quando sensivel;
- horario;
- correlation id.

## 16. Observabilidade

Metricas:

```text
communication_message_send_latency_ms
communication_delivery_latency_ms
communication_delivery_success_rate
communication_delivery_failure_count
communication_template_render_latency_ms
communication_batch_send_latency_ms
communication_webhook_processing_latency_ms
communication_provider_error_count
communication_ai_suggestion_latency_ms
```

Alertas:

- falha alta por canal;
- provedor indisponivel;
- fila de envio parada;
- webhook atrasado;
- template rejeitado pelo provedor;
- envio em massa fora do padrao;
- cobranca falhando;
- mensagem com documento sensivel bloqueada;
- envio externo originado de alerta critico falhando.

## 17. Regras de consistencia

- Mensagem externa deve ter destinatario, canal e origem.
- Template publicado deve ter versao.
- Mensagem enviada deve preservar snapshot do conteudo.
- Anexo deve existir no File Service.
- Envio externo deve passar pelo Integration Service.
- Envio em massa deve respeitar opt-out.
- Documento fiscal deve exigir permissao especifica.
- Reenvio deve ser idempotente.
- Falha tecnica deve ser normalizada para mensagem operacional.
- IA nao pode enviar sem permissao e contexto autorizado.
- Conversa deve preservar origem do canal.

## 18. UI/UX esperada

Communication aparece como capacidade dentro das telas, nao como destino principal para todo usuario.

Deve suportar:

- historico de mensagens no drawer do cliente/ticket/venda;
- status claro de envio;
- acao compacta para reenviar;
- preview de template;
- escolha de canal respeitando preferencia;
- acao para enviar mensagem externa a partir de alerta interno;
- erro compreensivel;
- icones de canal padronizados;
- textos curtos;
- permissao visual coerente com backend.

O que evitar:

- cada modulo ter seu proprio layout de mensagem;
- mostrar erro bruto de provedor;
- duplicar historico entre CRM e Suporte;
- enviar sem feedback de status;
- permitir envio em massa sem revisao;
- expor conversa sensivel fora do escopo;
- deixar template sem versao.

## 19. Criterios de aceite

Este Spec sera considerado implementado quando:

- Dominios solicitarem envio por Communication Service.
- Communication definir mensagem, template, canal, destinatario e preferencias.
- Integration executar envio externo.
- Templates forem versionados.
- Mensagens tiverem lifecycle e tentativas.
- Conversas e notificacoes forem rastreaveis.
- Preferencias e opt-out forem respeitados.
- Arquivos forem anexados via File Service.
- IA puder sugerir mensagens sem violar permissao.
- Auditoria registrar envios sensiveis.
- Search, CRM, Suporte e Marketing receberem eventos de comunicacao.

## 20. Fora de escopo nesta versao

Nao sera definido agora:

- provedor final de WhatsApp;
- provedor final de SMS;
- omnichannel completo;
- editor visual avancado de template;
- motor juridico completo de consentimento;
- chatbot autonomo;
- disparo de marketing sem Marketing Engine.

## 21. Proximos passos

1. Criar Spec do Platform Service Approval.
2. Criar Spec do Platform Service Notification, se separado de Communication.
3. Atualizar AI Service para referenciar explicitamente Communication tools.
4. Mapear notificacoes e mensagens atuais do Frontend-user contra este spec.
5. Definir templates iniciais: recibo, orcamento, NF-e, cobranca, pos-venda e aprovacao.
