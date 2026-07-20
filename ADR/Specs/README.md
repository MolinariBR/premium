# Specs — Premium Lub ERP

Versao: 0.1  
Status: Indice de referencia  
Data: 20/07/2026

## 1. Objetivo

Este diretorio concentra Specs tecnicas derivadas dos ADRs do Premium Lub ERP.

ADRs definem decisoes arquiteturais.  
Specs definem contratos operacionais para implementacao.

Use este indice para entender a ordem de leitura, dependencias e responsabilidades de cada documento.

## 2. Documentos base

Antes dos Specs, leia:

1. `ADR/00Blueprint.md`
2. `ADR/19BADR.md`
3. `ADR/19CADR.md`
4. `ADR/20ADR.md`
5. `Stack.md`

Esses documentos definem:

- Blueprint arquitetural.
- Business Process Orchestrator.
- Platform Services.
- Source of Truth, Projections e Read Models.
- Stack recomendada.

## 3. Ordem de leitura recomendada

### 3.1 Fundacao de controle

1. `ADR/Specs/platform-services/permission-security.md`
2. `ADR/Specs/platform-services/audit.md`
3. `ADR/Specs/platform-services/observability.md`
4. `ADR/Specs/platform-services/cache.md`
5. `ADR/Specs/platform-services/localization.md`

Motivo:

Permissao, auditoria, observabilidade, cache e localizacao definem o que pode acontecer, quem fez, como operar o sistema, como acelerar leituras e como preservar contexto regional.

### 3.2 Fundacao de inteligencia e contexto

6. `ADR/Specs/platform-services/search.md`
7. `ADR/Specs/platform-services/ai-service.md`

Motivo:

Busca e IA dependem diretamente de permissao, auditoria, read models e contexto.

### 3.3 Servicos de negocio transversais

8. `ADR/Specs/platform-services/pricing.md`
9. `ADR/Specs/platform-services/tax.md`
10. `ADR/Specs/platform-services/approval.md`

Motivo:

Pricing, Tax e Approval sao centrais para venda, orcamento, fiscal, financeiro, compras, analytics e IA.

### 3.4 Fronteira externa e arquivos

11. `ADR/Specs/platform-services/communication.md`
12. `ADR/Specs/platform-services/notification.md`
13. `ADR/Specs/platform-services/integration.md`
14. `ADR/Specs/platform-services/files-storage.md`

Motivo:

Comunicacao define mensagens, templates e canais. Notification organiza atencao interna, badges e filas operacionais. Integracoes executam adapters externos. Arquivos sustentam NF-e, bancos, WhatsApp, e-mail, comprovantes, XML, DANFE, contratos e payloads brutos.

### 3.5 Saida, automacao e entrega

15. `ADR/Specs/platform-services/reporting-print.md`
16. `ADR/Specs/platform-services/scheduler.md`
17. `ADR/Specs/engineering/testing-ci-cd.md`
18. `ADR/Specs/engineering/development-mcp.md`

Motivo:

Relatorios, impressao, jobs, rotinas, CI/CD e o MCP de desenvolvimento transformam a arquitetura em operacao confiavel
e reduzem divergencia entre implementacao e documentacao.

### 3.6 Dominios de negocio

19. `ADR/Specs/domains/commercial.md`
20. `ADR/Specs/domains/crm.md`
21. `ADR/Specs/domains/financial.md`
22. `ADR/Specs/domains/fiscal.md`
23. `ADR/Specs/domains/product-catalog.md`
24. `ADR/Specs/domains/inventory.md`
25. `ADR/Specs/domains/logistics.md`
26. `ADR/Specs/domains/purchasing.md`
27. `ADR/Specs/domains/people-hr.md`
28. `ADR/Specs/domains/marketing.md`
29. `ADR/Specs/domains/support.md`
30. `ADR/Specs/domains/workshop.md`
31. `ADR/Specs/domains/analytics-bi.md`
32. `ADR/Specs/domains/organization.md`

Motivo:

Depois dos Platform Services, os dominios devem definir processos, entidades e contratos usando a base comum, sem recriar infraestrutura.

### 3.7 Implementacao

33. `ADR/Specs/implementation/release-01-foundation-commercial.md`

Motivo:

Depois das decisoes arquiteturais, a Release 1 define a primeira implementacao estrutural real, sem tratar o produto como MVP.

## 4. Indice dos Specs

