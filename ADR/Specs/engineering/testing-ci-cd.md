# Spec — Testing, Quality Gates & CI/CD

Versão: 0.1 · Status: Proposta técnica inicial · Data: 20/07/2026
Base: ADR-019A, ADR-019B, ADR-019C, ADR-020, Stack.md, Specs/platform-services/observability.md, Specs/platform-services/audit.md

## 1. Objetivo

Estratégia de testes, qualidade, CI/CD, deploy, rollback e verificações obrigatórias — transforma a arquitetura em disciplina de entrega.

Cobre: testes unitários, integração, HTTP/API, contrato OpenAPI, E2E, UI, permissão, jobs, integração externa, IA/MCP, migrations, CI, CD, deploy, rollback, gates mínimos.

## 2. Problema

Uma arquitetura forte pode falhar na entrega sem gates de qualidade. Riscos comuns: frontend compila local mas quebra no deploy; API muda contrato e quebra mobile/web/MCP; migration passa em dev e falha em produção; permissão funciona na UI mas falha no backend; IA chama tool sem permissão; job assíncrono falha silenciosamente; integração duplica operação por falta de idempotência; relatório exporta dado sensível sem teste; deploy sem rollback confiável.

O projeto precisa de uma esteira que detecte erro cedo.

## 3. Decisão

**Estratégia de qualidade por camadas:**
```text
Local checks → PR checks → Contract checks → Integration checks → E2E checks
→ Staging deploy → Smoke tests → Production deploy → Post-deploy monitoring → Rollback se necessário
```

**Stack recomendada:** GitHub Actions, Docker Compose, pnpm, TypeScript, Vitest ou Jest, Supertest, Playwright, OpenAPI, Prisma migrations, Sentry releases, Prometheus/Grafana checks.

## 4. Princípios

1. **Build quebrado bloqueia entrega** — nenhum deploy segue com build/lint/typecheck quebrado.
2. **Contrato é produto** — OpenAPI, schemas, eventos e tool contracts devem ser testados.
3. **Permissão é teste obrigatório** — fluxos sensíveis precisam de testes allow e deny.
4. **Migration é código crítico** — revisada, testada, reversível ou compensável.
5. **E2E cobre fluxo crítico, não tudo** — Playwright focado em: login, PDV, orçamento, venda, cliente, estoque, NF-e, transações, permissões, IA com contexto.
6. **Deploy precisa de rollback** — sem rollback é aposta, não engenharia.
7. **Observabilidade valida produção** — CI passa antes; observabilidade confirma depois.

## 5. Tipos de teste

| Tipo | Alvos |
|---|---|
| **Unit** | Pricing formulas, tax validation, permission decisions, search ranking, AI prompt builder, data parsers, utility functions |
| **Integration** | API+PostgreSQL, API+Redis, Scheduler+BullMQ, File Service+MinIO, Search+PostgreSQL FTS/pgvector, Permission+Audit |
| **HTTP/API** (Supertest) | Status code, validação, autenticação, permissão, payload, erro padronizado |
| **Contract** | OpenAPI, Zod schemas, event schemas, tool schemas, webhook schemas — compatibilidade backend/frontend/mobile/MCP/integrações |
| **E2E** (Playwright) | Fluxos de usuário, navegação, forms, drawers, tabelas, busca, chat/copiloto, responsividade mínima |
| **Visual/UX** | Layout quebrado, texto vazando, drawer fora da tela, sidebar/topbar quebradas, dropdown sem scroll, gráfico invisível, botões desalinhados |
| **Jobs** | Retry, dead letter, idempotência, falha recuperável/permanente, reprocessamento manual |
| **AI/MCP** | Context Manager, Permission Guard, Tool Router, tool schemas, retrieval, resposta estruturada, bloqueio de dados fora do escopo |

## 6. Gates locais

**Frontend:** `pnpm lint`, `pnpm build`, `pnpm test` (+ `pnpm test:e2e` quando houver Playwright)

**Backend:** `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm test:integration`, `pnpm build`

**Banco:** `pnpm prisma validate`, `pnpm prisma migrate diff`, `pnpm test:migrations`

## 7. Gates de Pull Request

**Obrigatórios em todo PR:** install limpo, lint, typecheck, unit tests, build, OpenAPI validation, migration validation (se houver schema).

**Condicionais por arquivo alterado:**

