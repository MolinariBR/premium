# Stack do Projeto — Lub System

|            |                              |
|------------|------------------------------|
| **Versão** | 0.5                          |
| **Status** | Decisão arquitetural vigente |
| **Data**   | 26/07/2026                   |

---

## Changelog (resumo)

- **v0.5** — Frontend-landing formalizado como quinto Package (4.5); Frontend-store e Frontend-landing isolados em VPS próprio por segurança (4.2, 4.5, 12.1); Frontend-app fora do fluxo GitHub Actions/PM2/VPS (4.3); tabelas de domínio, scripts e ambiente local reorganizadas na seção 12.
- **v0.4** — Package Docker deixa de ser um compose único e passa a ser um compose isolado por serviço (4.4).
- **v0.3** — APIs externas de negócio detalhadas por categoria (8.4); LiteLLM definido como Model Gateway (6.4); pgvector vs OpenSearch esclarecido como papéis complementares, não redundantes (6.7).
- **v0.2** — Frontend-erp/Admin/Store unificados em uma stack (4.2); Mobile renomeado para Frontend-app; Docker formalizado como Package (4.4); pgvector detalhado para uso com LLM (6.3).

Detalhamento completo de cada mudança de versão está no Anexo A (seção 19).

[⬆ Voltar ao sumário](#sumário)

---

## Sumário

1. [Objetivo](#1-objetivo)
2. [Princípios de escolha](#2-princípios-de-escolha)
3. [Stack definida](#3-stack-definida)
4. [Packages do projeto](#4-packages-do-projeto)
   - 4.1 [Backend](#41-backend)
   - 4.2 [Frontend-erp / Frontend-admin / Frontend-store](#42-frontend-erp--frontend-admin--frontend-store)
   - 4.3 [Frontend-app](#43-frontend-app)
   - 4.4 [Docker](#44-docker)
   - 4.5 [Frontend-landing](#45-frontend-landing)
5. [Banco de dados](#5-banco-de-dados)
6. [IA, LLM e pgvector](#6-ia-llm-e-pgvector)
7. [Frontend web — diretrizes e módulos](#7-frontend-web--diretrizes-e-módulos)
8. [Integrações](#8-integrações)
9. [Comunicação](#9-comunicação)
10. [Observabilidade](#10-observabilidade)
11. [Segurança e permissões](#11-segurança-e-permissões)
12. [Deploy e infraestrutura](#12-deploy-e-infraestrutura)
    - 12.5 [Domínios por Package](#125-domínios-por-package)
    - 12.6 [Scripts de build/deploy por Package](#126-scripts-de-builddeploy-por-package)
    - 12.7 [Frontend apontados para a API e Docker](#127-frontend-apontados-para-a-api-backend-e-docker-testes-api-evolution-litellm)
13. [Testes](#13-testes)
14. [Tecnologias fora da Release 1](#14-tecnologias-fora-da-release-1)
15. [Evolução por fases](#15-evolução-por-fases)
16. [Decisões fechadas](#16-decisões-fechadas)
17. [Documentos complementares](#17-documentos-complementares)
18. [Conclusão](#18-conclusão)
19. [Anexo A — Changelog detalhado](#19-anexo-a--changelog-detalhado)

---

## 1. Objetivo

Este documento define a stack oficial do Lub System, alinhada aos ADRs existentes e às decisões arquiteturais já consolidadas.

A stack não deve ser escolhida apenas por preferência técnica. Ela precisa sustentar:

- ERP modular e evolutivo.
- Operação multiempresa e multiunidade.
- Plataforma com Platform Services reutilizáveis.
- Business Process Orchestrator para processos compostos.
- Separação entre escrita operacional e leitura analítica.
- IA com contexto, auditoria, permissões e dados estruturados.
- Integrações fiscais, financeiras, comerciais e operacionais.
- Evolução gradual sem começar com complexidade desnecessária.

[⬆ Voltar ao sumário](#sumário)

---

## 2. Princípios de escolha

### 2.1 Compatibilidade com os ADRs

A stack precisa respeitar a arquitetura definida nos ADRs:

```text
Aplicações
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

### 2.2 Modularidade antes de microserviços

A decisão para a Release 1 é um monólito modular bem dividido, com fronteiras claras por domínio e serviço de plataforma.
Microserviços ficam fora da Release 1. Eles só entram em nova decisão arquitetural quando houver necessidade real de
escala, deploy independente ou isolamento operacional.

### 2.3 PostgreSQL como fonte de verdade

PostgreSQL deve ser o banco operacional principal.

Ele concentra:

- Dados transacionais.
- Documentos de negócio.
- Recursos.
- Eventos.
- Projeções.
- Read models.
- Auditoria.
- Dados estruturados para IA.

### 2.4 pgvector não é a LLM

pgvector deve ser usado como camada de busca vetorial e memória semântica. Ele não substitui o modelo de linguagem. O papel dele é permitir:

- RAG.
- Busca semântica.
- Recuperação de contexto.
- Similaridade entre documentos, clientes, produtos, eventos e processos.
- Memória operacional da empresa.

pgvector coexiste com OpenSearch (busca semântica exposta ao usuário) sem redundância — detalhamento em 6.7.

### 2.5 IA sempre com contexto e permissão

A IA não deve acessar dados diretamente sem mediação. O fluxo definido é:

```text
Usuário
↓
Aplicação
↓
API
↓
AI Gateway
↓
Permission Guard
↓
Context Manager
↓
Search / Read Models / pgvector
↓
Prompt Builder
↓
LLM
↓
Audit / Events
↓
Resposta
```

### 2.6 Evolução por fases

A stack deve permitir começar simples e crescer com segurança.

Evitar decisões prematuras como Kubernetes, Kafka, microsserviços, search cloud gerenciado ou bancos vetoriais externos
antes de existir volume e maturidade que justifiquem isso.

### 2.7 Dados de desenvolvimento não são placeholders

O projeto não deve usar placeholders, mocks visuais ou dados inventados diretamente em componentes.

Enquanto a API real ainda não estiver completa, as telas devem consumir dados de desenvolvimento derivados de:

- migrations;
- schemas;
- contratos OpenAPI;
- DTOs;
- Prisma schema;
- seeds oficiais;
- read models planejados;
- fixtures de teste compatíveis com o domínio.

Esses dados devem representar a estrutura real do ERP e ficar em camadas próprias de data/service, nunca espalhados na
UI como preenchimento visual.

### 2.8 Arquivos locais e uso controlado de disco

O projeto não deve depender de storage em nuvem para arquivos da Release 1.

Arquivos devem ser tratados em storage local da VPS, com compressão, deduplicação por hash, metadados no PostgreSQL,
rotina de limpeza e backup.

Regras de tratamento:

- XML deve ser preservado em formato original e não convertido para imagem ou PDF como fonte de verdade.
- DANFE/PDF derivado deve ser gerado sob demanda ou cacheado de forma controlada.
- Imagens enviadas devem ser comprimidas e normalizadas antes da persistência.
- PDFs enviados devem passar por compressão antes da persistência.
- Arquivos temporários devem ter TTL e rotina de limpeza.
- Tamanho máximo por tipo de arquivo deve ser definido pelo File Service.

### 2.9 Packages são unidades de decisão, não só de pasta

A partir da versão 0.2, o projeto passa a tratar cada bloco funcional como um **Package** com fronteira e stack próprias, no mesmo padrão de documentação: `Backend`, `Frontend-erp / Frontend-admin / Frontend-store`, `Frontend-app` e `Docker`.

Isso significa que:

- Cada Package tem sua stack, suas dependências e sua regra de escopo documentadas na seção 4, não espalhadas em notas de rodapé.
- Nenhum Package deve existir "por convenção implícita" — se uma tecnologia roda em Docker, Docker é o Package responsável por ela e isso é declarado ali, não tratado como excerção pontual.
- Divergência de stack entre Packages do mesmo tipo (por exemplo, dois frontends React com versões diferentes de Vite) é considerada dívida arquitetural e deve ser corrigida ou justificada explicitamente, nunca deixada implícita.

[⬆ Voltar ao sumário](#sumário)

---

## 3. Stack definida

# Stack Técnica — Release 1

> Legenda de status: ✅ Escolhido · 🔄 Em uso · 🟡 Em migração

---

## 1. Backend — Linguagem, Runtime e Framework

| Camada                  | Tecnologia        | Status | Papel                                                                   |
|-------------------------|-------------------|--------|-------------------------------------------------------------------------|
| Linguagem               | TypeScript        | ✅     | Base comum para API, workers, contratos e validação                     |
| Runtime                 | Node.js           | ✅     | Execução da API, workers e serviços internos                            |
| Framework               | NestJS            | ✅     | Modularidade, DI, guards, interceptors, OpenAPI, estrutura por domínios |
| Adaptador HTTP          | Fastify           | ✅     | Performance e boa compatibilidade com APIs modernas                     |
| Validação               | Zod               | ✅     | Contratos tipados e validação na borda                                  |
| Documentação de API     | OpenAPI / Swagger | ✅     | Contratos claros para web, mobile, integrações e MCP                    |

---

## 2. Dados e Persistência

| Camada                   | Tecnologia                            | Status  | Papel                                                                          |
|--------------------------|---------------------------------------|---------|--------------------------------------------------------------------------------|
| Banco principal          | PostgreSQL                            | ✅      | Fonte de verdade operacional e analítica da Release 1                          |
| Vetores                  | pgvector (índice HNSW)                | ✅      | Busca semântica, RAG e contexto para IA — ver seção 6                          |
| ORM                      | Prisma                                | ✅      | Produtividade, tipagem e migrações controladas                                 |
| SQL avançado             | SQL nativo                            | ✅      | Índices parciais, views, materialized views, pgvector e otimizações específicas|
| Dados de desenvolvimento | Migrations + schemas + seeds oficiais | ✅      | Base das telas antes da API completa, sem placeholders visuais                 |
| Cache                    | Redis                                 | ✅      | Sessões, cache operacional, locks e filas                                      |
| Filas                    | BullMQ                                | ✅      | Jobs assíncronos, retentativas, filas operacionais                             |
| Eventos internos         | Outbox Pattern + PostgreSQL           | ✅      | Consistência entre transação e publicação de eventos                           |
| Busca operacional        | OpenSearch                            | ✅      | Busca textual, filtros, ranking, autocomplete e busca semântica                |
| Busca híbrida (usuário)  | OpenSearch (k-NN + BM25)              | ✅      | Campo de busca semântica do Frontend-erp — ver seção 6.7                       |
| Memória semântica (IA)   | pgvector (HNSW)                       | ✅      | Contexto e RAG da LLM, mediado por permissão — ver seção 6.7                   |

---

## 2.1 IA — Gateway e Provedores

| Camada                     | Tecnologia                            | Status | Papel                                                                                                |
|----------------------------|---------------------------------------|--------|------------------------------------------------------------------------------------------------------|
| Model Gateway              | LiteLLM (proxy self-hosted)           | ✅     | Endpoint único no formato OpenAI para múltiplos provedores de LLM — ver seção 6.4                    |
| AI Gateway (aplicação)     | Módulo próprio do AI Service (NestJS) | ✅     | Permission Guard, Context Manager, Prompt Builder, Audit Trail — não se confunde com o Model Gateway |
| Provedores de LLM          | Qualquer provedor/modelo              | 🟡     | Roteados via LiteLLM; a escolha do LiteLLM existe para não travar em um unico provedor/modelo        |

---

## 3. Storage e Arquivos

| Camada                            | Tecnologia              | Status | Papel                                                          |
|-----------------------------------|-------------------------|--------|----------------------------------------------------------------|
| Storage                           | Filesystem local na VPS |   ✅   | XML, PDFs, imagens, anexos e comprovantes sem storage em nuvem |
| Compressão de imagem              | Sharp                   |   ✅   | Normalização e compressão antes da persistência                |
| Compressão de PDF                 | Ghostscript / qpdf      |   ✅   | Redução de tamanho de PDFs enviados ou gerados                 |

---

## 4. Observabilidade — componente do Package Docker

| Camada           | Tecnologia           | Status | Papel                                     |
|------------------|----------------------|--------|-------------------------------------------|
| Tracing/Métricas | OpenTelemetry        | ✅     | Traces, métricas e correlação de eventos  |
| Logs             | Pino                 | ✅     | Logs estruturados no backend              |
| Erros            | Sentry               | ✅     | Erros frontend/backend e rastreio de releases |
| Métricas         | Prometheus + Grafana | ✅     | Métricas técnicas e operacionais          |

---

## 5. Frontend Web — Frontend-erp / Frontend-admin / Frontend-store

Stack unificada. Os três frontends web operacionais e institucionais internos usam a mesma base técnica — ver seção 4.2 para o motivo da unificação e para diretrizes específicas por aplicação.

| Camada                      | Tecnologia                         | Status| Papel                                                                                                              |
|-----------------------------|------------------------------------|-------|--------------------------------------------------------------------------------------------------------------------|
| Base                        | React 19 + TypeScript + Vite 8     | ✅    | Base comum a Frontend-erp, Frontend-admin e Frontend-store                                                         |
| UI                          | Tailwind + shadcn/ui + Radix       | ✅    | Interface consistente, componível e premium nos três frontends                                                     |
| Ícones                      | Lucide                             | ✅    | Ícones padronizados                                                                                                |
| Charts operacionais         | Recharts                           | ✅    | Gráficos de páginas operacionais                                                                                   |
| Charts analíticos avançados | ECharts                            | ✅    | Analytics Engine, widgets e visualizações densas                                                                   |
| Layout analítico            | react-grid-layout                  | ✅    | Dashboard configurável da Analytics Engine                                                                         |
| Estado local                | Zustand + Context API              | ✅    | Zustand como padrão; Context API em fluxos simples e isolados                                                      |
| Estado servidor             | TanStack Query                     | ✅    | Cache, sincronização e loading states nas integrações reais                                                        |
| Formulários                 | React Hook Form + Zod              | ✅    | Formulários robustos e validados                                                                                   |
| Animações                   | Framer Motion                      | ✅    | Microinterações e transições                                                                                       |
| Mapas                       | OSRM (Open Source Routing Machine) | ✅    | Rastreamento de funcionários apenas no **Frontend-erp**                                                            |
| Interface de chat IA        | OpenUI                             | ✅    | Exclusivo da página dedicada Lub AI Chat, módulo do **Frontend-erp** — não usado em nenhum outro módulo ou frontend|

---

## 5.1 Frontend-landing

Package próprio, com stack não unificada com Frontend-erp/Admin/Store — ver seção 4.5 para o motivo.

| Camada                    | Tecnologia                                                    | Status | Papel                                                               |
|---------------------------|---------------------------------------------------------------|--------|---------------------------------------------------------------------|
| Base                      | React 18 + TypeScript 5.5 + Vite 5 + @vitejs/plugin-react-swc | ✅     | Base do Frontend-landing                                            |
| UI                        | Tailwind custom                                               | ✅     | Composição visual própria da marca institucional                    |
| Ícones                    | Lucide                                                        | ✅     | Ícones padronizados                                                 |
| Animações                 | Framer Motion                                                 | ✅     | Animações institucionais                                            |
| Roteamento                | React Router                                                  | ✅     | Navegação do site institucional                                     |
| SEO                       | @unhead/react + vite-prerender-plugin                         | ✅     | Meta tags e pre-render — crítico por ser superfície pública indexada|

---

## 6. Frontend-app (mobile)

| Camada                           | Tecnologia                                                            | Status | Papel                                                                |
|----------------------------------|-----------------------------------------------------------------------|--------|----------------------------------------------------------------------|
| Framework                        | Flutter + Dart                                                        | ✅     | Base do app mobile                                                   |
| UI                               | Material Design 3                                                     | ✅     | Sistema visual do app, com tokens próprios da Premium Lub            |
| Estado                           | Riverpod                                                              | ✅     | Estado previsível e testável                                         |
| Rotas                            | go_router                                                             | ✅     | Navegação declarativa, deep links e guards por autenticação/permissão|
| HTTP                             | Dio                                                                   | ✅     | Cliente HTTP com interceptors                                        |
| Cliente API                      | OpenAPI client gerado                                                 | ✅     | Contratos sincronizados com a API oficial                            |
| Modelos                          | freezed + json_serializable + build_runner                            | ✅     | Imutabilidade, serialização e tipagem de DTOs                        |
| Banco local                      | SQLite + Drift                                                        | ✅     | Cache offline, fila local, migrations e consultas relacionais        |
| Storage seguro                   | flutter_secure_storage                                                | ✅     | Tokens, credenciais locais e dados sensíveis                         |
| Conectividade                    | connectivity_plus                                                     | ✅     | Detecção de rede e estratégia de sincronização                       |
| Recursos de dispositivo          | permission_handler + mobile_scanner + geolocator + camera             | ✅     | Permissões, leitura de código, localização e captura de imagem       |
| Observabilidade                  | Sentry Flutter                                                        | ✅     | Erros, performance e rastreio de releases no app                     |

---

## 7. Docker — Package próprio

| Camada                | Tecnologia                                                         | Status | Papel                                                                                     |
|-----------------------|--------------------------------------------------------------------|--------|-------------------------------------------------------------------------------------------|
| Runtime de containers | Docker + Docker Compose                                            | ✅     | Executa tudo que **não** é a aplicação principal do Lub System — ver seção 4.4 para escopo|
| Observabilidade       | OpenTelemetry Collector + Prometheus + Grafana + coletores de logs | ✅     | Stack de observabilidade completa                                                         |
| Mensageria WhatsApp   | Evolution API + PostgreSQL próprio + Redis próprio                 | ✅     | Serviço de terceiro cujo deploy oficial é containerizado — ver 4.4                        |
| Testes de integração  | Testcontainers                                                     | ✅     | PostgreSQL, Redis, OpenSearch e dependências reais isoladas em CI/local                   |

---

## 8. Tempo Real e Notificações

| Camada                    | Tecnologia                                             | Status | Papel                                                             |
|---------------------------|--------------------------------------------------------|--------|-------------------------------------------------------------------|
| Comunicação em tempo real | SSE + WebSocket                                        | ✅     | SSE para atualizações gerais e WebSocket para fluxos bidirecionais|
| Notificações mobile       | Firebase Cloud Messaging + flutter_local_notifications | ✅     | Push externo e notificações locais operacionais                   |
| Notificações web          | Firebase Cloud Messaging + flutter_local_notifications | ✅     | Push externo e notificações locais operacionais                   |

---

## 9. Testes

| Camada               | Tecnologia                                                | Status | Papel                                                                  |
|----------------------|-----------------------------------------------------------|--------|------------------------------------------------------------------------|
| Unitários (backend)  | Vitest                                                    | ✅     | Testes de domínio, serviços e utilitários                              |
| HTTP                 | Supertest                                                 | ✅     | Testes de API                                                          |
| Integração realista  | Testcontainers                                            | ✅     | PostgreSQL, Redis, OpenSearch e dependências reais em ambiente isolado |
| E2E web              | Playwright                                                | ✅     | Fluxos críticos de UI                                                  |
| Mobile               | flutter_test + integration_test + mocktail + golden tests | ✅     | Testes unitários, integração, doubles controlados e regressão visual   |

---

## 10. Infraestrutura e Deploy

| Camada              | Tecnologia                        | Status | Papel                                                                     |
|---------------------|-----------------------------------|--------|---------------------------------------------------------------------------|
| Deploy da aplicação | VPS/VM com Node.js buildado + PM2 | ✅     | API, workers e frontends buildados, fora do Package Docker                |
| Deploy de serviços de terceiro | Docker — uma stack/compose isolado por tipo | ✅ | Evolution API, LiteLLM e observabilidade em pastas e ciclos de vida separados — ver seção 4.4 |
| Hospedagem          | Hostinger KVM 8 (principal) + Hostinger KVM menor (Store/Landing) | ✅ | KVM 8 para aplicação, banco, OpenSearch e Docker; VPS separado para Frontend-store e Frontend-landing — ver 12.1 e 12.5 |
| CI/CD               | GitHub Actions                    | ✅     | Build, lint, testes e deploy — exceto Frontend-app, que não usa CI/CD (ver 12.6) |
| Proxy               | Nginx                             | ✅     | SSL, roteamento, compressão e proxy reverso, em cada VPS                  |
| Domínios e DNS      | Subdomínios/domínios por Package  | ✅     | Detalhado por Package na seção 12.5                                       |

---

## Resumo por status

- **✅ Escolhido:** stack validada e definida como padrão do projeto, sem divergência entre Packages do mesmo tipo.
- **🔄 Em uso:** tecnologias já ativas em produção, mantidas por continuidade.
- **🟡 Em migração:** tecnologias decididas, em processo de implementação nas integrações reais (TanStack Query, React Hook Form — ver `Specs/implementation/frontend-migration-tanstack-rhf-zod.md`).

[⬆ Voltar ao sumário](#sumário)

---

## 4. Packages do projeto

O Lub System é dividido em cinco Packages. Cada Package tem stack, responsabilidade e regra de escopo próprias. Nenhuma tecnologia deve existir "fora" de um Package — se algo precisa rodar em container, o responsável é o Package Docker; se é código React servido como build estático, o responsável é o Package de frontend correspondente.

```text
Packages
├── Backend
├── Frontend-erp / Frontend-admin / Frontend-store
├── Frontend-app
├── Docker
└── Frontend-landing
```

`Frontend-landing` é Package próprio desde a v0.5 (ver 4.5; histórico no Anexo A).

### 4.1 Backend

#### Decisão principal

Backend em Node.js, TypeScript e NestJS.

Motivos:

- Organização modular combina com Business Domains e Platform Services.
- Dependency Injection facilita separar serviços, gateways, adapters e motores.
- Guards e interceptors ajudam em autenticação, autorização, auditoria e logs.
- OpenAPI é bem suportado.
- Estrutura favorece testes e crescimento gradual.
- Permite APIs HTTP, workers, schedulers e integrações no mesmo ecossistema.

#### Ponto de atenção — Fastify + segurança (manter, não trocar — com defesa em profundidade obrigatória)

Entre dezembro de 2025 e junho de 2026, houve uma sequência de quatro CVEs distintas na mesma linha de ataque em `@nestjs/platform-fastify` e no ecossistema Fastify: um mismatch de normalização de path entre o middleware e o router permite que uma URL variante (ex.: `//admin`, `%61dmin`, trailing slash) passe pelo guard/middleware mas seja roteada normalmente ao handler protegido. A mais recente e mais grave (crítica, corrigida na versão 11.1.24 do NestJS) afeta a configuração **padrão** do adapter — não depende de nenhuma opção não-padrão estar habilitada, e impacta qualquer rota protegida via `MiddlewareConsumer.forRoutes()`.

**Decisão: manter Fastify, não trocar por Express.** Motivo: a causa raiz é uma falha de design corrigível (mismatch de normalização entre duas camadas), não uma limitação estrutural do adapter — cada ocorrência foi corrigida em versão subsequente do próprio Fastify/NestJS. Trocar de adapter significaria perder a razão de escolha original (performance, compatibilidade com APIs modernas) para mitigar um risco que se resolve com versão + prática de código, não com troca de tecnologia. Express também não é imune a bypass de path-normalization por natureza — o risco é da categoria "middleware vs. router", que existe em qualquer framework que separe essas duas responsabilidades.

Práticas obrigatórias antes de produção, e continuamente a cada atualização de dependência:

1. **Nunca depender só de middleware por path (`forRoutes('admin')`) para proteger rota sensível.** Implementar a verificação de autenticação/autorização diretamente dentro do handler (Guard do NestJS, não `NestMiddleware` por path-string) como defesa em profundidade — mesmo com o Fastify/NestJS atualizados. Isso neutraliza a categoria inteira de vulnerabilidade, não apenas a CVE já conhecida.
2. **Fixar e manter atualizada a versão mínima do NestJS em 11.1.24 ou superior** (ou a versão mais recente disponível no momento da implementação) — a auditoria de versão do `@nestjs/platform-fastify` deve ser um item de checklist de CI, não uma verificação pontual única.
3. Auditar as opções de path-normalization do Fastify (`ignoreDuplicateSlashes`, `useSemicolonDelimiter`, `ignoreTrailingSlash`) mesmo após a correção — desabilitar as que não forem estritamente necessárias reduz a superfície de ataque residual.
4. Ao adicionar qualquer plugin Fastify de terceiro (cookie, rate-limit, helmet, static, etc.), verificar se aquele plugin específico já teve CVE de path-normalization própria (ex.: `@fastify/middie`, `@fastify/static` tiveram cada um sua própria vulnerabilidade nessa mesma categoria) e checar compatibilidade de versão com o que o `@nestjs/platform-fastify` em uso fixa internamente — não assumir compatibilidade pela versão publicada no npm do plugin isoladamente.

Este ponto de atenção é reavaliado a cada nova versão do NestJS adotada — se a categoria de vulnerabilidade se repetir após a versão 11.1.24, isso é sinal para revisitar a decisão de manter Fastify, não apenas aplicar mais um patch.

#### Estrutura lógica definida

```text
apps/
  api/
  workers/
  schedulers/

packages/
  contracts/
  domain/
  platform/
  db/
  observability/
  ai/
```

Essa é a estrutura alvo para a implementação estrutural do backend.

#### Domínios de negócio

Os domínios devem conter regra de negócio específica da empresa:

- Comercial.
- CRM.
- Financeiro.
- Fiscal.
- Estoque.
- Logística.
- Compras.
- RH.
- Oficina.
- Marketing.
- BI / Analytics.

Domínios não devem reinventar infraestrutura. Eles consomem Platform Services.

#### Platform Services

Platform Services são capacidades reutilizáveis por vários domínios:

- Identity Service.
- Permission Service.
- Search Service.
- File Service.
- Storage Service.
- Audit Service.
- Notification Service.
- Communication Service.
- Integration Service.
- Scheduler Service.
- Approval Service.
- Pricing Service.
- Tax Service.
- Analytics Service.
- AI Service.
- Reporting Service.
- Cache Service.

Alguns Platform Services também são Core Engines quando possuem ciclo próprio, fila, estado, histórico, métricas e processamento especializado.

[⬆ Voltar ao sumário](#sumário)

---

### 4.2 Frontend-erp / Frontend-admin / Frontend-store

#### Stack unificada

Frontend-erp, Frontend-admin e Frontend-store compartilham a mesma stack (histórico da unificação no Anexo A, v0.2):

```text
React 19
TypeScript 5.9
Vite 8
Tailwind
shadcn/ui
Radix
Lucide Icons
Recharts
Zod
Zustand
TanStack Query
React Hook Form
Framer Motion
React Router
React Hot Toast
```

Consequências práticas dessa unificação:

- **Frontend-store deixa de usar Vite 5 e Tailwind custom** e passa a usar Vite 8 e o design system `shadcn/ui` + `Radix`, com liberdade de composição visual dentro desse sistema para manter a identidade de marca da loja — a marca é resolvida por tokens de tema, não por stack diferente.
- **Frontend-admin tem stack explícita** (idêntica à do ERP).
- `vite-prerender-plugin` e `@unhead/react` são usados pelo Frontend-store quando ele precisar de pre-render para SEO público — decisão de módulo dentro da stack unificada, não uma stack paralela.

#### Frontend-store — hospedagem isolada por segurança

Frontend-store compartilha a stack técnica de código (React 19 + Vite 8 + shadcn/ui + Radix) com Frontend-erp e Frontend-admin, mas **não compartilha o mesmo VPS**. Essa é uma decisão de infraestrutura, não de stack de código — a unificação de stack da seção acima continua valendo.

Motivo: Frontend-store é a única aplicação deste grupo exposta publicamente para clientes finais fazerem compra/checkout, o que a torna o alvo de ataque mais provável entre os três. Manter Frontend-store fora do VPS onde vivem o Backend, o PostgreSQL operacional e o Package Docker reduz o raio de impacto caso o VPS público seja comprometido — um invasor que compromete o VPS da loja não tem, por rede, acesso direto ao banco de dados operacional nem às credenciais dos Platform Services.

Isso significa:

- **Mesma hospedadora (Hostinger), VPS diferente.** Frontend-store roda em um plano Hostinger KVM separado do KVM 8 principal — tipicamente um plano menor, já que serve apenas build estático + eventual SSR/pre-render, sem banco de dados próprio nem processo Node.js pesado.
- **Mesma pasta local de desenvolvimento, deploy para destinos diferentes.** Durante o desenvolvimento, Frontend-store convive no mesmo monorepo/pasta local que Frontend-erp e Frontend-admin (mesmo tooling, mesmo lint, mesmos componentes compartilhados). É só no pipeline de CI/CD que o destino de deploy diverge — ver seção 12.5 e 12.6.
- **Consumo de API segue o mesmo padrão.** Frontend-store, mesmo em VPS separado, continua consumindo `api.{dominio-base}` do Backend normalmente — o isolamento é de onde o frontend é servido, não de como ele fala com a API. CORS deve liberar explicitamente a origem do domínio do Frontend-store (ver seção 12.3).
- **Frontend-erp e Frontend-admin permanecem no VPS principal.** Só Frontend-store (exposição pública ao cliente) e Frontend-landing (site institucional público) saem do VPS principal. Frontend-erp e Frontend-admin são de uso interno, atrás de autenticação, e continuam junto do Backend.

#### Uso definido

- `shadcn/ui` e `Radix` são o padrão de componentes para os três frontends.
- `Lucide` é o padrão de ícones.
- `Recharts` é o padrão para gráficos operacionais simples e médios.
- `ECharts` é o padrão para visualizações analíticas densas (Analytics Engine — módulo do Frontend-erp).
- `Zod` é o padrão de validação de contratos e payloads no frontend.
- `Zustand` é o padrão de estado local compartilhado; `Context API` fica restrita a fluxos simples e isolados (ex.: carrinho simples do Frontend-store).
- `TanStack Query` é obrigatório para dados vindos da API em qualquer um dos três frontends.
- `React Hook Form` + `Zod` é obrigatório para formulários operacionais novos nos três frontends.

**Status da migração:** TanStack Query e React Hook Form estão em adoção obrigatória para fluxos novos e adoção gradual para fluxos existentes, começando por login, PDV, orçamento, cliente, NF-e e transações (ver `Specs/implementation/frontend-migration-tanstack-rhf-zod.md`).

#### Analytics Engine

A Analytics Engine é um módulo interno do `Frontend-erp`, exposto nas rotas:

```text
/analytics-engine
/analytics-engine/metric/:id
```

Usa a stack unificada acima, mais:

```text
ECharts
react-grid-layout
```

Uso definido:

- `ECharts` é o padrão para visualizações analíticas densas, widgets avançados e gráficos interativos.
- `react-grid-layout` é o padrão da engine para dashboards configuráveis.
- O registry de widgets deve continuar isolado do restante do ERP.
- O provider de dados da engine deve ser centralizado, validado por `Zod` e trocado por API real quando disponível.
- O copiloto da engine consome o Backend por API e renderiza a resposta nos componentes próprios da engine (ECharts, widgets, cards) — sem OpenUI. OpenUI é exclusivo do Lub AI Chat (ver abaixo); a Analytics Engine tem seus próprios componentes de visualização e não precisa de um chat renderizando UI genérica por cima deles.

#### Lub AI Chat

Página dedicada de chat com a IA do Lub System, módulo interno do `Frontend-erp` — não é frontend nem subdomínio separado.

```text
/lub-ai (rota ilustrativa, a confirmar em spec própria)
```

Uso definido:

- `OpenUI` é usado **exclusivamente** nesta página, para renderizar respostas da IA que incluem componentes de UI gerados dinamicamente (ex.: a IA responde com um card, uma tabela filtrável, ou um mini-formulário, não apenas texto).
- Nenhum outro módulo do Frontend-erp, nem os demais frontends (Admin, Store, Landing, App), usa OpenUI — é isolado à experiência de chat.
- O chat consome o AI Service (seção 6) pela mesma cadeia de permissão e auditoria de qualquer outra chamada de IA — a interface OpenUI não é um atalho que pula o AI Gateway, Permission Guard ou Context Manager.
- O subdomínio `ai.{dominio-base}` (seção 12.3) permanece registrado como opção futura caso o Lub AI Chat precise, um dia, ser destacado do Frontend-erp como interface própria — não é a decisão vigente da Release 1, que mantém o Lub AI Chat como página interna do Frontend-erp.

#### Diretrizes gerais dos três frontends

- Componentes reutilizáveis entre Frontend-erp, Frontend-admin e Frontend-store sempre que fizer sentido de domínio (ex.: componentes de formulário, tabela, drawer).
- Dados de desenvolvimento derivados de migrations, schemas, contratos e seeds oficiais.
- Nenhum placeholder ou mock visual solto em componente.
- Adapters de desenvolvimento centralizados enquanto endpoints reais ainda estiverem incompletos.
- UI premium, densa e operacional.
- Evitar duplicidade de contexto visual.
- Drawer para detalhes complexos.
- Tabelas e cards como visões alternativas, não substitutas obrigatórias.
- Charts com paleta funcional, não apenas estética.
- Topbar e sidebar com padrões consistentes.

#### Aplicações e módulos cobertos por este Package

- Frontend-erp — VPS principal (junto do Backend).
- Frontend-admin — VPS principal (junto do Backend).
- Frontend-store — VPS separado, isolado por segurança (ver acima).
- Analytics Engine, como módulo interno do Frontend-erp.
- Portal de cliente.
- Portal de fornecedor.
- Portal de parceiros.

[⬆ Voltar ao sumário](#sumário)

---

### 4.3 Frontend-app

`Frontend-app` é o nome oficial do Package mobile do Lub System (anteriormente referido apenas como "Mobile" na versão 0.1). O nome muda; a stack e as decisões técnicas permanecem as mesmas.

#### Stack definida

```text
Flutter
Dart
Material Design 3
Riverpod
go_router
Dio
OpenAPI client gerado
freezed
json_serializable
build_runner
SQLite + Drift
flutter_secure_storage
connectivity_plus
SSE
web_socket_channel
Firebase Cloud Messaging
flutter_local_notifications
permission_handler
mobile_scanner
geolocator
camera
Sentry Flutter
flutter_test
integration_test
mocktail
golden tests
```

Decisões de uso:

- `Flutter` e `Dart` são a base oficial do Frontend-app.
- `Material Design 3` é o sistema visual do app, com tokens próprios da Premium Lub.
- `Riverpod` é o padrão de estado.
- `go_router` é o padrão de navegação, deep links e guards.
- `Dio` é o cliente HTTP, com interceptors para autenticação, erro, retry e observabilidade.
- Cliente gerado por `OpenAPI` deve ser usado para manter contratos alinhados com a API do Backend.
- `freezed` e `json_serializable` são o padrão para modelos, DTOs e serialização.
- `SQLite + Drift` é o padrão para cache local, fila offline, migrations e consultas relacionais.
- `flutter_secure_storage` é obrigatório para tokens e dados sensíveis.
- `connectivity_plus` deve orientar sync, fila local e experiência offline.
- `SSE` atende atualizações gerais; `web_socket_channel` atende fluxos bidirecionais.
- `Firebase Cloud Messaging` e `flutter_local_notifications` cobrem push externo e notificações locais.
- `permission_handler`, `mobile_scanner`, `geolocator` e `camera` cobrem recursos nativos críticos.
- `Sentry Flutter` é o padrão para erros, performance e rastreio de releases.
- `flutter_test`, `integration_test`, `mocktail` e `golden tests` são o conjunto mínimo de testes do Frontend-app.

Arquitetura, camadas e estrutura de pastas do app devem ficar em spec própria, não neste documento de stack.

#### Papel do Frontend-app

O Frontend-app deve atender fluxos operacionais:

- PDV.
- Estoque.
- Localização de produto.
- Consulta de cliente.
- Separação.
- Entrega.
- Perfil do funcionário.
- Notificações.
- Aprovações simples.
- Chat interno.

O Frontend-app não precisa de subdomínio próprio; ele consome `api.{dominio-base}` do Backend.

#### Frontend-app não passa por GitHub Actions, PM2 ou VPS

Diferente dos quatro Packages de frontend web, o Frontend-app é um app Android (Flutter) — o artefato final é um binário/pacote de aplicativo (APK/AAB), não um processo de servidor HTTP. Isso muda o que faz sentido de infraestrutura para ele:

- **Sem GitHub Actions para deploy de produção.** O build de release não precisa (e hoje não deve) rodar como pipeline de CI/CD do mesmo tipo dos frontends web — o fluxo de build e assinatura do pacote Android é local ou via pipeline próprio de distribuição de app, fora do escopo deste Stack.md. Isso pode ser revisto no futuro se o time decidir adotar CI/CD de mobile (ex.: Codemagic, Fastlane), mas não é a decisão da Release 1.
- **Sem PM2.** PM2 gerencia processos Node.js de longa duração (API, workers, schedulers). Não existe processo de longa duração do Frontend-app para gerenciar — ele roda no dispositivo do usuário.
- **Sem VPS.** O Frontend-app não é hospedado em VPS nenhum, nem o principal nem os isolados de Frontend-store/Frontend-landing. Ele é distribuído como pacote instalável, e o único ponto de contato com a infraestrutura do Lub System é consumir `api.{dominio-base}` pela rede, como qualquer outro cliente HTTP.
- **Build local é a forma vigente.** Ver seção 12.6 para o detalhamento do que isso significa na prática de scripts de build/deploy por Package.

[⬆ Voltar ao sumário](#sumário)

---

### 4.4 Docker

Docker é um Package de primeira classe, não uma exceção documentada caso a caso. A regra de escopo é objetiva:

> **Regra de escopo do Package Docker:** entra em Docker todo componente que (a) é observabilidade/telemetria auxiliar, ou (b) é um serviço de terceiro cujo único método de deploy suportado oficialmente pelo mantenedor é container. Não entra em Docker a aplicação própria do Lub System (API, workers, schedulers, frontends buildados) — essa continua rodando em PM2 na VPS, conforme seção 4.1 e seção 12.

Essa regra existe para que a decisão "isso vai em Docker ou não" não precise ser tomada de novo a cada nova integração — ela é derivada de um critério fixo, aplicado no momento em que qualquer novo componente for avaliado.

#### Um Docker Compose por stack, nunca um Compose único para tudo

**Decisão explícita:** o Package Docker não é um único `docker-compose.yml` monolítico rodando todos os serviços de terceiro e observabilidade juntos. Cada tipo de serviço tem seu próprio arquivo de compose, sua própria pasta, sua própria rede e seu próprio ciclo de vida — subir, parar, atualizar ou dar rollback em um stack nunca deve afetar outro.

Motivo da separação:

- Evolution API e a stack de observabilidade não têm nenhuma razão de negócio para compartilhar ciclo de vida. Atualizar a imagem do Grafana não deve poder derrubar a sessão do WhatsApp, e vice-versa.
- Cada stack tem seu próprio requisito de rede: Evolution API precisa expor porta para webhook e para o painel de gerenciamento; observabilidade precisa de rede interna restrita (Grafana/Prometheus não devem ficar acessíveis publicamente); Testcontainers só existe durante execução de teste, nunca como processo de longa duração.
- Rollback de versão fica isolado por stack: se uma atualização do Evolution API quebrar, o rollback é `docker compose -f docker/evolution/compose.yml down && up` daquele stack específico, sem tocar em observabilidade.
- Cada stack pode ter backup de volume com rotina própria (o volume de sessão do Evolution API tem requisito de backup diferente do volume de métricas do Prometheus).

Estrutura de pastas alvo para o Package Docker:

```text
docker/
  evolution/
    compose.yml
    .env
    volumes/            (sessão WhatsApp, dados do PostgreSQL/Redis próprios)
  litellm/
    compose.yml
    .env
    volumes/            (dados do PostgreSQL próprio de tracking/virtual keys)
  observability/
    compose.yml
    .env
    volumes/             (dados do Prometheus, dashboards do Grafana)
  testcontainers/
    (não tem compose próprio fixo — é levantado dinamicamente pela suíte de testes,
     nunca como processo de longa duração; ver seção 13)
```

Cada subpasta é uma stack independente:

```bash
# subir só a stack de mensageria
docker compose -f docker/evolution/compose.yml up -d

# subir só a stack do Model Gateway
docker compose -f docker/litellm/compose.yml up -d

# subir só a stack de observabilidade
docker compose -f docker/observability/compose.yml up -d
```

Nenhum comando deve depender de subir "tudo de Docker de uma vez" — se um novo serviço de terceiro entrar no futuro (por exemplo, uma ferramenta de assinatura digital self-hosted), ele recebe sua própria subpasta e seu próprio compose, nunca é anexado ao compose de um serviço existente.

Regra de rede entre stacks: por padrão, cada stack roda em sua própria rede Docker isolada. Se dois serviços dentro do **mesmo** stack precisam se comunicar (ex.: Evolution API com seu PostgreSQL e Redis próprios), eles compartilham a rede daquele compose. Comunicação entre **stacks diferentes**, ou entre um stack Docker e o Backend rodando fora do Docker (PM2), é sempre via porta exposta e HTTP/REST — nunca via rede Docker compartilhada entre stacks.

#### Stacks atuais do Package Docker

| Stack (pasta) | Componentes | Motivo de estar em Docker | Rede/exposição | Dependências próprias do stack |
|---|---|---|---|---|
| `docker/evolution/` | Evolution API | Deploy oficial do mantenedor é via Docker/Docker Compose; o projeto não mantém build alternativo suportado fora de container | Porta exposta via Nginx para webhook; painel de gerenciamento restrito por rede | PostgreSQL próprio, Redis próprio, volume persistente para sessão do WhatsApp — isolados do Backend |
| `docker/litellm/` | LiteLLM (Model Gateway) | Serviço Python, deploy padrão da comunidade é via container; precisa de banco próprio para tracking de gasto/virtual keys | Porta exposta apenas para o Backend consumir internamente — nunca exposto publicamente | PostgreSQL próprio para tracking de gasto e virtual keys — isolado do Backend e do stack `evolution` |
| `docker/observability/` | OpenTelemetry Collector, Prometheus, Grafana, coletores de logs | Observabilidade auxiliar, não é a aplicação | Rede interna restrita; Grafana exposto só via subdomínio com autenticação (ver 12.3) | Volumes próprios de métricas/dashboards, sem relação com os stacks `evolution` ou `litellm` |
| `docker/testcontainers/` | PostgreSQL, Redis, OpenSearch (instâncias efêmeras) | Uso exclusivo em CI/desenvolvimento para testes de integração — nunca em produção, nunca como processo de longa duração | Sem exposição — sobe e desce dentro do próprio processo de teste | Nenhuma — dados são descartados ao final da suíte |

Cada linha desta tabela é uma stack separada, não uma linha de configuração dentro de um compose comum. Se uma futura integração exigir Docker (ver critério na regra de escopo acima), ela ganha sua própria linha nesta tabela e sua própria subpasta — nunca é adicionada como serviço extra dentro de `docker/evolution/` ou `docker/observability/`.

Duas notas de implementação que não cabem na tabela:

- **Evolution API:** o Integration/Communication Service do Backend não deve assumir acesso direto ao PostgreSQL/Redis do stack `evolution` — a comunicação é só via REST API e webhooks (ver seção 8). Atualização de versão é troca de imagem Docker daquele stack, com rollback via tag anterior.
- **Observabilidade:** o Backend (PM2, fora do Docker) envia dados para essa stack via OpenTelemetry Collector, sempre por porta exposta/protocolo OTLP — nunca por acesso direto a volume ou rede interna do stack.

#### O que continua fora do Docker

- API do Backend (NestJS).
- Workers e schedulers do Backend.
- Builds estáticos de Frontend-erp, Frontend-admin e Frontend-store.
- Qualquer integração futura que tenha alternativa de deploy nativo em Node.js igualmente suportada pelo mantenedor — nesse caso a decisão default é **não** usar Docker, a menos que haja justificativa registrada.

[⬆ Voltar ao sumário](#sumário)

---

### 4.5 Frontend-landing

`Frontend-landing` é o quinto Package do Lub System. Cobre o site institucional público (landing page comercial), historicamente chamado apenas de "Landingpage" nas versões anteriores deste documento (formalização detalhada no Anexo A, v0.5).

#### Stack

Mesma base técnica já validada em produção, mantida:

```text
React 18
TypeScript 5.5
Vite 5
@vitejs/plugin-react-swc
Tailwind custom
Framer Motion
Lucide Icons
React Router
@unhead/react
vite-prerender-plugin
```

Diferente de Frontend-erp/Admin/Store, o Frontend-landing **não** entra na unificação de stack da seção 4.2 — ele não usa React 19/Vite 8/shadcn/ui. Motivo: é conteúdo institucional público, estático, sem tela operacional, sem autenticação e sem necessidade dos componentes densos do design system do ERP. Forçar a mesma stack aqui adicionaria peso de bundle e complexidade sem ganho real — o princípio da seção 4.2 é eliminar divergência sem justificativa, e aqui a divergência tem justificativa (natureza do conteúdo, não preferência técnica).

Caso o time decida futuramente unificar mesmo assim (ex.: para reaproveitar componentes de marca com o Frontend-store), isso é uma nova decisão explícita, a ser registrada como tal — não o padrão vigente da Release 1.

#### Uso definido

- `Framer Motion` é o padrão para animações institucionais.
- `vite-prerender-plugin` e `@unhead/react` cobrem SEO e meta tags — crítico aqui porque, diferente do ERP, esta é a superfície pública indexada por buscadores.
- Tailwind custom (não `shadcn/ui`) para composição visual própria da marca institucional.

#### Hospedagem — fora do VPS principal, junto do Frontend-store (mesmo motivo de isolamento)

Frontend-landing segue a mesma decisão de isolamento de hospedagem descrita na seção 4.2 para o Frontend-store: continua na Hostinger, mas em VPS separado do VPS principal (onde vivem Backend, PostgreSQL e Package Docker). Frontend-store e Frontend-landing podem compartilhar o mesmo VPS isolado entre si — os dois são conteúdo público estático/leve, sem dado sensível de negócio — desde que essa decisão de compartilhar o VPS isolado (Store + Landing juntos, separados do principal) seja tratada como configuração de infraestrutura, não como motivo para unificar stack de código entre os dois.

- Nenhum dado operacional (cliente, produto, transação) deve ser servido do VPS de Frontend-landing além do necessário para renderizar a página institucional.
- CORS do Backend deve liberar explicitamente a origem do domínio do Frontend-landing, da mesma forma que faz para o Frontend-store.
- Build e deploy são isolados do pipeline dos demais frontends — ver seção 12.5 e 12.6.

#### Papel do Frontend-landing

- Apresentação institucional da marca.
- SEO e indexação em buscadores.
- Ponto de entrada comercial para quem ainda não é cliente.

Rastreamento de funcionários via OSRM é um recurso do **Frontend-erp** (uso interno, autenticado), não do Frontend-landing — ver seção 3, linha "Mapas".

[⬆ Voltar ao sumário](#sumário)

---

## 5. Banco de dados

### 5.1 Banco principal

PostgreSQL é o banco principal escolhido.

Motivos:

- Forte consistência transacional.
- Excelente suporte a índices.
- JSONB para documentos auxiliares e metadados.
- Full Text Search nativo.
- Extensibilidade com pgvector.
- Materialized views.
- Boa maturidade para ERP.
- Menor complexidade operacional do que múltiplos bancos especializados no início.

PostgreSQL continua sendo fonte de verdade. OpenSearch deve receber índices de leitura e busca derivados de eventos,
projections e rotinas de sincronização.

### 5.2 Extensões definidas

```sql
CREATE EXTENSION IF NOT EXISTS vector;
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE EXTENSION IF NOT EXISTS unaccent;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
```

### 5.3 Schemas definidos

```text
identity
resource
document
transaction
event
projection
audit
ai
platform
integration
analytics
```

### 5.4 Prisma com cuidado

Prisma é o ORM escolhido, mas não deve impedir uso de recursos avançados do PostgreSQL.

Usar SQL nativo quando necessário para:

- pgvector.
- Índices parciais.
- Índices compostos complexos.
- Materialized views.
- Triggers de auditoria quando justificadas.
- Consultas analíticas otimizadas.
- Full Text Search auxiliar.

**Regra explícita para pgvector no Prisma:** o Prisma não tem tipo nativo para `vector`. Toda coluna de embedding deve ser declarada no schema como `Unsupported("vector(N)")`, onde `N` é a dimensão do modelo de embedding em uso (ver seção 6.2). A criação do índice HNSW e qualquer operação de similaridade (`<=>`, `<->`, `<#>`) deve ser feita via SQL nativo ou TypedSQL — nunca via Prisma Client puro. Isso não é uma limitação temporária a ser contornada; é a forma correta de uso enquanto o Prisma não tiver suporte nativo a pgvector.

[⬆ Voltar ao sumário](#sumário)

---

## 6. IA, LLM e pgvector

### 6.1 Papel da LLM

A LLM deve ser usada para:

- Explicar indicadores.
- Interpretar contexto.
- Responder perguntas operacionais.
- Sugerir ações.
- Gerar relatórios.
- Apoiar busca semântica.
- Comparar cenários.
- Auxiliar workflows.

A LLM não deve ser fonte de verdade.

### 6.2 Papel do pgvector — por que ele é necessário junto da LLM

A LLM, por si só, não tem acesso a nada do Lub System. Ela recebe apenas o que o Prompt Builder monta e envia. pgvector é a peça que resolve o problema de "como encontrar, dentro de milhões de linhas de dados operacionais, os pedaços de contexto relevantes para a pergunta atual" — sem isso, a alternativa seria mandar tudo para a LLM (inviável em custo e em limite de contexto) ou não mandar nada (a LLM alucina ou responde genérico).

Fluxo prático de por que pgvector entra:

```text
Pergunta do usuário
↓
Embedding da pergunta (mesmo modelo usado na ingestão)
↓
pgvector: busca por similaridade nos embeddings já indexados
↓
Retrieval Service traz os N registros mais relevantes
↓
Permission Guard filtra o que o usuário pode ver
↓
Prompt Builder monta o prompt com esse contexto
↓
LLM responde com base no contexto real, não em memória própria
```

pgvector deve armazenar embeddings de:

- Documentos fiscais.
- Notas.
- Recibos.
- Clientes.
- Produtos.
- Fornecedores.
- Processos.
- Eventos relevantes.
- Logs de decisão.
- Conhecimento operacional validado.

### 6.3 Padrão técnico de uso do pgvector (decisão vigente)

Para evitar que cada domínio implemente pgvector de um jeito diferente, ficam definidos os seguintes padrões:

| Parâmetro | Decisão | Motivo |
|---|---|---|
| Índice | HNSW | Padrão de mercado em 2026 para RAG em produção; maior recall que IVFFlat, e pode ser criado antes de existir dado carregado (importante para CI/CD e ambientes novos) |
| Operador de distância | `vector_cosine_ops` (cosine) | Compatível com a maioria dos modelos de embedding usados em produção; manter o mesmo operador entre ingestão e query |
| Limite de dimensão | Máximo 2000 dimensões por coluna indexada em HNSW | Limite físico do pgvector para índices HNSW — modelos de embedding com mais dimensões que isso precisam de redução (ex.: truncamento de embeddings Matryoshka) ou não podem usar HNSW nessa coluna |
| Parâmetros de build | `m = 16, ef_construction = 64` como ponto de partida | Valores de referência amplamente usados em produção; ajustar por medição real, não por achismo |
| Estratégia de carga inicial | Dropar o índice antes de carga em massa, recriar com `CREATE INDEX CONCURRENTLY` depois | `CONCURRENTLY` evita bloquear escrita na tabela durante a criação do índice; recriar após carga evita reconstruções incrementais lentas |
| Consistência embedding-modelo | O mesmo modelo de embedding usado na ingestão deve ser usado na query | Embeddings de modelos diferentes não são comparáveis entre si — misturar modelo na ingestão e na busca invalida o resultado de similaridade |

Exemplo de referência para a criação do índice (executado via migration SQL nativa, nunca via Prisma Client):

```sql
CREATE INDEX CONCURRENTLY idx_ai_embeddings_hnsw
  ON ai.embeddings
  USING hnsw (embedding vector_cosine_ops)
  WITH (m = 16, ef_construction = 64);
```

### 6.4 Model Gateway — LiteLLM (decisão vigente)

O Lub System não deve ficar travado a um único provedor ou modelo de LLM. Provedores mudam de preço, de qualidade, de disponibilidade regional, ou simplesmente lançam um modelo melhor — e o Lub System precisa poder trocar sem reescrever chamadas espalhadas pelo AI Service.

**Decisão:** usar `LiteLLM` como Model Gateway.

Motivo da escolha:

- Expõe um único endpoint no formato da API da OpenAI (`/v1/chat/completions`, `/v1/embeddings`) e traduz para o provedor real por trás — troca de provedor ou de modelo é mudança de configuração, não de código.
- Suporta mais de 100 provedores (Anthropic, OpenAI, Azure OpenAI, Gemini, modelos locais via Ollama, entre outros) — qualquer provedor e qualquer modelo ficam disponíveis por trás do mesmo endpoint, sem lock-in em um fornecedor específico.
- Tem gestão de virtual keys, limite de gasto por chave/time e tracking de custo — relevante direto para a seção 10.2 ("custo por chamada de IA" já estava prevista como métrica a observar, e o LiteLLM é quem alimenta esse dado).
- É open source (MIT) e self-hosted, o que respeita o princípio de evolução por fases (seção 2.6) — sem lock-in de gateway gerenciado de terceiro antes de precisar.

**Onde ele roda:** LiteLLM é um serviço Python, separado do runtime Node.js do Backend. Ele entra no **Package Docker** (seção 4.4), em sua própria stack isolada — `docker/litellm/`, com seu próprio PostgreSQL para tracking de gasto e virtual keys, sem compartilhar rede ou ciclo de vida com o stack `docker/evolution/` ou `docker/observability/`. Assim como o Evolution API, é um serviço de terceiro cujo deploy oficial e recomendado é containerizado — mas isso não significa que os dois vivem no mesmo compose.

**O que o LiteLLM não é:** ele não substitui o AI Gateway do Lub System descrito na seção 2.5 e no fluxo de permissão. LiteLLM só resolve "para qual provedor de LLM esta chamada vai e com qual chave" — ele não sabe nada sobre permissão de usuário, contexto de empresa/unidade ou auditoria do domínio. O AI Gateway da aplicação (dentro do AI Service, seção 6.5) continua sendo a camada que decide *se* uma chamada pode ser feita e *com qual contexto*; o LiteLLM só executa a chamada final ao modelo depois que o AI Gateway já autorizou e montou o prompt.

Fluxo revisado com o LiteLLM no lugar:

```text
Usuário → Aplicação → API → AI Gateway (NestJS)
  → Permission Guard → Context Manager
  → Retrieval Service (pgvector / OpenSearch, ver 6.7)
  → Prompt Builder
  → LiteLLM (stack própria `docker/litellm/` — Package Docker) → Provedor de LLM real
  → Audit / Events → Resposta
```

**Escolha de provedor e modelo:** ainda não fechada e não precisa ser fechada agora — é decisão de implementação, não de arquitetura. O LiteLLM é justamente o que permite postergar essa escolha com segurança: o AI Service chama sempre o mesmo endpoint LiteLLM, e trocar de provedor, de modelo, ou usar múltiplos provedores/modelos ao mesmo tempo é configuração, não refatoração.

### 6.5 AI Service

O AI Service deve conter:

- AI Gateway.
- Context Manager.
- Prompt Builder.
- Tool Router.
- Permission Guard.
- Retrieval Service.
- Conversation Store.
- Recommendation Service.
- Audit Trail.

### 6.6 OpenSearch e MCP

OpenSearch deve ser usado desde a Release 1 para busca operacional, busca textual rica, autocomplete, filtros,
ranking e busca híbrida.

pgvector permanece no PostgreSQL para memória semântica controlada, contexto da IA e relação direta com a fonte de
verdade.

O MCP deve ser tratado como camada de ferramentas e contexto para IA.

Ele pode expor ferramentas como:

- Consultar contexto do widget.
- Consultar métricas.
- Consultar documentos.
- Consultar cliente.
- Consultar produto.
- Consultar transação.
- Simular cenário.
- Gerar relatório.

O MCP não deve substituir as APIs oficiais nem acessar dados sem autorização.

### 6.7 pgvector vs OpenSearch — dois papéis, não uma redundância

Pergunta recorrente na implementação: "se o usuário já tem busca semântica no Frontend-erp via OpenSearch, o pgvector fica dispensado?" Resposta curta: **não.** São dois consumidores diferentes, com requisitos diferentes, e a decisão da Release 1 mantém os dois — não é duplicação, é separação de responsabilidade.

OpenSearch faz busca vetorial nativamente, através do plugin de k-NN. Ele suporta busca por k-nearest-neighbors, além de busca por raio (radial), e combina isso com busca textual tradicional (BM25) no mesmo pipeline — é literalmente o mecanismo por trás de "hybrid search" (semântico + palavra-chave). pgvector, por outro lado, adiciona um tipo de coluna e um operador de similaridade dentro do PostgreSQL — ele vive ao lado dos dados relacionais, não em um motor de busca separado.

| Critério | pgvector | OpenSearch |
|---|---|---|
| Quem consome | AI Service (Retrieval Service, mediado por Permission Guard) | Usuário final, direto, via campo de busca do Frontend-erp |
| Onde vive o dado | Dentro do PostgreSQL, ao lado da linha relacional que ele descreve | Índice próprio, replicado a partir de eventos/projections do PostgreSQL |
| Por que essa escolha | A LLM precisa de contexto ligado 1:1 à transação/documento de origem, com a mesma garantia transacional do dado — pgvector entrega isso porque é a mesma base | O usuário precisa de busca rápida, com ranking, filtros, autocomplete e tolerância a erro de digitação — é exatamente o que um motor de busca dedicado faz melhor que uma extensão de banco relacional |
| Escala típica na Release 1 | Moderada — embeddings de documentos, clientes, produtos, processos (10s de milhares a poucos milhões de linhas) | Maior volume e maior taxa de consulta simultânea (todo usuário digitando na barra de busca do ERP) |
| Hybrid search nativo | Não — precisa combinar full-text search do Postgres com pgvector na aplicação | Sim — pipeline de busca híbrida com normalização e fusão de score já embutido |

**Regra prática de decisão:**

- Se a busca é **para a LLM montar contexto de resposta** (RAG, "o que já sabemos sobre este cliente/documento antes de responder") → pgvector.
- Se a busca é **um campo de busca que o usuário digita e vê resultado na tela** (busca semântica de produto, cliente, documento no Frontend-erp) → OpenSearch, usando k-NN e, quando fizer sentido, hybrid search (semântico + palavra-chave) no mesmo pipeline.
- Se os dois precisam do mesmo embedding (ex.: mesmo modelo gerando o vetor de um produto para os dois casos), o Retrieval Service deve gerar o embedding uma vez e alimentar os dois destinos via evento/projection — não gerar embedding duas vezes com o mesmo texto.

Isso significa que adotar OpenSearch para a busca do usuário **não dispensa** pgvector, e adotar pgvector para a IA **não dispensa** OpenSearch quando o requisito é busca exposta ao usuário com hybrid search, autocomplete e volume alto de consultas simultâneas. A decisão da Release 1 é manter os dois, cada um no papel que já estava desenhado desde a seção 2.4 e a seção 3 (tabela "Busca híbrida (usuário)" e "Memória semântica (IA)").

[⬆ Voltar ao sumário](#sumário)

---

## 7. Frontend web — diretrizes e módulos

As diretrizes de uso, o detalhamento do Analytics Engine e a lista de aplicações cobertas por Frontend-erp / Frontend-admin / Frontend-store estão consolidadas na seção 4.2. A stack e o papel do Frontend-landing estão na seção 4.5.

[⬆ Voltar ao sumário](#sumário)

---

## 8. Integrações

### 8.1 Princípio

Integrações devem ser implementadas por adapters.

Domínios não devem conhecer detalhes de APIs externas.

### 8.2 Integrações previstas

- SEFAZ.
- Prefeituras.
- Bancos.
- Gateways de pagamento.
- WhatsApp (Evolution API — Package Docker, ver 4.4).
- E-mail (Resend — apenas OTP/recuperação de senha).
- Marketplaces.
- E-commerce.
- Sistemas legados.
- Assinatura digital.
- eSocial.
- Infosimples (consultas cadastrais e fiscais agregadas — ver 8.4).

### 8.3 Integration Service

O Integration Service deve controlar:

- Credenciais.
- Retentativas.
- Webhooks.
- Logs.
- Idempotência.
- Rate limit.
- Reprocessamento.
- Falhas externas.

### 8.4 APIs externas de negócio — adapters por categoria

A versão 0.2 listava as integrações como itens genéricos ("SEFAZ", "Bancos", "eSocial") sem detalhar a natureza de cada uma. Isso importa porque **cada categoria tem um perfil de risco, autenticação e resiliência diferente**, e o Integration Service precisa de um adapter específico por categoria, não um adapter genérico "chamada HTTP externa".

#### Consultas cadastrais e fiscais agregadas — Infosimples

O Infosimples não é a API oficial de um órgão — é um agregador de web services JSON que automatiza consultas públicas (Receita Federal/CNPJ, SINTEGRA estadual, SUFRAMA, ANVISA, Dataprev, entre outras) por trás de uma única API própria, com cobrança por consulta.

Implicações para o adapter:

- Tratar como fornecedor terceirizado de dados, não como órgão público direto — o SLA e a disponibilidade dependem do Infosimples, não só do órgão de origem.
- Cachear resultado de consulta (ex.: dados cadastrais de CNPJ) com TTL definido pelo domínio — não repetir a mesma consulta paga em um curto intervalo de tempo para o mesmo documento.
- Rate limit e orçamento por chamada devem ser controlados pelo Integration Service, com alerta de custo (a métrica de "custo por chamada" da seção 10.2 vale para isso, não só para IA).
- Adapter isolado: `IntegrationService.Infosimples`, que expõe métodos de domínio (`consultarCnpj`, `consultarSintegra`, etc.), nunca deixando o domínio de negócio montar a URL/parâmetro da consulta diretamente.

#### Documentos fiscais — SEFAZ / Nota Fiscal (NF-e, NFS-e)

Comunicação com SEFAZ é stateful, depende de certificado digital A1/A3, contingência por UF e schemas XML versionados por evento (autorização, cancelamento, carta de correção, inutilização).

Implicações para o adapter:

- Adapter dedicado por UF quando a SEFAZ da UF tiver particularidade de contingência (nem toda UF segue exatamente o mesmo webservice).
- Certificado digital gerenciado pelo Integration Service, nunca embutido em código ou versionado no repositório.
- XML de retorno da SEFAZ é a fonte de verdade do documento fiscal (reforça a regra da seção 2.8 — XML original, nunca substituído pelo PDF/DANFE derivado).
- Fila de emissão com retentativa e idempotência: reemitir a mesma requisição de NF-e não pode gerar duplicidade de numeração.

#### eSocial

eSocial usa lotes de eventos XML assinados digitalmente, com retorno assíncrono de processamento (protocolo de recebimento não é o mesmo que confirmação de processamento).

Implicações para o adapter:

- Adapter deve tratar o ciclo como assíncrono desde o desenho: enviar lote, guardar protocolo, consultar processamento depois — nunca assumir resposta síncrona de sucesso/erro definitivo na mesma chamada.
- Mesma exigência de certificado digital do adapter de SEFAZ.
- Eventos de eSocial têm dependência de ordem (ex.: evento de admissão precisa preceder evento de alteração contratual) — o Integration Service deve garantir ordenação de envio por trabalhador/vínculo.

#### APIs bancárias

Cobrem consulta de saldo/extrato, emissão de boleto, conciliação e, quando aplicável, Open Finance.

Implicações para o adapter:

- Autenticação tipicamente OAuth2 com certificado mTLS por banco — cada banco é um adapter próprio, sem adapter genérico "banco".
- Dados bancários são de alta sensibilidade: passam obrigatoriamente pelo mesmo modelo de auditoria e permissão da seção 11, com log de acesso mais estrito que o padrão de outros domínios.
- Webhooks de conciliação bancária devem ser idempotentes por natureza — o mesmo evento de pagamento pode ser reenviado pelo banco.

#### Meios de pagamento (gateways de pagamento)

Cobrem cartão, PIX, boleto via gateway (ex.: adquirentes/PSPs).

Implicações para o adapter:

- Nunca armazenar dado de cartão diretamente — usar tokenização do próprio gateway; o Lub System guarda o token, não o dado sensível.
- Sandbox do provedor é obrigatório em teste (já previsto na seção 13.1 e 13.3) — nenhuma transação de pagamento real em ambiente de desenvolvimento.
- Webhook de confirmação de pagamento segue a mesma regra de idempotência das APIs bancárias.

#### Padrão comum a todos os adapters de APIs externas de negócio

Independente da categoria, todo adapter deste grupo deve seguir o que já está definido na seção 8.3 (credenciais, retentativa, idempotência, rate limit, reprocessamento, logs) mais estas regras adicionais, específicas por serem integrações regulatórias/financeiras:

- Nenhuma credencial (certificado digital, chave de API, client secret) fica em código ou variável de ambiente exposta ao frontend — sempre no Backend, gerenciada pelo Integration Service.
- Toda chamada com custo por requisição (Infosimples, alguns gateways de pagamento) deve ter contador de custo auditável, alimentando a mesma observabilidade de custo prevista para IA na seção 10.2.
- Toda integração que lida com dado fiscal, bancário ou de pagamento é fluxo crítico por definição — entra automaticamente na lista de "fluxos críticos" da seção 13.4, mesmo sem estar nomeada individualmente lá.

[⬆ Voltar ao sumário](#sumário)

---

## 9. Comunicação

### 9.1 Communication Service

Responsável por:

- WhatsApp (via Evolution API — Package Docker).
- E-mail (via Resend — apenas OTP/recuperação).
- SMS, se necessário.
- Chat interno (solução própria).
- Templates.
- Eventos de envio.
- Recibos.
- Notificações transacionais.
- Notificações internas.

### 9.2 Provedores definidos

Provedores definidos para a Release 1:

- **Resend** — e-mail transacional, **apenas para OTP e recuperação de senha**.
- **Evolution API** — WhatsApp e outras plataformas de mensagem suportadas (Telegram, Instagram, etc.), rodando no Package Docker (ver 4.4).
- **Solução própria** — chat interno entre funcionários (a ser desenvolvida).

[⬆ Voltar ao sumário](#sumário)

---

## 10. Observabilidade

### 10.1 Stack definida

A stack de observabilidade roda inteiramente no Package Docker (ver 4.4):

```text
Pino
OpenTelemetry
Sentry
Prometheus
Grafana
```

`Pino` é a exceção que roda dentro do processo do Backend (não é container próprio) — os demais componentes de coleta, armazenamento e visualização de métricas/traces rodam em Docker.

### 10.2 O que observar

- Tempo de resposta da API.
- Erros por rota.
- Falhas de integração.
- Jobs em atraso.
- Processos travados.
- Eventos não projetados.
- Falhas de autenticação.
- Uso da IA.
- Custo por chamada de IA (incluindo tracking de gasto do LiteLLM por virtual key/time — ver 6.4).
- Tempo de resposta da IA.
- Custo por chamada de APIs externas de negócio com cobrança por requisição (ex.: Infosimples — ver 8.4).
- Auditoria de ações sensíveis.
- Transações bancárias.

[⬆ Voltar ao sumário](#sumário)

---

## 11. Segurança e permissões

### 11.1 Modelo definido

Combinar:

- RBAC para papéis.
- ABAC para contexto.
- Escopo por empresa.
- Escopo por unidade.
- Escopo por departamento.
- Permissão por ação.
- Permissão por recurso.

### 11.2 Exemplos de contexto

```text
usuario
empresa
unidade
departamento
cargo
papel
tipo de recurso
ação solicitada
horário
origem
risco
```

### 11.3 IA e segurança

A IA deve respeitar o mesmo modelo de permissão do usuário.

Se o usuário não pode ver um dado pela aplicação, a IA também não pode usar esse dado na resposta.

### 11.4 Ponto de atenção — camada HTTP como pré-requisito do modelo de permissão

O modelo RBAC/ABAC e o Permission Guard do AI Gateway (seção 6.5) só garantem o que prometem se a camada HTTP abaixo deles estiver corretamente protegida. Ver seção 4.1 — histórico de CVEs de path-normalization no Fastify/NestJS e a exigência de proteção por Guard dentro do handler (não só middleware por path) como defesa em profundidade. Isso é pré-requisito técnico deste modelo de segurança, não um detalhe de implementação do Backend isolado dele.

[⬆ Voltar ao sumário](#sumário)

---

## 12. Deploy e infraestrutura

### 12.1 Release 1

Definido para o **VPS principal** (Backend, Frontend-erp, Frontend-admin, banco e Package Docker):

```text
PostgreSQL
Redis
OpenSearch
API Node.js
Workers
Frontend-erp buildado
Frontend-admin buildado
Nginx
SSL
Backups automatizados
GitHub Actions
```

Definido para o Package Docker, dentro do VPS principal (ver 4.4):

```text
Evolution API (+ PostgreSQL e Redis próprios, stack isolada)
LiteLLM (+ PostgreSQL próprio, stack isolada)
OpenTelemetry Collector
Prometheus
Grafana
coletores de logs
Testcontainers (CI/dev, nunca produção)
```

Definido para o **VPS isolado** (Frontend-store e Frontend-landing — decisão de segurança da versão 0.5, ver seção 4.2 e 4.5):

```text
Frontend-store buildado
Frontend-landing buildado
Nginx (instância própria deste VPS, independente do VPS principal)
SSL (certificado próprio deste VPS)
GitHub Actions (pipeline de deploy separado, ver 12.6)
```

Nenhum componente de dado operacional (PostgreSQL, Redis, OpenSearch, Package Docker) roda no VPS isolado — ele serve exclusivamente build estático/SSR leve de Frontend-store e Frontend-landing, consumindo a API do VPS principal pela rede.

A hospedagem definida para a Release 1 é Hostinger, em dois planos:

- **KVM 8** — VPS principal, para Backend, banco, OpenSearch e Package Docker.
- **KVM menor** (ex.: KVM 2 ou KVM 4, a confirmar por medição de carga real) — VPS isolado, para Frontend-store e Frontend-landing.

Motivos do KVM 8 no VPS principal:

- 8 vCPU.
- 32 GB RAM.
- 400 GB NVMe.
- root access.
- capacidade para PostgreSQL, Redis, OpenSearch, API, workers e o Package Docker no mesmo host.

Motivo do VPS isolado ser um plano menor: Frontend-store e Frontend-landing são build estático (e eventual pre-render/SSR leve), sem banco de dados próprio nem processamento pesado — dimensionar como o VPS principal seria desperdício de recurso. O plano exato (KVM 1/2/4) deve ser calibrado por tráfego real observado, não fixado a priori neste documento.

Cloud Enterprise fica fora da decisão principal da Release 1, pois é gerenciado e tem menos aderência para executar
serviços próprios como OpenSearch, PostgreSQL operacional, workers e rotinas de sistema.

### 12.2 PM2

PM2 deve ser usado na Release 1 para executar API e workers do Backend em VPS/VM — fora do Package Docker.

O uso de PM2 deve cobrir:

- gerenciamento de processos Node.js;
- restart automático;
- logs da aplicação;
- variáveis de ambiente por processo;
- separação entre API, workers e schedulers;
- integração com o fluxo de deploy via GitHub Actions.

Systemd pode existir apenas como camada operacional da VPS quando necessário, mas não substitui o PM2 como ferramenta
principal de execução da aplicação Node.js.

A operação com PM2 deve considerar:

- nomes previsíveis de processos;
- logs rotacionados;
- restart automático;
- health checks;
- rollback simples.

### 12.3 Domínios e DNS

A arquitetura deve usar subdomínios por aplicação e serviço, roteados pelo Nginx.

O domínio por Package (Backend, Frontend-erp, Frontend-admin, Frontend-store, Frontend-landing, Frontend-app) e o VPS de destino de cada um estão na seção 12.5 — essa é a referência única, não repetida aqui.

Subdomínios auxiliares, sem Package de negócio próprio, complementam a tabela da 12.5:

| Subdomínio lógico           | Responsabilidade                                      | VPS |
|-----------------------------|---------------------------------------------------------|-----|
| `cliente.{dominio-base}`    | Portal do cliente                                      | Principal |
| `fornecedor.{dominio-base}` | Portal do fornecedor                                   | Principal |
| `parceiro.{dominio-base}`   | Portal de parceiros, revendas e representantes         | Principal |
| `ai.{dominio-base}`         | Interface Lub AI quando separada do ERP web            | Principal |
| `status.{dominio-base}`     | Status page e health público controlado                | Principal |
| `grafana.{dominio-base}`    | Observabilidade restrita (Package Docker)              | Principal |
| `sentry.{dominio-base}`     | Erros, se houver instância própria                     | Principal |

O domínio base pode variar por ambiente, empresa ou decisão comercial — os nomes acima representam padrão lógico, não obrigação de terminação fixa. Ambientes devem usar prefixo ou domínio próprio (ex.: `api.staging.{dominio-base}`, `erp.staging.{dominio-base}`).

Regras:

- TLS obrigatório em todos os subdomínios, em ambos os VPS.
- Nginx é o ponto de roteamento e proxy reverso — **uma instância própria por VPS**, não uma instância única compartilhada entre VPS principal e VPS isolado (ver 12.1).
- `api.{dominio-base}` roda em Node.js/PM2, no VPS principal.
- Workers e schedulers rodam em PM2 sem subdomínio público próprio, no VPS principal.
- Frontend-erp, Frontend-admin e portais são servidos pelo Nginx do VPS principal como builds estáticos.
- Frontend-store e Frontend-landing são servidos pelo Nginx do VPS isolado como builds estáticos — nunca pelo Nginx do VPS principal.
- O Frontend-app não precisa de subdomínio próprio e não é hospedado em nenhum VPS; ele consome a API diretamente pela rede (ver 4.3).
- Serviços do Package Docker não devem ser expostos sem autenticação e restrição de rede.
- Grafana e MCP de desenvolvimento devem ter acesso restrito.
- CORS no Backend deve permitir explicitamente as origens do VPS isolado (domínios de Frontend-store e Frontend-landing) além das origens do VPS principal — cross-VPS não significa cross-origin liberado por padrão.

### 12.4 Kubernetes

Kubernetes fica fora da Release 1.

Sua adoção exige novo ADR e só deve ser considerada se houver:

- Necessidade real de escala horizontal.
- Múltiplos serviços independentes.
- Equipe com maturidade operacional.
- Observabilidade e CI/CD já consolidados.

[⬆ Voltar ao sumário](#sumário)

---

### 12.5 Domínios por Package

Tabela de referência única de qual domínio pertence a qual Package — subdomínios auxiliares sem Package de negócio próprio (portais, status, observabilidade) estão na seção 12.3.

| Domínio | Package | VPS | Papel |
|---|---|---|---|
| `api.lub.com` | Backend | VPS principal (KVM 8) | Domínio e DNS para o Backend |
| `admin.lub.com` | Frontend-admin | VPS principal (KVM 8) | Domínio e DNS para o Frontend-admin |
| `erp.lub.com` | Frontend-erp | VPS principal (KVM 8) | Domínio e DNS para o Frontend-erp |
| `store.lub.com` | Frontend-store | VPS isolado (KVM separado) | Domínio e DNS para o Frontend-store — isolado por segurança, ver seção 4.2 |
| `land.lub.com` | Frontend-landing | VPS isolado (mesmo VPS do Store, ou próprio) | Domínio e DNS para hospedagem isolada não da VPS principal — ver seção 4.5 |
| `app.lub.com` | Frontend-app | Não hospedado — distribuído como pacote de app | Domínio e DNS para hospedagem isolada não da VPS — consome `api.lub.com` diretamente pela rede, sem servir conteúdo próprio via domínio |

Regras adicionais a partir da versão 0.5:

- `api.lub.com`, `admin.lub.com` e `erp.lub.com` resolvem para o VPS principal.
- `store.lub.com` e `land.lub.com` resolvem para o VPS isolado — DNS diferente aponta para IP diferente, mesmo sendo o mesmo registrador/hospedadora.
- `app.lub.com`, se mantido na tabela, existe como referência de nomenclatura, não como domínio que serve conteúdo HTTP — o Frontend-app não é servido por Nginx nem tem build estático publicado nesse domínio.
- Nginx existe em **cada** VPS separadamente — não há Nginx único compartilhado entre VPS principal e VPS isolado; cada VPS termina TLS e roteia só o que está hospedado nele.

### 12.6 Scripts de build/deploy por Package

Cada Package tem seu próprio script de build/deploy no pipeline de CI/CD, para que o deploy de um Package nunca dependa ou seja bloqueado pelo build de outro. Nomes de script mantidos como definidos originalmente.

| Camada (script) | Package | Status | Papel |
|---|---|---|---|
| `build-deploy.sh` | Backend | ✅ | Realiza o build-deploy isolado via GitHub Actions antes de enviar para a VPS |
| `build-deploy-frontend-admin.sh` | Frontend-admin | ✅ | Realiza o build-deploy isolado via GitHub Actions antes de enviar para a VPS |
| `build-deploy-frontend-erp.sh` | Frontend-erp | ✅ | Realiza o build-deploy isolado via GitHub Actions antes de enviar para a VPS |
| `build-deploy-frontend-store.sh` | Frontend-store | ✅ | Realiza o build-deploy isolado via GitHub Actions antes de enviar para a VPS isolada (ver 4.2) |
| `build-deploy-landing-page.sh` | Frontend-landing | ✅ | Realiza o build-deploy isolado via GitHub Actions para hospedagem isolada (ver 4.5) |
| `build-deploy-frontend-app.sh` | Frontend-app | ✅ | Realiza o build-deploy localmente, não pode ir para VPS ou GitHub |

Regra explícita: **`build-deploy-frontend-app.sh` roda só localmente.** Frontend-app não é buildado nem deployado por GitHub Actions, e o script correspondente não envia nada para VPS nem para pipeline remoto — é a decisão vigente (ver 4.3). Se o time decidir futuramente adotar CI/CD de mobile, isso exige revisão explícita desta linha, não uma extensão silenciosa do pipeline atual.

### 12.7 Frontend apontados para a API (Backend) e Docker (Testes, API Evolution, LiteLLM)

Durante desenvolvimento, cada frontend web pode ser executado localmente apontando para o Backend real (em vez de dados de desenvolvimento locais, ver seção 2.7) e, quando necessário, para as stacks do Package Docker (Evolution API, LiteLLM) já em execução.

| Camada | Comando | Status | Papel |
|---|---|---|---|
| Backend | Falta Definir | ✅ | Sobe o servidor local do Backend |
| Frontend-erp | Falta Definir | ✅ | Sobe o servidor local do Frontend-erp apontado para o api.lub.com |
| Frontend-admin | Falta Definir | ✅ | Sobe o servidor local do Frontend-admin apontado para o api.lub.com |
| Frontend-store | Falta Definir | ✅ | Sobe o servidor local do Frontend-store apontado para o api.lub.com |
| Frontend-landing | Falta Definir | ✅ | Sobe o servidor local do Frontend-landing apontado para o api.lub.com |
| Frontend-app | Falta Definir | ✅ | Sobe o servidor local do Frontend-app apontado para o api.lub.com |

Nota de correção mantida do histórico: a versão anterior desta tabela tinha cada linha descrevendo o Package errado (efeito de cópia em cascata — ex.: a linha "Frontend-erp" descrevia "sobe o Frontend-admin"). A tabela acima corrige esse deslocamento, mantendo a coluna "Comando" como `Falta Definir` para todas as linhas — isso é pendência real de implementação, não erro de documentação, a ser resolvida em spec própria de ambiente de desenvolvimento (ver seção 17, sugestão de novo documento `ADR/Specs/engineering/local-dev-environment.md`).

[⬆ Voltar ao sumário](#sumário)

---

## 13. Testes

### 13.1 Backend

- Testes unitários para regras.
- Testes de integração com Testcontainers (Package Docker, uso restrito a CI/dev).
- Testes HTTP para APIs.
- Testes de contrato para integrações.
- Testes de jobs críticos.
- Dados de teste baseados em migrations, schemas, seeds oficiais e cenários próximos da operação real.
- Proibido usar placeholders, mocks visuais ou dados fictícios como base de validação.
- Pagamentos e integrações financeiras devem usar sandbox do provedor sempre que existir.

### 13.2 Frontend (Frontend-erp / Frontend-admin / Frontend-store)

- Testes de componentes críticos.
- Testes E2E com Playwright para fluxos principais.
- Frontends devem ser validados também apontando para a API na VPS.
- Verificação visual manual nas telas premium.
- Build e lint como gates mínimos.

### 13.3 Estratégia de ambientes

Testes locais devem usar Testcontainers para subir dependências reais isoladas:

- PostgreSQL.
- Redis.
- OpenSearch.
- serviços auxiliares compatíveis com a Release 1.

Testes integrados devem validar o frontend contra a API na VPS para separar erros de frontend, backend e integração.

Essa estratégia não autoriza mock solto em tela nem dados fictícios sem aderência ao domínio. Quando uma integração real
depender de terceiro, usar sandbox oficial do provedor.

### 13.4 Fluxos críticos

Devem ter prioridade:

- Login.
- PDV.
- Orçamento.
- Venda.
- Carrinho.
- Cliente.
- Estoque.
- NF-e.
- Transações.
- Permissões.
- Aprovações.
- IA com contexto.

[⬆ Voltar ao sumário](#sumário)

---

## 14. Tecnologias fora da Release 1

As tecnologias abaixo ficam fora da Release 1 por decisão arquitetural:

| Tecnologia | Decisão |
|---|---|
| Kubernetes | Fora da Release 1; VPS/VM + PM2 atende a primeira operação |
| Kafka | Fora da Release 1; Outbox Pattern + PostgreSQL + BullMQ atendem a primeira operação |
| Microsserviços | Fora da Release 1; monólito modular é a decisão vigente |
| Elasticsearch | Fora da Release 1; OpenSearch é a decisão para busca operacional |
| Banco vetorial externo | Fora da Release 1; OpenSearch + pgvector cobrem busca híbrida e memória semântica |
| Storage em nuvem | Fora da Release 1; arquivos ficam em filesystem local com compressão e metadados |
| MinIO | Fora da Release 1; não haverá emulação S3 se a arquitetura não usa S3 |
| Cloud Enterprise | Fora da Release 1; KVM 8 é a hospedagem definida |
| Temporal | Fora da Release 1; BPO + filas + outbox são a base vigente |
| Keycloak | Fora da Release 1; Identity/Permission próprios ficam dentro da plataforma |
| Event Sourcing completo | Fora da Release 1; eventos e outbox serão usados sem event sourcing integral |

[⬆ Voltar ao sumário](#sumário)

---

## 15. Evolução por fases

### 15.1 Fase 1 — Fundação operacional

Objetivo: validar produto, UX, fluxos e arquitetura com base real suficiente, sem superengenharia e sem tratar a entrega
como protótipo descartável.

Stack:

- Frontend-erp, Frontend-admin e Frontend-store com stack unificada: React 19 + Vite 8 + Tailwind + shadcn/ui + Radix — no VPS principal (Frontend-erp, Frontend-admin) e VPS isolado (Frontend-store).
- Frontend-landing com stack própria: React 18 + Vite 5 + Tailwind custom + Framer Motion — no VPS isolado, junto do Frontend-store.
- Analytics Engine com ECharts + react-grid-layout + Zustand + Zod.
- TanStack Query e React Hook Form como padronização obrigatória para integrações reais novas nos frontends unificados.
- Frontend-app com Flutter + Dart + Material Design 3 + Riverpod + go_router + Dio — build local, sem VPS, sem CI/CD.
- Frontend-app offline com SQLite + Drift + flutter_secure_storage + connectivity_plus.
- Frontend-app nativo com FCM, notificações locais, scanner, localização, câmera e Sentry Flutter.
- Backend com Node.js + TypeScript + NestJS — no VPS principal.
- PostgreSQL.
- Prisma.
- pgvector com índice HNSW.
- Redis.
- BullMQ.
- OpenSearch.
- Package Docker (dentro do VPS principal): Evolution API + LiteLLM + observabilidade (OpenTelemetry, Prometheus, Grafana), cada um em stack/compose isolado.
- Testcontainers para testes de integração realista.
- OpenAPI.
- Migrations, schemas, seeds oficiais e adapters de desenvolvimento onde o backend ainda não existir.

### 15.2 Fase 2 — Release operacional inicial

Objetivo: colocar processos reais em operação.

Adicionar:

- Outbox Pattern.
- Read models.
- Projections.
- AI Gateway.
- Context Manager.
- Audit Service.
- Permission Service.
- Integration Service.
- Observabilidade.
- Backups.
- CI/CD.
- Testes E2E dos fluxos críticos.

### 15.3 Fase 3 — Plataforma consolidada

Objetivo: escalar domínios e serviços.

Evoluções que exigem nova decisão arquitetural:

- Separação de serviços específicos.
- NATS, RabbitMQ ou Kafka.
- Temporal para workflows duráveis complexos.
- Search cloud gerenciado ou cluster dedicado fora da VPS.
- Vector DB externo.
- Kubernetes.
- Multiambiente completo.
- Portal de parceiros, clientes e fornecedores.

[⬆ Voltar ao sumário](#sumário)

---

## 16. Decisões fechadas

| Tema | Decisão vigente | Observação |
|---|---|---|
| Framework backend | NestJS | Base oficial da API e workers |
| Adapter HTTP | Fastify — mantido, não trocado | Histórico de CVEs de path-normalization (2025-2026); mitigado com Guard no handler + versão NestJS ≥ 11.1.24, não com troca de adapter (ver 4.1) |
| Stack Frontend-erp / Frontend-admin / Frontend-store | React 19 + Vite 8 + shadcn/ui + Radix | Unificada na versão 0.2; encerra divergência que existia na v0.1 |
| Nome do Package mobile | Frontend-app | Renomeado na versão 0.2; stack técnica inalterada |
| Frontend-landing | Quinto Package formal, React 18 + Vite 5 + Tailwind custom (não unificado com ERP/Admin/Store) | Formalizado na versão 0.5; ver 4.5 |
| Hospedagem Frontend-store / Frontend-landing | VPS isolado, separado do VPS principal — mesma hospedadora (Hostinger), plano/VM diferente | Decisão de segurança da versão 0.5; ver 4.2, 4.5 e 12.1 |
| CI/CD do Frontend-app | Não existe — build local, fora do GitHub Actions/PM2/VPS | Decisão explícita da versão 0.5; ver 4.3 e 12.6 |
| Package Docker | Escopo fixo: observabilidade + serviços de terceiro com deploy oficial containerizado, **cada um em stack/compose isolado** — nunca um compose único para tudo | Evolution API, LiteLLM e observabilidade são três stacks separadas hoje; regra vale para futuras integrações do mesmo tipo |
| pgvector | Índice HNSW, `vector_cosine_ops`, limite de 2000 dimensões, `Unsupported("vector(N)")` no Prisma | Padrão técnico fixado na versão 0.2 |
| Model Gateway (LLM) | LiteLLM, self-hosted, stack própria `docker/litellm/` dentro do Package Docker | Endpoint único formato OpenAI para múltiplos provedores; não substitui o AI Gateway da aplicação; roda isolado do Evolution API e da observabilidade — ver 6.4 |
| Provedor/modelo de LLM | Não fechado — decisão de implementação, não de arquitetura | LiteLLM existe para não travar o sistema em um único provedor/modelo; troca é configuração, não refatoração do AI Service |
| pgvector vs OpenSearch | Os dois coexistem — pgvector para memória da IA, OpenSearch para busca do usuário | Não são redundantes; ver 6.7 |
| Infosimples | Adapter próprio no Integration Service, tratado como fornecedor terceirizado com custo por consulta | Não é API oficial de órgão público — é agregador; ver 8.4 |
| SEFAZ / eSocial | Adapters dedicados, certificado digital gerenciado pelo Integration Service, fluxo assíncrono no caso do eSocial | Ver 8.4 |
| APIs bancárias / pagamento | Adapter por banco/gateway, OAuth2 + mTLS, tokenização de cartão obrigatória, sandbox em teste | Ver 8.4 |
| Storage produção | Filesystem local na VPS | Compressão, deduplicação, metadados e backup |
| Provedor WhatsApp | Evolution API | Roda em stack própria `docker/evolution/` dentro do Package Docker; PostgreSQL e Redis próprios, isolados do Backend e das demais stacks Docker |
| Provedor e-mail | Resend | Consumido via Communication Service; apenas OTP/recuperação |
| Auth avançado | Identity/Permission próprios | Keycloak fica fora da Release 1 |
| Workflow durável | BPO + filas + outbox | Temporal fica fora da Release 1 |
| Busca avançada | OpenSearch + pgvector | Elasticsearch e search cloud ficam fora da Release 1 |
| Hospedagem | Hostinger, dois VPS (KVM 8 principal + KVM menor isolado) | Cloud Enterprise fica fora da Release 1; ver 12.1 |
| Testes de integração | Testcontainers | Package Docker, restrito a CI/dev |
| Dados remotos web | TanStack Query | Padrão obrigatório para integrações reais novas nos três frontends |
| Formulários web | React Hook Form + Zod | Padrão obrigatório para formulários operacionais novos |
| Frontend-app base | Flutter + Dart + Material Design 3 | App operacional multiplataforma |
| Frontend-app estado/rotas/API | Riverpod + go_router + Dio + OpenAPI client gerado | Estado, navegação e contratos |
| Frontend-app dados locais | SQLite + Drift + flutter_secure_storage | Offline, cache, fila local e segurança |
| Frontend-app recursos nativos | FCM + notificações locais + scanner + geolocalização + câmera | Operação em loja, estoque e logística |
| Frontend-app testes/observabilidade | flutter_test + integration_test + mocktail + golden tests + Sentry Flutter | Qualidade e rastreabilidade |

[⬆ Voltar ao sumário](#sumário)

---

## 17. Documentos complementares

Depois deste Stack.md, os próximos documentos devem ser Specs, não novos ADRs, salvo decisões irreversíveis.

Documentos que devem acompanhar a implementação:

- `ADR/Specs/platform-services/search.md`
- `ADR/Specs/platform-services/files-storage.md`
- `ADR/Specs/platform-services/reporting-print.md`
- `ADR/Specs/platform-services/pricing.md`
- `ADR/Specs/platform-services/tax.md`
- `ADR/Specs/platform-services/integration.md`
- `ADR/Specs/platform-services/scheduler.md`
- `ADR/Specs/platform-services/permission-security.md`
- `ADR/Specs/platform-services/observability.md`
- `ADR/Specs/engineering/testing-ci-cd.md`
- `ADR/Specs/engineering/docker-scope.md` — detalhamento operacional do Package Docker: versionamento de imagens, backup de volumes (Evolution API), rollback e rede interna
- `ADR/Specs/platform-services/ai-pgvector.md` — detalhamento do pipeline de embeddings, escolha de modelo, dimensão e rotina de reindexação

[⬆ Voltar ao sumário](#sumário)

---

## 18. Conclusão

A stack definida para o Lub System é:

```text
Backend:
Node.js + TypeScript + NestJS + PostgreSQL + Prisma + Redis + BullMQ + OpenSearch

IA:
LiteLLM (Model Gateway, self-hosted) + AI Gateway (aplicação) + Context Manager
pgvector (HNSW, memória da IA) + OpenSearch (busca do usuário) + RAG + MCP Tools
Provedor/modelo de LLM: qualquer um, roteado via LiteLLM — troca é configuração, não refatoração

APIs externas de negócio (Backend, via Integration Service):
Infosimples (consultas cadastrais/fiscais agregadas)
SEFAZ / NF-e / NFS-e (certificado digital, fluxo por UF)
eSocial (lotes assíncronos, certificado digital)
APIs bancárias (OAuth2 + mTLS, por banco)
Meios de pagamento (tokenização, sandbox em teste)

Frontend-erp / Frontend-admin / Frontend-store (stack de código unificada — hospedagem NÃO unificada):
React 19 + Vite 8 + Tailwind + shadcn/ui + Radix + Lucide + Recharts
Analytics Engine: ECharts + react-grid-layout + Zustand + Zod
Dados remotos: TanStack Query
Formulários: React Hook Form + Zod
Frontend-erp e Frontend-admin → VPS principal | Frontend-store → VPS isolado (segurança, ver 4.2)

Frontend-landing (quinto Package, stack própria — não unificada com ERP/Admin/Store):
React 18 + Vite 5 + Tailwind custom + Framer Motion + Lucide
vite-prerender-plugin + @unhead/react (SEO)
→ VPS isolado, junto do Frontend-store (segurança, ver 4.5)

Frontend-app:
Flutter + Dart + Material Design 3 + Riverpod + go_router + Dio + OpenAPI client gerado
SQLite + Drift + flutter_secure_storage + connectivity_plus
SSE + web_socket_channel + FCM + flutter_local_notifications
permission_handler + mobile_scanner + geolocator + camera + Sentry Flutter
flutter_test + integration_test + mocktail + golden tests
→ Sem VPS, sem GitHub Actions, sem PM2 — build local, distribuído como pacote de app (ver 4.3)

Docker (Package próprio — cada stack em compose isolado, nunca um único compose para tudo; roda dentro do VPS principal):
docker/evolution/     → Evolution API (+ PostgreSQL e Redis próprios)
docker/litellm/       → LiteLLM (+ PostgreSQL próprio de tracking/virtual keys)
docker/observability/ → OpenTelemetry Collector + Prometheus + Grafana + coletores de logs
docker/testcontainers/→ PostgreSQL + Redis + OpenSearch efêmeros (CI/dev, nunca produção)

Infra — dois VPS na Hostinger, nunca um único host para tudo:
VPS principal (KVM 8): Backend + Frontend-erp + Frontend-admin + PostgreSQL + Redis + OpenSearch + Package Docker + PM2 + Nginx + GitHub Actions
VPS isolado (KVM menor): Frontend-store + Frontend-landing + Nginx próprio + GitHub Actions próprio — sem dado operacional

Arquivos:
Filesystem local (VPS principal) + compressão de imagem/PDF + XML original + backup

Testes:
Vitest + Supertest + Testcontainers + Playwright + sandbox de pagamentos
```

Essa composição é a base oficial para manter coerência com os ADRs, eliminar divergência de stack entre frontends do mesmo tipo, tratar Docker como um Package com escopo fixo e explícito — onde cada tipo de serviço vive em sua própria stack isolada, sem ciclo de vida compartilhado entre Evolution API, LiteLLM e observabilidade —, documentar de forma técnica e reprodutível como pgvector sustenta a LLM sem duplicar responsabilidade com o OpenSearch, fixar o LiteLLM como porta de entrada única para provedores de LLM sem travar a escolha de modelo, dar a cada categoria de API externa de negócio (fiscal, bancária, pagamento) um adapter com o perfil de risco e resiliência que ela exige, formalizar o Frontend-landing como quinto Package e isolar Frontend-store/Frontend-landing em VPS próprio por motivo de segurança, e reconhecer o Frontend-app como o único Package que não passa por VPS, PM2 ou GitHub Actions — preservando o caminho de crescimento para uma plataforma empresarial real.

[⬆ Voltar ao sumário](#sumário)

---

## 19. Anexo A — Changelog detalhado

Histórico completo de cada versão, para auditoria. O resumo de uma linha por versão está no topo do documento; aqui está o detalhamento por trás de cada item.

### v0.5

- **Frontend-landing formalizado como quinto Package.** A Landingpage deixa de ser "projeto separado, avaliado caso a caso" (redação da v0.2/v0.3) e passa a ser um Package de primeira classe — `Frontend-landing` — com stack própria (seção 4.5) e entrada nas tabelas de domínio e CI/CD. Resolve a inconsistência em que a Landingpage já aparecia como Package em tabelas operacionais sem constar na lista oficial de Packages da seção 4.
- **Isolamento de hospedagem por motivo de segurança.** Frontend-store e Frontend-landing não rodam no mesmo VPS que o Backend, banco de dados e Package Docker — mesmo continuando na Hostinger. É isolamento de VPS (KVM permite múltiplas VMs isoladas na mesma conta), não mudança de provedor. Motivo: reduzir superfície de ataque do VPS principal, onde vivem dados operacionais, PostgreSQL e credenciais. Ver 4.2, 4.5, 12.1.
- **Frontend-app fora do fluxo GitHub Actions / PM2 / VPS.** O build é local; o artefato final é pacote de app, não processo de servidor. Ver 4.3, 12.6.
- **Reorganização de tabelas operacionais.** Domínio/DNS, scripts de CI/CD e ambiente local saem da seção 3 e passam a viver na seção 12 (12.5, 12.6, 12.7). A tabela de ambiente local teve descrições corrigidas — estavam deslocadas uma linha, cada Package descrevendo o anterior.

### v0.4

- **Docker deixa de ser um compose único e passa a ser múltiplos composes isolados por tipo.** A v0.3 descrevia o Package Docker como bloco único, o que sugeria um `docker-compose.yml` rodando Evolution API, LiteLLM e observabilidade juntos. Corrigido: cada serviço tem pasta, compose, rede e ciclo de vida próprios — nenhum stack compartilha volume, rede ou versionamento com outro. Ver 4.4.

### v0.3

- **APIs externas de negócio documentadas por categoria.** Nova seção 8.4 classifica Infosimples, SEFAZ, eSocial, APIs bancárias e meios de pagamento, cada uma com adapter próprio, responsabilidade, autenticação e padrão de resiliência — antes eram itens genéricos em lista.
- **LiteLLM definido como Model Gateway.** Seção 6.4 fixa onde ele roda (Package Docker), por que não é o mesmo que o AI Gateway do Lub System, e o que muda na arquitetura de IA por causa disso.
- **pgvector vs OpenSearch esclarecido como papéis complementares.** Nova seção 6.7: pgvector é memória semântica da IA (mediada por permissão); OpenSearch é busca semântica exposta ao usuário. Um não substitui o outro na Release 1.

### v0.2

- **Frontend unificado.** Frontend-erp, Frontend-admin e Frontend-store passam a usar a mesma stack (React 19 + Vite 8 + Tailwind + shadcn/ui + Radix). Antes: Frontend-erp tinha stack própria, Admin não tinha stack documentada, Store usava stack antiga (React 18 + Vite 5, sem shadcn/ui).
- **Mobile renomeado para Frontend-app.** Antes referido apenas como "Mobile"; passa a ser Package de primeira classe no mesmo nível dos demais.
- **Docker como Package próprio.** Deixa de ser nota lateral ("uso restrito à observabilidade") e passa a ter responsabilidade, componentes e regra de escopo documentados.
- **pgvector detalhado para uso com LLM.** Seção de IA passa a especificar índice (HNSW), operador de distância, limite de dimensão, estratégia de build, e o ponto de atenção sobre Prisma não ter tipo nativo para `vector`.

[⬆ Voltar ao sumário](#sumário)