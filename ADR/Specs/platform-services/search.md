# Spec — Search Service

Versao: 0.1  
Status: Proposta tecnica inicial  
Data: 20/07/2026  
Base arquitetural: ADR-019C, ADR-020, Stack.md, Specs/platform-services/permission-security.md

## 1. Objetivo

Definir o Search Service do Premium Lub ERP.

O Search Service e um Platform Service transversal responsavel por localizar informacoes em todo o ERP de forma segura, rapida, contextual e reutilizavel.

Ele deve atender:

- Busca global da topbar.
- Busca por modulo.
- Busca de produtos e servicos.
- Busca de clientes, fornecedores e funcionarios.
- Busca de notas fiscais, recibos e documentos.
- Busca de transacoes financeiras.
- Busca de estoque e enderecamento.
- Busca para Analytics.
- Busca para IA/RAG.
- Busca por ferramentas MCP.

## 2. Problema

Em um ERP grande, cada modulo tende a criar sua propria busca.

Isso gera:

- Resultados inconsistentes.
- Duplicidade de codigo.
- Falta de padrao visual.
- Falha de permissao.
- Busca lenta.
- IA recebendo contexto incompleto.
- Dificuldade para localizar documentos e eventos.
- Ranking ruim de resultados.
- Dependencia de consultas diretas ao banco operacional.

O Premium Lub precisa de uma busca unica como capacidade de plataforma, nao como recurso isolado de cada tela.

## 3. Decisao

O Premium Lub ERP deve usar um Search Service baseado em:

```text
PostgreSQL Full Text Search + pg_trgm + pgvector + Read Models + Permission Guard
```

Na fase inicial, nao sera adotado Elasticsearch, OpenSearch ou banco vetorial externo.

Essas tecnologias podem ser avaliadas futuramente se houver volume, latencia ou recursos que justifiquem a complexidade.

## 4. Principios

### 4.1 Busca deve respeitar permissao

Nenhum resultado deve ser retornado sem passar por escopo e permissao.

O Search Service deve consultar ou aplicar regras derivadas do Permission & Security Service.

### 4.2 Busca nao consulta tudo diretamente

Busca deve usar indices, read models e documentos indexados.

Ela nao deve depender de joins profundos no banco operacional a cada digitacao.

### 4.3 Busca textual e semantica sao complementares

Texto exato e importante para:

- Codigo de produto.
- Numero de nota.
- CPF/CNPJ.
- ID de transacao.
- Placa.
- SKU.
- Codigo interno.

Busca semantica e importante para:

- Perguntas naturais.
- Contexto de IA.
- Descricao de problema.
- Similaridade entre produtos.
- Historico de cliente.
- Documentos e anexos.

### 4.4 Resultados devem ser explicaveis

O sistema deve conseguir explicar por que um resultado apareceu:

- Match exato.
- Similaridade textual.
- Similaridade semantica.
- Relevancia recente.
- Entidade favorita ou frequente.
- Mesmo cliente, unidade, produto ou processo.

### 4.5 Busca deve ser auditavel quando sensivel

Nem toda busca precisa de auditoria pesada.

Mas buscas sensiveis devem registrar evento:

- Financeiro.
- Fiscal.
- Dados pessoais.
- Limite de credito.
- Salarios e RH.
- Consultas por IA.
- Exportacoes.
- Consultas por MCP.

## 5. Escopos de busca

### 5.1 Busca global

Usada na topbar.

Deve localizar rapidamente:

- Usuarios.
- Clientes.
- Fornecedores.
- Produtos.
- Servicos.
- Notas.
- Transacoes.
- Vendas.
- Orcamentos.
- Departamentos.
- Unidades.
- Relatorios.
- Dashboards.

### 5.2 Busca por modulo

Usada dentro de uma tela especifica.

Exemplos:

- Em Vendas: produtos, servicos, clientes, orcamentos e vendas.
- Em Financeiro: transacoes, notas, contas bancarias, empresas e centros de resultado.
- Em Fiscal: NF-e, XML, DANFE, eventos, rejeicoes e clientes.
- Em Estoque: produto, lote, validade, rua, rack, coluna e fornecedor.
- Em Pessoas+: funcionario, cargo, folha, eSocial e documentos.

### 5.3 Busca operacional

Busca de alto uso, normalmente com latencia baixa.

Exemplos:

- Buscar produto no PDV.
- Buscar cliente no PDV.
- Buscar localizacao no estoque.
- Buscar transacao para baixa.

