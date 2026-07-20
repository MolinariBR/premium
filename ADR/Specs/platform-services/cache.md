# Spec — Cache Service

Versao: 1.0  
Status: proposta operacional  
Data: 20/07/2026  
Base arquitetural: ADR-006, ADR-017, ADR-019B, ADR-019C, ADR-020, Stack.md, Specs/platform-services/permission-security.md, Specs/platform-services/audit.md, Specs/platform-services/observability.md, Specs/platform-services/search.md

## 1. Objetivo

Definir o Cache Service do Premium Lub ERP.

Este Platform Service e responsavel por cache operacional, politicas de TTL, invalidacao, locks distribuidos, idempotencia de curto prazo, rate limit, cache de permissoes, cache de read models, cache de consultas frequentes e suporte a operacoes assíncronas com Redis/BullMQ quando aplicavel.

Ele atende:

- sessoes;
- permissoes resolvidas;
- escopos organizacionais;
- busca global;
- dashboards;
- projections;
- read models;
- filas operacionais;
- locks de concorrencia;
- deduplicacao;
- rate limit;
- contexto temporario de IA;
- status de processos em andamento.

## 2. Limite de responsabilidade

Cache Service acelera leitura e coordena estado temporario.

Ele nao e fonte da verdade.

| Responsabilidade | Dono |
|---|---|
| Politica de TTL, invalidacao, namespace e cache keys | Cache Service |
| Fonte autoritativa do dado | Dominio / Platform Service dono |
| Projecao e read model reconstruivel | Dominio / Projection Worker |
| Sessao e autenticacao | Identity / Permission |
| Permissao final de acesso | Permission & Security |
| Jobs e filas duraveis | Scheduler / BullMQ |
| Auditoria de acao sensivel | Audit Service |
| Logs, metricas e alertas | Observability |
| Cache de cliente web | TanStack Query no frontend |

## 3. Problema

Sem uma camada formal de cache, cada modulo tende a criar sua propria estrategia.

Isso gera:

- dados desatualizados;
- permissao cacheada incorretamente;
- chaves inconsistentes;
- ausencia de TTL;
- invalidações esquecidas;
- locks duplicados;
- corrida em fechamento de venda;
- fila operacional sem padrao;
- read model lento;
- dashboard pesado;
- IA recebendo contexto antigo;
- dificuldade para investigar erro de performance.

Cache Service deve padronizar cache sem enfraquecer a verdade transacional do ERP.

## 4. Decisao

O Premium Lub ERP deve implementar Cache Service como Platform Service transversal usando Redis como tecnologia recomendada.

Fluxo conceitual:

```text
Aplicacao / Dominio / Platform Service solicita leitura
↓
Cache Service avalia politica e chave
↓
Cache hit retorna dado permitido
↓
Cache miss busca fonte ou read model autorizado
↓
Resultado e armazenado com TTL e tags
↓
Eventos de mudanca invalidam chaves ou tags
```

Cache nunca deve substituir Source of Truth, Transactions, Documents, Events, Workflow ou Audit.

## 5. Principios

### 5.1 Cache nao e verdade

Todo dado cacheado deve poder ser reconstruido ou buscado na fonte autoritativa.

### 5.2 Todo cache precisa de dono

Cada cache key deve declarar:

- dominio dono;
- tipo de dado;
- escopo;
- TTL;
- politica de invalidacao;
- sensibilidade;
- dependencia de permissao.

### 5.3 Permissao nao pode vazar por cache

Cache de dados sensiveis deve considerar:

- usuario;
- papel;
- unidade;
- escopo;
- tenant/grupo;
- permissao aplicada;
- versao da politica de permissao.

### 5.4 Invalidacao deve ser orientada a eventos

Eventos de negocio devem invalidar cache relacionado.

Exemplo:

```text
inventory.stock_moved
↓
invalidate: product_availability:{unit_id}:{product_id}
invalidate: inventory_dashboard:{unit_id}
```

### 5.5 TTL curto para contexto mutavel

Dados financeiros, estoque, permissao e contexto de IA devem ter TTL conservador.

### 5.6 Lock nao substitui transacao

Lock distribuido ajuda a evitar concorrencia operacional.

