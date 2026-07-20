# Spec — Reporting & Print Service

Versao: 0.1  
Status: Proposta tecnica inicial  
Data: 20/07/2026  
Base arquitetural: ADR-008, ADR-019C, ADR-020, Stack.md, Specs/platform-services/permission-security.md, Specs/platform-services/files-storage.md, Specs/platform-services/search.md

## 1. Objetivo

Definir o Reporting & Print Service do Premium Lub ERP.

O servico e uma capacidade transversal responsavel por gerar, exportar, armazenar, imprimir e auditar saidas formais do sistema.

Ele deve atender:

- Relatorios operacionais.
- Relatorios executivos.
- PDFs de orcamento.
- Recibos.
- DANFE.
- Espelhos de NF-e.
- Extratos.
- Comprovantes.
- Listagens.
- Etiquetas.
- Romaneios.
- Separacao de estoque.
- Relatorios fiscais.
- Relatorios financeiros.
- Exportacoes CSV/XLSX.
- Impressao local ou remota.
- Relatorios assistidos por IA.

## 2. Problema

Sem um servico central de relatorios e impressao, cada modulo tende a gerar seus proprios PDFs, exports e layouts.

Isso causa:

- Layout inconsistente.
- Exportacao sem permissao.
- PDF sem auditoria.
- DANFE e recibo espalhados.
- Relatorios lentos travando tela.
- Duplicidade de template.
- Dificuldade para reemitir documento.
- Arquivos gerados sem retencao.
- Impressao sem rastreabilidade.
- IA gerando relatorio sem fonte ou escopo.

O Reporting & Print Service padroniza a camada de saida do ERP.

## 3. Decisao

O Premium Lub ERP deve implementar Reporting & Print Service como Platform Service transversal.

Fluxo conceitual:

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

## 4. Principios

### 4.1 Relatorio nao deve consultar banco operacional bruto

Relatorios devem consumir:

- Read models.
- Projections.
- APIs internas.
- Views otimizadas.
- Dados estruturados de dominio.

Evitar joins pesados em tabelas transacionais durante uso da tela.

### 4.2 Exportar e uma permissao sensivel

Ver uma tela nao significa poder exportar tudo.

Exportacao deve ter permissao propria.

### 4.3 Template e contrato

Templates devem ter versao, dono, parametros e escopo.

Um PDF gerado hoje deve poder ser reemitido ou auditado depois.

### 4.4 Geração pesada deve ser assíncrona

Relatorios grandes nao devem travar a UI.

Devem gerar job e notificar quando pronto.

### 4.5 Arquivo gerado deve ser armazenado

PDFs, XLSX, CSV e documentos formais devem ser guardados via File Service quando houver valor operacional, fiscal, financeiro ou juridico.

### 4.6 Impressao deve ser rastreavel

Quando o ERP acionar impressao, deve registrar:

- Quem imprimiu.
- O que imprimiu.
- Quando.
- Impressora.
- Resultado.
- Numero de copias.

## 5. Conceitos principais

### 5.1 Report

Definicao logica de um relatorio.

Exemplos:

- Vendas por vendedor.
- Transacoes por vencimento.
- Estoque por validade.
- Produtos sem NCM.
- Clientes sem compra.
- Margem por categoria.

### 5.2 Document Output

Saida formal ligada a um processo.

Exemplos:

- Orcamento PDF.
- Recibo.
- DANFE.
- Comprovante.
- Romaneio.
- Etiqueta.

### 5.3 Template

Modelo visual ou estrutural usado para gerar saida.

Pode gerar:

- PDF.
- HTML para preview.
- CSV.
- XLSX.
- TXT.
- ZPL/EPL para etiqueta.

### 5.4 Render Job

Job de geracao de relatorio ou documento.

Usado para:

- Relatorios grandes.
- PDF com muitas paginas.
- Exportacao pesada.
- Geração de lote.

