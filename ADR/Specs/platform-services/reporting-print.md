# Spec — Reporting & Print Service

Versão: 0.1
Status: Proposta técnica inicial
Data: 20/07/2026
Base arquitetural: ADR-008, ADR-019C, ADR-020, Stack.md, Specs/platform-services/permission-security.md, Specs/platform-services/files-storage.md, Specs/platform-services/search.md

## 1. Objetivo

Definir o Reporting & Print Service do Lub System: capacidade transversal responsável por gerar, exportar, armazenar, imprimir e auditar saídas formais do sistema.

Atende: relatórios operacionais e executivos, PDFs de orçamento, recibos, DANFE, espelhos de NF-e, extratos, comprovantes, listagens, etiquetas, romaneios, separação de estoque, relatórios fiscais e financeiros, exportações CSV/XLSX, impressão local ou remota e relatórios assistidos por IA.

## 2. Problema

Sem um serviço central de relatórios e impressão, cada módulo tende a gerar seus próprios PDFs, exports e layouts, causando: layout inconsistente, exportação sem permissão, PDF sem auditoria, DANFE e recibo espalhados, relatórios lentos travando tela, duplicidade de template, dificuldade para reemitir documento, arquivos gerados sem retenção, impressão sem rastreabilidade e IA gerando relatório sem fonte ou escopo.

O Reporting & Print Service padroniza a camada de saída do ERP.

## 3. Decisão

Implementar Reporting & Print Service como Platform Service transversal.

```text
Aplicacao / Dominio / BPO / AI Service
↓
Reporting Service recebe request
↓
Permission Guard valida acesso e exportacao
↓
Read Models / Search / Services fornecem dados
↓
Template Engine renderiza
↓
File Service armazena arquivo gerado
↓
Print Adapter imprime quando necessario
↓
Eventos, auditoria e metricas sao registrados
```

## 4. Princípios

**4.1 Relatório não deve consultar banco operacional bruto** — relatórios consomem read models, projections, APIs internas, views otimizadas e dados estruturados de domínio, evitando joins pesados em tabelas transacionais durante uso da tela.

**4.2 Exportar é uma permissão sensível** — ver uma tela não significa poder exportar tudo; exportação tem permissão própria.

**4.3 Template é contrato** — templates têm versão, dono, parâmetros e escopo; um PDF gerado hoje deve poder ser reemitido ou auditado depois.

**4.4 Geração pesada deve ser assíncrona** — relatórios grandes não devem travar a UI; devem gerar job e notificar quando pronto.

**4.5 Arquivo gerado deve ser armazenado** — PDFs, XLSX, CSV e documentos formais são guardados via File Service quando houver valor operacional, fiscal, financeiro ou jurídico.

**4.6 Impressão deve ser rastreável** — registrar quem imprimiu, o quê, quando, em qual impressora, resultado e número de cópias.

## 5. Conceitos principais

**Report** — definição lógica de relatório (ex.: vendas por vendedor, transações por vencimento, estoque por validade, produtos sem NCM, clientes sem compra, margem por categoria).

**Document Output** — saída formal ligada a um processo (orçamento PDF, recibo, DANFE, comprovante, romaneio, etiqueta).

**Template** — modelo visual/estrutural usado para gerar saída em PDF, HTML (preview), CSV, XLSX, TXT ou ZPL/EPL (etiqueta).

**Render Job** — job de geração usado para relatórios grandes, PDFs com muitas páginas, exportação pesada ou geração em lote.

**Print Job** — job de impressão usado para etiqueta, recibo, romaneio, DANFE ou separação.

## 6. Tipos de saída

**Formatos:**

| Formato | Uso |
|---|---|
| PDF | Documentos formais, recibos, orçamentos, DANFE, relatórios |
| HTML | Preview controlado |
| CSV | Exportação simples |
| XLSX | Exportação com múltiplas abas e formatação |
| JSON | Consumo por API ou IA |
| TXT | CNAB/remessa/retorno ou layouts específicos |
| ZPL/EPL | Etiquetas |

**Categorias:**

| Categoria | Exemplos | Sensibilidade |
|---|---|---|
| fiscal | DANFE, espelho de NF-e, relatório de rejeições | Alta |
| financeiro | extrato, conciliação, transações, inadimplência | Alta |
| comercial | orçamento, pedido, recibo, pipeline | Média |
| estoque | inventário, separação, validade, etiquetas | Média |
| rh | folha, eSocial, documentos de funcionário | Crítica |
| analytics | dashboard exportado, relatório executivo | Variável |
| suporte | histórico de chamado, evidências | Variável |

## 7. Templates

Campos obrigatórios: `id, code, name, category, output_format, version, status, owner_service, required_permissions, parameters_schema, layout_ref, created_at, updated_at`

