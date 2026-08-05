# Specs — Lub System

Versao: 0.2  
Status: Indice de referencia  
Data: 25/07/2026

## 1. Objetivo

Este diretorio concentra Specs tecnicas derivadas dos ADRs do Lub System.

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

## 3. Estrutura da pasta

```text
Specs/
├── README.md
├── platform-services/
├── domains/
├── models/
├── engineering/
├── implementation/
└── external-systems/
```

## 4. Ordem de leitura recomendada

### 4.1 Fundacao de controle

1. `ADR/Specs/platform-services/permission-security.md`
2. `ADR/Specs/platform-services/audit.md`
3. `ADR/Specs/platform-services/observability.md`
4. `ADR/Specs/platform-services/cache.md`
5. `ADR/Specs/platform-services/localization.md`

Motivo:

Permissao, auditoria, observabilidade, cache e localizacao definem o que pode acontecer, quem fez, como operar o sistema, como acelerar leituras e como preservar contexto regional.

### 4.2 Fundacao de inteligencia e contexto

6. `ADR/Specs/platform-services/search.md`
7. `ADR/Specs/platform-services/ai-service.md`

Motivo:

Busca e IA dependem diretamente de permissao, auditoria, read models e contexto.

### 4.3 Fundacao de processos e configuracao

8. `ADR/Specs/platform-services/workflow.md`
9. `ADR/Specs/platform-services/business-rules.md`
10. `ADR/Specs/platform-services/configuration.md`

Motivo:

Workflow, Business Rules e Configuration sao os motores centrais de processos, decisoes e parametrizacao da plataforma.

### 4.4 Modelos universais

11. `ADR/Specs/models/resources.md`
12. `ADR/Specs/models/parties.md`
13. `ADR/Specs/models/assets.md`
14. `ADR/Specs/models/places.md`
15. `ADR/Specs/models/relationships.md`
16. `ADR/Specs/models/attributes.md`

Motivo:

Os modelos universais definem a linguagem comum do sistema: Resources, Parties, Assets, Places, Relationships e Attributes.

### 4.5 Servicos de negocio transversais

8. `ADR/Specs/platform-services/pricing.md`
9. `ADR/Specs/platform-services/tax.md`
10. `ADR/Specs/platform-services/approval.md`

Motivo:

Pricing, Tax e Approval sao centrais para venda, orcamento, fiscal, financeiro, compras, analytics e IA.

### 4.6 Fronteira externa e arquivos

11. `ADR/Specs/platform-services/communication.md`
12. `ADR/Specs/platform-services/notification.md`
13. `ADR/Specs/platform-services/integration.md`
14. `ADR/Specs/platform-services/files-storage.md`

Motivo:

Comunicacao define mensagens, templates e canais. Notification organiza atencao interna, badges e filas operacionais. Integracoes executam adapters externos. Arquivos sustentam NF-e, bancos, WhatsApp, e-mail, comprovantes, XML, DANFE, contratos e payloads brutos.

### 4.7 Saida, automacao e entrega

15. `ADR/Specs/platform-services/reporting-print.md`
16. `ADR/Specs/platform-services/scheduler.md`
17. `ADR/Specs/engineering/testing-ci-cd.md`
18. `ADR/Specs/engineering/development-mcp.md`

Motivo:

Relatorios, impressao, jobs, rotinas, CI/CD e o MCP de desenvolvimento transformam a arquitetura em operacao confiavel
e reduzem divergencia entre implementacao e documentacao.

### 4.8 Dominios de negocio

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

### 4.9 Implementacao

33. `ADR/Specs/implementation/release-01-foundation-commercial.md`
34. `ADR/Specs/implementation/release-02-advanced-features.md`

Motivo:

Depois das decisoes arquiteturais, a Release 1 define a primeira implementacao estrutural real, sem tratar o produto como MVP. A Release 2 expande com integracoes externas e funcionalidades avancadas.

### 4.10 Migracao frontend

35. `ADR/Specs/implementation/frontend-migration-tanstack-rhf-zod.md`

Motivo:

Documenta o plano de implementacao pratica das tecnologias decididas no Stack.md (TanStack Query, React Hook Form, Zod) para os fluxos criticos da Release 1.

## 5. Indice dos Specs