### 5.5 Print Job

Job de impressao.

Usado para:

- Etiqueta.
- Recibo.
- Romaneio.
- DANFE.
- Separacao.

## 6. Tipos de saida

### 6.1 Formatos

| Formato | Uso |
|---|---|
| PDF | Documentos formais, recibos, orcamentos, DANFE, relatorios |
| HTML | Preview controlado |
| CSV | Exportacao simples |
| XLSX | Exportacao com multiplas abas e formatacao |
| JSON | Consumo por API ou IA |
| TXT | CNAB/remessa/retorno ou layouts especificos |
| ZPL/EPL | Etiquetas |

### 6.2 Categorias

| Categoria | Exemplos | Sensibilidade |
|---|---|---|
| fiscal | DANFE, espelho de NF-e, relatorio de rejeicoes | Alta |
| financeiro | extrato, conciliacao, transacoes, inadimplencia | Alta |
| comercial | orcamento, pedido, recibo, pipeline | Media |
| estoque | inventario, separacao, validade, etiquetas | Media |
| rh | folha, eSocial, documentos de funcionario | Critica |
| analytics | dashboard exportado, relatorio executivo | Variavel |
| suporte | historico de chamado, evidencias | Variavel |

## 7. Templates

### 7.1 Campos obrigatorios

```text
id
code
name
category
output_format
version
status
owner_service
required_permissions
parameters_schema
layout_ref
created_at
updated_at
```

### 7.2 Versionamento

Templates devem ser versionados.

Quando um documento formal for gerado, guardar:

- Template usado.
- Versao do template.
- Parametros.
- Dados de origem ou hash do snapshot.
- Arquivo final.

### 7.3 Templates iniciais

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

### 8.1 Request de relatorio

```json
{
  "template_code": "finance.transaction_report_xlsx",
  "output_format": "xlsx",
  "scope": {
    "company_id": "cmp_001",
    "unit_id": "unit_matriz"
  },
  "parameters": {
    "date_from": "2026-07-01",
    "date_to": "2026-07-20",
    "status": "pending"
  },
  "delivery": {
    "mode": "file",
    "notify_user": true
  }
}
```

### 8.2 Request de documento

```json
{
  "template_code": "sales.quote_pdf",
  "resource": {
    "type": "quote",
    "id": "quote_123"
  },
  "output_format": "pdf",
  "delivery": {
    "mode": "download"
  }
}
```

### 8.3 Request de impressao

```json
{
  "template_code": "inventory.label_zpl",
  "resource": {
    "type": "product",
    "id": "prd_0014"
  },
  "printer_id": "printer_stock_01",
  "copies": 2
}
```

## 9. Saidas

### 9.1 Job aceito

```json
{
  "job_id": "rpt_job_123",
  "status": "queued",
  "estimated_ready_at": "2026-07-20T13:05:00-03:00"
}
```

### 9.2 Arquivo gerado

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

### 9.3 Erro normalizado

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

### 10.1 Fontes permitidas

Reporting Service pode consumir:

- Read Models.
- Projections.
- APIs internas.
- Search Service.
- File Service.
- Dados de dominio via contrato.

### 10.2 Fontes evitadas

Evitar:

- Query direta em tabelas transacionais brutas.
- Query duplicada por template.
- Montagem manual no frontend.
- Dados sem escopo de permissao.

### 10.3 Snapshot

Para documentos formais, guardar snapshot ou hash dos dados usados.

Exemplos:

- Orcamento.
- Recibo.
- DANFE.
- Contrato.
- Relatorio financeiro fechado.

## 11. Permissoes

### 11.1 Permissoes recomendadas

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

### 11.2 Permissao por formato

CSV/XLSX geralmente sao mais sensiveis que visualizacao em tela, porque facilitam copia massiva.

Exportar deve exigir permissao propria.

### 11.3 Mascaramento

Quando permitido, relatorios podem mascarar:

