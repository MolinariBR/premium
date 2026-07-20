# Spec — File & Storage Service

Versao: 0.1  
Status: Proposta tecnica inicial  
Data: 20/07/2026  
Base arquitetural: ADR-008, ADR-009, ADR-019C, ADR-020, Stack.md, Specs/platform-services/permission-security.md, Specs/platform-services/search.md, Specs/platform-services/integration.md

## 1. Objetivo

Definir o File & Storage Service do Premium Lub ERP.

Este Spec cobre duas responsabilidades conectadas:

- File Service: metadados, vinculos, permissoes, lifecycle, versoes e auditoria de arquivos.
- Storage Service: armazenamento fisico dos bytes em storage compativel com S3.

O servico deve suportar:

- XML de NF-e.
- DANFE.
- Recibos.
- Comprovantes.
- Contratos.
- Anexos de venda.
- Anexos de clientes, fornecedores e funcionarios.
- Documentos de RH.
- Imagens de produto.
- Imagens de unidades.
- Payloads brutos de integracao.
- Relatorios gerados.
- Arquivos importados.
- Arquivos de retorno bancario.

## 2. Problema

Arquivos em ERP costumam ser tratados como anexos soltos.

Isso gera:

- Arquivo sem dono claro.
- Link quebrado.
- Duplicidade de arquivos.
- Falta de permissao.
- Falta de auditoria de download.
- Dificuldade para buscar anexos.
- XML e PDF espalhados em pastas.
- Payload bruto de integracao exposto indevidamente.
- Imagens de produto sem padrao.
- Impossibilidade de versionar contrato ou documento.

O Premium Lub precisa de uma camada central para arquivos, sem misturar regra de negocio com armazenamento fisico.

## 3. Decisao

O Premium Lub ERP deve implementar File Service e Storage Service como Platform Services transversais.

Fluxo conceitual:

```text
Dominio / Plataforma / Integracao
↓
File Service cria metadado e valida permissao
↓
Storage Service grava bytes
↓
File Service vincula arquivo a entidade
↓
Evento e auditoria sao publicados
↓
Search Service indexa metadados ou conteudo permitido
```

Storage recomendado:

```text
Local/dev: MinIO
Producao: Cloudflare R2 ou AWS S3
Contrato: S3 compatible
```

## 4. Principios

### 4.1 Banco guarda metadados, storage guarda bytes

PostgreSQL nao deve armazenar arquivos grandes diretamente.

Ele deve armazenar:

- Metadados.
- Vinculos.
- Permissoes.
- Hash.
- Status.
- Versoes.
- Referencia do objeto.

### 4.2 Arquivo sempre tem dono ou vinculo

Todo arquivo deve estar ligado a:

- Documento.
- Resource.
- Transaction.
- Evento.
- Usuario.
- Produto.
- Unidade.
- Integracao.
- Relatorio.
- Processo.

Arquivo sem vinculo deve ser temporario e expirar.

### 4.3 Permissao antes de download

Download, preview, compartilhamento e exportacao devem passar por Permission Guard.

### 4.4 URL assinada, nao publica por padrao

Arquivos internos nao devem ser publicos por padrao.

Acesso deve usar URL assinada com expiracao ou stream controlado pelo backend.

### 4.5 Arquivo sensivel exige auditoria

Downloads de arquivos sensiveis devem ser auditados.

Exemplos:

- XML.
- DANFE.
- Comprovante financeiro.
- Contrato.
- Documento pessoal.
- Holerite.
- Payload bruto de integracao.

### 4.6 Conteudo de arquivo nao e instrucao para IA

Arquivos podem conter dados uteis, mas devem ser tratados como conteudo nao confiavel.

Se forem usados em IA/RAG, passam por Permission Guard, Search Service e sanitizacao.

## 5. Conceitos principais

### 5.1 File

Registro logico do arquivo.

Contem:

- Nome.
- Tipo.
- Tamanho.
- Hash.
- MIME type.
- Sensibilidade.
- Dono.
- Status.
- Storage key.