### 5.4 Busca analitica

Busca em read models, indicadores e dashboards.

Exemplos:

- "margem baixa por vendedor"
- "produtos com ruptura"
- "despesas de fornecedor acima de 5 mil este mes"
- "clientes atacado sem compra ha 40 dias"

### 5.5 Busca para IA/RAG

Busca usada pelo AI Service para recuperar contexto antes de responder.

Deve obedecer:

- Permissao do usuario.
- Escopo do modulo.
- Contexto atual da tela.
- Entidades selecionadas.
- Periodo.
- Unidade.
- Nivel de risco da resposta.

## 6. Tipos de busca

### 6.1 Match exato

Prioridade maxima.

Usado para:

- ID.
- SKU.
- Codigo interno.
- CPF/CNPJ.
- Numero de nota.
- Chave NF-e.
- Numero unico.
- Placa.
- Telefone.

### 6.2 Busca parcial

Usada durante digitacao.

Tecnologias:

- `ILIKE` controlado para campos pequenos.
- `pg_trgm` para similaridade.
- Prefix search em read models.

### 6.3 Full Text Search

Usada para texto estruturado ou semiestruturado.

Tecnologias:

- `to_tsvector`.
- `plainto_tsquery`.
- `websearch_to_tsquery`.
- `unaccent`.
- ranking com `ts_rank`.

### 6.4 Busca semantica

Usada quando o texto do usuario e natural, incompleto ou conceitual.

Tecnologia:

- `pgvector`.

Exemplos:

- "cliente com risco de nao recomprar"
- "produto parecido com oleo diesel premium"
- "nota com problema de rejeicao fiscal"
- "despesas recorrentes de fornecedor"

### 6.5 Busca hibrida

Combina:

```text
score_final = match_exato + score_textual + score_semantico + score_recencia + score_contexto + score_frequencia
```

Ela deve ser o padrao para busca global e IA.

## 7. Entidades indexaveis

### 7.1 Entidades iniciais

| Entidade | Exemplo | Sensibilidade |
|---|---|---|
| user | funcionario, vendedor, gerente | Media |
| party | cliente, fornecedor, transportadora | Media |
| product | produto, SKU, marca, fornecedor | Baixa |
| service | servico, instalacao, troca | Baixa |
| sale | venda, pedido, orcamento | Media |
| invoice | NF-e, XML, DANFE, evento fiscal | Alta |
| transaction | financeiro, boleto, pix, transferencia | Alta |
| inventory | estoque, lote, validade, endereco | Media |
| department | setor, departamento | Baixa |
| unit | filial, unidade | Baixa |
| dashboard | indicadores e widgets | Media |
| document | arquivos e anexos | Variavel |

### 7.2 Campos comuns do indice

Cada item indexado deve possuir:

```text
id
entity_type
entity_id
title
subtitle
summary
search_text
metadata
company_id
unit_id
department_id
owner_id
visibility_scope
sensitivity
status
created_at
updated_at
indexed_at
```

### 7.3 Campos para busca textual

```text
search_vector
normalized_text
keywords
aliases
codes
```

### 7.4 Campos para busca semantica

```text
embedding
embedding_model
embedding_source_hash
embedded_at
```

## 8. Modelo de dados sugerido

### 8.1 Tabelas

```text
platform.search_documents
platform.search_aliases
platform.search_events
platform.search_reindex_jobs
platform.search_feedback
platform.search_saved_queries
```

### 8.2 `platform.search_documents`

```text
id
entity_type
entity_id
title
subtitle
summary
search_text
search_vector
embedding
metadata
company_id
unit_id
department_id
owner_id
visibility_scope
sensitivity
status
source_version
created_at
updated_at
indexed_at
```

### 8.3 Indices recomendados

```sql
CREATE INDEX idx_search_documents_entity
ON platform.search_documents (entity_type, entity_id);

CREATE INDEX idx_search_documents_scope
ON platform.search_documents (company_id, unit_id, department_id);

CREATE INDEX idx_search_documents_status
ON platform.search_documents (status);

CREATE INDEX idx_search_documents_vector
ON platform.search_documents
USING GIN (search_vector);

CREATE INDEX idx_search_documents_embedding
ON platform.search_documents
USING ivfflat (embedding vector_cosine_ops);
```

Observacao: indices de pgvector devem ser ajustados conforme volume, dimensao do embedding e tipo de consulta.