- CPF/CNPJ.
- Telefone.
- E-mail.
- Valor financeiro.
- Dados bancarios.
- Dados de RH.

## 12. APIs conceituais

### 12.1 Gerar relatorio

```http
POST /platform/reports/generate
```

### 12.2 Consultar job

```http
GET /platform/reports/jobs/{job_id}
```

### 12.3 Baixar resultado

```http
GET /platform/reports/jobs/{job_id}/download
```

### 12.4 Listar templates

```http
GET /platform/reports/templates
```

### 12.5 Preview

```http
POST /platform/reports/preview
```

### 12.6 Imprimir

```http
POST /platform/print/jobs
```

### 12.7 Reimprimir

```http
POST /platform/print/jobs/{job_id}/reprint
```

## 13. Modelo de dados sugerido

### 13.1 Tabelas principais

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

### 13.2 `platform.report_templates`

```text
id
code
name
category
owner_service
default_format
status
required_permission
created_at
updated_at
```

### 13.3 `platform.report_template_versions`

```text
id
template_id
version
layout_ref
parameters_schema
engine
status
created_at
published_at
```

### 13.4 `platform.report_jobs`

```text
id
template_id
template_version_id
requested_by
company_id
unit_id
status
parameters
source_snapshot_hash
output_format
file_id
error_code
created_at
started_at
finished_at
```

### 13.5 `platform.print_jobs`

```text
id
printer_id
template_id
resource_type
resource_id
requested_by
copies
status
file_id
error_code
created_at
finished_at
```

## 14. Impressao

### 14.1 Impressoras

Tipos previstos:

- Impressora local configurada por unidade.
- Impressora de etiqueta.
- Impressora fiscal, se aplicavel.
- Impressao via navegador.
- Impressao via agente local futuro.

### 14.2 Print Adapter

Print Adapter deve isolar a tecnologia de impressao.

Possibilidades:

- Browser print.
- PDF download.
- Agent local.
- Fila de impressao.
- ZPL/EPL para etiqueta.

### 14.3 Reimpressao

Reimpressao deve registrar auditoria.

Em documentos fiscais, reimpressao nao deve alterar lifecycle fiscal.

## 15. Integracao com File Service

### 15.1 Resultado armazenado

Todo output persistente deve virar arquivo no File Service.

Exemplos:

- PDF de orcamento.
- Recibo.
- DANFE.
- Relatorio financeiro.
- Exportacao XLSX.

### 15.2 Categoria

Categoria do arquivo deve ser derivada do template:

- fiscal.
- financeiro.
- comercial.
- estoque.
- rh.
- analytics.

## 16. Integracao com Search Service

Search Service deve indexar:

- Nome do relatorio.
- Categoria.
- Entidade vinculada.
- Data de geracao.
- Usuario gerador.
- Resumo autorizado.

Conteudo do relatorio so deve ser indexado quando permitido.

## 17. Integracao com AI Service

### 17.1 Relatorios assistidos

AI Service pode solicitar:

- Resumo executivo.
- Explicacao de indicadores.
- Comparacao de periodos.
- Narrativa de relatorio.
- Sugestao de acoes.

### 17.2 IA nao deve burlar permissao

AI Service deve gerar relatorios apenas dentro do escopo permitido.

### 17.3 Tools candidatas

```text
report_generate
report_preview
report_get_status
report_download
report_summarize
print_execute
```

## 18. Eventos

### 18.1 Eventos publicados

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

### 18.2 Eventos consumidos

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

### 19.1 Auditar

- Geracao de relatorio sensivel.
- Download.
- Exportacao.
- Reimpressao.
- Mudanca de template.
- Agendamento.
- Relatorio gerado por IA.
- Falha de permissao.

### 19.2 Campos

```text
id
user_id
action
template_code
job_id
file_id
resource_type
resource_id
format
permission_decision_id
created_at
metadata
```

## 20. Observabilidade