| Spec | Responsabilidade |
|---|---|
| `platform-services/permission-security.md` | RBAC, ABAC, escopo, permissoes, IA/MCP com Permission Guard |
| `platform-services/audit.md` | Auditoria de negocio, before/after, LGPD, trilhas, integridade |
| `platform-services/observability.md` | Logs, metricas, traces, health checks, alertas, runbooks |
| `platform-services/cache.md` | Redis, TTL, invalidacao, locks, idempotencia, rate limit e cache operacional |
| `platform-services/localization.md` | Localidade, fuso horario, moeda, formatos, calendario comercial, endereco e regionalizacao |
| `platform-services/search.md` | Busca global, busca por modulo, FTS, pgvector, RAG, ranking |
| `platform-services/ai-service.md` | AI Gateway, Context Manager, Prompt Builder, tools, MCP, simulacoes |
| `platform-services/workflow.md` | Orquestracao de processos, estados, transicoes, tarefas e historico |
| `platform-services/business-rules.md` | Regras de negocio declarativas, avaliacao, prioridade e rule sets |
| `platform-services/configuration.md` | Configuracoes dinamicas, feature flags, escopo hierarquico e versionamento |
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
| `domains/vehicle-fleet.md` | Frota de veiculos, motoristas, manutencao preventiva, abastecimento, licenciamento, seguro, inspecoes, telemetria e indicadores |
| `domains/analytics-bi.md` | Metricas, dashboards, widgets, projections analiticas, read models, drill-down e Copiloto contextual |
| `domains/organization.md` | Grupo, empresas, unidades, departamentos, equipes, centros de resultado, hierarquia e escopo |
| `models/resources.md` | Modelo universal de Resources: identidade, ciclo de vida, tipos e operacoes basicas |
| `models/parties.md` | Modelo universal de Parties: pessoas, organizacoes, roles, capabilities e enderecos |
| `models/assets.md` | Modelo universal de Assets: produtos, servicos, kits, catalogo, fiscal e composicao |
| `models/places.md` | Modelo universal de Places: hierarquia de locais, enderecos, capacidade e configuracoes |
| `models/relationships.md` | Modelo universal de Relationships: conexoes entre Resources, tipos e temporalidade |
| `models/attributes.md` | Modelo universal de Attributes: definicoes, valores, tipos, heranca e historico |
| `implementation/release-01-foundation-commercial.md` | Primeira implementacao estrutural: fundacao tecnica, comercial, PDV, orcamento, pricing, estoque, aprovacao e read models |
| `implementation/release-02-advanced-features.md` | Segunda implementacao estrutural: integracoes externas, workflow designer, analytics, mobile e performance |
| `implementation/frontend-migration-tanstack-rhf-zod.md` | Migracao frontend: TanStack Query, React Hook Form, Zod — plano por sprint, padroes, criterios de aceite |
| `external-systems/Marketing-Platforms.md` | Meta Ads, Google Ads, Instagram, Facebook, lead capture, pixel tracking, UTM, audiencias, LGPD |

## 6. Mapa de dependencias