## 9. Indexacao

### 9.1 Fluxo de indexacao

```text
Dominio altera entidade
↓
Transacao grava fonte de verdade
↓
Outbox publica evento
↓
Search Indexer consome evento
↓
Monta documento indexavel
↓
Atualiza search_documents
↓
Gera embedding quando necessario
↓
Publica search.document.indexed
```

### 9.2 Eventos de indexacao

Eventos recomendados:

```text
search.document.index_requested
search.document.indexed
search.document.removed
search.document.embedding_requested
search.document.embedding_generated
search.document.reindex_requested
search.document.reindex_completed
search.document.reindex_failed
```

### 9.3 Indexacao sincronica e assincronica

| Tipo | Uso |
|---|---|
| Sincronica | Dados pequenos e necessarios imediatamente, como produto no PDV |
| Assincronica | Documentos, embeddings, anexos, notas, historico e read models |

### 9.4 Reindexacao

Reindexacao deve existir para:

- Mudanca de schema do indice.
- Mudanca de ranking.
- Mudanca de embedding model.
- Correcao de dados.
- Reprocessamento de entidade.
- Importacao inicial.

## 10. Permissao e seguranca

### 10.1 Pre-filter e post-filter

O Search Service deve aplicar permissao em duas etapas:

```text
Pre-filter: reduz universo consultado pelo escopo do usuario.
Post-filter: valida cada resultado sensivel antes de retornar.
```

### 10.2 Dados sensiveis

Itens com sensibilidade alta devem exigir permissao explicita.

Exemplos:

- Transacao financeira.
- Limite de credito.
- Salario.
- Dados fiscais.
- Documentos pessoais.
- Dados bancarios.
- Relatorios executivos.

### 10.3 Resultado mascarado

Quando o usuario pode saber que existe algo, mas nao pode ver detalhes, o resultado pode ser mascarado.

Exemplo:

```json
{
  "type": "transaction",
  "title": "Transacao financeira restrita",
  "subtitle": "Acesso limitado",
  "masked": true,
  "reason": "Voce nao possui permissao para ver valores financeiros desta unidade."
}
```

### 10.4 IA e busca

O AI Service deve enviar ao Search Service:

- Usuario.
- Escopo atual.
- Modulo atual.
- Widgets ou entidades selecionadas.
- Acao pretendida.
- Nivel de risco.

O Search Service deve retornar apenas contexto permitido.

## 11. API conceitual

### 11.1 Busca global

```http
GET /platform/search?q=texto&scope=global
```

### 11.2 Busca por modulo

```http
GET /platform/search/modules/{module}?q=texto
```

### 11.3 Busca por entidade

```http
GET /platform/search/entities/{entity_type}?q=texto
```

### 11.4 Busca semantica

```http
POST /platform/search/semantic
```

Payload:

```json
{
  "query": "clientes atacado com risco de churn",
  "entity_types": ["party", "sale", "dashboard"],
  "scope": {
    "company_id": "cmp_001",
    "unit_id": "unit_matriz"
  },
  "context": {
    "module": "analytics",
    "purpose": "ai_context"
  },
  "limit": 10
}
```

### 11.5 Busca hibrida

```http
POST /platform/search/hybrid
```

Payload:

```json
{
  "query": "despesas de fornecedor acima de 5 mil este mes",
  "entity_types": ["transaction", "party"],
  "filters": {
    "amount_gt": 5000,
    "period": "current_month",
    "nature": "expense"
  },
  "ranking": {
    "text_weight": 0.45,
    "semantic_weight": 0.35,
    "recency_weight": 0.1,
    "context_weight": 0.1
  }
}
```

### 11.6 Sugestoes/autocomplete

```http
GET /platform/search/suggest?q=oleo&module=sales
```

### 11.7 Feedback de resultado

```http
POST /platform/search/feedback
```

Uso:

- Usuario abriu resultado.
- Usuario ignorou resultado.
- Usuario marcou como irrelevante.
- IA usou resultado na resposta.

## 12. Formato de resultado

### 12.1 Resultado padrao

```json
{
  "id": "srch_123",
  "entity_type": "product",
  "entity_id": "prd_0014",
  "title": "Oleo Premium 5W30 Sintetico",
  "subtitle": "PRD-0014 · Mobil · Lubrificantes",
  "summary": "Disponivel na Matriz, 42 unidades em estoque.",
  "url": "/produtos-servicos/prd_0014",
  "score": 0.94,
  "match_reason": ["codigo", "nome", "mesma unidade"],
  "sensitivity": "low",
  "metadata": {
    "price": 154.56,
    "stock": 42,
    "unit": "Matriz"
  }
}
```

