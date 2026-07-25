# Spec — Search Service

Versão: 0.1
Status: Proposta técnica inicial
Data: 20/07/2026
Base arquitetural: ADR-019C, ADR-020, Stack.md, Specs/platform-services/permission-security.md

## 1. Objetivo

Definir o Search Service do Lub System: Platform Service transversal responsável por localizar informações em todo o ERP de forma segura, rápida, contextual e reutilizável.

Atende: busca global da topbar, busca por módulo, busca de produtos e serviços, busca de clientes/fornecedores/funcionários, busca de notas fiscais/recibos/documentos, busca de transações financeiras, busca de estoque e endereçamento, busca para Analytics, busca para IA/RAG e busca por ferramentas MCP.

## 2. Problema

Em um ERP grande, cada módulo tende a criar sua própria busca, gerando: resultados inconsistentes, duplicidade de código, falta de padrão visual, falha de permissão, busca lenta, IA recebendo contexto incompleto, dificuldade para localizar documentos e eventos, ranking ruim de resultados e dependência de consultas diretas ao banco operacional.

O Premium Lub precisa de uma busca única como capacidade de plataforma, não como recurso isolado de cada tela.

## 3. Decisão

Usar um Search Service baseado em:

```text
PostgreSQL Full Text Search + pg_trgm + pgvector + Read Models + Permission Guard
```

Na fase inicial, não serão adotados Elasticsearch, OpenSearch ou banco vetorial externo — podem ser avaliados futuramente se volume, latência ou recursos justificarem a complexidade.

## 4. Princípios

**4.1 Busca deve respeitar permissão** — nenhum resultado é retornado sem passar por escopo e permissão, consultando ou aplicando regras derivadas do Permission & Security Service.

**4.2 Busca não consulta tudo diretamente** — usa índices, read models e documentos indexados, sem depender de joins profundos no banco operacional a cada digitação.

**4.3 Busca textual e semântica são complementares** — texto exato importa para código de produto, número de nota, CPF/CNPJ, ID de transação, placa, SKU, código interno; busca semântica importa para perguntas naturais, contexto de IA, descrição de problema, similaridade entre produtos, histórico de cliente e documentos/anexos.

**4.4 Resultados devem ser explicáveis** — o sistema explica por que um resultado apareceu: match exato, similaridade textual/semântica, relevância recente, entidade favorita/frequente, ou mesmo cliente/unidade/produto/processo.

**4.5 Busca deve ser auditável quando sensível** — nem toda busca precisa de auditoria pesada, mas buscas sobre financeiro, fiscal, dados pessoais, limite de crédito, salários/RH, consultas por IA, exportações e consultas por MCP devem registrar evento.

## 5. Escopos de busca

**Busca global** (topbar) — localiza usuários, clientes, fornecedores, produtos, serviços, notas, transações, vendas, orçamentos, departamentos, unidades, relatórios e dashboards.

**Busca por módulo** — ex.: em Vendas (produtos, serviços, clientes, orçamentos, vendas); em Financeiro (transações, notas, contas bancárias, empresas, centros de resultado); em Fiscal (NF-e, XML, DANFE, eventos, rejeições, clientes); em Estoque (produto, lote, validade, rua, rack, coluna, fornecedor); em Pessoas+ (funcionário, cargo, folha, eSocial, documentos).

**Busca operacional** (alto uso, baixa latência) — buscar produto/cliente no PDV, localização no estoque, transação para baixa.

**Busca analítica** — sobre read models e indicadores, ex.: "margem baixa por vendedor", "produtos com ruptura", "despesas de fornecedor acima de 5 mil este mês", "clientes atacado sem compra há 40 dias".

**Busca para IA/RAG** — usada pelo AI Service para recuperar contexto antes de responder, obedecendo permissão do usuário, escopo do módulo, contexto atual da tela, entidades selecionadas, período, unidade e nível de risco da resposta.

## 6. Tipos de busca

**Match exato** (prioridade máxima) — ID, SKU, código interno, CPF/CNPJ, número de nota, chave NF-e, número único, placa, telefone.

**Busca parcial** (durante digitação) — `ILIKE` controlado para campos pequenos, `pg_trgm` para similaridade, prefix search em read models.

**Full Text Search** (texto estruturado/semiestruturado) — `to_tsvector`, `plainto_tsquery`, `websearch_to_tsquery`, `unaccent`, ranking com `ts_rank`.

**Busca semântica** (texto natural, incompleto ou conceitual) — via `pgvector`. Ex.: "cliente com risco de não recomprar", "produto parecido com óleo diesel premium", "nota com problema de rejeição fiscal", "despesas recorrentes de fornecedor".

**Busca híbrida** — combina:
```text
score_final = match_exato + score_textual + score_semantico + score_recencia + score_contexto + score_frequencia
```
Deve ser o padrão para busca global e IA.

## 7. Entidades indexáveis