### 5.2 File Attachment

Vinculo entre arquivo e entidade.

Exemplos:

- Arquivo anexado a cliente.
- XML ligado a NF-e.
- Comprovante ligado a transacao.
- Foto ligada a produto.
- Contrato ligado a fornecedor.

### 5.3 File Version

Versao de um arquivo ou documento.

Usado para:

- Contratos.
- Documentos internos.
- Relatorios.
- Arquivos substituidos.

### 5.4 Storage Object

Objeto fisico no storage.

Exemplo:

```text
s3://premium-lub-prod/fiscal/nfe/2026/07/inv_123/xml.xml
```

### 5.5 Temporary Upload

Upload ainda nao vinculado a uma entidade definitiva.

Deve expirar.

## 6. Tipos de arquivo

### 6.1 Categorias iniciais

| Categoria | Exemplos | Sensibilidade |
|---|---|---|
| fiscal | XML, DANFE, eventos fiscais | Alta |
| financeiro | comprovante, boleto, retorno bancario | Alta |
| comercial | orcamento PDF, pedido, contrato comercial | Media |
| cadastro | documentos de cliente/fornecedor | Alta |
| rh | documentos pessoais, folha, eSocial | Critica |
| produto | fotos, fichas tecnicas, manuais | Baixa/Media |
| integracao | payload bruto, resposta externa | Alta |
| relatorio | PDF, XLSX, CSV | Variavel |
| suporte | prints, anexos de chamado | Variavel |

### 6.2 MIME types permitidos inicialmente

```text
application/pdf
application/xml
text/xml
application/json
text/csv
application/vnd.openxmlformats-officedocument.spreadsheetml.sheet
application/vnd.openxmlformats-officedocument.wordprocessingml.document
image/png
image/jpeg
image/webp
```

### 6.3 Tipos bloqueados

Bloquear por padrao:

```text
application/x-msdownload
application/x-sh
application/x-bat
application/javascript
text/html
```

Excecoes devem exigir permissao administrativa.

## 7. Upload

### 7.1 Fluxo recomendado

```text
Usuario ou servico solicita upload
↓
File Service valida permissao e categoria
↓
File Service cria registro temporario
↓
Storage Service gera URL assinada de upload
↓
Cliente envia bytes ao storage
↓
File Service confirma upload
↓
Hash e tamanho sao validados
↓
Arquivo e vinculado a entidade
↓
Evento file.uploaded e publicado
```

### 7.2 Payload de criacao de upload

```json
{
  "file_name": "danfe-000123456.pdf",
  "mime_type": "application/pdf",
  "size_bytes": 248900,
  "category": "fiscal",
  "owner": {
    "type": "invoice",
    "id": "inv_123"
  },
  "sensitivity": "high"
}
```

### 7.3 Resposta

```json
{
  "file_id": "file_123",
  "upload_url": "https://storage.example.com/signed-upload",
  "expires_at": "2026-07-20T13:30:00-03:00",
  "headers": {
    "Content-Type": "application/pdf"
  }
}
```

## 8. Download e preview

### 8.1 Fluxo

```text
Usuario solicita arquivo
↓
File Service valida permissao
↓
File Service registra auditoria se necessario
↓
Storage Service gera URL assinada ou stream
↓
Usuario acessa arquivo
```

### 8.2 Resposta

```json
{
  "file_id": "file_123",
  "download_url": "https://storage.example.com/signed-download",
  "expires_at": "2026-07-20T13:10:00-03:00",
  "audit_id": "audit_456"
}
```

### 8.3 Preview

Preview pode ser permitido para:

- PDF.
- Imagens.
- XML formatado.
- JSON formatado.
- CSV resumido.

Preview deve respeitar permissao igual ao download.

## 9. Modelo de dados sugerido

### 9.1 Tabelas principais

```text
platform.files
platform.file_versions
platform.file_attachments
platform.file_storage_objects
platform.file_access_logs
platform.file_upload_sessions
platform.file_processing_jobs
platform.file_retention_policies
```