### 12.2 Resultado para IA

```json
{
  "entity_type": "dashboard",
  "entity_id": "widget_receita_mensal",
  "title": "Receita Mensal",
  "summary": "Receita caiu 8,4% no periodo filtrado.",
  "facts": [
    "Queda concentrada na categoria Lubrificantes.",
    "Fornecedor Mobil teve reducao de 12% na Unidade Centro.",
    "Ticket medio caiu de R$ 412 para R$ 386."
  ],
  "allowed_actions": ["explain", "compare", "predict"],
  "source": "projection.analytics.monthly_revenue"
}
```

## 13. Ranking

### 13.1 Componentes do ranking

| Componente | Descricao |
|---|---|
| exact_score | Match por codigo, ID, CPF/CNPJ, numero ou chave |
| text_score | Relevancia textual |
| semantic_score | Similaridade vetorial |
| recency_score | Atualidade do registro |
| context_score | Aderencia ao modulo/tela atual |
| permission_score | Preferencia por itens plenamente acessiveis |
| frequency_score | Uso frequente pelo usuario |
| business_score | Peso por importancia operacional |

### 13.2 Ranking por contexto

No PDV, produto e cliente devem ganhar peso maior.

No Financeiro, transacao, conta bancaria e empresa devem ganhar peso maior.

No Fiscal, nota, chave, XML, cliente e rejeicao devem ganhar peso maior.

No Analytics, dashboards, widgets, metricas e read models devem ganhar peso maior.

## 14. Busca natural estruturada

O Search Service deve permitir interpretar frases operacionais.

Exemplos:

```text
despesas de fornecedor acima de 5 mil esse mes
clientes atacado sem compra ha 40 dias
produtos com validade vencendo em 30 dias
notas rejeitadas da unidade matriz
vendas com margem abaixo de 20%
boletos vencidos do fornecedor x
```

### 14.1 Responsabilidade

A interpretacao pode ser feita por:

- Parser simples para filtros comuns.
- AI Service para frases complexas.
- Regras configuradas por modulo.

Mas o Search Service deve receber filtros estruturados sempre que possivel.

## 15. Search Service e MCP

### 15.1 Ferramentas MCP candidatas

```text
buscar_global
buscar_entidade
buscar_contexto_para_ia
buscar_documentos_relacionados
buscar_metricas_relacionadas
buscar_produtos_similares
buscar_clientes_em_risco
buscar_transacoes_por_linguagem_natural
```

### 15.2 Metadados obrigatorios da tool

Cada tool deve declarar:

```text
required_permission
entity_types
risk_level
reads_data
writes_data
audit_required
returns_sensitive_data
```

### 15.3 MCP nao acessa banco diretamente

Ferramentas MCP devem chamar APIs ou servicos internos autorizados.

O MCP nao deve furar:

- Permission Guard.
- Audit Service.
- Search Service.
- Read Models.

## 16. Search Service e IA

### 16.1 RAG controlado

Fluxo:

```text
Usuario pergunta
↓
AI Service identifica intencao e contexto
↓
Permission Guard define escopo
↓
Search Service recupera documentos permitidos
↓
Prompt Builder monta contexto
↓
LLM responde
↓
Resposta registra fontes e auditoria quando necessario
```

### 16.2 Evitar contexto excessivo

O Search Service deve retornar:

- Poucos resultados relevantes.
- Facts estruturados quando possivel.
- Fonte do dado.
- Score.
- Sensibilidade.
- Acoes permitidas.

### 16.3 Nao enviar dados proibidos ao prompt

Dados proibidos nao devem ser enviados para a LLM.

Isso e regra de arquitetura, nao apenas instrucao de prompt.

## 17. Eventos

### 17.1 Eventos publicados

```text
search.query.executed
search.result.opened
search.result.feedback_received
search.document.indexed
search.document.removed
search.embedding.generated
search.reindex.completed
search.reindex.failed
```

### 17.2 Eventos consumidos

```text
party.created
party.updated
product.created
product.updated
sale.created
sale.updated
invoice.issued
invoice.updated
transaction.created
transaction.updated
inventory.updated
document.attached
dashboard.widget.updated
```

## 18. Observabilidade

### 18.1 Metricas

