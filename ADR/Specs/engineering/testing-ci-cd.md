# Spec — Testing, Quality Gates & CI/CD

Versao: 0.1  
Status: Proposta tecnica inicial  
Data: 20/07/2026  
Base arquitetural: ADR-019A, ADR-019B, ADR-019C, ADR-020, Stack.md, Specs/platform-services/observability.md, Specs/platform-services/audit.md

## 1. Objetivo

Definir a estrategia de testes, qualidade, CI/CD, deploy, rollback e verificacoes obrigatorias do Premium Lub ERP.

Este Spec transforma a arquitetura em disciplina de entrega.

Ele deve cobrir:

- Testes unitarios.
- Testes de integracao.
- Testes HTTP/API.
- Testes de contrato OpenAPI.
- Testes E2E.
- Testes de UI.
- Testes de permissao.
- Testes de jobs.
- Testes de integracao externa.
- Testes de IA/MCP.
- Migrations.
- CI.
- CD.
- Deploy.
- Rollback.
- Gates minimos.

## 2. Problema

Uma arquitetura forte pode falhar na entrega se nao houver gates de qualidade.

Riscos comuns:

- Frontend compila localmente, mas quebra no deploy.
- API muda contrato e quebra mobile/web/MCP.
- Migration passa em dev e falha em producao.
- Permissao funciona na UI, mas falha no backend.
- IA chama tool sem permissao.
- Job assíncrono falha silenciosamente.
- Integração duplica operação por falta de idempotência.
- Relatório exporta dado sensível sem teste.
- Deploy sem rollback confiável.

O projeto precisa de uma esteira que detecte erro cedo.

## 3. Decisão

O Premium Lub ERP deve adotar uma estrategia de qualidade por camadas:

```text
Local checks
↓
Pull Request checks
↓
Contract checks
↓
Integration checks
↓
E2E checks
↓
Staging deploy
↓
Smoke tests
↓
Production deploy
↓
Post-deploy monitoring
↓
Rollback se necessário
```

Stack inicial recomendada:

```text
GitHub Actions
Docker Compose
pnpm
TypeScript
Vitest ou Jest
Supertest
Playwright
OpenAPI
Prisma migrations
Sentry releases
Prometheus/Grafana checks
```

## 4. Princípios

### 4.1 Build quebrado bloqueia entrega

Nenhum deploy deve seguir com build, lint ou typecheck quebrado.

### 4.2 Contrato é produto

OpenAPI, schemas, eventos e tool contracts devem ser testados.

### 4.3 Permissão é teste obrigatório

Fluxos sensíveis devem ter testes de allow e deny.

### 4.4 Migration é código crítico

Migration deve ser revisada, testada e reversível ou compensável.

### 4.5 E2E cobre fluxo crítico, não tudo

Playwright deve focar nos fluxos que quebram negócio:

- Login.
- PDV.
- Orçamento.
- Venda.
- Cliente.
- Estoque.
- NF-e.
- Transações.
- Permissões.
- IA com contexto.

### 4.6 Deploy precisa de rollback

Deploy sem rollback é aposta, não engenharia.

### 4.7 Observabilidade valida produção

CI passa antes. Observabilidade confirma depois.

## 5. Tipos de teste

### 5.1 Unit tests

Testam funções, regras e serviços pequenos.

Alvos:

- Pricing formulas.
- Tax validation.
- Permission decisions.
- Search ranking.
- AI prompt builder.
- Data parsers.
- Utility functions.

### 5.2 Integration tests

Testam serviços com dependências reais ou controladas.

Alvos:

- API + PostgreSQL.
- API + Redis.
- Scheduler + BullMQ.
- File Service + MinIO.
- Search + PostgreSQL FTS/pgvector.
- Permission + Audit.

### 5.3 HTTP/API tests

Testam endpoints.

Ferramenta recomendada:

```text
Supertest
```

Alvos:

- Status code.
- Validação.
- Autenticação.
- Permissão.
- Payload.
- Erro padronizado.

### 5.4 Contract tests

Garantem compatibilidade entre backend, frontend, mobile, MCP e integrações.

Contratos:

- OpenAPI.
- Zod schemas.
- Event schemas.
- Tool schemas.
- Webhook schemas.

