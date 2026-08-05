# Index — Arquitetura Lub System

Versao: 1.0  
Status: indice mestre  
Data: 20/07/2026

## 1. Objetivo

Este documento organiza a documentacao arquitetural atual do Lub System.

Use este arquivo como ponto de entrada para leitura de ADRs, Specs, Stack e releases estruturais.

## 2. Hierarquia oficial

```text
README.md
↓
ADR/Index.md
↓
ADR/
↓
Stack.md
↓
ADR/Specs/
↓
Implementacao estrutural
```

## 3. Fontes oficiais atuais

| Documento | Papel |
|---|---|
| `README.md` | Entrada geral do repositorio |
| `ADR/00Blueprint.md` | Documento mestre da arquitetura |
| `ADR/*.md` | Decisoes arquiteturais aceitas |
| `Stack.md` | Stack tecnica recomendada e compativel com os ADRs |
| `ADR/Specs/README.md` | Indice dos contratos operacionais |
| `ADR/Specs/platform-services/*.md` | Contratos dos Platform Services |
| `ADR/Specs/domains/*.md` | Contratos dos dominios de negocio |
| `ADR/Specs/models/*.md` | Contratos dos modelos universais |
| `ADR/Specs/engineering/testing-ci-cd.md` | Qualidade, testes, CI/CD e criterios tecnicos |
| `ADR/Specs/engineering/development-mcp.md` | MCP de desenvolvimento para contexto documental, regras e validacao |
| `ADR/Specs/implementation/release-01-foundation-commercial.md` | Primeira implementacao estrutural |
| `ADR/Specs/implementation/release-02-advanced-features.md` | Segunda implementacao estrutural |

## 4. Material legado ou de apoio

| Caminho | Tratamento |
|---|---|
| `Docs/` | Material legado, rascunhos, propostas e documentos antigos. Usar apenas como referencia historica quando necessario. |
| `Fluxo-compra.md` | Documento avulso de apoio. Deve ser incorporado futuramente em Specs de Compras se continuar valido. |

Regra:

Se houver divergencia entre material legado e documentacao oficial atual, prevalece esta ordem:

```text
ADR/00Blueprint.md
↓
ADRs numerados
↓
Stack.md
↓
ADR/Specs/README.md
↓
ADR/Specs especificos
↓
ADR/Specs/implementation
↓
Docs/ como historico
```

## 5. Ordem de leitura recomendada

### 5.1 Para entender a arquitetura

1. `ADR/00Blueprint.md`
2. `ADR/01ADR.md`
3. `ADR/02ADR.md`
4. `ADR/03ADR.md`
5. `ADR/04ADR.md`
6. `ADR/05ADR.md`
7. `ADR/06ADR.md`
8. `ADR/07ADR.md`
9. `ADR/19AADR.md`
10. `ADR/19BADR.md`
11. `ADR/19CADR.md`
12. `ADR/20ADR.md`
13. `ADR/21ADR.md`
14. `ADR/22ADR.md`
15. `ADR/23ADR.md`
16. `ADR/24ADR.md`

### 5.2 Para entender os modelos universais

1. `ADR/08ADR.md`
2. `ADR/09ADR.md`
3. `ADR/10ADR.md`
4. `ADR/11ADR.md`
5. `ADR/12ADR.md`
6. `ADR/13ADR.md`
7. `ADR/14ADR.md`
8. `ADR/15ADR.md`
9. `ADR/16ADR.md`
10. `ADR/17ADR.md`

### 5.3 Para entender motores transversais

1. `ADR/18ADR.md`
2. `ADR/19ADR.md`
3. `ADR/19AADR.md`
4. `ADR/19BADR.md`
5. `ADR/19CADR.md`
6. `ADR/21ADR.md`

### 5.4 Para implementar

1. `Stack.md`
2. `ADR/Specs/README.md`
3. `ADR/Specs/platform-services/permission-security.md`
4. `ADR/Specs/platform-services/audit.md`
5. `ADR/Specs/platform-services/observability.md`
6. `ADR/Specs/platform-services/cache.md`
7. `ADR/Specs/platform-services/localization.md`
8. `ADR/Specs/platform-services/search.md`
9. `ADR/Specs/platform-services/ai-service.md`
10. `ADR/Specs/platform-services/workflow.md`
11. `ADR/Specs/platform-services/business-rules.md`
12. `ADR/Specs/platform-services/configuration.md`
13. `ADR/Specs/engineering/development-mcp.md`
14. `ADR/Specs/implementation/release-01-foundation-commercial.md`
15. `ADR/Specs/implementation/frontend-migration-tanstack-rhf-zod.md`

## 6. Indice de ADRs