Consistencia final deve continuar protegida por transacao no banco, constraints e idempotencia.

## 6. Capacidades

### 6.1 Cache operacional

Deve permitir cachear:

- dados de sessao;
- permissoes resolvidas;
- escopos organizacionais;
- configuracoes frequentes;
- read models de dashboards;
- resultado de busca;
- disponibilidade de produto;
- resumo de carrinho;
- fila de atencao;
- contadores de notificacao;
- contexto temporario de IA.

### 6.2 Politicas

Deve permitir configurar:

- namespace;
- key pattern;
- TTL;
- stale-while-revalidate;
- invalidacao por evento;
- invalidacao por tag;
- invalidacao por escopo;
- cache publico interno;
- cache por usuario;
- cache por unidade;
- cache por permissao;
- compressao quando aplicavel.

### 6.3 Invalidacao

Deve suportar:

- invalidacao por chave;
- invalidacao por prefixo controlado;
- invalidacao por tag;
- invalidacao por evento;
- invalidacao por versao;
- invalidacao por recurso;
- invalidacao por usuario;
- invalidacao por unidade;
- invalidação por mudanca de permissao.

### 6.4 Locks

Deve suportar locks para:

- fechamento de venda;
- baixa financeira;
- reserva de estoque;
- emissao fiscal;
- aprovacao concorrente;
- processamento de webhook;
- reprocessamento de evento;
- job agendado;
- geracao de relatorio pesado.

Lock deve ter:

- TTL;
- owner;
- correlation_id;
- renovacao controlada;
- liberacao segura;
- fallback em caso de expiracao.

### 6.5 Idempotencia de curto prazo

Deve ajudar a evitar duplicidade em:

- clique duplo de venda;
- envio repetido de NF-e;
- reprocessamento de webhook;
- retry de pagamento;
- envio de mensagem;
- execucao de tool de IA;
- aprovacao repetida.

### 6.6 Rate limit

Deve suportar rate limit por:

- usuario;
- IP;
- rota;
- API key;
- cliente externo;
- tool de IA;
- webhook;
- modulo.

### 6.7 Filas operacionais

Quando usado com BullMQ, deve apoiar:

- filas de job;
- retry;
- backoff;
- dead letter;
- prioridade;
- concorrencia;
- status temporario.

Fila duravel e contrato de job pertencem ao Scheduler Service.

## 7. Entidades conceituais

Cache pode usar Redis como armazenamento fisico, mas ainda precisa de contratos conceituais.

### 7.1 cache_policy

Representa politica declarada.

Campos minimos:

- `id`
- `name`
- `namespace`
- `key_pattern`
- `owner_service`
- `ttl_seconds`
- `stale_seconds`
- `sensitivity`
- `permission_scoped`
- `invalidation_strategy`
- `event_dependencies`
- `created_at`
- `updated_at`

### 7.2 cache_entry_metadata

Representa metadado observavel de entrada cacheada.

Campos minimos:

- `key`
- `namespace`
- `owner_service`
- `tags`
- `resource_type`
- `resource_id`
- `organization_scope`
- `permission_scope_hash`
- `created_at`
- `expires_at`
- `last_hit_at`
- `hit_count`

### 7.3 distributed_lock

Representa lock distribuido.

Campos minimos:

- `key`
- `owner`
- `resource_type`
- `resource_id`
- `correlation_id`
- `trace_id`
- `acquired_at`
- `expires_at`
- `renewed_at`

### 7.4 idempotency_record

Representa deduplicacao temporaria.

Campos minimos:

- `key`
- `operation`
- `actor_id`
- `resource_type`
- `resource_id`
- `request_hash`
- `response_hash`
- `status`
- `created_at`
- `expires_at`

## 8. Namespaces iniciais

```text
session:{session_id}
permission:{user_id}:{scope_hash}:{policy_version}
organization_scope:{user_id}:{version}
config:{scope}:{key}:{version}
search:{scope}:{query_hash}
dashboard:{dashboard_id}:{scope}:{filter_hash}
read_model:{name}:{scope}:{resource_id}
notification_count:{user_id}:{scope}
inventory_availability:{unit_id}:{product_id}
pricing_quote:{unit_id}:{customer_id}:{cart_hash}
ai_context:{conversation_id}:{context_hash}
lock:{operation}:{resource_type}:{resource_id}
idempotency:{operation}:{actor_id}:{request_hash}
rate_limit:{dimension}:{identifier}:{window}
```

