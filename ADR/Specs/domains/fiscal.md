# Spec — Dominio Fiscal

Versao: 1.0  
Status: proposta operacional  
Base arquitetural: ADR-002, ADR-007, ADR-008, ADR-016, ADR-019B, ADR-019C, ADR-020, Stack.md, Specs/platform-services/tax.md, Specs/platform-services/integration.md

## 1. Objetivo

Definir o Dominio Fiscal do Premium Lub System, responsavel pelo ciclo fiscal de documentos, eventos, rejeicoes, conformidade e operacao fiscal diaria.

O dominio cobre NF-e, NFC-e, NFS-e, eventos fiscais, inutilizacao, cancelamento, carta de correcao, contingencia, compliance tributario e preparacao para a Reforma Tributaria.

## 2. Limite de responsabilidade

| Area | Responsabilidade |
|---|---|
| Dominio Fiscal / Fiscal Engine | Conduzir o ciclo fiscal, criar documentos fiscais, controlar status, rejeicoes, eventos, protocolos e conformidade |
| Tax Service | Calcular, validar e simular tributacao, classificacao fiscal e impacto de regras |
| Integration Service | Comunicar com SEFAZ, prefeituras, provedores fiscais e sistemas externos |
| File Service | Guardar XML, DANFE, espelhos, anexos e eventos fiscais |
| Reporting & Print | Gerar DANFE, espelho fiscal, relatorios e impressao |
| Business Process Orchestrator | Coordenar venda, compra, devolucao, transferencia e seus efeitos fiscais |
| Comercial | Origem comercial da venda, cliente, itens, desconto e condicoes comerciais |
| Financeiro | Titulos, recebimentos, baixa, conciliacao e fluxo financeiro |
| Permission/Audit | Autorizar emissao, cancelamento, download e registrar trilha de auditoria |

## 3. Problema

Em ERPs tradicionais, a operacao fiscal costuma ficar misturada com venda, financeiro, cadastro de produto, regras tributarias e integracoes externas.

Isso gera alguns problemas:

- usuario precisa conhecer detalhes fiscais antes de concluir uma operacao simples;
- rejeicoes aparecem tarde, depois que a venda ja avancou;
- regras de CFOP, CST, CSOSN, NCM e CEST ficam dispersas;
- comunicacao com SEFAZ ou prefeitura fica acoplada ao modulo de negocio;
- XML, DANFE, protocolo e eventos ficam tratados como arquivos soltos;
- fica dificil explicar por que uma nota foi rejeitada ou o que falta para emitir.

## 4. Decisao

O Dominio Fiscal sera conduzido por um Fiscal Engine. Ele nao calcula impostos diretamente e nao chama SEFAZ diretamente.

O fluxo padrao sera:

```text
Processo de negocio
↓
BPO solicita acao fiscal
↓
Fiscal Engine cria ou prepara documento
↓
Tax Service valida tributacao e classificacao
↓
Permission valida permissao sensivel
↓
Integration envia ou consulta provedor fiscal
↓
Fiscal Engine atualiza lifecycle e eventos
↓
File Service guarda XML, DANFE e eventos
↓
Reporting gera representacoes e impressao
↓
Audit, Search, Analytics e IA recebem eventos
```

## 5. Principios

- O usuario inicia um processo de negocio, nao um artefato fiscal isolado.
- Documento fiscal tem lifecycle proprio, rastreavel e auditavel.
- Calculo e validacao tributaria ficam no Tax Service.
- Comunicacao externa fica no Integration Service.
- XML, DANFE e eventos fiscais ficam no File Service.
- Toda rejeicao precisa ser explicavel em linguagem operacional.
- Toda acao sensivel precisa gerar auditoria.
- A UI deve priorizar fila de trabalho, status e resolucao de pendencias.

## 6. Capacidades

### 6.1 Fiscal Engine

- Criar documento fiscal a partir de venda, compra, devolucao ou transferencia.
- Controlar status fiscal.
- Coordenar validacao tributaria antes da emissao.
- Controlar protocolos, chave de acesso e autorizacao.
- Registrar rejeicoes e motivos.
- Reprocessar emissao quando a causa for corrigida.
- Acionar cancelamento, carta de correcao e inutilizacao.

### 6.2 Documentos fiscais

- NF-e.
- NFC-e.
- NFS-e.
- CT-e e MDF-e como capacidade futura.
- Espelho fiscal.
- XML autorizado.
- DANFE.
- Eventos fiscais vinculados.

### 6.3 Rejeicoes e contingencia

- Classificar rejeicoes por causa provavel.
- Indicar responsavel pela correcao.
- Separar erro cadastral, erro tributario, erro de integracao e erro de permissao.
- Permitir nova tentativa apos correcao.
- Registrar entrada e saida de contingencia.

### 6.4 Compliance

- Alertar documentos pendentes.
- Monitorar notas rejeitadas.
- Monitorar cancelamentos fora de prazo.
- Monitorar classificacoes fiscais incompletas.
- Apoiar calendario fiscal e mudancas da Reforma Tributaria.

## 7. Entidades conceituais

