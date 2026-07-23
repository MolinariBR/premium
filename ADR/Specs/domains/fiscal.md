# Spec — Domínio Fiscal

Versão: 1.0 · Status: proposta operacional
Base: ADR-002, ADR-007, ADR-008, ADR-016, ADR-019B, ADR-019C, ADR-020, Stack.md, Specs/platform-services/tax.md, Specs/platform-services/integration.md

## 1. Objetivo

Domínio Fiscal: ciclo fiscal de documentos, eventos, rejeições, conformidade e operação fiscal diária.

Cobre NF-e, NFC-e, NFS-e, eventos fiscais, inutilização, cancelamento, carta de correção, contingência, compliance tributário e preparação para a Reforma Tributária.

## 2. Limite de responsabilidade

| Área | Responsabilidade |
|---|---|
| Domínio Fiscal / **Fiscal Engine** | Conduzir o ciclo fiscal, criar documentos fiscais, controlar status, rejeições, eventos, protocolos e conformidade |
| Tax Service | Calcular, validar e simular tributação, classificação fiscal e impacto de regras |
| Integration Service | Comunicar com SEFAZ, prefeituras, provedores fiscais e sistemas externos |
| File Service | Guardar XML, DANFE, espelhos, anexos e eventos fiscais |
| Reporting & Print | Gerar DANFE, espelho fiscal, relatórios e impressão |
| BPO | Coordenar venda, compra, devolução, transferência e seus efeitos fiscais |
| Comercial | Origem comercial da venda, cliente, itens, desconto e condições comerciais |
| Financeiro | Títulos, recebimentos, baixa, conciliação e fluxo financeiro |
| Permission/Audit | Autorizar emissão, cancelamento, download e registrar trilha de auditoria |

## 3. Problema

Em ERPs tradicionais, a operação fiscal costuma se misturar com venda, financeiro, cadastro de produto, regras tributárias e integrações externas. Isso gera: usuário precisando conhecer detalhes fiscais antes de concluir operação simples, rejeições aparecendo tarde (depois que a venda já avançou), regras de CFOP/CST/CSOSN/NCM/CEST dispersas, comunicação com SEFAZ/prefeitura acoplada ao módulo de negócio, XML/DANFE/protocolo/eventos tratados como arquivos soltos, dificuldade de explicar por que uma nota foi rejeitada ou o que falta para emitir.

## 4. Decisão

Domínio Fiscal conduzido por um Fiscal Engine. **Não calcula impostos diretamente e não chama SEFAZ diretamente.**

**Fluxo padrão:** processo de negócio → BPO solicita ação fiscal → Fiscal Engine cria ou prepara documento → Tax Service valida tributação e classificação → Permission valida permissão sensível → Integration envia ou consulta provedor fiscal → Fiscal Engine atualiza lifecycle e eventos → File Service guarda XML/DANFE/eventos → Reporting gera representações e impressão → Audit, Search, Analytics e IA recebem eventos.

## 5. Princípios

- O usuário inicia um processo de negócio, não um artefato fiscal isolado.
- Documento fiscal tem lifecycle próprio, rastreável e auditável.
- Cálculo e validação tributária ficam no Tax Service; comunicação externa fica no Integration Service; XML/DANFE/eventos ficam no File Service.
- Toda rejeição precisa ser explicável em linguagem operacional.
- Toda ação sensível precisa gerar auditoria.
- A UI deve priorizar fila de trabalho, status e resolução de pendências.

## 6. Capacidades

- **Fiscal Engine** — criar documento a partir de venda/compra/devolução/transferência, controlar status fiscal, coordenar validação tributária antes da emissão, controlar protocolos/chave de acesso/autorização, registrar rejeições e motivos, reprocessar emissão quando a causa for corrigida, acionar cancelamento/carta de correção/inutilização.
- **Documentos fiscais** — NF-e, NFC-e, NFS-e, CT-e e MDF-e (capacidade futura), espelho fiscal, XML autorizado, DANFE, eventos fiscais vinculados.
- **Rejeições e contingência** — classificar por causa provável, indicar responsável pela correção, separar erro cadastral/tributário/integração/permissão, permitir nova tentativa após correção, registrar entrada/saída de contingência.
- **Compliance** — alertar documentos pendentes, monitorar notas rejeitadas e cancelamentos fora de prazo, monitorar classificações fiscais incompletas, apoiar calendário fiscal e mudanças da Reforma Tributária.