| Mudança | Gate |
|---|---|
| Frontend | build + lint + testes de UI aplicáveis |
| Backend API | HTTP tests + OpenAPI diff |
| Prisma/schema | migration tests |
| Permission | allow/deny tests |
| AI/MCP | tool contract + permission tests |
| Scheduler/jobs | job tests |
| Integration | adapter contract tests |
| UI crítica | Playwright/screenshot |

**Bloqueios:** build falhar, typecheck falhar, migration perigosa não aprovada, OpenAPI quebrar contrato sem versionamento, teste de permissão sensível falhar, E2E crítico falhar, lint com erro crítico.

## 8. Gates por ambiente

- **Development** — aceita dados mockados e testes parciais, mas mantém typecheck, build, lint, testes unitários principais.
- **Staging** — simula produção: deploy com migrations, smoke tests, E2E crítico, health checks, observability ativa, seeds controladas.
- **Production** — build versionado, migrations aprovadas, backup antes de migration destrutiva, deploy rastreável, health check pós-deploy, smoke tests pós-deploy, monitoramento de erro/latência, plano de rollback.

## 9. Migrations

**Regras:** versionada, revisável, com plano de rollback ou compensação, evitar locks longos, evitar alteração destrutiva sem etapa intermediária, testada em base parecida com produção.

**Mudanças perigosas** (exigem revisão explícita): drop column/table, rename column, alter type, constraint nova em tabela grande, índice pesado sem estratégia, backfill grande síncrono.

**Estratégia expand/contract (preferida):**
```text
1. Expandir schema → 2. Deploy app compatível → 3. Backfill assíncrono
→ 4. Validar dados → 5. Remover campo antigo em deploy posterior
```

## 10. OpenAPI e contratos

Toda API pública ou consumida por frontend/mobile/MCP deve ter contrato OpenAPI.

**CI detecta no diff:** endpoint removido, campo obrigatório adicionado, tipo alterado, enum reduzido, status code removido, schema incompatível.

**Breaking change exige:** nova versão, compatibilidade temporária, migração dos consumidores, comunicação no changelog.

## 11. Eventos e schemas

Eventos devem ter schema — ex.: `sale.closed, invoice.issued, pricing.flex.used, tax.validation.blocked, integration.request.failed, audit.record.created`

**Compatibilidade:** adicionar campo opcional é permitido; remover campo, renomear campo ou alterar semântica é **breaking**.

## 12. IA e MCP

**Tool contract obrigatório:** `name, input_schema, output_schema, required_permission, risk_level, reads_data, writes_data, audit_required`

**Testes obrigatórios para tool sensível:** usuário autorizado consegue executar; usuário sem permissão recebe bloqueio; audit record é criado; dados fora do escopo não aparecem; erro é padronizado.

**Golden tests de resposta (Copilotos):** pergunta esperada, contexto controlado, facts esperados, ação permitida/bloqueada, formato de resposta. Testar estrutura, fatos e restrições — não texto exato (gera fragilidade desnecessária).

## 13. Segurança

**Checks obrigatórios:** dependências vulneráveis, secrets no repositório, variáveis obrigatórias, headers de segurança, CORS, permissões, rate limit, sanitização de input.

**Secret scanning** — CI falha se detectar API key, token, private key, certificado, senha.

**Permissões** — toda ação sensível precisa de teste: `allow, deny, approval_required, scope_denied`

## 14. Frontend

**Gates:** lint, build, typecheck (quando separado), testes de componentes críticos, Playwright para fluxo crítico, verificação de responsividade em telas sensíveis.

**Fluxos prioritários:** `login, vendas/pdv, orcamento, transacoes, nfe, inventario, estoque, analytics, lub-ai, perfil`

**Regressões visuais conhecidas** — checks para: topbar, sidebar, search dropdown, chat input, drawers, tabelas responsivas, charts, warehouse map, kanban.

## 15. Backend

**Gates:** lint, typecheck, unit tests, integration tests, HTTP tests, build, migration validation, OpenAPI generation/validation.

**Fluxos prioritários:** `auth, permission, pricing, tax, search, ai, integration, file, reporting, scheduler, audit`

## 16. Deploy

**Artefato versionado deve ter:** commit SHA, versão, ambiente, build ID, migrations aplicadas, release no Sentry.

**Stack inicial:** GitHub Actions, Docker Compose, Nginx ou Caddy, PostgreSQL, Redis, API, Workers, Frontend buildado.

**Ordem de deploy:**
```text
1. Backup quando necessário → 2. Rodar migrations seguras → 3. Subir backend compatível
→ 4. Subir workers → 5. Subir frontend → 6. Rodar smoke tests → 7. Monitorar erros e métricas
```

## 17. Rollback

