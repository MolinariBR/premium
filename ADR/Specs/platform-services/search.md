# Spec — Search Service

Versão: 0.1 · Status: Proposta técnica inicial · Data: 20/07/2026
Base: ADR-019C, ADR-020, Stack.md, Specs/platform-services/permission-security.md

## 1. Objetivo

Search Service: Platform Service transversal para localizar informação em todo o ERP — segura, rápida, contextual, reutilizável.

Cobre: busca global (topbar), por módulo, produtos/serviços, clientes/fornecedores/funcionários, notas fiscais/recibos/documentos, transações financeiras, estoque/endereçamento, Analytics, IA/RAG, ferramentas MCP.

## 2. Problema

Cada módulo criando sua própria busca gera: resultados inconsistentes, código duplicado, falta de padrão visual, falhas de permissão, lentidão, IA com contexto incompleto, dificuldade de localizar documentos/eventos, ranking ruim, dependência de queries diretas ao banco operacional.

O Premium Lub precisa de busca única como **capacidade de plataforma**, não recurso isolado por tela.

## 3. Decisão

```text
PostgreSQL Full Text Search + pg_trgm + pgvector + Read Models + Permission Guard
```

Fase inicial não adota Elasticsearch, OpenSearch ou banco vetorial externo — avaliar futuramente se volume/latência justificar.

## 4. Princípios

1. **Respeita permissão** — nenhum resultado sem passar por escopo/permissão (via Permission & Security Service).
2. **Não consulta tudo diretamente** — usa índices, read models e documentos indexados; sem joins profundos a cada digitação.
3. **Textual e semântica são complementares** — texto exato para código de produto, nº de nota, CPF/CNPJ, ID de transação, placa, SKU, código interno; semântica para perguntas naturais, contexto de IA, descrição de problema, similaridade de produtos, histórico de cliente, documentos.
4. **Explicável** — deve indicar por que um resultado apareceu (match exato, similaridade textual/semântica, relevância recente, entidade favorita/frequente, mesmo cliente/unidade/produto/processo).
5. **Auditável quando sensível** — nem toda busca precisa auditoria pesada, mas registrar evento para: financeiro, fiscal, dados pessoais, limite de crédito, salários/RH, consultas por IA, exportações, consultas por MCP.

## 5. Escopos de busca

| Escopo | Descrição | Exemplos |
|---|---|---|
| Global (topbar) | Localização rápida cross-módulo | usuários, clientes, fornecedores, produtos, serviços, notas, transações, vendas, orçamentos, departamentos, unidades, relatórios, dashboards |
| Por módulo | Dentro de tela específica | Vendas: produtos/serviços/clientes/orçamentos/vendas · Financeiro: transações/notas/contas/empresas/centros de resultado · Fiscal: NF-e/XML/DANFE/eventos/rejeições/clientes · Estoque: produto/lote/validade/rua/rack/coluna/fornecedor · Pessoas+: funcionário/cargo/folha/eSocial/documentos |
| Operacional | Alto uso, baixa latência | produto/cliente no PDV, localização no estoque, transação para baixa |
| Analítica | Read models, indicadores, dashboards | "margem baixa por vendedor", "produtos com ruptura", "despesas de fornecedor acima de 5 mil este mês", "clientes atacado sem compra há 40 dias" |
| IA/RAG | Contexto para AI Service antes de responder | deve obedecer permissão, escopo do módulo, contexto da tela, entidades selecionadas, período, unidade, nível de risco |

## 6. Tipos de busca

- **Match exato** (prioridade máxima): ID, SKU, código interno, CPF/CNPJ, nº nota, chave NF-e, número único, placa, telefone.
- **Parcial** (durante digitação): `ILIKE` controlado (campos pequenos), `pg_trgm` (similaridade), prefix search em read models.
- **Full Text Search**: `to_tsvector`, `plainto_tsquery`, `websearch_to_tsquery`, `unaccent`, ranking com `ts_rank`.
- **Semântica** (`pgvector`) — texto natural/incompleto/conceitual: "cliente com risco de não recomprar", "produto parecido com óleo diesel premium", "nota com problema de rejeição fiscal", "despesas recorrentes de fornecedor".
- **Híbrida** (padrão para busca global e IA):
```text
score_final = match_exato + score_textual + score_semantico + score_recencia + score_contexto + score_frequencia
```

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

**Campos comuns:** `id, entity_type, entity_id, title, subtitle, summary, search_text, metadata, company_id, unit_id, department_id, owner_id, visibility_scope, sensitivity, status, created_at, updated_at, indexed_at`

**Textual:** `search_vector, normalized_text, keywords, aliases, codes`

**Semântica:** `embedding, embedding_model, embedding_source_hash, embedded_at`

## 8. Modelo de dados

**Tabelas:** `platform.search_documents`, `search_aliases`, `search_events`, `search_reindex_jobs`, `search_feedback`, `search_saved_queries`