## 7. Entidades conceituais

| Entidade | Descrição |
|---|---|
| `fiscal_document` | Documento fiscal principal |
| `fiscal_event` | Evento vinculado ao documento |
| `fiscal_protocol` | Protocolo de autorização, cancelamento ou evento |
| `fiscal_rejection` | Rejeição recebida ou gerada em validação |
| `fiscal_series` | Série fiscal por unidade, tipo e ambiente |
| `fiscal_operation` | Operação fiscal derivada de venda, compra, devolução ou transferência |
| `fiscal_issuer_profile` | Perfil fiscal da empresa/unidade emitente |
| `fiscal_contingency` | Registro de contingência |
| `fiscal_compliance_alert` | Alerta fiscal operacional |
| `fiscal_document_reference` | Referência entre documento fiscal e processo de negócio |

## 8. Lifecycles

- **Documento fiscal:** `draft → validated → ready_to_issue → issuing → authorized` — alternativos: `rejected, denied, cancel_requested, cancelled, correction_issued, contingency, archived`
- **Evento fiscal:** `created → sent → accepted` — alternativos: `rejected, cancelled`

## 9. Processos principais

1. **Emitir NF-e de venda** — Comercial fecha venda → BPO solicita emissão fiscal → Fiscal Engine cria documento → Tax Service valida classificação/tributação → Permission valida permissão de emissão → Integration envia ao provedor fiscal → Fiscal Engine registra autorização ou rejeição → File Service armazena XML/DANFE → Reporting libera impressão/download → Financeiro recebe estado fiscal para conciliar documentos e cobrança.
2. **Cancelar NF-e** — usuário solicita → Permission valida permissão sensível → Fiscal Engine valida prazo e estado atual → Integration envia evento de cancelamento → Fiscal Engine registra protocolo → Audit registra justificativa/usuário/horário.
3. **Carta de correção** — usuário abre documento autorizado → solicita carta com justificativa → Fiscal Engine valida se o campo pode ser corrigido → Integration envia evento → File Service guarda evento e representação.
4. **Tratar rejeição** — Fiscal Engine recebe rejeição → classificada por causa provável → UI exibe fila de atenção fiscal → usuário corrige cadastro/tributação/dado operacional → Fiscal Engine revalida e permite nova tentativa.
5. **Importar XML de compra** — usuário/automação importa XML → File Service guarda arquivo original → Fiscal Engine extrai dados fiscais → Tax Service valida classificação/consistência → Compras, Estoque e Financeiro recebem eventos derivados.

## 10. UI/UX operacional

A página fiscal não deve abrir exibindo uma única nota fixa. A visão inicial é uma fila/lista de notas, com filtros e leitura rápida; a visão detalhada aparece ao selecionar uma nota.

**Colunas na tabela:** número, série, tipo, cliente ou emitente, unidade, data, valor, status, chave resumida, detalhes, ações.

**No drawer:** dados completos do documento, itens fiscais, CFOP/NCM/CEST/CST/CSOSN e natureza da operação, chave de acesso completa, protocolo de autorização, XML, DANFE, eventos fiscais, rejeições, histórico de tentativas, auditoria, processo de origem.

**Fila de atenção** (`!`, drawer lateral): notas rejeitadas, notas pendentes de autorização, documentos aguardando correção cadastral, cancelamentos próximos do limite, XMLs importados com divergência, classificações fiscais incompletas.

**Leitura fiscal** (`?`, explicação contextual): o que significa cada status, causa provável de rejeição, diferença entre erro fiscal/tributário/integração, próximas ações recomendadas.

**Ações rápidas** (vinculadas à nota selecionada, não card genérico): emitir, reprocessar, baixar XML, baixar DANFE, cancelar, carta de correção, anexar comprovante, enviar ao cliente.

## 11. APIs conceituais