### 9.2 `platform.files`

```text
id
code
original_name
display_name
category
mime_type
extension
size_bytes
hash_sha256
sensitivity
status
owner_type
owner_id
company_id
unit_id
department_id
created_by
created_at
updated_at
deleted_at
```

### 9.3 `platform.file_storage_objects`

```text
id
file_id
provider
bucket
object_key
region
storage_class
version_id
etag
encrypted
created_at
```

### 9.4 `platform.file_attachments`

```text
id
file_id
entity_type
entity_id
relation_type
required
created_by
created_at
```

### 9.5 `platform.file_access_logs`

```text
id
file_id
user_id
action
ip_address
user_agent
permission_decision_id
created_at
metadata
```

## 10. Storage layout

### 10.1 Padrao de chaves

```text
{environment}/{company_id}/{category}/{year}/{month}/{entity_type}/{entity_id}/{file_id}.{extension}
```

Exemplo:

```text
prod/cmp_001/fiscal/2026/07/invoice/inv_123/file_abc.xml
```

### 10.2 Buckets

Opcoes:

```text
premium-lub-dev
premium-lub-staging
premium-lub-prod
```

Ou separados por categoria se houver necessidade futura:

```text
premium-lub-prod-fiscal
premium-lub-prod-private
premium-lub-prod-public-assets
```

### 10.3 Arquivos publicos

Somente arquivos explicitamente publicos podem ter acesso publico.

Exemplos:

- Imagens publicas da loja virtual.
- Assets da landing page.

Arquivos operacionais devem ser privados.

## 11. Permissoes

### 11.1 Permissoes recomendadas

```text
file.view
file.upload
file.download
file.preview
file.delete
file.restore
file.attach
file.detach
file.version.create
file.version.view
file.view_sensitive
file.download_sensitive
file.view_raw_payload
file.manage_retention
```

### 11.2 Controle por entidade

Permissao de arquivo deve considerar:

- Permissao no arquivo.
- Permissao na entidade dona.
- Sensibilidade.
- Categoria.
- Unidade.
- Departamento.
- Usuario solicitante.

Exemplo:

Um usuario que pode ver uma venda pode nao poder baixar o comprovante financeiro ligado a ela.

## 12. Auditoria

### 12.1 Auditar

- Upload.
- Download sensivel.
- Preview sensivel.
- Exclusao.
- Restauracao.
- Mudanca de sensibilidade.
- Alteracao de vinculo.
- Acesso a payload bruto.
- Geracao de URL assinada.

### 12.2 Campos

```text
id
file_id
user_id
action
entity_type
entity_id
sensitivity
permission_decision_id
ip_address
user_agent
created_at
metadata
```

## 13. Lifecycle

### 13.1 Estados

```text
temporary
uploaded
processing
available
quarantined
rejected
archived
deleted
expired
```

### 13.2 Transicoes

```text
temporary -> uploaded
uploaded -> processing
processing -> available
processing -> quarantined
processing -> rejected
available -> archived
available -> deleted
temporary -> expired
```

### 13.3 Arquivo fiscal

Arquivo fiscal nao deve ser apagado fisicamente sem politica de retencao e permissao adequada.

## 14. Processamento

### 14.1 Jobs

Jobs possiveis:

- Gerar thumbnail.
- Extrair texto de PDF.
- Parsear XML.
- Validar JSON.
- Calcular hash.
- Escanear malware, quando ferramenta estiver disponivel.
- Indexar metadados.
- Indexar conteudo autorizado.
- Gerar embedding quando aplicavel.

### 14.2 Saidas

Processamento pode gerar:

- Metadados.
- Preview.
- Texto extraido.
- Search document.
- Embedding.
- Alerta.
- Erro.

## 15. Integracao com Search Service

### 15.1 Indexar metadados

Search Service deve indexar:

- Nome.
- Categoria.
- Entidade vinculada.
- Resumo.
- Tipo.
- Data.
- Unidade.