**`search_documents`:** `id, entity_type, entity_id, title, subtitle, summary, search_text, search_vector, embedding, metadata, company_id, unit_id, department_id, owner_id, visibility_scope, sensitivity, status, source_version, created_at, updated_at, indexed_at`

**Índices:**
```sql
CREATE INDEX idx_search_documents_entity ON platform.search_documents (entity_type, entity_id);
CREATE INDEX idx_search_documents_scope ON platform.search_documents (company_id, unit_id, department_id);
CREATE INDEX idx_search_documents_status ON platform.search_documents (status);
CREATE INDEX idx_search_documents_vector ON platform.search_documents USING GIN (search_vector);
CREATE INDEX idx_search_documents_embedding ON platform.search_documents USING ivfflat (embedding vector_cosine_ops);
```
*(ajustar índice pgvector conforme volume, dimensão do embedding e tipo de consulta)*

## 9. Indexação

**Fluxo:** Domínio altera entidade → transação grava fonte de verdade → outbox publica evento → Search Indexer consome → monta documento indexável → atualiza `search_documents` → gera embedding quando necessário → publica `search.document.indexed`.

**Eventos:** `search.document.index_requested / indexed / removed / embedding_requested / embedding_generated / reindex_requested / reindex_completed / reindex_failed`

**Síncrona vs assíncrona:** síncrona para dados pequenos/imediatos (ex.: produto no PDV); assíncrona para documentos, embeddings, anexos, notas, histórico, read models.

**Reindexação necessária para:** mudança de schema do índice, mudança de ranking, mudança de embedding model, correção de dados, reprocessamento de entidade, importação inicial.

## 10. Permissão e segurança

**Duas etapas:** pre-filter (reduz universo pelo escopo do usuário) → post-filter (valida cada resultado sensível antes de retornar).

**Sensibilidade alta** (exige permissão explícita): transação financeira, limite de crédito, salário, dados fiscais, documentos pessoais, dados bancários, relatórios executivos.

**Resultado mascarado** — quando o usuário sabe que existe algo mas não pode ver detalhes:
```json
{
  "type": "transaction",
  "title": "Transacao financeira restrita",
  "subtitle": "Acesso limitado",
  "masked": true,
  "reason": "Voce nao possui permissao para ver valores financeiros desta unidade."
}
```

**IA e busca:** AI Service envia usuário, escopo atual, módulo, widgets/entidades selecionadas, ação pretendida, nível de risco. Search Service retorna apenas contexto permitido.

## 11. API conceitual

```http
GET  /platform/search?q=texto&scope=global
GET  /platform/search/modules/{module}?q=texto
GET  /platform/search/entities/{entity_type}?q=texto
POST /platform/search/semantic
POST /platform/search/hybrid
GET  /platform/search/suggest?q=oleo&module=sales
POST /platform/search/feedback
```

**Payload semântica:**
```json
{
  "query": "clientes atacado com risco de churn",
  "entity_types": ["party", "sale", "dashboard"],
  "scope": { "company_id": "cmp_001", "unit_id": "unit_matriz" },
  "context": { "module": "analytics", "purpose": "ai_context" },
  "limit": 10
}
```

**Payload híbrida:**
```json
{
  "query": "despesas de fornecedor acima de 5 mil este mes",
  "entity_types": ["transaction", "party"],
  "filters": { "amount_gt": 5000, "period": "current_month", "nature": "expense" },
  "ranking": { "text_weight": 0.45, "semantic_weight": 0.35, "recency_weight": 0.1, "context_weight": 0.1 }
}
```

**Feedback** cobre: resultado aberto, ignorado, marcado irrelevante, usado pela IA na resposta.

## 12. Formato de resultado

**Padrão:**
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

**Para IA:**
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

**Componentes:** `exact_score` (código/ID/CPF-CNPJ/número/chave) · `text_score` (relevância textual) · `semantic_score` (similaridade vetorial) · `recency_score` (atualidade) · `context_score` (aderência ao módulo/tela) · `permission_score` (preferência por itens plenamente acessíveis) · `frequency_score` (uso frequente pelo usuário) · `business_score` (peso por importância operacional).

**Por contexto:** PDV → produto/cliente ganham peso; Financeiro → transação/conta bancária/empresa; Fiscal → nota/chave/XML/cliente/rejeição; Analytics → dashboards/widgets/métricas/read models.

## 14. Busca natural estruturada

Exemplos a interpretar: "despesas de fornecedor acima de 5 mil esse mês", "clientes atacado sem compra há 40 dias", "produtos com validade vencendo em 30 dias", "notas rejeitadas da unidade matriz", "vendas com margem abaixo de 20%", "boletos vencidos do fornecedor x".

**Interpretação por:** parser simples (filtros comuns), AI Service (frases complexas), regras por módulo. Search Service deve sempre receber filtros estruturados quando possível.

## 15. Search Service e MCP

