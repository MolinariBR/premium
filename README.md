# Premium Lub ERP

Plataforma empresarial para a Premium Lub, desenhada para substituir fluxos operacionais hoje dispersos em ERP legado, planilhas, telas isoladas e processos manuais.

O projeto nao e apenas um frontend. Ele esta sendo estruturado como uma **Business Operating Platform**: um ERP modular, multiempresa, multiunidade, orientado por dominios de negocio, Platform Services, eventos, read models e inteligencia contextual.

## Estado Atual

O repositorio contem:

- `Frontend-user`: ERP web operacional/prototipado em React, com paginas de vendas, estoque, inventario, NF-e, analytics, pessoas, suporte, notificacoes e outros modulos.
- `Frontend-store`: loja virtual em React/Vite.
- `Landingpage`: site institucional/landing page em React/Vite.
- `Frontend-app`: prototipo mobile HTML/CSS/JS puro para fluxos de PDV, estoque e perfil.
- `lub-ai-backend`: backend atual de apoio para Lub AI.
- `mcp-server`: servidor MCP atual usado pelos testes de IA.
- `Backend`: pasta reservada para a nova implementacao backend estrutural.
- `ADR`: decisoes arquiteturais.
- `ADR/Specs`: contratos operacionais derivados dos ADRs.
- `Stack.md`: stack tecnica recomendada.

## Documentacao Oficial

Comece por:

1. `ADR/Index.md`
2. `ADR/00Blueprint.md`
3. `Stack.md`
4. `ADR/Specs/README.md`
5. `ADR/Specs/implementation/release-01-foundation-commercial.md`

Ordem de autoridade documental:

```text
ADR/00Blueprint.md
ADRs numerados
Stack.md
ADR/Specs/README.md
ADR/Specs especificos
ADR/Specs/implementation
Docs/ e documentos antigos como apoio historico
```

`Docs/` contem material legado, propostas, rascunhos e documentos auxiliares. Use como referencia historica, nao como fonte principal quando houver divergencia com ADRs, Stack ou Specs.

## Arquitetura

A arquitetura segue este fluxo conceitual:

```text
Aplicacoes
↓
APIs
↓
Workflow
↓
Business Process Orchestrator
↓
Business Rules Engine
↓
Platform Services / Domain Engines
↓
Transactions
↓
Events
↓
Projections / Read Models
↓
Analytics / AI
```

Principios principais:

- PostgreSQL como fonte de verdade.
- pgvector para busca semantica e recuperacao de contexto, nao como LLM.
- Monolito modular antes de microservicos.
- Backend como autoridade de regra, permissao e auditoria.
- Frontend usando dados por services/contratos, nao mock solto em tela.
- IA sempre mediada por permissao, contexto, auditoria e ferramentas controladas.

## Stack Recomendada

Resumo da stack definida em `Stack.md`:

| Camada | Tecnologia |
|---|---|
| Backend | Node.js, TypeScript, NestJS |
| HTTP | Fastify |
| Banco | PostgreSQL |
| Vetores | pgvector |
| ORM | Prisma |
| Cache | Redis |
| Filas | BullMQ |
| Eventos | Outbox Pattern + PostgreSQL |
| API | OpenAPI / Swagger |
| Web | React, TypeScript, Vite |
| UI | Tailwind, shadcn/ui, Lucide |
| Charts | Recharts |
| Estado servidor web | TanStack Query |
| Testes | Vitest/Jest, Supertest, Playwright |
| Deploy inicial | Docker Compose |

## Estrutura do Repositorio

```text
.
├── ADR/
│   ├── 00Blueprint.md
│   ├── 01ADR.md ... 20ADR.md
│   ├── Index.md
│   ├── decisao.md
│   └── Specs/
│       ├── README.md
│       ├── domains/
│       ├── engineering/
│       ├── implementation/
│       └── platform-services/
├── Stack.md
├── Backend/
├── Frontend-user/
├── Frontend-store/
├── Frontend-app/
├── Landingpage/
├── lub-ai-backend/
├── mcp-server/
└── Docs/
```

## Aplicacoes

### Frontend-user

ERP web principal.

```bash
cd Frontend-user
pnpm install
pnpm dev
```

Comandos:

```bash
pnpm lint
pnpm build
pnpm preview
```

### Frontend-store

Loja virtual.

```bash
cd Frontend-store
pnpm install
pnpm dev
```

Comandos:

```bash
pnpm lint
pnpm build
pnpm preview
```

### Landingpage

Landing page institucional.

```bash
cd Landingpage
pnpm install
pnpm dev
```

Comandos:

```bash
pnpm lint
pnpm build
pnpm preview
```

### Frontend-app

Prototipo mobile estatico em HTML/CSS/JS puro.

Abra diretamente os arquivos no navegador, por exemplo:

```text
Frontend-app/login.html
Frontend-app/home.html
Frontend-app/pdv-home.html
Frontend-app/estoque-home.html
```

### lub-ai-backend

Backend atual de apoio ao Lub AI.

```bash
cd lub-ai-backend
npm install
npm run dev
```

### mcp-server

Servidor MCP usado pelos fluxos de IA.

```bash
cd mcp-server
npm install
npm run build
npm start
```

## Release de Implementacao Atual

A implementacao estrutural ativa e:

```text
ADR/Specs/implementation/release-01-foundation-commercial.md
```

Nome:

```text
Release 1 — Fundacao Operacional Comercial
```

Essa release nao deve ser tratada como MVP nem prototipo descartavel.

Ela define a primeira fatia real da plataforma:

- Identity/Auth.
- Permission Guard.
- Organization.
- Audit.
- Outbox.
- Cache.
- Localization.
- Catalog.
- CRM.
- Inventory availability.
- Pricing.
- Commercial cart.
- Quote.
- Sale.
- Approval.
- Notification.
- Read model workers.
- Frontend conectado a contratos reais ou adapters de desenvolvimento.

## Regras de Desenvolvimento

- Nao duplicar regra de negocio no frontend.
- Nao usar mock solto em componente como verdade do sistema.
- Seeds e fixtures devem ficar centralizados.
- Toda acao sensivel deve passar por permissao no backend.
- Toda alteracao relevante deve gerar auditoria.
- Escritas com evento devem usar outbox.
- Read models podem alimentar telas, mas nao substituem fonte de verdade.
- IA deve respeitar o mesmo escopo de permissao do usuario.
- O MCP de desenvolvimento deve usar `ADR/Specs/engineering/development-mcp.md` como contrato, sem depender do
  `mcp-server` prototipo ou do `lub-ai-backend`.

## Verificacao

Fluxos frontend atuais:

```bash
cd Frontend-user
pnpm lint
pnpm build
```

```bash
cd Frontend-store
pnpm lint
pnpm build
```

```bash
cd Landingpage
pnpm lint
pnpm build
```

Fluxos IA/MCP:

```bash
cd mcp-server
npm run build
```

```bash
cd lub-ai-backend
npm run dev
```

Observacao: os comandos acima sao dos componentes atuais de apoio. O MCP de desenvolvimento novo deve ser projetado
separadamente conforme `ADR/Specs/engineering/development-mcp.md`.

## Proximo Passo

Iniciar a implementacao da Release 1 no `Backend/`, seguindo:

```text
ADR/Specs/implementation/release-01-foundation-commercial.md
```

Antes de codar pesado, confirmar:

- estrutura real do backend;
- Docker Compose;
- PostgreSQL;
- Redis;
- Prisma;
- NestJS;
- contratos OpenAPI iniciais;
- seeds oficiais da Release 1.