## 9. TTL inicial recomendado

| Tipo | TTL inicial | Observacao |
|---|---:|---|
| Sessao | conforme politica de seguranca | Deve respeitar Identity |
| Permissoes resolvidas | 1 a 5 min | Invalidar em mudanca de papel/permissao |
| Escopo organizacional | 5 min | Invalidar em mudanca de unidade/equipe |
| Configuracao | 5 a 30 min | Usar versao para evitar dado antigo |
| Busca operacional | 30s a 5 min | Depende de modulo |
| Dashboard operacional | 30s a 2 min | Estoque e financeiro pedem TTL menor |
| Dashboard analitico | 5 a 30 min | Pode usar projection/materialized view |
| Disponibilidade de produto | 10s a 60s | Invalidar por movimento/reserva |
| Pricing quote | 5 a 15 min | Revalidar antes de fechar venda |
| Contexto temporario de IA | 5 a 30 min | Nunca usar como fonte permanente |
| Lock | 10s a 5 min | Depende da operacao |
| Idempotencia | 5 min a 24h | Depende do risco de duplicidade |

## 10. APIs conceituais

Cache Service pode ser usado internamente por SDK/cliente, mas contratos conceituais devem existir.

```text
GET /cache/policies
POST /cache/policies
PATCH /cache/policies/{policy_id}
POST /cache/invalidate
POST /cache/invalidate-by-tag
POST /cache/locks/acquire
POST /cache/locks/renew
POST /cache/locks/release
GET /cache/metrics
GET /cache/keys/{namespace}
GET /cache/health
```

Endpoints administrativos devem ser restritos.

## 11. Eventos

### 11.1 Eventos consumidos para invalidacao

```text
permission.policy_changed
permission.role_assigned
permission.role_removed
organization.unit_updated
organization.department_updated
product.updated
pricing.rule_updated
pricing.table_updated
inventory.stock_moved
inventory.reservation_created
inventory.reservation_released
financial.transaction_created
financial.transaction_settled
fiscal.invoice_authorized
fiscal.invoice_rejected
approval.request_approved
approval.request_rejected
notification.created
notification.read
search.index_updated
analytics.projection_updated
```

### 11.2 Eventos publicados

```text
cache.entry_created
cache.entry_invalidated
cache.tag_invalidated
cache.policy_updated
cache.lock_acquired
cache.lock_released
cache.lock_expired
cache.idempotency_hit
cache.rate_limit_exceeded
cache.health_degraded
```

Eventos de cache devem ser tecnicos/operacionais, nao substituem eventos de negocio.

## 12. Permissoes

Permissoes iniciais:

```text
cache.policy.view
cache.policy.manage
cache.entry.view
cache.entry.invalidate
cache.lock.view
cache.lock.release
cache.metrics.view
cache.admin
```

Regras:

- Apenas administradores tecnicos devem listar chaves.
- Valor sensivel cacheado nao deve ser exposto em painel administrativo.
- Invalidacao manual deve ser auditada.
- Liberacao manual de lock deve exigir justificativa.
- Alteracao de politica de cache deve passar por auditoria.

## 13. UI/UX esperada

Cache Service nao precisa de tela operacional para usuarios comuns.

Interfaces administrativas devem mostrar:

- saude do Redis;
- uso de memoria;
- hit ratio;
- chaves por namespace;
- locks ativos;
- filas relacionadas;
- politicas;
- invalidacoes recentes;
- alertas de degradacao.

Padrao visual:

- cards tecnicos compactos;
- tabela com namespace, dono, TTL e status;
- drawer para detalhe de politica;
- drawer para lock ativo;
- acoes perigosas em menu secundario;
- confirmacao para invalidacao ampla.

## 14. IA e MCP

### 14.1 Papel da IA

IA pode:

- explicar lentidao por baixa taxa de cache hit;
- sugerir TTL;
- apontar cache obsoleto;
- explicar invalidacao;
- correlacionar erro de read model com evento pendente;
- auxiliar em diagnostico de locks;
- resumir impacto de indisponibilidade do Redis.