| Spec | Responsabilidade |
|---|---|
| `platform-services/permission-security.md` | RBAC, ABAC, escopo, permissoes, IA/MCP com Permission Guard |
| `platform-services/audit.md` | Auditoria de negocio, before/after, LGPD, trilhas, integridade |
| `platform-services/observability.md` | Logs, metricas, traces, health checks, alertas, runbooks |
| `platform-services/cache.md` | Redis, TTL, invalidacao, locks, idempotencia, rate limit e cache operacional |
| `platform-services/localization.md` | Localidade, fuso horario, moeda, formatos, calendario comercial, endereco e regionalizacao |
| `platform-services/search.md` | Busca global, busca por modulo, FTS, pgvector, RAG, ranking |
| `platform-services/ai-service.md` | AI Gateway, Context Manager, Prompt Builder, tools, MCP, simulacoes |
| `platform-services/pricing.md` | Preco, tabela, margem, desconto, comissao, Flex, aprovacao |
| `platform-services/tax.md` | Calculo tributario, CFOP, CST/CSOSN, NCM, CEST, validacao fiscal |
| `platform-services/approval.md` | Aprovacoes, alcadas, roteamento de aprovadores, decisoes, delegacao, escalonamento e SLA |
| `platform-services/communication.md` | Mensagens, templates, canais, preferencias, conversas, entregas externas e status de envio |
| `platform-services/notification.md` | Notificacoes internas, fila de atencao, badges, leitura, silencio, agrupamento e preferencias |
| `platform-services/integration.md` | Adapters externos, SEFAZ, bancos, WhatsApp, webhooks, retries |
| `platform-services/files-storage.md` | Metadados de arquivos, storage S3, anexos, XML, DANFE, payloads |
| `platform-services/reporting-print.md` | Relatorios, PDFs, exports, templates, print jobs |
| `platform-services/scheduler.md` | Jobs, schedules, retries, dead letter, reprocessamento |
| `engineering/testing-ci-cd.md` | Testes, gates, OpenAPI, migrations, CI/CD, deploy e rollback |
| `engineering/development-mcp.md` | MCP de desenvolvimento, indice documental, tools, resources e regras de qualidade |
| `domains/commercial.md` | Vendas, PDV, orcamentos, canais, contratos, campanhas e politica comercial |
| `domains/crm.md` | Clientes, parceiros, carteira, relacionamento, pos-venda, RFM, LTV, recompra e churn |
| `domains/financial.md` | Transacoes, contas, baixas, conciliacao, caixa, credito e fluxo financeiro |
| `domains/fiscal.md` | NF-e, NFC-e, NFS-e, lifecycle fiscal, rejeicoes, eventos, compliance e relacao com Tax/Integration |
| `domains/product-catalog.md` | Produtos, servicos, categorias, marcas, codigos, imagens, atributos e qualidade cadastral |
| `domains/inventory.md` | Estoque, inventario fisico, disponibilidade, reserva, validade, lote, custo e warehouse map |
| `domains/logistics.md` | Separacao, conferencia, expedicao, rotas, entregas, ocorrencias, comprovantes e Kanban operacional |
| `domains/purchasing.md` | Requisicoes, cotacoes, pedidos de compra, recebimento, fornecedores, custo e reposicao |
| `domains/people-hr.md` | Funcionarios, perfil, departamentos, metas, comissoes, folha, eSocial e contexto funcional |
| `domains/marketing.md` | Campanhas, audiencias, origem, atribuicao, CAC, ROI, ROAS, canais e automacoes promocionais |
| `domains/support.md` | Tickets, atendimento, filas, SLA, incidentes, base de conhecimento, satisfacao e escalonamento |
| `domains/workshop.md` | Oficina, ordem de servico, veiculos, checklists, mecanicos, pecas, retrabalho e historico tecnico |
| `domains/analytics-bi.md` | Metricas, dashboards, widgets, projections analiticas, read models, drill-down e Copiloto contextual |
| `domains/organization.md` | Grupo, empresas, unidades, departamentos, equipes, centros de resultado, hierarquia e escopo |
| `implementation/release-01-foundation-commercial.md` | Primeira implementacao estrutural: fundacao tecnica, comercial, PDV, orcamento, pricing, estoque, aprovacao e read models |

## 5. Mapa de dependencias

```text
Permission & Security
├── Audit
├── Cache
├── Localization
├── Search
├── AI Service
├── Pricing
├── Tax
├── Approval
├── Notification
├── Integration
├── File & Storage
├── Reporting & Print
└── Scheduler

Audit
├── Observability
├── Cache
├── Localization
├── AI Service
├── Integration
├── File & Storage
├── Reporting & Print
├── Pricing
├── Tax
├── Approval
├── Notification
└── Scheduler

Search
├── Cache
├── Localization
├── AI Service
├── File & Storage
├── Reporting & Print
└── Analytics / Read Models

Integration
├── Tax / Fiscal Engine
├── Communication Service
├── File & Storage
└── Scheduler

Scheduler
├── Cache
├── Localization
├── Integration
├── File & Storage
├── Search
├── Reporting & Print
├── Analytics
└── AI Service

Localization
├── Tax / Fiscal Engine
├── Reporting & Print
├── Communication Service
├── Analytics / Read Models
└── Applications
```