| Entidade | Descricao |
|---|---|
| `fiscal_document` | Documento fiscal principal |
| `fiscal_event` | Evento vinculado ao documento |
| `fiscal_protocol` | Protocolo de autorizacao, cancelamento ou evento |
| `fiscal_rejection` | Rejeicao recebida ou gerada em validacao |
| `fiscal_series` | Serie fiscal por unidade, tipo e ambiente |
| `fiscal_operation` | Operacao fiscal derivada de venda, compra, devolucao ou transferencia |
| `fiscal_issuer_profile` | Perfil fiscal da empresa/unidade emitente |
| `fiscal_contingency` | Registro de contingencia |
| `fiscal_compliance_alert` | Alerta fiscal operacional |
| `fiscal_document_reference` | Referencia entre documento fiscal e processo de negocio |

## 8. Lifecycles

### 8.1 Documento fiscal

```text
draft
↓
validated
↓
ready_to_issue
↓
issuing
↓
authorized
```

Estados alternativos:

```text
rejected
denied
cancel_requested
cancelled
correction_issued
contingency
archived
```

### 8.2 Evento fiscal

```text
created
↓
sent
↓
accepted
```

Estados alternativos:

```text
rejected
cancelled
```

## 9. Processos principais

### 9.1 Emitir NF-e de venda

1. Comercial fecha venda.
2. BPO solicita emissao fiscal.
3. Fiscal Engine cria documento.
4. Tax Service valida classificacao e tributacao.
5. Permission Service valida permissao de emissao.
6. Integration Service envia para o provedor fiscal.
7. Fiscal Engine registra autorizacao ou rejeicao.
8. File Service armazena XML e DANFE.
9. Reporting libera impressao e download.
10. Financeiro recebe o estado fiscal para conciliar documentos e cobranca.

### 9.2 Cancelar NF-e

1. Usuario solicita cancelamento.
2. Permission Service valida permissao sensivel.
3. Fiscal Engine valida prazo e estado atual.
4. Integration Service envia evento de cancelamento.
5. Fiscal Engine registra protocolo.
6. Audit Service registra justificativa, usuario e horario.

### 9.3 Carta de correcao

1. Usuario abre documento autorizado.
2. Solicita carta de correcao com justificativa.
3. Fiscal Engine valida se o campo pode ser corrigido.
4. Integration Service envia evento.
5. File Service guarda evento e representacao.

### 9.4 Tratar rejeicao

1. Fiscal Engine recebe rejeicao.
2. Rejeicao e classificada por causa provavel.
3. UI exibe fila de atencao fiscal.
4. Usuario corrige cadastro, tributacao ou dado operacional.
5. Fiscal Engine revalida e permite nova tentativa.

### 9.5 Importar XML de compra

1. Usuario ou automacao importa XML.
2. File Service guarda arquivo original.
3. Fiscal Engine extrai dados fiscais.
4. Tax Service valida classificacao e consistencia.
5. Compras, Estoque e Financeiro recebem eventos derivados.

## 10. UI/UX operacional

A pagina fiscal nao deve abrir exibindo uma unica nota fixa. A visao inicial deve ser uma fila/lista de notas, com filtros e leitura rapida. A visao detalhada aparece ao selecionar uma nota.

### 10.1 Colunas visiveis na tabela

- Numero.
- Serie.
- Tipo.
- Cliente ou emitente.
- Unidade.
- Data.
- Valor.
- Status.
- Chave resumida.
- Detalhes.
- Acoes.

### 10.2 Informacoes no drawer

- Dados completos do documento.
- Itens fiscais.
- CFOP, NCM, CEST, CST, CSOSN e natureza da operacao.
- Chave de acesso completa.
- Protocolo de autorizacao.
- XML.
- DANFE.
- Eventos fiscais.
- Rejeicoes.
- Historico de tentativas.
- Auditoria.
- Processo de origem.

### 10.3 Fila de atencao

A fila de atencao deve aparecer como acao compacta com `!`, abrindo drawer lateral.

Conteudos esperados:

- notas rejeitadas;
- notas pendentes de autorizacao;
- documentos aguardando correcao cadastral;
- cancelamentos proximos do limite;
- XMLs importados com divergencia;
- classificacoes fiscais incompletas.

### 10.4 Leitura fiscal

A leitura fiscal deve aparecer como acao compacta com `?`, abrindo explicacao contextual.

Conteudos esperados:

- o que significa cada status;
- causa provavel de rejeicao;
- diferenca entre erro fiscal, tributario e integracao;
- proximas acoes recomendadas.

### 10.5 Acoes rapidas

Acoes rapidas devem ser vinculadas a nota selecionada, nao um card generico total.

Exemplos:

- emitir;
- reprocessar;
- baixar XML;
- baixar DANFE;
- cancelar;
- carta de correcao;
- anexar comprovante;
- enviar ao cliente.

## 11. APIs conceituais