| Entidade | Exemplo | Sensibilidade |
|---|---|---|
| user | funcionário, vendedor, gerente | Média |
| party | cliente, fornecedor, transportadora | Média |
| product | produto, SKU, marca, fornecedor | Baixa |
| service | serviço, instalação, troca | Baixa |
| sale | venda, pedido, orçamento | Média |
| invoice | NF-e, XML, DANFE, evento fiscal | Alta |
| transaction | financeiro, boleto, pix, transferência | Alta |
| inventory | estoque, lote, validade, endereço | Média |
| department | setor, departamento | Baixa |
| unit | filial, unidade | Baixa |
| dashboard | indicadores e widgets | Média |
| document | arquivos e anexos | Variável |

Campos comuns do índice: `id, entity_type, entity_id, title, subtitle, summary, search_text, metadata, company_id, unit_id, department_id, owner_id, visibility_scope, sensitivity, status, created_at, updated_at, indexed_at`

Campos para busca textual: `search_vector, normalized_text, keywords, aliases, codes`

Campos para busca semântica: `embedding, embedding_model, embedding_source_hash, embedded_at`

## 8. Modelo de dados sugerido

Tabelas:
```text
platform.search_documents
platform.search_aliases
platform.search_events
platform.search_reindex_jobs
platform.search_feedback
platform.search_saved_queries
```

`search_documents`: `id, entity_type, entity_id, title, subtitle, summary, search_text, search_vector, embedding, metadata, company_id, unit_id, department_id, owner_id, visibility_scope, sensitivity, status, source_version, created_at, updated_at, indexed_at`

Índices recomendados:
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

Observação: índices de pgvector devem ser ajustados conforme volume, dimensão do embedding e tipo de consulta.

## 9. Indexação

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

Eventos de indexação:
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

| Tipo | Uso |
|---|---|
| Sincrônica | Dados pequenos e necessários imediatamente, como produto no PDV |
| Assíncrona | Documentos, embeddings, anexos, notas, histórico e read models |

Reindexação deve existir para: mudança de schema do índice, mudança de ranking, mudança de embedding model, correção de dados, reprocessamento de entidade, importação inicial.

## 10. Permissão e segurança

Aplicada em duas etapas: **pre-filter** (reduz universo consultado pelo escopo do usuário) e **post-filter** (valida cada resultado sensível antes de retornar).

Itens com sensibilidade alta exigem permissão explícita: transação financeira, limite de crédito, salário, dados fiscais, documentos pessoais, dados bancários, relatórios executivos.

Quando o usuário pode saber que existe algo mas não pode ver detalhes, o resultado pode ser mascarado:
```json
{
  "type": "transaction",
  "title": "Transacao financeira restrita",
  "subtitle": "Acesso limitado",
  "masked": true,
  "reason": "Voce nao possui permissao para ver valores financeiros desta unidade."
}
```

O AI Service envia ao Search Service: usuário, escopo atual, módulo atual, widgets/entidades selecionadas, ação pretendida e nível de risco. O Search Service retorna apenas contexto permitido.

## 11. API conceitual

```http
GET /platform/search?q=texto&scope=global
GET /platform/search/modules/{module}?q=texto
GET /platform/search/entities/{entity_type}?q=texto
POST /platform/search/semantic
POST /platform/search/hybrid
GET /platform/search/suggest?q=oleo&module=sales
POST /platform/search/feedback
```

**Payload busca semântica:**
```json
{
  "query": "clientes atacado com risco de churn",
  "entity_types": ["party", "sale", "dashboard"],
  "scope": { "company_id": "cmp_001", "unit_id": "unit_matriz" },
  "context": { "module": "analytics", "purpose": "ai_context" },
  "limit": 10
}
```

**Payload busca híbrida:**
```json
{
  "query": "despesas de fornecedor acima de 5 mil este mes",
  "entity_types": ["transaction", "party"],
  "filters": { "amount_gt": 5000, "period": "current_month", "nature": "expense" },
  "ranking": {
    "text_weight": 0.45,
    "semantic_weight": 0.35,
    "recency_weight": 0.1,
    "context_weight": 0.1
  }
}
```

`POST /platform/search/feedback` registra: usuário abriu resultado, ignorou resultado, marcou como irrelevante, ou IA usou resultado na resposta.

## 12. Formato de resultado