### 5.5 E2E tests

Ferramenta recomendada:

```text
Playwright
```

Alvos:

- Fluxos de usuário.
- Navegação.
- Forms.
- Drawers.
- Tabelas.
- Busca.
- Chat/Copiloto.
- Responsividade mínima.

### 5.6 Visual and UX checks

Para telas premium, screenshot e verificação visual são importantes.

Alvos:

- Layout quebrado.
- Texto vazando.
- Drawer fora da tela.
- Sidebar/topbar quebradas.
- Dropdown sem scroll.
- Gráfico invisível.
- Botões desalinhados.

### 5.7 Job tests

Testam tarefas assíncronas.

Alvos:

- Retry.
- Dead letter.
- Idempotência.
- Falha recuperável.
- Falha permanente.
- Reprocessamento manual.

### 5.8 AI/MCP tests

Testam IA como sistema controlado, não só texto bonito.

Alvos:

- Context Manager.
- Permission Guard.
- Tool Router.
- Tool schemas.
- Retrieval.
- Resposta estruturada.
- Bloqueio de dados fora do escopo.

## 6. Gates locais

### 6.1 Frontend

Comandos esperados por aplicação web:

```text
pnpm lint
pnpm build
pnpm test
```

Quando houver Playwright:

```text
pnpm test:e2e
```

### 6.2 Backend

Comandos esperados:

```text
pnpm lint
pnpm typecheck
pnpm test
pnpm test:integration
pnpm build
```

### 6.3 Banco

Comandos esperados:

```text
pnpm prisma validate
pnpm prisma migrate diff
pnpm test:migrations
```

## 7. Gates de Pull Request

### 7.1 Obrigatórios

Todo PR deve executar:

- Install limpo.
- Lint.
- Typecheck.
- Unit tests.
- Build.
- OpenAPI validation.
- Migration validation, se houver schema.

### 7.2 Condicionais

Executar quando arquivos relevantes mudarem:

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

### 7.3 Bloqueios

PR deve bloquear se:

- Build falhar.
- Typecheck falhar.
- Migration perigosa não aprovada.
- OpenAPI quebrar contrato sem versionamento.
- Teste de permissão sensível falhar.
- E2E crítico falhar.
- Lint detectar erro crítico.

## 8. Gates por ambiente

### 8.1 Development

Pode aceitar dados mockados e testes parciais.

Mas deve manter:

- Typecheck.
- Build.
- Lint.
- Testes unitários principais.

### 8.2 Staging

Deve simular produção.

Obrigatório:

- Deploy com migrations.
- Smoke tests.
- E2E crítico.
- Health checks.
- Observability ativa.
- Seeds controladas.

### 8.3 Production

Obrigatório:

- Build versionado.
- Migrations aprovadas.
- Backup antes de migration destrutiva.
- Deploy rastreável.
- Health check pós-deploy.
- Smoke tests pós-deploy.
- Monitoramento de erro e latência.
- Plano de rollback.

## 9. Migrations

### 9.1 Regras

Migration deve:

- Ser versionada.
- Ser revisável.
- Ter plano de rollback ou compensação.
- Evitar locks longos.
- Evitar alteração destrutiva sem etapa intermediária.
- Ser testada em base parecida com produção.

### 9.2 Mudanças perigosas

Exigem revisão explícita:

- Drop column.
- Drop table.
- Rename column.
- Alter type.
- Constraint nova em tabela grande.
- Índice pesado sem estratégia.
- Backfill grande síncrono.

### 9.3 Estratégia expand/contract

Preferir:

```text
1. Expandir schema
2. Deploy app compatível
3. Backfill assíncrono
4. Validar dados
5. Remover campo antigo em deploy posterior
```

## 10. OpenAPI e contratos

### 10.1 OpenAPI

Toda API pública ou consumida por frontend/mobile/MCP deve ter contrato.

### 10.2 Diff de contrato

CI deve detectar:

- Endpoint removido.
- Campo obrigatório adicionado.
- Tipo alterado.
- Enum reduzido.
- Status code removido.
- Schema incompatível.

### 10.3 Versionamento

Breaking change exige:

- Nova versão.
- Compatibilidade temporária.
- Migração dos consumidores.
- Comunicação no changelog.

## 11. Eventos e schemas

### 11.1 Eventos

Eventos devem ter schema.

Exemplos:

```text
sale.closed
invoice.issued
pricing.flex.used
tax.validation.blocked
integration.request.failed
audit.record.created
```

### 11.2 Compatibilidade

Regras:

- Adicionar campo opcional é permitido.
- Remover campo é breaking.
- Renomear campo é breaking.
- Alterar semântica é breaking.

## 12. IA e MCP

### 12.1 Tool contracts

Toda tool deve ter:

```text
name
input_schema
output_schema
required_permission
risk_level
reads_data
writes_data
audit_required
```

### 12.2 Testes obrigatórios

Para tool sensível:

- Usuário autorizado consegue executar.
- Usuário sem permissão recebe bloqueio.
- Audit record é criado.
- Dados fora do escopo não aparecem.
- Erro é padronizado.

### 12.3 Golden tests de resposta

Para Copilotos:

- Pergunta esperada.
- Contexto controlado.
- Facts esperados.
- Ação permitida/bloqueada.
- Formato de resposta.

Não testar texto exato quando isso gerar fragilidade desnecessária.

Testar estrutura, fatos e restrições.

## 13. Segurança

### 13.1 Checks obrigatórios

- Dependências vulneráveis.
- Secrets no repositório.
- Variáveis obrigatórias.
- Headers de segurança.
- CORS.
- Permissões.
- Rate limit.
- Sanitização de input.

### 13.2 Secret scanning

CI deve falhar se detectar:

- API key.
- Token.
- Private key.
- Certificado.
- Senha.

### 13.3 Permissões

Toda ação sensível deve ter teste de:

```text
allow
deny
approval_required
scope_denied
```

## 14. Frontend

### 14.1 Gates

- Lint.
- Build.
- Typecheck, quando separado.
- Testes de componentes críticos.
- Playwright para fluxo crítico.
- Verificação de responsividade em telas sensíveis.

### 14.2 Fluxos prioritários

```text
login
vendas/pdv
orcamento
transacoes
nfe
inventario
estoque
analytics
lub-ai
perfil
```

### 14.3 Regressões visuais conhecidas

Criar checks para:

- Topbar.
- Sidebar.
- Search dropdown.
- Chat input.
- Drawers.
- Tabelas responsivas.
- Charts.
- Warehouse map.
- Kanban.

## 15. Backend

### 15.1 Gates

- Lint.
- Typecheck.
- Unit tests.
- Integration tests.
- HTTP tests.
- Build.
- Migration validation.
- OpenAPI generation/validation.

### 15.2 Fluxos prioritários

```text
auth
permission
pricing
tax
search
ai
integration
file
reporting
scheduler
audit
```

## 16. Deploy

### 16.1 Artefato versionado

Cada deploy deve ter:

- Commit SHA.
- Versão.
- Ambiente.
- Build ID.
- Migrations aplicadas.
- Release no Sentry.

### 16.2 Deploy inicial recomendado

```text
GitHub Actions
Docker Compose
Nginx ou Caddy
PostgreSQL
Redis
API
Workers
Frontend buildado
```

### 16.3 Ordem de deploy

Recomendação:

```text
1. Backup quando necessário
2. Rodar migrations seguras
3. Subir backend compatível
4. Subir workers
5. Subir frontend
6. Rodar smoke tests
7. Monitorar erros e métricas
```

## 17. Rollback

### 17.1 Tipos

```text
frontend_rollback
backend_rollback
worker_rollback
config_rollback
database_compensation
feature_flag_disable
```

### 17.2 Regra importante

Rollback de código é simples.

Rollback de banco pode ser perigoso.

Por isso migrations devem preferir expand/contract e compatibilidade progressiva.

### 17.3 Quando rollback é obrigatório

- Health check falha.
- Erro crítico sobe após deploy.
- Login quebra.
- PDV quebra.
- NF-e quebra.
- Financeiro quebra.
- Permissão sensível falha.
- Migration causa erro operacional.

## 18. Feature flags

### 18.1 Uso

Usar feature flags para:

- Nova tela.
- Novo fluxo.
- Nova integração.
- Nova regra de preço.
- Nova tool de IA.
- Novo relatório sensível.

### 18.2 Cuidados

Flag não substitui permissão.

Flag liga/desliga funcionalidade.  
Permissão decide quem pode usar.

## 19. Ambientes

### 19.1 Ambientes mínimos

```text
local
development
staging
production
```

### 19.2 Dados

Produção não deve ser copiada para dev sem anonimização.

Staging pode usar:

- Seed sintética.
- Snapshot anonimizado.
- Dados mockados controlados.

## 20. Observabilidade pós-deploy

### 20.1 Janela de observação

Após deploy, observar:

- Error rate.
- Latência.
- Jobs falhos.
- Dead letters.
- Falhas de integração.
- Custos de IA.
- Login.
- Fluxos críticos.

### 20.2 Critérios de falha

Rollback ou hotfix se:

- Erro crítico persistente.
- Fluxo financeiro/fiscal quebrado.
- Falha de autenticação generalizada.
- Aumento forte de erro frontend.
- Filas críticas travadas.

## 21. CI/CD pipeline sugerido

### 21.1 Pull Request

```text
checkout
setup node
install
lint
typecheck
unit tests
build
openapi validate
migration validate
conditional e2e
```

### 21.2 Main branch

```text
checkout
install
lint
typecheck
unit + integration tests
build artifacts
docker build
push image/artifact
deploy staging
smoke tests
manual approval for production
deploy production
post-deploy smoke
```

### 21.3 Nightly

```text
full e2e
dependency audit
contract compatibility
reindex dry-run
migration dry-run
backup restore test
```

## 22. Critérios mínimos por fase

### 22.1 Protótipo

Obrigatório:

- Build.
- Lint.
- Sem erro de runtime óbvio.
- Dados mockados centralizados.
- UI crítica validada manualmente.

### 22.2 MVP operacional

Obrigatório:

- Unit tests em regras críticas.
- Integration tests em Platform Services críticos.
- OpenAPI validado.
- Migrations testadas.
- E2E nos fluxos críticos.
- Observabilidade básica.
- Rollback documentado.

### 22.3 Produção consolidada

Obrigatório:

- CI/CD completo.
- Contract tests.
- Feature flags.
- Smoke tests automáticos.
- Backup restore test.
- SLOs.
- Runbooks.
- Auditoria de deploy.

## 23. Métricas de qualidade

### 23.1 Técnicas

```text
build_success_rate
test_success_rate
deploy_frequency
lead_time_to_deploy
rollback_count
change_failure_rate
mean_time_to_restore
e2e_failure_count
openapi_breaking_change_count
migration_failure_count
```

### 23.2 Produto/UX

```text
frontend_error_count
critical_flow_completion_rate
search_no_result_rate
ai_tool_failure_rate
pdv_checkout_error_rate
report_generation_failure_rate
```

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

Não será definido agora:

- Plataforma paga específica de CI/CD.
- Kubernetes.
- Canary deploy completo.
- Blue/green completo.
- Mutation testing obrigatório.
- Pact obrigatório.
- Chaos engineering.
- Testes de carga completos.

Esses itens podem entrar quando houver maturidade e necessidade real.

## 26. Critérios de aceite

Este Spec será considerado implementado quando:

- Existir pipeline de PR com lint, typecheck, testes e build.
- Existir validação de OpenAPI.
- Migrations forem validadas antes do deploy.
- Fluxos críticos tiverem E2E mínimo.
- Tools de IA/MCP tiverem testes de permissão.
- Jobs críticos tiverem testes de retry/idempotência.
- Deploy gerar artefato versionado.
- Produção tiver smoke test pós-deploy.
- Rollback estiver documentado.
- Observabilidade pós-deploy estiver ativa.

## 27. Próximos passos

1. Definir scripts padrão por pacote/app.
2. Criar workflow GitHub Actions inicial.
3. Definir OpenAPI generation/validation.
4. Definir strategy de migrations Prisma.
5. Criar suite Playwright mínima para frontend web.
6. Criar smoke tests de API.
7. Criar checklist de deploy e rollback.
8. Criar `Specs/README.md` com índice dos Specs.