| ADR | Documento | Tema |
|---|---|---|
| Blueprint | `ADR/00Blueprint.md` | Arquitetura mestre da Business Operating Platform |
| ADR-001 | `ADR/01ADR.md` | Arquitetura orientada a processos de negocio |
| ADR-002 | `ADR/02ADR.md` | Arquitetura dos motores do ERP |
| ADR-003 | `ADR/03ADR.md` | Workflow Engine e Event Bus |
| ADR-004 | `ADR/04ADR.md` | Business Rules Engine |
| ADR-005 | `ADR/05ADR.md` | Organizational Engine |
| ADR-006 | `ADR/06ADR.md` | ERP Core |
| ADR-007 | `ADR/07ADR.md` | Business Domain Architecture |
| ADR-008 | `ADR/08ADR.md` | Universal Document Model |
| ADR-009 | `ADR/09ADR.md` | Universal Resource Model |
| ADR-010 | `ADR/10ADR.md` | Universal Transaction Model |
| ADR-011 | `ADR/11ADR.md` | Universal Party Model |
| ADR-012 | `ADR/12ADR.md` | Universal Assets & Catalog Model |
| ADR-013 | `ADR/13ADR.md` | Universal Place Model |
| ADR-014 | `ADR/14ADR.md` | Universal Relationship Model |
| ADR-015 | `ADR/15ADR.md` | Universal Attribute Model |
| ADR-016 | `ADR/16ADR.md` | Universal Lifecycle Model |
| ADR-017 | `ADR/17ADR.md` | Universal Identity Model |
| ADR-018 | `ADR/18ADR.md` | Approval Engine |
| ADR-019 | `ADR/19ADR.md` | Communication Engine |
| ADR-019A | `ADR/19AADR.md` | Core Engine Architecture Pattern |
| ADR-019B | `ADR/19BADR.md` | Business Process Orchestrator |
| ADR-019C | `ADR/19CADR.md` | Platform Services Architecture |
| ADR-020 | `ADR/20ADR.md` | Source of Truth, Projections e Read Models |
| ADR-021 | `ADR/21ADR.md` | Configuration Engine |
| ADR-022 | `ADR/22ADR.md` | External Systems Architecture |
| ADR-023 | `ADR/23ADR.md` | Integration Platform |
| ADR-024 | `ADR/24ADR.md` | Integration Governance |

## 7. Indice de Specs

O indice detalhado dos Specs fica em:

```text
ADR/Specs/README.md
```

Categorias:

- `ADR/Specs/platform-services/`
- `ADR/Specs/domains/`
- `ADR/Specs/models/`
- `ADR/Specs/engineering/`
- `ADR/Specs/implementation/`

## 8. Release de implementacao atual

Release ativa:

```text
ADR/Specs/implementation/release-01-foundation-commercial.md
```

Nome:

```text
Release 1 — Fundacao Operacional Comercial
```

Esta release nao deve ser tratada como MVP, prototipo ou versao descartavel.

Proxima release planejada:

```text
ADR/Specs/implementation/release-02-advanced-features.md
```

Nome:

```text
Release 2 — Advanced Features and Integrations
```

Specs de migração ativos:

```text
ADR/Specs/implementation/frontend-migration-tanstack-rhf-zod.md
```

Nome:

```text
Migração Frontend — TanStack Query + React Hook Form + Zod
```

## 9. Regras para evoluir a documentacao

### 9.1 Criar novo ADR

Crie ADR apenas quando houver uma decisao arquitetural dificil de reverter.

Exemplos:

- trocar banco principal;
- adotar microservicos;
- adotar Kafka;
- adotar Temporal;
- alterar modelo universal;
- alterar estrategia de tenancy.

#### Checklist de Aderência para Novos ADRs

Antes de finalizar um novo ADR, verifique:

- [ ] **Referência ao Blueprint:** O ADR cita o Blueprint (00) corretamente?
- [ ] **Relacionamentos:** Todos os ADRs relacionados estão listados com tipo de relação (Complementa / Depende de / Estende)?
- [ ] **Vocabulário:** Usa termos consistentes com o Glossário (Blueprint Seção 21)?
- [ ] **Fonte da Verdade:** Se aplicável, indica seu papel como fonte da verdade?
- [ ] **Diagrama:** Inclui diagrama de arquitetura alinhado ao mestre (Blueprint Seção 23)?
- [ ] **Matriz de Rastreabilidade:** Atualiza a Seção 22 do Blueprint?
- [ ] **Status:** Define status correto (Proposto / Aceito / Depreciado)?
- [ ] **Versionamento:** Inclui versão e data no cabeçalho?

### 9.2 Criar novo Spec

Crie Spec quando houver:

- novo Platform Service;
- novo dominio;
- contrato operacional transversal;
- processo tecnico recorrente;
- release estrutural nova;
- criterio de aceite importante para implementacao.

### 9.3 Atualizar documento existente

Atualize documento existente quando:

- a decisao continua a mesma;
- apenas o contrato ficou mais detalhado;
- um endpoint ou evento pertence a um servico ja documentado;
- um risco precisa ser refinado;
- um criterio de aceite precisa ser adicionado.

## 10. Proximo passo recomendado

O proximo passo recomendado e iniciar a implementacao da Release 1 seguindo:

```text
ADR/Specs/implementation/release-01-foundation-commercial.md
```

Antes de escrever codigo, confirmar:

- estrutura real do backend;
- Docker Compose;
- PostgreSQL;
- Redis;
- Prisma;
- NestJS;
- contratos OpenAPI iniciais;
- seeds oficiais da Release 1.
