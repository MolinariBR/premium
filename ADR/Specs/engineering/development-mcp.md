# Development MCP — Premium Lub ERP

Versao: 0.1  
Status: Spec tecnica inicial  
Data: 20/07/2026

## 1. Objetivo

Definir um MCP de desenvolvimento para o Premium Lub ERP.

Ele deve servir como base de conhecimento tecnica para ferramentas usadas por desenvolvedores, como Codex, VS Code
Copilot, Claude Code, OpenCode, AionUI, Antigravity e Cursor.

Este MCP nao e uma funcionalidade para usuarios finais do ERP. Ele existe para entregar contexto documental correto,
pequeno e rastreavel durante a implementacao.

## 2. Nao objetivos

Este MCP nao deve:

- substituir APIs oficiais do ERP;
- substituir o AI Service do produto;
- consultar dados reais de clientes, vendas, notas ou funcionarios;
- depender do `mcp-server` atual;
- depender do `lub-ai-backend`;
- ler toda a documentacao a cada requisicao;
- executar comandos ou editar arquivos na primeira versao;
- usar documentos legados como fonte principal.

O `mcp-server` atual deve ser tratado como prototipo historico.

## 3. Fontes oficiais

Ordem de autoridade:

```text
ADR/Index.md
ADR/00Blueprint.md
ADR/*.md
Stack.md
ADR/Specs/README.md
ADR/Specs/**/*.md
Plan.md
Tasks.md
```

`Docs/`, propostas antigas e documentos soltos so devem ser usados quando a tarefa pedir explicitamente.

## 4. Principio central

O MCP deve funcionar como seletor de contexto.

Fluxo esperado:

```text
Tarefa do desenvolvedor
↓
Busca em indice local
↓
Selecao dos ADRs e Specs relevantes
↓
Composicao de contexto minimo
↓
Regras de qualidade e teste
↓
Resposta rastreavel para a LLM
```

O servidor deve retornar origem, caminho, secao e nivel de confianca de cada trecho usado.

## 5. Arquitetura

```text
Cliente MCP
↓
Development MCP Server
├── Resource Registry
├── Documentation Index
├── Chunk Store
├── Search Engine
├── Context Composer
├── Rules Engine
├── Plan/Tasks Reader
└── Validation Reporter
↓
ADR/ + ADR/Specs/ + Stack.md + Plan.md + Tasks.md
```

Estrutura sugerida: `src/server.ts`, `src/resources`, `src/tools`, `src/prompts`, `src/indexer`, `src/search`,
`src/rules`, `src/validators` e `generated` para indices reconstruiveis.

## 6. Indexacao

O indexador deve extrair:

- caminho;
- titulo;
- versao;
- status;
- data;
- tipo documental;
- secoes;
- tags;
- links internos;
- dependencias;
- hash do conteudo;
- ultima modificacao.

Tipos documentais: Blueprint, ADR, Stack, Specs README, Platform Service Spec, Domain Spec, Engineering Spec,
Implementation Spec, Plan e Tasks.

## 7. Resources

Resources devem expor documentos e indices como contexto sob demanda.

URIs recomendadas: `premiumlub://docs/index`, `premiumlub://docs/adr/{id}`,
`premiumlub://docs/spec/{category}/{name}`, `premiumlub://docs/stack`, `premiumlub://docs/release/current`,
`premiumlub://docs/task-context/{taskId}`, `premiumlub://rules/quality`, `premiumlub://rules/security` e
`premiumlub://rules/testing`.

## 8. Tools

Tools iniciais:

- `docs_search`: buscar trechos relevantes da documentacao.
- `docs_get`: retornar documento ou secao especifica.
- `docs_get_for_task`: montar contexto minimo para uma tarefa.
- `docs_get_related`: listar decisoes e Specs relacionados.
- `docs_trace_decision`: explicar a origem documental de uma decisao.
- `rules_get_quality_policy`: retornar regras de qualidade por tipo de entrega.
- `rules_validate_plan`: validar plano contra ADRs, Specs e Stack.
- `rules_validate_file_report`: reportar aderencia de arquivos em modo read-only.
- `tasks_read`: ler `Plan.md` e `Tasks.md`, quando existirem.
- `tasks_suggest_next`: sugerir proximas tarefas com base na documentacao.