```http
GET  /fiscal/invoices
POST /fiscal/invoices
GET  /fiscal/invoices/{invoice_id}
POST /fiscal/invoices/{invoice_id}/validate
POST /fiscal/invoices/{invoice_id}/issue
POST /fiscal/invoices/{invoice_id}/cancel
POST /fiscal/invoices/{invoice_id}/correction-letter
POST /fiscal/invoices/{invoice_id}/retry
GET  /fiscal/invoices/{invoice_id}/xml
GET  /fiscal/invoices/{invoice_id}/danfe
GET  /fiscal/invoices/{invoice_id}/events
```

## 12. Eventos

**Publicados:** `fiscal.document.created/validated/issue_requested/authorized/rejected/denied/cancel_requested/cancelled/correction_issued, fiscal.xml.stored, fiscal.danfe.generated, fiscal.review.required, fiscal.compliance_alert.created`

**Consumidos:** `commercial.sale.closed, commercial.return.requested, purchase.invoice.received, inventory.transfer.completed, tax.validation.completed/failed, integration.request.accepted/failed, file.available`

## 13. Permissões

**Mínimas:** `fiscal.document.view/create/validate/issue/cancel/retry/download_xml/download_danfe/correction_letter, fiscal.event.view, fiscal.rule_review, fiscal.export, fiscal.view_sensitive`

**Exigem auditoria forte:** cancelamento, inutilização, carta de correção, reprocessamento manual, download em massa de XML, alteração de classificação fiscal.

## 14. Inteligência artificial

Copiloto Fiscal deve responder de forma contextual, usando a nota, o status, a unidade, os itens e a rejeição atual.

**Perguntas esperadas:** "Por que esta NF-e foi rejeitada?", "O que falta para emitir?", "Quais notas estão pendentes hoje?", "Esse produto sem NCM bloqueia emissão?", "O que mudou depois da carta de correção?", "Quais rejeições estão se repetindo por unidade?"

**Tools conceituais:** `fiscal_get_document, fiscal_list_documents, fiscal_explain_rejection, fiscal_validate_before_issue, fiscal_list_pending, fiscal_get_events, fiscal_get_xml_summary, fiscal_get_compliance_alerts`

## 15. Indicadores

Notas autorizadas, notas rejeitadas, taxa de rejeição, tempo médio de autorização, documentos pendentes, cancelamentos, cartas de correção, notas em contingência, documentos sem XML armazenado, produtos com classificação fiscal incompleta, rejeições por causa, compliance score fiscal.

## 16. Auditoria

**Registrar:** usuário, unidade, horário, documento, ação, justificativa, protocolo, resultado, IP/dispositivo quando aplicável, diferença entre estado anterior e novo estado.

**Eventos obrigatórios:** emissão, cancelamento, carta de correção, inutilização, download de XML, download de DANFE, reprocessamento, alteração de regra ou classificação fiscal.

## 17. Observabilidade

**Métricas:** `fiscal_issue_latency_ms, fiscal_authorized_count, fiscal_rejected_count, fiscal_pending_count, fiscal_cancelled_count, fiscal_provider_failure_count, fiscal_xml_download_count, fiscal_retry_count, fiscal_compliance_alert_count`

**Logs** devem carregar correlation id entre: venda/processo de origem, documento fiscal, requisição de integração, protocolo externo, arquivo gerado, evento publicado.

## 18. Critérios de aceitação

- Documento fiscal possui lifecycle próprio e rastreável; Fiscal Engine não calcula imposto nem chama SEFAZ/prefeitura diretamente.
- Tax Service valida antes da emissão; Integration Service executa comunicação externa; File Service armazena XML, DANFE e eventos.
- UI exibe lista de notas antes da visão detalhada; drawer fiscal mostra histórico completo.
- Rejeições são explicadas em linguagem operacional; ações sensíveis exigem permissão e auditoria.
- Eventos fiscais alimentam Search, Analytics e IA.

## 19. Fora de escopo

Definição completa de todos os regimes tributários brasileiros, escolha final do provedor fiscal, SPED completo, contabilidade completa, assinatura digital final, CT-e e MDF-e completos na primeira entrega.

## 20. Próximos passos

1. Criar spec de Inventário/Estoque.
2. Criar spec de Logística.
3. Criar spec de Pessoas+.
4. Mapear a página atual de NF-e contra esta spec.
5. Definir dados mockados para fila fiscal, rejeições e lifecycle.