```http
GET /fiscal/invoices
POST /fiscal/invoices
GET /fiscal/invoices/{invoice_id}
POST /fiscal/invoices/{invoice_id}/validate
POST /fiscal/invoices/{invoice_id}/issue
POST /fiscal/invoices/{invoice_id}/cancel
POST /fiscal/invoices/{invoice_id}/correction-letter
POST /fiscal/invoices/{invoice_id}/retry
GET /fiscal/invoices/{invoice_id}/xml
GET /fiscal/invoices/{invoice_id}/danfe
GET /fiscal/invoices/{invoice_id}/events
```

## 12. Eventos

### 12.1 Eventos publicados

```text
fiscal.document.created
fiscal.document.validated
fiscal.document.issue_requested
fiscal.document.authorized
fiscal.document.rejected
fiscal.document.denied
fiscal.document.cancel_requested
fiscal.document.cancelled
fiscal.document.correction_issued
fiscal.xml.stored
fiscal.danfe.generated
fiscal.review.required
fiscal.compliance_alert.created
```

### 12.2 Eventos consumidos

```text
commercial.sale.closed
commercial.return.requested
purchase.invoice.received
inventory.transfer.completed
tax.validation.completed
tax.validation.failed
integration.request.accepted
integration.request.failed
file.available
```

## 13. Permissoes

Permissoes minimas:

- `fiscal.document.view`
- `fiscal.document.create`
- `fiscal.document.validate`
- `fiscal.document.issue`
- `fiscal.document.cancel`
- `fiscal.document.retry`
- `fiscal.document.download_xml`
- `fiscal.document.download_danfe`
- `fiscal.document.correction_letter`
- `fiscal.event.view`
- `fiscal.rule_review`
- `fiscal.export`
- `fiscal.view_sensitive`

Permissoes sensiveis devem exigir auditoria forte:

- cancelamento;
- inutilizacao;
- carta de correcao;
- reprocessamento manual;
- download em massa de XML;
- alteracao de classificacao fiscal.

## 14. Inteligencia artificial

O Copiloto Fiscal deve responder de forma contextual, usando a nota, o status, a unidade, os itens e a rejeicao atual.

Perguntas esperadas:

- "Por que esta NF-e foi rejeitada?"
- "O que falta para emitir?"
- "Quais notas estao pendentes hoje?"
- "Esse produto sem NCM bloqueia emissao?"
- "O que mudou depois da carta de correcao?"
- "Quais rejeicoes estao se repetindo por unidade?"

Tools conceituais:

```text
fiscal_get_document
fiscal_list_documents
fiscal_explain_rejection
fiscal_validate_before_issue
fiscal_list_pending
fiscal_get_events
fiscal_get_xml_summary
fiscal_get_compliance_alerts
```

## 15. Indicadores

Indicadores minimos:

- notas autorizadas;
- notas rejeitadas;
- taxa de rejeicao;
- tempo medio de autorizacao;
- documentos pendentes;
- cancelamentos;
- cartas de correcao;
- notas em contingencia;
- documentos sem XML armazenado;
- produtos com classificacao fiscal incompleta;
- rejeicoes por causa;
- compliance score fiscal.

## 16. Auditoria

Registrar:

- usuario;
- unidade;
- horario;
- documento;
- acao;
- justificativa;
- protocolo;
- resultado;
- IP/dispositivo quando aplicavel;
- diferenca entre estado anterior e novo estado.

Eventos de auditoria obrigatorios:

- emissao;
- cancelamento;
- carta de correcao;
- inutilizacao;
- download de XML;
- download de DANFE;
- reprocessamento;
- alteracao de regra ou classificacao fiscal.

## 17. Observabilidade

Metricas:

```text
fiscal_issue_latency_ms
fiscal_authorized_count
fiscal_rejected_count
fiscal_pending_count
fiscal_cancelled_count
fiscal_provider_failure_count
fiscal_xml_download_count
fiscal_retry_count
fiscal_compliance_alert_count
```

Logs devem carregar correlation id entre:

- venda ou processo de origem;
- documento fiscal;
- requisicao de integracao;
- protocolo externo;
- arquivo gerado;
- evento publicado.

## 18. Criterios de aceitacao

- Documento fiscal possui lifecycle proprio e rastreavel.
- Fiscal Engine nao calcula imposto diretamente.
- Fiscal Engine nao chama SEFAZ ou prefeitura diretamente.
- Tax Service valida antes da emissao.
- Integration Service executa comunicacao externa.
- File Service armazena XML, DANFE e eventos.
- UI exibe lista de notas antes da visao detalhada.
- Drawer fiscal mostra historico completo.
- Rejeicoes sao explicadas em linguagem operacional.
- Acoes sensiveis exigem permissao e auditoria.
- Eventos fiscais alimentam Search, Analytics e IA.

## 19. Fora de escopo

- Definicao completa de todos os regimes tributarios brasileiros.
- Escolha final do provedor fiscal.
- SPED completo.
- Contabilidade completa.
- Assinatura digital final.
- CT-e e MDF-e completos na primeira entrega.

## 20. Proximos passos

1. Criar spec de Inventario/Estoque.
2. Criar spec de Logistica.
3. Criar spec de Pessoas+.
4. Mapear a pagina atual de NF-e contra esta spec.
5. Definir dados mockados para fila fiscal, rejeicoes e lifecycle.