**Tipos:** `frontend_rollback, backend_rollback, worker_rollback, config_rollback, database_compensation, feature_flag_disable`

**Regra importante:** rollback de código é simples; rollback de banco pode ser perigoso — por isso migrations devem preferir expand/contract e compatibilidade progressiva.

**Rollback obrigatório quando:** health check falha, erro crítico sobe após deploy, login quebra, PDV quebra, NF-e quebra, financeiro quebra, permissão sensível falha, migration causa erro operacional.

## 18. Feature flags

**Usar para:** nova tela, novo fluxo, nova integração, nova regra de preço, nova tool de IA, novo relatório sensível.

**Cuidado:** flag não substitui permissão — flag liga/desliga funcionalidade; permissão decide quem pode usar.

## 19. Ambientes

**Mínimos:** `local, development, staging, production`

**Dados:** produção não deve ser copiada para dev sem anonimização. Staging pode usar seed sintética, snapshot anonimizado ou dados mockados controlados.

## 20. Observabilidade pós-deploy

**Janela de observação:** error rate, latência, jobs falhos, dead letters, falhas de integração, custos de IA, login, fluxos críticos.

**Critérios de rollback/hotfix:** erro crítico persistente, fluxo financeiro/fiscal quebrado, falha de autenticação generalizada, aumento forte de erro frontend, filas críticas travadas.

## 21. CI/CD pipeline sugerido

**Pull Request:** checkout → setup node → install → lint → typecheck → unit tests → build → openapi validate → migration validate → conditional e2e

**Main branch:** checkout → install → lint → typecheck → unit+integration tests → build artifacts → docker build → push image/artifact → deploy staging → smoke tests → manual approval for production → deploy production → post-deploy smoke

**Nightly:** full e2e → dependency audit → contract compatibility → reindex dry-run → migration dry-run → backup restore test

## 22. Critérios mínimos por fase

- **Protótipo** — build, lint, sem erro de runtime óbvio, dados mockados centralizados, UI crítica validada manualmente.
- **MVP operacional** — unit tests em regras críticas, integration tests em Platform Services críticos, OpenAPI validado, migrations testadas, E2E nos fluxos críticos, observabilidade básica, rollback documentado.
- **Produção consolidada** — CI/CD completo, contract tests, feature flags, smoke tests automáticos, backup restore test, SLOs, runbooks, auditoria de deploy.

## 23. Métricas de qualidade

**Técnicas:** `build_success_rate, test_success_rate, deploy_frequency, lead_time_to_deploy, rollback_count, change_failure_rate, mean_time_to_restore, e2e_failure_count, openapi_breaking_change_count, migration_failure_count`

**Produto/UX:** `frontend_error_count, critical_flow_completion_rate, search_no_result_rate, ai_tool_failure_rate, pdv_checkout_error_rate, report_generation_failure_rate`

## 24. Riscos

| Risco | Mitigação |
|---|---|
| Teste demais travar entrega | Pirâmide de testes e E2E focado |
| Teste de menos permitir regressão | Gates mínimos obrigatórios |
| Migration quebrar produção | Expand/contract e dry-run |
| Contrato quebrar frontend/mobile/MCP | OpenAPI diff e tool schema checks |
| IA burlar permissão | Testes allow/deny por tool |
| Deploy sem volta | Rollback e feature flags |
| E2E instável ser ignorado | Fluxos críticos pequenos e determinísticos |

## 25. Fora de escopo nesta versão

Plataforma paga específica de CI/CD, Kubernetes, canary deploy completo, blue/green completo, mutation testing obrigatório, Pact obrigatório, chaos engineering, testes de carga completos. Podem entrar quando houver maturidade e necessidade real.

## 26. Critérios de aceite

- Pipeline de PR com lint, typecheck, testes e build existe; OpenAPI é validado.
- Migrations validadas antes do deploy; fluxos críticos têm E2E mínimo.
- Tools de IA/MCP têm testes de permissão; jobs críticos têm testes de retry/idempotência.
- Deploy gera artefato versionado; produção tem smoke test pós-deploy.
- Rollback está documentado; observabilidade pós-deploy está ativa.

## 27. Próximos passos

1. Definir scripts padrão por pacote/app.
2. Criar workflow GitHub Actions inicial.
3. Definir OpenAPI generation/validation.
4. Definir strategy de migrations Prisma.
5. Criar suite Playwright mínima para frontend web.
6. Criar smoke tests de API.
7. Criar checklist de deploy e rollback.
8. Criar `Specs/README.md` com índice dos Specs.