**Versionamento** — templates são versionados; ao gerar um documento formal, guardar template usado, versão, parâmetros, dados de origem (ou hash do snapshot) e arquivo final.

**Templates iniciais:**
```text
sales.quote_pdf
sales.receipt_pdf
sales.order_summary_pdf
fiscal.danfe_pdf
fiscal.invoice_mirror_pdf
finance.transaction_report_xlsx
finance.cash_flow_pdf
inventory.count_sheet_pdf
inventory.label_zpl
logistics.route_manifest_pdf
hr.employee_document_pdf
analytics.dashboard_export_pdf
```

## 8. Entradas

**Request de relatório:**
```json
{
  "template_code": "finance.transaction_report_xlsx",
  "output_format": "xlsx",
  "scope": { "company_id": "cmp_001", "unit_id": "unit_matriz" },
  "parameters": { "date_from": "2026-07-01", "date_to": "2026-07-20", "status": "pending" },
  "delivery": { "mode": "file", "notify_user": true }
}
```

**Request de documento:**
```json
{
  "template_code": "sales.quote_pdf",
  "resource": { "type": "quote", "id": "quote_123" },
  "output_format": "pdf",
  "delivery": { "mode": "download" }
}
```

**Request de impressão:**
```json
{
  "template_code": "inventory.label_zpl",
  "resource": { "type": "product", "id": "prd_0014" },
  "printer_id": "printer_stock_01",
  "copies": 2
}
```

## 9. Saídas

**Job aceito:**
```json
{
  "job_id": "rpt_job_123",
  "status": "queued",
  "estimated_ready_at": "2026-07-20T13:05:00-03:00"
}
```

**Arquivo gerado:**
```json
{
  "job_id": "rpt_job_123",
  "status": "completed",
  "file": {
    "id": "file_456",
    "name": "transacoes-2026-07.xlsx",
    "mime_type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
  },
  "download_url": "https://storage.example.com/signed-download",
  "expires_at": "2026-07-20T13:20:00-03:00"
}
```

**Erro normalizado:**
```json
{
  "status": "failed",
  "error": {
    "code": "REPORT_PERMISSION_DENIED",
    "message": "Voce nao possui permissao para exportar transacoes financeiras desta unidade."
  }
}
```

## 10. Fontes de dados

**Permitidas:** Read Models, Projections, APIs internas, Search Service, File Service, dados de domínio via contrato.

**Evitadas:** query direta em tabelas transacionais brutas, query duplicada por template, montagem manual no frontend, dados sem escopo de permissão.

**Snapshot** — para documentos formais (orçamento, recibo, DANFE, contrato, relatório financeiro fechado), guardar snapshot ou hash dos dados usados.

## 11. Permissões

```text
report.view
report.generate
report.export
report.download
report.schedule
report.manage_template
report.view_sensitive
report.export_sensitive
print.execute
print.manage_printer
print.reprint
```

CSV/XLSX geralmente são mais sensíveis que visualização em tela, por facilitarem cópia massiva — exportar exige permissão própria.

Quando permitido, relatórios podem mascarar: CPF/CNPJ, telefone, e-mail, valor financeiro, dados bancários, dados de RH.

## 12. APIs conceituais

```http
POST /platform/reports/generate
GET /platform/reports/jobs/{job_id}
GET /platform/reports/jobs/{job_id}/download
GET /platform/reports/templates
POST /platform/reports/preview
POST /platform/print/jobs
POST /platform/print/jobs/{job_id}/reprint
```

## 13. Modelo de dados sugerido

Tabelas principais:
```text
platform.report_templates
platform.report_template_versions
platform.report_jobs
platform.report_outputs
platform.report_schedules
platform.report_access_logs
platform.print_printers
platform.print_jobs
platform.print_attempts
```

`report_templates`: `id, code, name, category, owner_service, default_format, status, required_permission, created_at, updated_at`

`report_template_versions`: `id, template_id, version, layout_ref, parameters_schema, engine, status, created_at, published_at`

`report_jobs`: `id, template_id, template_version_id, requested_by, company_id, unit_id, status, parameters, source_snapshot_hash, output_format, file_id, error_code, created_at, started_at, finished_at`

`print_jobs`: `id, printer_id, template_id, resource_type, resource_id, requested_by, copies, status, file_id, error_code, created_at, finished_at`

## 14. Impressão

**Impressoras** previstas: local por unidade, de etiqueta, fiscal (se aplicável), via navegador, via agente local futuro.

**Print Adapter** isola a tecnologia de impressão: browser print, PDF download, agent local, fila de impressão, ZPL/EPL para etiqueta.

**Reimpressão** deve registrar auditoria; em documentos fiscais, não deve alterar lifecycle fiscal.

## 15. Integração com File Service