**Resultado padrão:**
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
  "metadata": { "price": 154.56, "stock": 42, "unit": "Matriz" }
}
```

**Resultado para IA:**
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

| Componente | Descrição |
|---|---|
| exact_score | Match por código, ID, CPF/CNPJ, número ou chave |
| text_score | Relevância textual |
| semantic_score | Similaridade vetorial |
| recency_score | Atualidade do registro |
| context_score | Aderência ao módulo/tela atual |
| permission_score | Preferência por itens plenamente acessíveis |
| frequency_score | Uso frequente pelo usuário |
| business_score | Peso por importância operacional |

Ranking por contexto: no PDV, produto e cliente ganham peso maior; no Financeiro, transação/conta bancária/empresa; no Fiscal, nota/chave/XML/cliente/rejeição; no Analytics, dashboards/widgets/métricas/read models.

## 14. Busca natural estruturada

O Search Service deve interpretar frases operacionais, ex.: "despesas de fornecedor acima de 5 mil esse mês", "clientes atacado sem compra há 40 dias", "produtos com validade vencendo em 30 dias", "notas rejeitadas da unidade matriz", "vendas com margem abaixo de 20%", "boletos vencidos do fornecedor x".

A interpretação pode ser feita por parser simples para filtros comuns, AI Service para frases complexas, ou regras configuradas por módulo — mas o Search Service deve receber filtros estruturados sempre que possível.

## 15. Search Service e MCP

Tools candidatas:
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

Cada tool deve declarar: `required_permission, entity_types, risk_level, reads_data, writes_data, audit_required, returns_sensitive_data`.

Ferramentas MCP devem chamar APIs ou serviços internos autorizados — o MCP não deve furar Permission Guard, Audit Service, Search Service ou Read Models.

## 16. Search Service e IA

**RAG controlado:**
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

O Search Service deve retornar poucos resultados relevantes, facts estruturados quando possível, fonte do dado, score, sensibilidade e ações permitidas — evitando contexto excessivo.

Dados proibidos não devem ser enviados para a LLM — isso é regra de arquitetura, não apenas instrução de prompt.

## 17. Eventos

**Publicados:**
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

**Consumidos:**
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

Métricas: `search_latency_ms, search_result_count, search_zero_results_count, search_permission_filtered_count, search_semantic_latency_ms, search_embedding_queue_size, search_reindex_duration_ms, search_click_through_rate, search_ai_context_usage_count`.

Logs contêm: `query_id, user_id, module, scope, entity_types, latency_ms, result_count, filtered_count, audit_required`.

Toda busca relevante carrega: `request_id, correlation_id, query_id`.

## 19. Frontend

**Busca global** (topbar) — digitar mantém foco sem fechar dropdown; dropdown com scroll funcional; agrupar resultados por tipo; exibir resultado compacto; permitir ação primária; evitar poluir com informação sensível; navegar para detalhe quando aplicável.

**Busca em módulo** — cada módulo ajusta entidades e ranking. Ex. Vendas: prioridade cliente, produto, serviço, orçamento, venda. Ex. Estoque: prioridade produto, lote, validade, rua, rack, coluna.

**Estados visuais obrigatórios:** idle, digitando, carregando, sem resultados, resultado restrito, erro, resultado selecionado.

## 20. Performance

| Tipo | Meta |
|---|---:|
| Autocomplete | até 150ms p95 |
| Busca global | até 400ms p95 |
| Busca módulo | até 300ms p95 |
| Busca semântica | até 1200ms p95 |
| Busca para IA | até 1500ms p95 |

**Cache** — pode haver para sugestões comuns, resultados públicos de baixa sensibilidade, permissões efetivas, embeddings e consultas frequentes por módulo. Não cachear sem cuidado: dados financeiros, dados pessoais, dados fiscais sensíveis, respostas dependentes de permissão granular.

## 21. Riscos

| Risco | Mitigação |
|---|---|
| Vazamento de dados entre unidades | Pre-filter por escopo e post-filter por permissão |
| Busca lenta | Read models, índices e reindexação assíncrona |
| IA receber dados demais | Limite, ranking, facts e Permission Guard |
| Resultado irrelevante | Feedback, ranking por contexto e aliases |
| Duplicidade de busca por módulo | Search Service como contrato único |
| Custo alto de embeddings | Gerar embeddings apenas para entidades que precisam |
| Dados obsoletos no índice | Eventos, source_version e reindexação |

## 22. Fora de escopo nesta versão

Elasticsearch, OpenSearch, banco vetorial externo, UI administrativa final de ranking, modelo definitivo de embeddings, sincronização multi-região, busca offline mobile, OCR completo para documentos escaneados. Esses temas podem virar Specs próprios ou decisões futuras.

## 23. Critérios de aceite

- Existe índice central de busca.
- Busca global usa o Search Service.
- Busca por módulo pode limitar entidades.
- Permissão é aplicada antes do retorno.
- Busca textual funciona para códigos, nomes, documentos e IDs.
- Busca semântica funciona para contexto de IA.
- Busca híbrida combina texto, vetor, contexto e recência.
- Entidades principais são indexadas por eventos.
- Reindexação pode ser executada.
- MCP tools usam Search Service sem acessar banco diretamente.
- AI Service recupera contexto permitido pelo Search Service.
- Consultas sensíveis são auditadas.
- Métricas básicas de busca são coletadas.

## 24. Próximos passos

1. Definir schema Prisma/PostgreSQL de `platform.search_documents`.
2. Definir contrato OpenAPI de busca global, módulo, semântica e híbrida.
3. Mapear entidades indexáveis por domínio.
4. Definir eventos de indexação por entidade.
5. Criar estratégia inicial de embeddings com pgvector.
6. Definir Permission Guard integrado ao Search Service.
7. Criar Spec complementar de `ai-service.md`.
8. Criar protótipo de busca natural para Financeiro e Vendas.