**Tools candidatas:** `buscar_global, buscar_entidade, buscar_contexto_para_ia, buscar_documentos_relacionados, buscar_metricas_relacionadas, buscar_produtos_similares, buscar_clientes_em_risco, buscar_transacoes_por_linguagem_natural`

**Metadados obrigatórios por tool:** `required_permission, entity_types, risk_level, reads_data, writes_data, audit_required, returns_sensitive_data`

**MCP não acessa banco diretamente** — deve chamar APIs/serviços internos autorizados, sem furar Permission Guard, Audit Service, Search Service ou Read Models.

## 16. Search Service e IA

**RAG controlado:** usuário pergunta → AI Service identifica intenção/contexto → Permission Guard define escopo → Search Service recupera documentos permitidos → Prompt Builder monta contexto → LLM responde → resposta registra fontes e auditoria quando necessário.

**Evitar contexto excessivo** — retornar poucos resultados relevantes, facts estruturados, fonte do dado, score, sensibilidade, ações permitidas.

**Dados proibidos nunca vão ao prompt** — regra de arquitetura, não apenas instrução de prompt.

## 17. Eventos

**Publicados:** `search.query.executed, search.result.opened, search.result.feedback_received, search.document.indexed, search.document.removed, search.embedding.generated, search.reindex.completed, search.reindex.failed`

**Consumidos:** `party.created/updated, product.created/updated, sale.created/updated, invoice.issued/updated, transaction.created/updated, inventory.updated, document.attached, dashboard.widget.updated`

## 18. Observabilidade

**Métricas:** `search_latency_ms, search_result_count, search_zero_results_count, search_permission_filtered_count, search_semantic_latency_ms, search_embedding_queue_size, search_reindex_duration_ms, search_click_through_rate, search_ai_context_usage_count`

**Logs:** `query_id, user_id, module, scope, entity_types, latency_ms, result_count, filtered_count, audit_required`

**Tracing:** `request_id, correlation_id, query_id`

## 19. Frontend

**Busca global (topbar):** digitar sem fechar dropdown, scroll funcional, agrupar por tipo, resultado compacto, ação primária, evitar poluir com dado sensível, navegar para detalhe.

**Por módulo** — ex. Vendas: cliente > produto > serviço > orçamento > venda; Estoque: produto > lote > validade > rua > rack > coluna.

**Estados visuais obrigatórios:** idle, digitando, carregando, sem resultados, resultado restrito, erro, resultado selecionado.

## 20. Performance

| Tipo | Meta (p95) |
|---|---:|
| Autocomplete | 150ms |
| Busca global | 400ms |
| Busca módulo | 300ms |
| Busca semântica | 1200ms |
| Busca para IA | 1500ms |

**Cache permitido:** sugestões comuns, resultados públicos de baixa sensibilidade, permissões efetivas, embeddings, consultas frequentes por módulo.

**Não cachear sem cuidado:** dados financeiros, pessoais, fiscais sensíveis, respostas dependentes de permissão granular.

## 21. Riscos

| Risco | Mitigação |
|---|---|
| Vazamento entre unidades | Pre-filter por escopo + post-filter por permissão |
| Busca lenta | Read models, índices, reindexação assíncrona |
| IA recebendo dados demais | Limite, ranking, facts, Permission Guard |
| Resultado irrelevante | Feedback, ranking por contexto, aliases |
| Duplicidade de busca por módulo | Search Service como contrato único |
| Custo alto de embeddings | Gerar apenas para entidades que precisam |
| Dados obsoletos no índice | Eventos, source_version, reindexação |

## 22. Fora de escopo nesta versão

Elasticsearch, OpenSearch, banco vetorial externo, UI administrativa final de ranking, modelo definitivo de embeddings, sincronização multi-região, busca offline mobile, OCR completo para documentos escaneados. Podem virar Specs próprios ou decisões futuras.

## 23. Critérios de aceite

- Índice central de busca existe; busca global usa o Search Service.
- Busca por módulo limita entidades; permissão aplicada antes do retorno.
- Busca textual funciona para códigos, nomes, documentos e IDs.
- Busca semântica funciona para contexto de IA; híbrida combina texto, vetor, contexto e recência.
- Entidades principais indexadas por eventos; reindexação executável.
- MCP tools usam Search Service sem acessar banco diretamente.
- AI Service recupera contexto permitido pelo Search Service.
- Consultas sensíveis são auditadas; métricas básicas de busca são coletadas.

## 24. Próximos passos

1. Schema Prisma/PostgreSQL de `platform.search_documents`.
2. Contrato OpenAPI (global, módulo, semântica, híbrida).
3. Mapear entidades indexáveis por domínio.
4. Definir eventos de indexação por entidade.
5. Estratégia inicial de embeddings com pgvector.
6. Permission Guard integrado ao Search Service.
7. Spec complementar `ai-service.md`.
8. Protótipo de busca natural para Financeiro e Vendas.