Todo output persistente (PDF de orçamento, recibo, DANFE, relatório financeiro, exportação XLSX) vira arquivo no File Service.

Categoria do arquivo é derivada do template: fiscal, financeiro, comercial, estoque, rh, analytics.

## 16. Integração com Search Service

Search Service indexa: nome do relatório, categoria, entidade vinculada, data de geração, usuário gerador e resumo autorizado. Conteúdo do relatório só é indexado quando permitido.

## 17. Integração com AI Service

AI Service pode solicitar: resumo executivo, explicação de indicadores, comparação de períodos, narrativa de relatório, sugestão de ações — sempre dentro do escopo permitido, sem burlar permissão.

Tools candidatas:
```text
report_generate
report_preview
report_get_status
report_download
report_summarize
print_execute
```

## 18. Eventos

**Publicados:**
```text
report.job.created
report.job.started
report.job.completed
report.job.failed
report.output.created
report.downloaded
report.template.published
print.job.created
print.job.completed
print.job.failed
print.job.reprinted
```

**Consumidos:**
```text
invoice.issued
sale.closed
quote.created
transaction.report_requested
inventory.count_requested
analytics.dashboard_export_requested
file.available
```

## 19. Auditoria

Auditar: geração de relatório sensível, download, exportação, reimpressão, mudança de template, agendamento, relatório gerado por IA, falha de permissão.

Campos: `id, user_id, action, template_code, job_id, file_id, resource_type, resource_id, format, permission_decision_id, created_at, metadata`.

## 20. Observabilidade

Métricas: `report_generation_latency_ms, report_generation_failed_count, report_queue_size, report_export_count, report_sensitive_export_count, report_download_count, print_job_count, print_failure_count, template_render_error_count`.

Alertar quando: fila de relatórios crescer, template falhar repetidamente, exportações sensíveis aumentarem fora do padrão, impressora ficar indisponível, File Service falhar ao salvar output.

## 21. Performance

| Fluxo | Meta |
|---|---:|
| Preview simples | até 1000ms p95 |
| Gerar PDF pequeno | até 3000ms p95 |
| Gerar XLSX médio | até 5000ms p95 |
| Relatório grande | assíncrono |
| Criar print job | até 300ms p95 |

Relatórios acima de limite viram job assíncrono: muitos registros, múltiplas abas, PDF com muitas páginas, consulta analítica pesada, geração com IA.

## 22. Retenção

| Categoria | Retenção inicial sugerida |
|---|---|
| Fiscal | Conforme obrigação legal |
| Financeiro | Conforme política financeira/legal |
| Comercial | 2 a 5 anos |
| Estoque | 1 a 3 anos |
| RH | Conforme obrigação legal |
| Analytics | 90 dias a 1 ano, conforme sensibilidade |

## 23. Segurança

**Proteções:** Permission Guard antes de gerar e antes de baixar, mascaramento por escopo, auditoria de exportação, URLs assinadas, watermark em relatórios sensíveis quando necessário, limite de linhas por exportação, bloqueio de exportação massiva sem permissão.

**Watermark** em relatórios sensíveis pode conter: gerado por (usuário), data/hora, unidade, "Confidencial", ID do relatório.

## 24. Riscos

| Risco | Mitigação |
|---|---|
| Exportação vazar dados | Permissão específica, mascaramento e auditoria |
| Relatório travar tela | Jobs assíncronos |
| Layout duplicado | Template central versionado |
| Documento formal sem rastreabilidade | Snapshot, template version e File Service |
| IA gerar relatório fora do escopo | Permission Guard e dados autorizados |
| Impressão sem controle | Print jobs auditados |
| CSV/XLSX massivo | Limite, job e permissão elevada |

## 25. Fora de escopo nesta versão

Engine visual definitiva de templates, BI completo, designer visual de relatórios, agente local de impressão, impressora fiscal específica, assinatura digital, SPED completo, DLP avançado em exports.

## 26. Critérios de aceite

- Existe cadastro de templates versionados.
- Relatórios são gerados por contrato central.
- Exportação valida permissão específica.
- Relatórios grandes são processados assincronamente.
- Outputs persistentes são salvos no File Service.
- Downloads sensíveis são auditados.
- DANFE, recibo e orçamento podem ser gerados por template.
- Print jobs são registrados.
- Search Service pode indexar metadados permitidos.
- AI Service pode solicitar relatório sem burlar permissão.

## 27. Próximos passos

1. Definir engine inicial de renderização de PDF.
2. Definir templates iniciais: orçamento, recibo, DANFE e relatório financeiro.
3. Criar contrato OpenAPI de jobs, templates, download e print.
4. Definir limites de exportação por perfil.
5. Integrar Reporting Service ao File Service.
6. Definir estratégia de impressão inicial via browser/PDF.
7. Criar Spec complementar de `scheduler.md`.