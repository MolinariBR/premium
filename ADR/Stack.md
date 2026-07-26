# Stack do Projeto — Lub System

| | |
|---|---|
| **Versão** | 0.1 |
| **Status** | Decisão arquitetural vigente |
| **Data** | 20/07/2026 |

---

## Sumário

1. [Objetivo](#1-objetivo)
2. [Princípios de escolha](#2-princípios-de-escolha)
   - 2.1 [Compatibilidade com os ADRs](#21-compatibilidade-com-os-adrs)
   - 2.2 [Modularidade antes de microserviços](#22-modularidade-antes-de-microserviços)
   - 2.3 [PostgreSQL como fonte de verdade](#23-postgresql-como-fonte-de-verdade)
   - 2.4 [pgvector não é a LLM](#24-pgvector-não-é-a-llm)
   - 2.5 [IA sempre com contexto e permissão](#25-ia-sempre-com-contexto-e-permissão)
   - 2.6 [Evolução por fases](#26-evolução-por-fases)
   - 2.7 [Dados de desenvolvimento não são placeholders](#27-dados-de-desenvolvimento-não-são-placeholders)
   - 2.8 [Arquivos locais e uso controlado de disco](#28-arquivos-locais-e-uso-controlado-de-disco)
3. [Stack definida](#3-stack-definida)
4. [Backend](#4-backend)
   - 4.1 [Decisão principal](#41-decisão-principal)
   - 4.2 [Estrutura lógica definida](#42-estrutura-lógica-definida)
   - 4.3 [Domínios de negócio](#43-domínios-de-negócio)
   - 4.4 [Platform Services](#44-platform-services)
5. [Banco de dados](#5-banco-de-dados)
   - 5.1 [Banco principal](#51-banco-principal)
   - 5.2 [Extensões definidas](#52-extensões-definidas)
   - 5.3 [Schemas definidos](#53-schemas-definidos)
   - 5.4 [Prisma com cuidado](#54-prisma-com-cuidado)
6. [IA, LLM e pgvector](#6-ia-llm-e-pgvector)
   - 6.1 [Papel da LLM](#61-papel-da-llm)
   - 6.2 [Papel do pgvector](#62-papel-do-pgvector)
   - 6.3 [AI Service](#63-ai-service)
   - 6.4 [OpenSearch e MCP](#64-opensearch-e-mcp)
7. [Frontend web](#7-frontend-web)
   - 7.1 [Stack web consolidada](#71-stack-web-consolidada)
   - 7.2 [Diretrizes](#72-diretrizes)
   - 7.3 [Aplicações e módulos web](#73-aplicações-e-módulos-web)
8. [Mobile](#8-mobile)
   - 8.1 [Stack definida](#81-stack-definida)
   - 8.2 [Papel do app](#82-papel-do-app)
9. [Integrações](#9-integrações)
   - 9.1 [Princípio](#91-princípio)
   - 9.2 [Integrações previstas](#92-integrações-previstas)
   - 9.3 [Integration Service](#93-integration-service)
10. [Comunicação](#10-comunicação)
    - 10.1 [Communication Service](#101-communication-service)
    - 10.2 [Provedores definidos](#102-provedores-definidos)
11. [Observabilidade](#11-observabilidade)
    - 11.1 [Stack definida](#111-stack-definida)
    - 11.2 [O que observar](#112-o-que-observar)
12. [Segurança e permissões](#12-segurança-e-permissões)
    - 12.1 [Modelo definido](#121-modelo-definido)
    - 12.2 [Exemplos de contexto](#122-exemplos-de-contexto)
    - 12.3 [IA e segurança](#123-ia-e-segurança)
13. [Deploy e infraestrutura](#13-deploy-e-infraestrutura)
    - 13.1 [Release 1](#131-release-1)
    - 13.2 [PM2](#132-pm2)
    - 13.3 [Domínios e DNS](#133-domínios-e-dns)
    - 13.4 [Kubernetes](#134-kubernetes)
14. [Testes](#14-testes)
    - 14.1 [Backend](#141-backend)
    - 14.2 [Frontend](#142-frontend)
    - 14.3 [Estratégia de ambientes](#143-estratégia-de-ambientes)
    - 14.4 [Fluxos críticos](#144-fluxos-críticos)
15. [Tecnologias fora da Release 1](#15-tecnologias-fora-da-release-1)
16. [Evolução por fases](#16-evolução-por-fases)
    - 16.1 [Fase 1 — Fundação operacional](#161-fase-1--fundação-operacional)
    - 16.2 [Fase 2 — Release operacional inicial](#162-fase-2--release-operacional-inicial)
    - 16.3 [Fase 3 — Plataforma consolidada](#163-fase-3--plataforma-consolidada)
17. [Decisões fechadas](#17-decisões-fechadas)
18. [Documentos complementares](#18-documentos-complementares)
19. [Conclusão](#19-conclusão)

---

## 1. Objetivo

Este documento define a stack oficial do Lub System, alinhada aos ADRs existentes e às decisões arquiteturais já
consolidadas.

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

pgvector deve ser usado como camada de busca vetorial e memória semântica.

Ele não substitui o modelo de linguagem. O papel dele é permitir:

- RAG.
- Busca semântica.
- Recuperação de contexto.
- Similaridade entre documentos, clientes, produtos, eventos e processos.
- Memória operacional da empresa.

### 2.5 IA sempre com contexto e permissão

A IA não deve acessar dados diretamente sem mediação.

O fluxo definido é:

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

[⬆ Voltar ao sumário](#sumário)

---

## 3. Stack definida

# Stack Técnica — Release 1

> Legenda de status: ✅ Escolhido · 🔄 Em uso · 🟡 Em migração · 🔒 Restrito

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

| Camada | Tecnologia | Status | Papel |
|---|---|---|---|
| Banco principal | PostgreSQL | ✅ | Fonte de verdade operacional e analítica da Release 1 |
| Vetores | pgvector | ✅ | Busca semântica, RAG e contexto para IA |
| ORM | Prisma | ✅ | Produtividade, tipagem e migrações controladas |
| SQL avançado | SQL nativo | ✅ | Índices parciais, views, materialized views, pgvector e otimizações específicas |
| Dados de desenvolvimento | Migrations + schemas + seeds oficiais | ✅ | Base das telas antes da API completa, sem placeholders visuais |
| Cache | Redis | ✅ | Sessões, cache operacional, locks e filas |
| Filas | BullMQ | ✅ | Jobs assíncronos, retentativas, filas operacionais |
| Eventos internos | Outbox Pattern + PostgreSQL | ✅ | Consistência entre transação e publicação de eventos |
| Busca operacional | OpenSearch | ✅ | Busca textual, filtros, ranking e autocomplete desde a Release 1 |
| Busca híbrida | OpenSearch + pgvector | ✅ | OpenSearch para busca do produto; pgvector para memória semântica da IA |

---

## 3. Storage e Arquivos

| Camada | Tecnologia | Status | Papel |
|---|---|---|---|
| Storage | Filesystem local na VPS | ✅ | XML, PDFs, imagens, anexos e comprovantes sem storage em nuvem |
| Compressão de imagem | Sharp | ✅ | Normalização e compressão antes da persistência |
| Compressão de PDF | Ghostscript / qpdf | ✅ | Redução de tamanho de PDFs enviados ou gerados |

---

## 4. Observabilidade (Docker)

| Camada | Tecnologia | Status | Papel |
|---|---|---|---|
| Tracing/Métricas | OpenTelemetry | ✅ | Traces, métricas e correlação de eventos |
| Logs | Pino | ✅ | Logs estruturados no backend |
| Erros | Sentry | ✅ | Erros frontend/backend e rastreio de releases |
| Métricas | Prometheus + Grafana | ✅ | Métricas técnicas e operacionais |

---

## 5. Frontend Web — ERP

| Camada | Tecnologia | Status | Papel |
|---|---|---|---|
| Base | React 19 + TypeScript + Vite 8 | ✅ | Frontend-erp e módulos operacionais do ERP |
| UI | Tailwind + shadcn/ui + Radix | ✅ | Interface consistente, componível e premium no ERP |
| Ícones | Lucide | ✅ | Ícones padronizados |
| Charts operacionais | Recharts | ✅ | Gráficos de páginas operacionais do ERP |
| Charts analíticos avançados | ECharts | ✅ | Analytics Engine, widgets e visualizações densas |
| Layout analítico | react-grid-layout | ✅ | Dashboard configurável da Analytics Engine |
| Estado local | Zustand + Context API | ✅ | Zustand no ERP/engine; Context API em fluxos simples |
| Estado servidor | TanStack Query | ✅ | Cache, sincronização e loading states nas integrações reais |
| Formulários | React Hook Form + Zod | ✅ | Formulários robustos e validados; Zod já em uso no ERP |
| Animações | Framer Motion | 🔄 | Microinterações e transições no ERP |

---

## 6. Frontend Web — Institucional / Comercial (Landingpage e Store)

| Camada | Tecnologia | Status | Papel |
|---|---|---|---|
| Base | React 18 + TypeScript + Vite 5 | 🔄 | Landingpage e Frontend-store atuais |
| UI | Tailwind custom | 🔄 | Composição visual própria da loja e landingpage |
| Animações | Framer Motion | 🔄 | Microinterações e transições em Landingpage e Store |
| Mapas | OSRM (Open Source Routing Machine) | ✅ | Rastreamento de funcionários com tiles locais MA/PA |
| Prerender | vite-prerender-plugin | 🔄 | SEO e performance em páginas públicas |

---

## 7. Tempo Real e Notificações

| Camada | Tecnologia | Status | Papel |
|---|---|---|---|
| Comunicação em tempo real | SSE + WebSocket | ✅ | SSE para atualizações gerais e WebSocket para fluxos bidirecionais |
| Notificações mobile | Firebase Cloud Messaging + flutter_local_notifications | ✅ | Push externo e notificações locais operacionais |

---

## 8. Mobile — Base e Arquitetura

| Camada | Tecnologia | Status | Papel |
|---|---|---|---|
| Framework | Flutter + Dart | ✅ | App mobile com Material Design 3 |
| Estado | Riverpod | ✅ | Estado previsível e testável |
| Rotas | go_router | ✅ | Navegação declarativa, deep links e guards por autenticação/permissão |
| HTTP | Dio | ✅ | Cliente HTTP com interceptors |
| Cliente API | OpenAPI client gerado | ✅ | Contratos sincronizados com a API oficial |
| Modelos | freezed + json_serializable + build_runner | ✅ | Imutabilidade, serialização e tipagem de DTOs |

---

## 9. Mobile — Dados e Dispositivo

| Camada | Tecnologia | Status | Papel |
|---|---|---|---|
| Banco local | SQLite + Drift | ✅ | Cache offline, fila local, migrations e consultas relacionais |
| Storage seguro | flutter_secure_storage | ✅ | Tokens, credenciais locais e dados sensíveis |
| Conectividade | connectivity_plus | ✅ | Detecção de rede e estratégia de sincronização |
| Recursos de dispositivo | permission_handler + mobile_scanner + geolocator + camera | ✅ | Permissões, leitura de código, localização e captura de imagem |
| Observabilidade | Sentry Flutter | ✅ | Erros, performance e rastreio de releases no app |

---

## 10. Testes

| Camada | Tecnologia | Status | Papel |
|---|---|---|---|
| Unitários (backend) | Vitest | ✅ | Testes de domínio, serviços e utilitários |
| HTTP | Supertest | ✅ | Testes de API |
| Integração realista | Testcontainers | ✅ | PostgreSQL, Redis, OpenSearch e dependências reais em ambiente isolado |
| E2E web | Playwright | ✅ | Fluxos críticos de UI |
| Mobile | flutter_test + integration_test + mocktail + golden tests | ✅ | Testes unitários, integração, doubles controlados e regressão visual |

---

## 11. Infraestrutura e Deploy

| Camada              | Tecnologia                        | Status | Papel                                                                     |
|---------------------|-----------------------------------|--------|---------------------------------------------------------------------------|
| Deploy da aplicação | VPS/VM com Node.js buildado + PM2 | ✅     | API, workers e frontends sem containerizar o produto                      |
| Hospedagem          | Hostinger KVM 8                   | ✅     | 8 vCPU, 32 GB RAM e 400 GB NVMe para aplicação, banco e OpenSearch        |
| CI/CD               | GitHub Actions                    | ✅     | Build, lint, testes e deploy                                              |
| Proxy               | Nginx                             | ✅     | SSL, roteamento, compressão e proxy reverso                               |
| Domínios e DNS      | Subdomínios por aplicação         | ✅     | Base configurável por ambiente, mantendo padrão lógico de serviços        |
| Docker auxiliar     | Docker Compose / Testcontainers   | 🔒     | Observabilidade e dependências reais em testes, nunca deploy da aplicação |

---

## Resumo por status

- **✅ Escolhido:** maioria da stack, já validada e definida como padrão do projeto.
- **🔄 Em uso:** tecnologias já ativas em produção (Landingpage/Store legado e animações), mantidas por continuidade, não por escolha nova.
- **🟡 Em migração:** tecnologias decididas, em processo de implementação nas integrações reais (TanStack Query, React Hook Form — ver `Specs/implementation/frontend-migration-tanstack-rhf-zod.md`).
- **🔒 Restrito:** uso permitido apenas em contexto específico (Docker só em testes/observabilidade, nunca em produção).

[⬆ Voltar ao sumário](#sumário)

---

## 4. Backend

### 4.1 Decisão principal

Backend em Node.js, TypeScript e NestJS.

Motivos:

- Organização modular combina com Business Domains e Platform Services.
- Dependency Injection facilita separar serviços, gateways, adapters e motores.
- Guards e interceptors ajudam em autenticação, autorização, auditoria e logs.
- OpenAPI é bem suportado.
- Estrutura favorece testes e crescimento gradual.
- Permite APIs HTTP, workers, schedulers e integrações no mesmo ecossistema.

### 4.2 Estrutura lógica definida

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

### 4.3 Domínios de negócio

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

### 4.4 Platform Services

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

### 6.2 Papel do pgvector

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

### 6.3 AI Service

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

### 6.4 OpenSearch e MCP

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

[⬆ Voltar ao sumário](#sumário)

---

## 7. Frontend web

### 7.1 Stack web consolidada

A stack web deve ser documentada por aplicação/módulo, porque o ERP operacional, a loja, a landing page e a Analytics
Engine têm responsabilidades diferentes.

#### ERP Web / Frontend-erp

Stack oficial para telas operacionais internas:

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
Framer Motion
React Router
React Hot Toast
```

Uso definido:

- `shadcn/ui` e `Radix` são o padrão de componentes para o ERP.
- `Lucide` é o padrão de ícones.
- `Recharts` é o padrão para gráficos operacionais simples e médios.
- `Zod` é o padrão de validação de contratos e payloads no frontend.
- `Zustand` pode ser usado para estado local compartilhado quando Context API deixar o fluxo frágil.

#### Analytics Engine

A Analytics Engine é um módulo interno do `Frontend-erp`, exposto nas rotas:

```text
/analytics-engine
/analytics-engine/metric/:id
```

Stack específica:

```text
ECharts
react-grid-layout
Zustand
Zod
shadcn/ui
Radix
Lucide Icons
React Hot Toast
```

Uso definido:

- `ECharts` é o padrão para visualizações analíticas densas, widgets avançados e gráficos interativos.
- `react-grid-layout` é o padrão da engine para dashboards configuráveis.
- O registry de widgets deve continuar isolado do restante do ERP.
- O provider de dados da engine deve ser centralizado, validado por `Zod` e trocado por API real quando disponível.
- O copiloto da engine deve consumir backend por API, sem renderização OpenUI.

#### Frontend-store

Stack atual e aceita para a loja:

```text
React 18
TypeScript 5.5
Vite 5
@vitejs/plugin-react-swc
Tailwind custom
Framer Motion
Lucide Icons
React Router
React Hot Toast
@unhead/react
vite-prerender-plugin
```

Uso definido:

- A loja não usa `shadcn/ui`.
- A loja pode manter componentes próprios desde que respeite o padrão visual premium da marca.
- Carrinho simples pode usar Context API, mas integrações reais de catálogo, preço e checkout devem consumir API.
- Dados locais de produto só são aceitáveis enquanto forem derivados de estrutura real de catálogo.

#### Landingpage

Stack atual e aceita para a presença institucional:

```text
React 18
TypeScript 5.5
Vite 5
@vitejs/plugin-react-swc
Tailwind custom
Framer Motion
Lucide Icons
OSRM (Open Source Routing Machine)
React Router
@unhead/react
vite-prerender-plugin
```

Uso definido:

- A landing page não precisa usar `shadcn/ui`.
- `Framer Motion` é o padrão para animações institucionais.
- `OSRM` (Open Source Routing Machine) é usado para rastreamento de funcionários com tiles locais do Maranhão e Pará (sem cálculo de rotas, apenas exibição de localização).
- A página deve permanecer otimizada para carregamento, SEO e apresentação institucional.

#### Padronizações em migração

As bibliotecas abaixo estão **decididas e em processo de migração** para novas integrações reais:

```text
TanStack Query
React Hook Form
```

**Status da migração:** Em andamento (ver `Specs/implementation/frontend-migration-tanstack-rhf-zod.md`)

Uso definido:

- `TanStack Query` deve ser adotado para dados vindos da API, cache, revalidação, loading states e retry controlado.
- `React Hook Form` deve ser adotado para formulários operacionais com validação, junto de `Zod`.
- A adoção é **obrigatória** para novos fluxos e **gradual** para fluxos existentes, começando por: login, PDV, orçamento, cliente, NF-e e transações.

### 7.2 Diretrizes

- Componentes reutilizáveis.
- Dados de desenvolvimento derivados de migrations, schemas, contratos e seeds oficiais.
- Nenhum placeholder ou mock visual solto em componente.
- Adapters de desenvolvimento centralizados enquanto endpoints reais ainda estiverem incompletos.
- UI premium, densa e operacional.
- Evitar duplicidade de contexto visual.
- Drawer para detalhes complexos.
- Tabelas e cards como visões alternativas, não substitutas obrigatórias.
- Charts com paleta funcional, não apenas estética.
- Topbar e sidebar com padrões consistentes.

### 7.3 Aplicações e módulos web

- Frontend-erp.
- Frontend-admin.
- Frontend-store.
- Landingpage.
- Analytics Engine, como módulo interno do Frontend-erp.
- Portal de cliente.
- Portal de fornecedor.
- Portal de parceiros.

[⬆ Voltar ao sumário](#sumário)

---

## 8. Mobile

### 8.1 Stack definida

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

- `Flutter` e `Dart` são a base oficial do app mobile.
- `Material Design 3` é o sistema visual do app, com tokens próprios da Premium Lub.
- `Riverpod` é o padrão de estado.
- `go_router` é o padrão de navegação, deep links e guards.
- `Dio` é o cliente HTTP, com interceptors para autenticação, erro, retry e observabilidade.
- Cliente gerado por `OpenAPI` deve ser usado para manter contratos alinhados com a API.
- `freezed` e `json_serializable` são o padrão para modelos, DTOs e serialização.
- `SQLite + Drift` é o padrão para cache local, fila offline, migrations e consultas relacionais.
- `flutter_secure_storage` é obrigatório para tokens e dados sensíveis.
- `connectivity_plus` deve orientar sync, fila local e experiência offline.
- `SSE` atende atualizações gerais; `web_socket_channel` atende fluxos bidirecionais.
- `Firebase Cloud Messaging` e `flutter_local_notifications` cobrem push externo e notificações locais.
- `permission_handler`, `mobile_scanner`, `geolocator` e `camera` cobrem recursos nativos críticos.
- `Sentry Flutter` é o padrão para erros, performance e rastreio de releases.
- `flutter_test`, `integration_test`, `mocktail` e `golden tests` são o conjunto mínimo de testes mobile.

Arquitetura, camadas e estrutura de pastas do app devem ficar em spec própria, não neste documento de stack.

### 8.2 Papel do app

O app mobile deve atender fluxos operacionais:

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

[⬆ Voltar ao sumário](#sumário)

---

## 9. Integrações

### 9.1 Princípio

Integrações devem ser implementadas por adapters.

Domínios não devem conhecer detalhes de APIs externas.

### 9.2 Integrações previstas

- SEFAZ.
- Prefeituras.
- Bancos.
- Gateways de pagamento.
- WhatsApp (Evolution API).
- E-mail (Resend — apenas OTP/recuperação de senha).
- Marketplaces.
- E-commerce.
- Sistemas legados.
- Assinatura digital.
- eSocial.

### 9.3 Integration Service

O Integration Service deve controlar:

- Credenciais.
- Retentativas.
- Webhooks.
- Logs.
- Idempotência.
- Rate limit.
- Reprocessamento.
- Falhas externas.

[⬆ Voltar ao sumário](#sumário)

---

## 10. Comunicação

### 10.1 Communication Service

Responsável por:

- WhatsApp (via Evolution API).
- E-mail (via Resend — apenas OTP/recuperação).
- SMS, se necessário.
- Chat interno (solução própria).
- Templates.
- Eventos de envio.
- Recibos.
- Notificações transacionais.
- Notificações internas.

### 10.2 Provedores definidos

Provedores definidos para a Release 1:

- **Resend** — e-mail transacional, **apenas para OTP e recuperação de senha**.
- **Evolution API** — WhatsApp e outras plataformas de mensagem suportadas (Telegram, Instagram, etc.).
- **Solução própria** — chat interno entre funcionários (a ser desenvolvida).

[⬆ Voltar ao sumário](#sumário)

---

## 11. Observabilidade

### 11.1 Stack definida

```text
Pino
OpenTelemetry
Sentry
Prometheus
Grafana
```

### 11.2 O que observar

- Tempo de resposta da API.
- Erros por rota.
- Falhas de integração.
- Jobs em atraso.
- Processos travados.
- Eventos não projetados.
- Falhas de autenticação.
- Uso da IA.
- Custo por chamada de IA.
- Tempo de resposta da IA.
- Auditoria de ações sensíveis.
- Transações bancárias.

[⬆ Voltar ao sumário](#sumário)

---

## 12. Segurança e permissões

### 12.1 Modelo definido

Combinar:

- RBAC para papéis.
- ABAC para contexto.
- Escopo por empresa.
- Escopo por unidade.
- Escopo por departamento.
- Permissão por ação.
- Permissão por recurso.

### 12.2 Exemplos de contexto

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

### 12.3 IA e segurança

A IA deve respeitar o mesmo modelo de permissão do usuário.

Se o usuário não pode ver um dado pela aplicação, a IA também não pode usar esse dado na resposta.

[⬆ Voltar ao sumário](#sumário)

---

## 13. Deploy e infraestrutura

### 13.1 Release 1

Definido para a aplicação:

```text
PostgreSQL
Redis
OpenSearch
API Node.js
Workers
Frontend buildado
Nginx
SSL
Backups automatizados
GitHub Actions
```

Docker não deve ser a estratégia principal de deploy da aplicação nesta fase.

Uso definido de Docker:

```text
OpenTelemetry Collector
Prometheus
Grafana
coletores de logs
serviços auxiliares de observabilidade
```

A hospedagem definida para a Release 1 é Hostinger KVM 8.

Motivos:

- 8 vCPU.
- 32 GB RAM.
- 400 GB NVMe.
- root access.
- capacidade para PostgreSQL, Redis, OpenSearch, API e workers.

Cloud Enterprise fica fora da decisão principal da Release 1, pois é gerenciado e tem menos aderência para executar
serviços próprios como OpenSearch, PostgreSQL operacional, workers e rotinas de sistema.

### 13.2 PM2

PM2 deve ser usado na Release 1 para executar API e workers em VPS/VM.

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

### 13.3 Domínios e DNS

A arquitetura deve usar subdomínios por aplicação e serviço, roteados pelo Nginx.

O domínio base pode variar por ambiente, empresa ou decisão comercial. Portanto, os nomes abaixo representam padrão
lógico, não obrigação de terminação fixa:

| Subdomínio lógico           | Responsabilidade                                      |
|-----------------------------|-------------------------------------------------------|
| `api.{dominio-base}`        | API principal do ERP                                  |
| `erp.{dominio-base}`        | Sistema web operacional interno                       |
| `admin.{dominio-base}`      | Painel administrativo interno                         |
| `cliente.{dominio-base}`    | Portal do cliente                                     |
| `fornecedor.{dominio-base}` | Portal do fornecedor                                  |
| `parceiro.{dominio-base}`   | Portal de parceiros, revendas e representantes        |
| `store.{dominio-base}`      | Loja virtual                                          |
| `www.{dominio-base}`        | Site institucional / landing page                     |
| `ai.{dominio-base}`         | Interface Lub AI quando separada do ERP web           |
| `mcp-dev.{dominio-base}`    | MCP de desenvolvimento, se exposto em rede controlada |
| `status.{dominio-base}`     | Status page e health público controlado               |
| `grafana.{dominio-base}`    | Observabilidade restrita                              |
| `sentry.{dominio-base}`     | Erros, se houver instância própria                    |

Exemplos possíveis:

```text
api.lub.com.br
erp.lub.com.br
admin.lub.com.br
cliente.lub.com.br
fornecedor.lub.com.br
parceiro.lub.com.br
store.lub.com.br
www.lub.com.br
```

Ambientes devem usar prefixo ou domínio próprio:

```text
api.staging.{dominio-base}
erp.staging.{dominio-base}
admin.staging.{dominio-base}
cliente.staging.{dominio-base}
fornecedor.staging.{dominio-base}
```

Regras:

- TLS obrigatório em todos os subdomínios.
- Nginx é o ponto de roteamento e proxy reverso.
- `api.{dominio-base}` roda em Node.js/PM2.
- Workers e schedulers rodam em PM2 sem subdomínio público próprio.
- Frontends web, loja, landing page e portais podem ser servidos pelo Nginx como builds estáticos.
- O app mobile não precisa de subdomínio próprio; ele consome `api.{dominio-base}`.
- Serviços internos não devem ser expostos sem autenticação e restrição de rede.
- Grafana, Sentry e MCP de desenvolvimento devem ter acesso restrito.
- CORS deve permitir apenas origens oficiais por ambiente.

### 13.4 Kubernetes

Kubernetes fica fora da Release 1.

Sua adoção exige novo ADR e só deve ser considerada se houver:

- Necessidade real de escala horizontal.
- Múltiplos serviços independentes.
- Equipe com maturidade operacional.
- Observabilidade e CI/CD já consolidados.

[⬆ Voltar ao sumário](#sumário)

---

## 14. Testes

### 14.1 Backend

- Testes unitários para regras.
- Testes de integração com Testcontainers.
- Testes HTTP para APIs.
- Testes de contrato para integrações.
- Testes de jobs críticos.
- Dados de teste baseados em migrations, schemas, seeds oficiais e cenários próximos da operação real.
- Proibido usar placeholders, mocks visuais ou dados fictícios como base de validação.
- Pagamentos e integrações financeiras devem usar sandbox do provedor sempre que existir.

### 14.2 Frontend

- Testes de componentes críticos.
- Testes E2E com Playwright para fluxos principais.
- Frontends devem ser validados também apontando para a API na VPS.
- Verificação visual manual nas telas premium.
- Build e lint como gates mínimos.

### 14.3 Estratégia de ambientes

Testes locais devem usar Testcontainers para subir dependências reais isoladas:

- PostgreSQL.
- Redis.
- OpenSearch.
- serviços auxiliares compatíveis com a Release 1.

Testes integrados devem validar o frontend contra a API na VPS para separar erros de frontend, backend e integração.

Essa estratégia não autoriza mock solto em tela nem dados fictícios sem aderência ao domínio. Quando uma integração real
depender de terceiro, usar sandbox oficial do provedor.

### 14.4 Fluxos críticos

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

## 15. Tecnologias fora da Release 1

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

## 16. Evolução por fases

### 16.1 Fase 1 — Fundação operacional

Objetivo: validar produto, UX, fluxos e arquitetura com base real suficiente, sem superengenharia e sem tratar a entrega
como protótipo descartável.

Stack:

- Frontend-erp com React 19 + Vite 8 + Tailwind + shadcn/ui + Radix.
- Analytics Engine com ECharts + react-grid-layout + Zustand + Zod.
- Frontend-store e Landingpage com React 18 + Vite 5 + Tailwind custom + Framer Motion.
- TanStack Query e React Hook Form como padronização obrigatória para integrações reais novas.
- Mobile com Flutter + Dart + Material Design 3 + Riverpod + go_router + Dio.
- Mobile offline com SQLite + Drift + flutter_secure_storage + connectivity_plus.
- Mobile nativo com FCM, notificações locais, scanner, localização, câmera e Sentry Flutter.
- Node.js + TypeScript.
- NestJS.
- PostgreSQL.
- Prisma.
- pgvector.
- Redis.
- BullMQ.
- OpenSearch.
- Testcontainers para testes de integração realista.
- Docker Compose apenas para observabilidade, telemetria, logs, erros e serviços auxiliares.
- OpenAPI.
- Migrations, schemas, seeds oficiais e adapters de desenvolvimento onde o backend ainda não existir.

### 16.2 Fase 2 — Release operacional inicial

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

### 16.3 Fase 3 — Plataforma consolidada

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

## 17. Decisões fechadas

| Tema | Decisão vigente | Observação |
|---|---|---|
| Framework backend | NestJS | Base oficial da API e workers |
| Adapter HTTP | Fastify | Adapter oficial do NestJS |
| Storage produção | Filesystem local na VPS | Compressão, deduplicação, metadados e backup |
| Provedor WhatsApp | WhatsApp Cloud API oficial | Consumido via Communication Service |
| Provedor e-mail | Resend | Consumido via Communication Service |
| Auth avançado | Identity/Permission próprios | Keycloak fica fora da Release 1 |
| Workflow durável | BPO + filas + outbox | Temporal fica fora da Release 1 |
| Busca avançada | OpenSearch + pgvector | Elasticsearch e search cloud ficam fora da Release 1 |
| Hospedagem | Hostinger KVM 8 | Cloud Enterprise fica fora da Release 1 |
| Testes de integração | Testcontainers | Dependências reais isoladas, sem dados fictícios ou placeholders |
| ERP Web | React 19 + Vite 8 + shadcn/ui + Radix | Frontend-erp e módulos operacionais |
| Analytics Engine | ECharts + react-grid-layout + Zustand + Zod | Módulo interno do Frontend-erp |
| Store e Landingpage | React 18 + Vite 5 + Tailwind custom + Framer Motion | Interfaces públicas e comerciais |
| Dados remotos web | TanStack Query | Padrão obrigatório para integrações reais novas |
| Formulários web | React Hook Form + Zod | Padrão obrigatório para formulários operacionais novos |
| Mobile base | Flutter + Dart + Material Design 3 | App operacional multiplataforma |
| Mobile estado/rotas/API | Riverpod + go_router + Dio + OpenAPI client gerado | Estado, navegação e contratos |
| Mobile dados locais | SQLite + Drift + flutter_secure_storage | Offline, cache, fila local e segurança |
| Mobile recursos nativos | FCM + notificações locais + scanner + geolocalização + câmera | Operação em loja, estoque e logística |
| Mobile testes/observabilidade | flutter_test + integration_test + mocktail + golden tests + Sentry Flutter | Qualidade e rastreabilidade |

[⬆ Voltar ao sumário](#sumário)

---

## 18. Documentos complementares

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

[⬆ Voltar ao sumário](#sumário)

---

## 19. Conclusão

A stack definida para o Lub System é:

```text
Backend:
Node.js + TypeScript + NestJS + PostgreSQL + Prisma + Redis + BullMQ + OpenSearch

IA:
LLM + AI Gateway + Context Manager + pgvector + OpenSearch + RAG + MCP Tools

Frontend Web:
ERP: React 19 + Vite 8 + Tailwind + shadcn/ui + Radix + Lucide + Recharts
Analytics Engine: ECharts + react-grid-layout + Zustand + Zod
Store/Landingpage: React 18 + Vite 5 + Tailwind custom + Framer Motion + Lucide
Dados remotos: TanStack Query
Formulários: React Hook Form + Zod

Mobile:
Flutter + Dart + Material Design 3 + Riverpod + go_router + Dio + OpenAPI client gerado
SQLite + Drift + flutter_secure_storage + connectivity_plus
SSE + web_socket_channel + FCM + flutter_local_notifications
permission_handler + mobile_scanner + geolocator + camera + Sentry Flutter
flutter_test + integration_test + mocktail + golden tests

Infra:
Hostinger KVM 8 + Node.js buildado + PM2 + GitHub Actions + Nginx

Arquivos:
Filesystem local + compressão de imagem/PDF + XML original + backup

Observabilidade:
Docker Compose restrito a OpenTelemetry + Prometheus + Grafana + coletores de logs/erros

Testes:
Vitest + Supertest + Testcontainers + Playwright + sandbox de pagamentos
```

Essa composição é a base oficial para manter coerência com os ADRs, refletir os frontends existentes e preservar caminho de
crescimento para uma plataforma empresarial real.

[⬆ Voltar ao sumário](#sumário)