## 6. Relação com ADRs

| ADR | Specs impactados |
|---|---|
| ADR-017 Identity | Permission, Audit, Observability |
| ADR-019B BPO | Permission, Audit, Scheduler, Integration, AI |
| ADR-019C Platform Services | Todos os Specs de Platform Services |
| ADR-020 Source of Truth / Read Models | Search, AI, Reporting, Observability, Audit, Cache, Localization |
| ADR-007 Business Domains | Pricing, Tax, Approval, Integration |
| ADR-008 Documents | Files, Reporting, Audit, Approval |
| ADR-005 Organization | Organization, Permission, Localization |
| ADR-010 Transactions | Audit, Reporting, Integration, Scheduler |

## 7. Regras de evolucao

### 7.1 Quando criar novo Spec

Crie novo Spec quando existir:

- Novo Platform Service.
- Novo Domain Engine relevante.
- Contrato operacional transversal.
- Processo tecnico recorrente.
- Decisao que exige criterios de aceite.

### 7.2 Quando criar novo ADR

Crie novo ADR apenas quando houver decisao arquitetural dificil de reverter.

Exemplos:

- Trocar banco principal.
- Adotar microservicos.
- Adotar Kafka.
- Adotar Temporal como motor oficial.
- Alterar o modelo universal de dados.
- Alterar estrategia de tenancy.

### 7.3 Quando atualizar Spec existente

Atualize Spec existente quando:

- A decisao arquitetural continua a mesma.
- O contrato precisa de detalhe.
- Um endpoint novo pertence ao mesmo servico.
- Um risco ou criterio de aceite precisa ser refinado.

## 8. Sequencia sugerida para implementacao

### 8.1 Base minima

1. Permission & Security.
2. Audit.
3. Observability.
4. Cache.
5. Localization.
6. Search.

### 8.2 IA contextual

7. AI Service.
8. MCP tools com Permission Guard.
9. Retrieval usando Search.

### 8.3 Fluxos comerciais e fiscais

10. Commercial Domain.
11. CRM Domain.
12. Financial Domain.
13. Fiscal Domain.
14. Product Catalog Domain.
15. Inventory Domain.
16. Logistics Domain.
17. Purchasing Domain.
18. People & HR Domain.
19. Marketing Domain.
20. Support Domain.
21. Workshop Domain.
22. Analytics & BI Domain.
23. Organization Domain.
24. Pricing.
25. Tax.
26. Approval.
27. Communication.
28. Notification.
29. Integration.
30. File & Storage.

### 8.4 Operacao

31. Reporting & Print.
32. Scheduler.
33. Testing, Quality Gates & CI/CD.
34. Development MCP.

## 9. Estado atual

Specs criados:

```text
ADR/Specs/engineering/testing-ci-cd.md
ADR/Specs/engineering/development-mcp.md
ADR/Specs/domains/analytics-bi.md
ADR/Specs/domains/commercial.md
ADR/Specs/domains/crm.md
ADR/Specs/domains/financial.md
ADR/Specs/domains/fiscal.md
ADR/Specs/domains/inventory.md
ADR/Specs/domains/logistics.md
ADR/Specs/domains/marketing.md
ADR/Specs/domains/organization.md
ADR/Specs/domains/people-hr.md
ADR/Specs/domains/product-catalog.md
ADR/Specs/domains/purchasing.md
ADR/Specs/domains/support.md
ADR/Specs/domains/workshop.md
ADR/Specs/implementation/release-01-foundation-commercial.md
ADR/Specs/platform-services/ai-service.md
ADR/Specs/platform-services/approval.md
ADR/Specs/platform-services/audit.md
ADR/Specs/platform-services/cache.md
ADR/Specs/platform-services/communication.md
ADR/Specs/platform-services/files-storage.md
ADR/Specs/platform-services/integration.md
ADR/Specs/platform-services/localization.md
ADR/Specs/platform-services/notification.md
ADR/Specs/platform-services/observability.md
ADR/Specs/platform-services/permission-security.md
ADR/Specs/platform-services/pricing.md
ADR/Specs/platform-services/reporting-print.md
ADR/Specs/platform-services/scheduler.md
ADR/Specs/platform-services/search.md
ADR/Specs/platform-services/tax.md
```

## 10. Proximos Specs candidatos

Specs que podem ser criados depois, se necessario:

- Nenhum candidato imediato. Novos Specs devem surgir apenas quando houver novo Platform Service, dominio ou contrato operacional relevante.

## 11. Observacao final

A pasta `ADR/Specs/` nao substitui os ADRs.

Ela traduz as decisoes arquiteturais em contratos praticos para desenvolvimento, validacao, seguranca, operacao e evolucao do ERP.