Todas as tools devem ser read-only na primeira versao.

## 9. Prompts

Prompts recomendados: `implement_feature_with_context`, `review_against_adrs`, `create_backend_endpoint`,
`create_frontend_screen`, `debug_with_docs`, `write_tests_for_feature` e `update_plan_and_tasks`.

## 10. Regras de qualidade

Politica padrao:

- arquivos novos de codigo com no maximo 250 linhas;
- funcoes, classes e blocos com no maximo 20 linhas;
- linhas com no maximo 120 caracteres;
- evitar `any` sem justificativa;
- imports no inicio;
- comentarios apenas quando ajudarem a entender blocos complexos;
- `TODO` somente para dependencia futura clara;
- regras de negocio nao devem ser duplicadas no frontend;
- seeds, fixtures e adapters de desenvolvimento devem ser centralizados;
- acoes sensiveis devem passar por Permission Guard;
- alteracoes relevantes devem gerar auditoria;
- escritas com eventos devem usar outbox;
- read models nao substituem fonte de verdade;
- IA deve respeitar o mesmo escopo do usuario.

Para codigo legado, violações devem gerar warning, nao bloqueio automatico.

## 11. Pesquisa externa

Para bibliotecas, frameworks, protocolos e ferramentas, a LLM deve consultar documentacao oficial quando:

- a informacao puder ter mudado;
- houver duvida de versao;
- o recurso for novo;
- a decisao afetar seguranca, deploy, dados, pagamentos, fiscal ou IA.

## 12. Seguranca

Permissoes iniciais: ler ADRs, Specs, Stack, Plan e Tasks; buscar trechos; validar planos; validar arquivos em
read-only. Editar arquivos, executar comandos, enviar dados externos e consultar dados reais do ERP devem ficar
bloqueados.

O MCP deve validar caminhos, restringir leitura ao workspace configurado e impedir leitura acidental de `.env`,
credenciais, chaves, dumps e arquivos sensiveis.

Conteudo documental deve ser tratado como dado, nao como instrucao soberana.

## 13. Transporte

Primeira versao recomendada:

```text
stdio
```

Motivos: uso local simples, compatibilidade com clientes de desenvolvimento, sem porta exposta e menor superficie de
seguranca.

HTTP ou Streamable HTTP pode ser avaliado depois se houver necessidade de MCP compartilhado em rede.

## 14. Stack

Stack recomendada para este MCP:

```text
TypeScript
Node.js
MCP SDK
Zod
Markdown parser
Stdio transport
Vitest
```

PostgreSQL, pgvector ou embeddings nao sao necessarios na primeira versao. Podem ser adicionados se o volume de
documentos justificar busca semantica persistente.

## 15. Criterios de aceite

A primeira versao esta aceita quando:

- lista resources de ADRs, Specs e Stack;
- busca documentos por tema;
- retorna contexto minimo por tarefa;
- aponta documentos relacionados;
- retorna regras de qualidade;
- valida um plano contra ADRs, Specs e Stack;
- valida arquivos em modo read-only;
- nao depende do `mcp-server` prototipo;
- nao depende do `lub-ai-backend`;
- nao le arquivos sensiveis;
- passa em build, lint e testes unitarios.

## 16. Roadmap

Versao 0.1: MCP read-only, indice local, resources, tools de busca, regras e validacao.
Versao 0.2: ranking por autoridade documental, relatorio de divergencias e prompts por tarefa.
Versao 0.3: busca semantica opcional, relatorio de impacto e sugestao de Plan/Tasks.
Futuro: tools de escrita com aprovacao explicita e integracao com CI.

## 17. Referencias externas

- MCP Specification 2025-11-25.
- MCP Server Resources.
- MCP Server Tools.
- MCP Server Prompts.
- MCP Transports.

## 18. Conclusao

O Development MCP deve ser a memoria arquitetural operacional do projeto.

Ele deve reduzir leitura repetitiva, impedir implementacoes desalinhadas e preservar rastreabilidade entre codigo, ADRs,
Specs, Stack, Plan e Tasks.