IA nao deve:

- expor valores sensiveis cacheados;
- liberar lock sem permissao;
- invalidar namespace amplo sem confirmacao;
- alterar TTL de producao sem aprovacao quando politica exigir;
- tratar cache como fonte da verdade.

### 14.2 Tools conceituais

```text
cache_get_metrics
cache_list_policies
cache_get_policy
cache_explain_key
cache_invalidate_key
cache_invalidate_tag
cache_list_locks
cache_release_lock
cache_diagnose_performance
```

## 15. Observabilidade

Metricas minimas:

- hit ratio por namespace;
- miss ratio por namespace;
- latencia de leitura;
- latencia de escrita;
- memoria usada;
- chaves por namespace;
- expiracoes;
- invalidacoes;
- locks ativos;
- locks expirados;
- falhas de acquire lock;
- idempotency hits;
- rate limit exceeded;
- conexoes Redis;
- erros Redis;
- jobs BullMQ em espera, ativos e falhos.

Logs minimos:

- invalidacao manual;
- alteracao de politica;
- lock adquirido;
- lock expirado;
- lock liberado manualmente;
- rate limit excedido;
- erro Redis;
- fallback para fonte autoritativa;
- cache bypass por permissao.

## 16. Auditoria

Deve auditar:

- alteracao de politica;
- invalidacao manual ampla;
- visualizacao de metadado sensivel;
- liberacao manual de lock;
- alteracao de rate limit;
- acao administrativa de cache em producao.

Nao deve auditar todo cache hit/miss como evento de negocio.

Hit/miss pertence a observabilidade.

## 17. Relacao com frontend

Frontend web usa TanStack Query para cache de cliente.

Esse cache:

- melhora experiencia local;
- reduz loading;
- sincroniza requests;
- nao substitui Cache Service;
- nao decide permissao;
- nao persiste verdade de negocio.

Regras:

- Mutations devem invalidar queries relacionadas.
- Dados sensiveis devem respeitar logout e troca de usuario.
- Revalidacao deve acontecer ao voltar foco quando o dado for critico.
- Fechamento de venda, baixa financeira e emissao fiscal devem revalidar no servidor.

## 18. Criterios de aceite

1. Nenhum cache e tratado como fonte da verdade.
2. Toda politica possui dono, TTL e estrategia de invalidacao.
3. Dados sensiveis usam escopo de permissao na chave ou nao sao cacheados.
4. Mudanca de permissao invalida caches relacionados.
5. Estoque, preco e financeiro sao revalidados antes de execucao final.
6. Locks possuem TTL e owner.
7. Liberacao manual de lock e auditada.
8. Rate limit e idempotencia nao bloqueiam operacao legitima sem explicacao.
9. Redis indisponivel degrada leitura quando possivel, mas nao corrompe escrita.
10. Observabilidade mostra hit ratio, locks e erros por namespace.

## 19. Fora do escopo

Nao pertence ao Cache Service:

- definir regra comercial;
- manter fonte da verdade;
- substituir PostgreSQL;
- substituir Event Bus;
- substituir Scheduler;
- substituir Search;
- substituir read models;
- executar workflow;
- decidir permissao final;
- armazenar documento ou arquivo.

## 20. Riscos

| Risco | Mitigacao |
|---|---|
| Dados obsoletos em tela critica | TTL curto, invalidacao por evento e revalidacao antes de escrita |
| Vazamento por cache compartilhado | Chaves com escopo de permissao e tenant |
| Cache virar banco paralelo | Proibir uso como fonte da verdade |
| Redis indisponivel derrubar ERP inteiro | Fallback controlado e circuit breaker |
| Locks presos | TTL obrigatorio, renovacao controlada e auditoria em liberacao manual |
| Invalidacao ampla causar lentidao | Tags, namespaces e invalidacao granular |
| Excesso de cache prematuro | Cache apenas com politica e metricas |

## 21. Resultado esperado

Cache Service deve melhorar performance, reduzir latencia e proteger fluxos concorrentes sem enfraquecer a consistencia do ERP.

O resultado esperado e uma camada padronizada de cache, locks e idempotencia temporaria, compatível com Source of Truth, read models, Permission Guard, Audit e Observability.