```text
search_latency_ms
search_result_count
search_zero_results_count
search_permission_filtered_count
search_semantic_latency_ms
search_embedding_queue_size
search_reindex_duration_ms
search_click_through_rate
search_ai_context_usage_count
```

### 18.2 Logs

Logs devem conter:

- `query_id`
- `user_id`
- `module`
- `scope`
- `entity_types`
- `latency_ms`
- `result_count`
- `filtered_count`
- `audit_required`

### 18.3 Tracing

Toda busca relevante deve carregar:

```text
request_id
correlation_id
query_id
```

## 19. Frontend

### 19.1 Busca global

A topbar deve usar o Search Service.

Comportamento esperado:

- Digitar e manter foco sem fechar dropdown.
- Dropdown com scroll funcional.
- Agrupar resultados por tipo.
- Exibir resultado compacto.
- Permitir acao primaria.
- Evitar poluir com informacao sensivel.
- Navegar para detalhe quando aplicavel.

### 19.2 Busca em modulo

Cada modulo pode ajustar entidades e ranking.

Exemplo em Vendas:

```text
Prioridade: cliente, produto, servico, orcamento, venda.
```

Exemplo em Estoque:

```text
Prioridade: produto, lote, validade, rua, rack, coluna.
```

### 19.3 Estados visuais

Estados obrigatorios:

- Idle.
- Digitando.
- Carregando.
- Sem resultados.
- Resultado restrito.
- Erro.
- Resultado selecionado.

## 20. Performance

### 20.1 Metas iniciais

| Tipo | Meta |
|---|---:|
| Autocomplete | ate 150ms p95 |
| Busca global | ate 400ms p95 |
| Busca modulo | ate 300ms p95 |
| Busca semantica | ate 1200ms p95 |
| Busca para IA | ate 1500ms p95 |

### 20.2 Cache

Pode haver cache para:

- Sugestoes comuns.
- Resultados publicos de baixa sensibilidade.
- Permissoes efetivas.
- Embeddings.
- Consultas frequentes por modulo.

Nao cachear sem cuidado:

- Dados financeiros.
- Dados pessoais.
- Dados fiscais sensiveis.
- Respostas dependentes de permissao granular.

## 21. Riscos

| Risco | Mitigacao |
|---|---|
| Vazamento de dados entre unidades | Pre-filter por escopo e post-filter por permissao |
| Busca lenta | Read models, indices e reindexacao assincrona |
| IA receber dados demais | Limite, ranking, facts e Permission Guard |
| Resultado irrelevante | Feedback, ranking por contexto e aliases |
| Duplicidade de busca por modulo | Search Service como contrato unico |
| Custo alto de embeddings | Gerar embeddings apenas para entidades que precisam |
| Dados obsoletos no indice | Eventos, source_version e reindexacao |

## 22. Fora de escopo nesta versao

Nao sera definido agora:

- Elasticsearch.
- OpenSearch.
- Banco vetorial externo.
- UI administrativa final de ranking.
- Modelo definitivo de embeddings.
- Sincronizacao multi-regiao.
- Busca offline mobile.
- OCR completo para documentos escaneados.

Esses temas podem virar Specs proprios ou decisoes futuras.

## 23. Criterios de aceite

Este Spec sera considerado implementado quando:

- Existir indice central de busca.
- Busca global usar o Search Service.
- Busca por modulo puder limitar entidades.
- Permissao for aplicada antes do retorno.
- Busca textual funcionar para codigos, nomes, documentos e IDs.
- Busca semantica funcionar para contexto de IA.
- Busca hibrida combinar texto, vetor, contexto e recencia.
- Entidades principais forem indexadas por eventos.
- Reindexacao puder ser executada.
- MCP tools usarem Search Service sem acessar banco diretamente.
- AI Service recuperar contexto permitido pelo Search Service.
- Consultas sensiveis forem auditadas.
- Metricas basicas de busca forem coletadas.

## 24. Proximos passos

1. Definir schema Prisma/PostgreSQL de `platform.search_documents`.
2. Definir contrato OpenAPI de busca global, modulo, semantica e hibrida.
3. Mapear entidades indexaveis por dominio.
4. Definir eventos de indexacao por entidade.
5. Criar estrategia inicial de embeddings com pgvector.
6. Definir Permission Guard integrado ao Search Service.
7. Criar Spec complementar de `ai-service.md`.
8. Criar prototipo de busca natural para Financeiro e Vendas.