### 15.2 Indexar conteudo

Conteudo deve ser indexado apenas se:

- Tipo for permitido.
- Permissao permitir.
- Sensibilidade permitir.
- Politica de retencao permitir.

### 15.3 Busca e IA

Para IA/RAG:

- Search recupera arquivo permitido.
- File Service fornece conteudo permitido ou resumo.
- Prompt Builder recebe apenas dados autorizados.

## 16. Integracao com Integration Service

### 16.1 Payload bruto

Payloads brutos de integracao devem ser salvos como arquivos sensiveis.

Exemplos:

- Resposta da SEFAZ.
- Webhook bancario.
- Payload de marketplace.
- Retorno de provedor fiscal.

### 16.2 Referencia

Integration Service deve guardar `payload_ref` ou `response_ref`, nao payload grande diretamente em tabela operacional.

## 17. Integracao com Fiscal Engine

Fiscal Engine usa File Service para:

- Guardar XML.
- Guardar DANFE.
- Guardar eventos fiscais.
- Guardar carta de correcao.
- Baixar documento fiscal.
- Anexar comprovantes.

## 18. Integracao com dominios

### 18.1 Comercial

- Orcamentos PDF.
- Contratos.
- Anexos de venda.
- Comprovantes enviados pelo cliente.

### 18.2 Financeiro

- Comprovantes.
- Boletos.
- Retornos.
- Remessas.
- Extratos.

### 18.3 Estoque

- Fotos de produto.
- Comprovantes de inventario.
- Evidencias de avaria.
- Documentos de lote.

### 18.4 RH

- Documentos pessoais.
- Contratos.
- Holerites.
- eSocial.
- Atestados.

### 18.5 Suporte

- Prints.
- Logs anexados.
- Evidencias de erro.

## 19. APIs conceituais

### 19.1 Criar upload

```http
POST /platform/files/uploads
```

### 19.2 Confirmar upload

```http
POST /platform/files/uploads/{upload_id}/confirm
```

### 19.3 Baixar arquivo

```http
GET /platform/files/{file_id}/download
```

### 19.4 Preview

```http
GET /platform/files/{file_id}/preview
```

### 19.5 Anexar a entidade

```http
POST /platform/files/{file_id}/attachments
```

### 19.6 Listar anexos de entidade

```http
GET /platform/files/attachments?entity_type=invoice&entity_id=inv_123
```

### 19.7 Criar nova versao

```http
POST /platform/files/{file_id}/versions
```

### 19.8 Excluir arquivo

```http
DELETE /platform/files/{file_id}
```

## 20. Eventos

### 20.1 Eventos publicados

```text
file.upload.created
file.upload.confirmed
file.upload.failed
file.available
file.quarantined
file.rejected
file.deleted
file.archived
file.attached
file.detached
file.version.created
file.downloaded
file.previewed
file.processing.completed
file.processing.failed
```

### 20.2 Eventos consumidos

```text
invoice.issued
invoice.cancelled
integration.webhook.received
integration.request.accepted
report.generated
product.created
product.updated
employee.document_requested
transaction.settled
```

## 21. Observabilidade

### 21.1 Metricas

```text
file_upload_count
file_upload_failed_count
file_download_count
file_sensitive_download_count
file_storage_bytes_total
file_processing_queue_size
file_processing_latency_ms
file_signed_url_created_count
file_quarantined_count
file_deleted_count
```

### 21.2 Alertas

Alertar quando:

- Upload falhar muitas vezes.
- Storage indisponivel.
- Bucket sem acesso.
- Crescimento anormal de storage.
- Muitos arquivos em quarentena.
- URL assinada falhar.
- Arquivo fiscal esperado nao for gerado.

## 22. Retencao e exclusao

### 22.1 Retencao

Politicas de retencao devem considerar:

- Categoria.
- Tipo documental.
- Exigencia legal.
- Empresa.
- Sensibilidade.
- Status do processo.

### 22.2 Soft delete

Exclusao deve ser logica por padrao.

Exclusao fisica deve exigir:

- Permissao especifica.
- Politica de retencao permitindo.
- Auditoria.
- Processo administrativo.

### 22.3 Arquivos temporarios

Uploads temporarios devem expirar automaticamente.

## 23. Segurança

### 23.1 Protecoes

- URL assinada com expiracao.
- Bucket privado.
- Criptografia em repouso.
- Criptografia em transito.
- Hash SHA-256.
- Validacao de MIME type.
- Limite de tamanho.
- Bloqueio de extensoes perigosas.
- Auditoria de downloads sensiveis.
- Mascara de payload bruto.

### 23.2 Antivirus/malware

Na fase inicial, pode ser manual ou integrado posteriormente.

Arquitetura deve prever estado `quarantined`.

## 24. Performance

### 24.1 Metas iniciais

| Fluxo | Meta |
|---|---:|
| Criar URL de upload | ate 200ms p95 |
| Confirmar upload | ate 500ms p95 |
| Gerar URL de download | ate 200ms p95 |
| Listar anexos de entidade | ate 300ms p95 |
| Processar arquivo grande | assincrono |

### 24.2 Tamanho inicial

Limites sugeridos:

| Categoria | Limite inicial |
|---|---:|
| Imagem de produto | 10 MB |
| PDF | 25 MB |
| XML/JSON | 10 MB |
| Planilha | 25 MB |
| Payload bruto | 50 MB |
| Anexo de suporte | 25 MB |

## 25. IA e MCP

### 25.1 Tools candidatas

```text
file_list_attachments
file_get_metadata
file_get_preview
file_extract_text
file_search_related
file_generate_signed_url
```

### 25.2 Restrições

IA nao deve receber arquivo bruto sensivel sem necessidade.

Preferir:

- Resumo autorizado.
- Trechos relevantes.
- Facts estruturados.
- Metadados.

### 25.3 Acoes sensiveis

Gerar link de download, baixar payload bruto ou acessar documento pessoal exige permissao e auditoria.

## 26. Riscos

| Risco | Mitigacao |
|---|---|
| Link publico vazar arquivo | URL assinada e bucket privado |
| Arquivo sem dono | Vinculo obrigatorio ou expiracao |
| XML/PDF perdido | File Service como fonte de metadados |
| Storage virar regra de negocio | Regras ficam no File Service |
| IA receber documento sensivel | Permission Guard e resumo autorizado |
| Payload bruto exposto | Categoria sensivel e permissao especifica |
| Excluir arquivo fiscal indevidamente | Retencao, soft delete e auditoria |

## 27. Fora de escopo nesta versao

Nao sera definido agora:

- Provedor final entre Cloudflare R2 e AWS S3.
- Antivirus definitivo.
- OCR completo.
- CDN publica detalhada.
- Assinatura digital.
- DLP avancado.
- Retencao legal completa por tipo fiscal/RH.

## 28. Criterios de aceite

Este Spec sera considerado implementado quando:

- Arquivos forem armazenados em storage S3 compatible.
- Metadados ficarem no PostgreSQL.
- Upload usar URL assinada ou fluxo controlado.
- Download validar permissao antes de gerar acesso.
- Arquivos tiverem categoria, sensibilidade e dono/vinculo.
- XML, DANFE, recibos e comprovantes forem anexaveis.
- Payload bruto de integracao for armazenado com protecao.
- Search Service puder indexar metadados.
- IA receber apenas conteudo autorizado.
- Downloads sensiveis forem auditados.
- Arquivos temporarios expirarem.

## 29. Proximos passos

1. Definir schema Prisma/PostgreSQL das tabelas de arquivos.
2. Definir storage local com MinIO.
3. Escolher storage de producao entre Cloudflare R2 e AWS S3.
4. Criar contrato OpenAPI de upload, download, preview e attachments.
5. Definir categorias e limites iniciais por tipo de arquivo.
6. Integrar Fiscal Engine e Integration Service ao File Service.
7. Criar Spec complementar de `reporting-print.md`.