### 20.1 Metricas

```text
report_generation_latency_ms
report_generation_failed_count
report_queue_size
report_export_count
report_sensitive_export_count
report_download_count
print_job_count
print_failure_count
template_render_error_count
```

### 20.2 Alertas

Alertar quando:

- Fila de relatorios crescer.
- Template falhar repetidamente.
- Exportacoes sensiveis aumentarem fora do padrao.
- Impressora ficar indisponivel.
- File Service falhar ao salvar output.

## 21. Performance

### 21.1 Metas iniciais

| Fluxo | Meta |
|---|---:|
| Preview simples | ate 1000ms p95 |
| Gerar PDF pequeno | ate 3000ms p95 |
| Gerar XLSX medio | ate 5000ms p95 |
| Relatorio grande | assincrono |
| Criar print job | ate 300ms p95 |

### 21.2 Assincrono

Relatorios acima de limite devem virar job.

Critérios:

- Muitos registros.
- Multiplas abas.
- PDF com muitas paginas.
- Consulta analitica pesada.
- Geração com IA.

## 22. Retencao

Relatorios e documentos gerados devem ter retencao por categoria:

| Categoria | Retencao inicial sugerida |
|---|---|
| Fiscal | Conforme obrigacao legal |
| Financeiro | Conforme politica financeira/legal |
| Comercial | 2 a 5 anos |
| Estoque | 1 a 3 anos |
| RH | Conforme obrigacao legal |
| Analytics | 90 dias a 1 ano, conforme sensibilidade |

## 23. Segurança

### 23.1 Protecoes

- Permission Guard antes de gerar.
- Permission Guard antes de baixar.
- Mascaramento por escopo.
- Auditoria de exportacao.
- URLs assinadas.
- Watermark em relatorios sensiveis, quando necessario.
- Limite de linhas por exportacao.
- Bloqueio de exportacao massiva sem permissao.

### 23.2 Watermark

Relatorios sensiveis podem conter:

```text
Gerado por: usuario
Data/hora
Unidade
Confidencial
ID do relatorio
```

## 24. Riscos

| Risco | Mitigacao |
|---|---|
| Exportacao vazar dados | Permissao especifica, mascaramento e auditoria |
| Relatorio travar tela | Jobs assincronos |
| Layout duplicado | Template central versionado |
| Documento formal sem rastreabilidade | Snapshot, template version e File Service |
| IA gerar relatorio fora do escopo | Permission Guard e dados autorizados |
| Impressao sem controle | Print jobs auditados |
| CSV/XLSX massivo | Limite, job e permissao elevada |

## 25. Fora de escopo nesta versao

Nao sera definido agora:

- Engine visual definitiva de templates.
- BI completo.
- Designer visual de relatorios.
- Agente local de impressao.
- Impressora fiscal especifica.
- Assinatura digital.
- SPED completo.
- DLP avancado em exports.

## 26. Criterios de aceite

Este Spec sera considerado implementado quando:

- Existir cadastro de templates versionados.
- Relatorios forem gerados por contrato central.
- Exportacao validar permissao especifica.
- Relatorios grandes forem processados assincronamente.
- Outputs persistentes forem salvos no File Service.
- Downloads sensiveis forem auditados.
- DANFE, recibo e orcamento puderem ser gerados por template.
- Print jobs forem registrados.
- Search Service puder indexar metadados permitidos.
- AI Service puder solicitar relatorio sem burlar permissao.

## 27. Proximos passos

1. Definir engine inicial de renderizacao de PDF.
2. Definir templates iniciais: orcamento, recibo, DANFE e relatorio financeiro.
3. Criar contrato OpenAPI de jobs, templates, download e print.
4. Definir limites de exportacao por perfil.
5. Integrar Reporting Service ao File Service.
6. Definir estrategia de impressao inicial via browser/PDF.
7. Criar Spec complementar de `scheduler.md`.