```text
Permission & Security
├── Audit
├── Cache
├── Localization
├── Search
├── AI Service
├── Workflow
├── Business Rules
├── Configuration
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
├── Workflow
├── Business Rules
├── Configuration
└── Scheduler

Workflow
├── Business Rules
├── Approval
├── Communication
├── Configuration
├── Organizational Engine
└── Event Bus

Business Rules
├── Configuration
├── Workflow
├── Approval
└── Organizational Engine

Configuration
├── Organizational Engine
├── Cache
├── Audit
└── Event Bus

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

## 7. Relação com ADRs

| ADR | Specs impactados |
|---|---|
| ADR-003 Workflow & Event Bus | Workflow, Integration, Scheduler, AI |
| ADR-004 Business Rules | Business Rules, Pricing, Tax, Approval, Workflow |
| ADR-005 Organization | Organization, Permission, Localization, Configuration |
| ADR-007 Business Domains | Pricing, Tax, Approval, Integration, Todos domains |
| ADR-008 Documents | Files, Reporting, Audit, Approval |
| ADR-009 Resources | Models (Resources, Parties, Assets, Places), Permission, Audit |
| ADR-010 Transactions | Audit, Reporting, Integration, Scheduler, Approval |
| ADR-011 Parties | Models/Parties, Organization, Commercial, Financial |
| ADR-012 Assets | Models/Assets, Product Catalog, Inventory, Workshop |
| ADR-013 Places | Models/Places, Organization, Inventory, Logistics |
| ADR-014 Relationships | Models/Relationships, Organization, Product Catalog |
| ADR-015 Attributes | Models/Attributes, Product Catalog, Search |
| ADR-016 Lifecycle | Workflow, Fiscal, Documents, Models |
| ADR-017 Identity | Permission, Audit, Observability, Localization, Todos models |
| ADR-018 Approval | Approval, Workflow, Communication, Pricing |
| ADR-019 Communication | Communication, Approval, Workflow, Notification |
| ADR-019B BPO | Permission, Audit, Scheduler, Integration, AI, Workflow |
| ADR-019C Platform Services | Todos os Specs de Platform Services |
| ADR-020 Source of Truth / Read Models | Search, AI, Reporting, Observability, Audit, Cache, Localization |
| ADR-021 Configuration | Configuration, Business Rules, Workflow, Approval, Communication |

## 8. Regras de evolucao

### 8.1 Quando criar novo Spec

Crie novo Spec quando existir:

- Novo Platform Service.
- Novo Domain Engine relevante.
- Contrato operacional transversal.
- Processo tecnico recorrente.
- Decisao que exige criterios de aceite.

### 8.2 Quando criar novo ADR

Crie novo ADR apenas quando houver decisao arquitetural dificil de reverter.

Exemplos:

- Trocar banco principal.
- Adotar microservicos.
- Adotar Kafka.
- Adotar Temporal como motor oficial.
- Alterar o modelo universal de dados.
- Alterar estrategia de tenancy.

### 8.3 Quando atualizar Spec existente

Atualize Spec existente quando:

- A decisao arquitetural continua a mesma.
- O contrato precisa de detalhe.
- Um endpoint novo pertence ao mesmo servico.
- Um risco ou criterio de aceite precisa ser refinado.

## 9. Sequencia sugerida para implementacao

### 9.1 Base minima

1. Permission & Security.
2. Audit.
3. Observability.
4. Cache.
5. Localization.
6. Search.

### 9.2 Motores de processo e configuracao

7. Workflow.
8. Business Rules.
9. Configuration.

### 9.3 IA contextual

10. AI Service.
11. MCP tools com Permission Guard.
12. Retrieval usando Search.

### 9.4 Modelos universais

13. Resource Model.
14. Party Model.
15. Asset Model.
16. Place Model.
17. Relationship Model.
18. Attribute Model.

### 9.5 Fluxos comerciais e fiscais

19. Commercial Domain.
20. CRM Domain.
21. Financial Domain.
22. Fiscal Domain.
23. Product Catalog Domain.
24. Inventory Domain.
25. Logistics Domain.
26. Purchasing Domain.
27. People & HR Domain.
28. Marketing Domain.
29. Support Domain.
30. Workshop Domain.
31. Analytics & BI Domain.
32. Organization Domain.
33. Pricing.
34. Tax.
35. Approval.
36. Communication.
37. Notification.
38. Integration.
39. File & Storage.

### 9.6 Operacao

40. Reporting & Print.
41. Scheduler.
42. Testing, Quality Gates & CI/CD.
43. Development MCP.

## 10. Estado atual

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
ADR/Specs/domains/vehicle-fleet.md
ADR/Specs/models/resources.md
ADR/Specs/models/parties.md
ADR/Specs/models/assets.md
ADR/Specs/models/places.md
ADR/Specs/models/relationships.md
ADR/Specs/models/attributes.md
ADR/Specs/implementation/release-01-foundation-commercial.md
ADR/Specs/implementation/release-02-advanced-features.md
ADR/Specs/platform-services/ai-service.md
ADR/Specs/platform-services/approval.md
ADR/Specs/platform-services/audit.md
ADR/Specs/platform-services/business-rules.md
ADR/Specs/platform-services/cache.md
ADR/Specs/platform-services/communication.md
ADR/Specs/platform-services/configuration.md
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
ADR/Specs/platform-services/workflow.md
ADR/Specs/external-systems/Marketing-Platforms.md
```

## 11. Proximos Specs candidatos

Specs que podem ser criados depois, se necessario:

- Nenhum candidato imediato. Novos Specs devem surgir apenas quando houver novo Platform Service, dominio ou contrato operacional relevante.

## 12. Observacao final

A pasta `ADR/Specs/` nao substitui os ADRs.

Ela traduz as decisoes arquiteturais em contratos praticos para desenvolvimento, validacao, seguranca, operacao e evolucao do ERP.
