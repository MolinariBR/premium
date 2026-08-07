# 01 — Project

> **Fonte oficial:** `ADR/00Blueprint.md`, `README.md`, `ADR/Index.md`, `ADR/Specs/implementation/release-01-foundation-commercial.md`
> **Status:** Extraído da pasta ADR
> **Data:** 25/07/2026

---

## 1. Visão Geral

O Lub System é uma **Business Operating Platform** — uma plataforma empresarial para a Premium Lub, desenhada para substituir fluxos operacionais hoje dispersos em ERP legado, planilhas, telas isoladas e processos manuais.

O projeto não é apenas um frontend. Está sendo estruturado como um **ERP modular, multiempresa, multiunidade, orientado por domínios de negócio, Platform Services, eventos, read models e inteligência contextual**.

Enquanto ERPs tradicionais organizam suas funcionalidades em módulos independentes, esta plataforma organiza todo o sistema em torno dos conceitos fundamentais do negócio. O objetivo é permitir que qualquer processo empresarial seja modelado utilizando uma linguagem única, consistente e extensível.

---

## 2. Objetivos

### 2.1 Objetivo Principal

Construir uma plataforma capaz de administrar qualquer operação empresarial utilizando um conjunto reduzido de conceitos universais. Ao invés de centenas de modelos independentes, toda a plataforma será construída sobre poucos pilares arquiteturais reutilizáveis.

### 2.2 Objetivos Específicos

- **Substituir o ERP legado** (Sankhya) por uma plataforma que fale a linguagem do negócio, não a linguagem fiscal
- **Eliminar a complexidade operacional** causada por TOPs, parametrizações espalhadas e conceitos técnicos expostos ao usuário
- **Centralizar regras** em Business Rules Engine, coordenação em BPO e execução em Domain Engines
- **Preparar a plataforma para evolução contínua** sem reproduzir a complexidade dos ERPs tradicionais
- **Habilitar inteligência artificial contextual** que conversa com conceitos (Parties, Assets, Documents, Transactions), não com tabelas

---

## 3. Escopo

### 3.1 Escopo da Plataforma

**Incluído:**

- ERP modular orientado a domínios de negócio
- Multiempresa, multiunidade, multicanal
- Workflow Engine, Business Rules Engine, Business Process Orchestrator
- Domain Engines especializados (Commercial, Financial, Fiscal, Stock, Logistics, CRM, Workshop, Purchasing, Fleet)
- Platform Services transversais (Approval, Communication, Integration, Audit, Scheduler, Search, AI, Pricing, Tax)
- Modelos universais (Identity, Resource, Party, Asset, Place, Relationship, Attribute, Document, Transaction, Event, Lifecycle)
- Event-Driven Architecture com Event Bus e Event Store
- Source of Truth, Projections e Read Models
- Inteligência Artificial mediada por permissão, contexto e auditoria
- Aplicações: ERP web, loja virtual, landing page, mobile, portal do cliente

**Fora do escopo inicial:**

- Microserviços (monólito modular antes)
- Kubernetes (VPS + PM2 na Release 1)
- Kafka (Outbox Pattern + PostgreSQL)
- Contabilidade completa
- SPED completo
- CT-e e MDF-e completos na primeira entrega

### 3.2 Escopo da Release 1 — Fundação Operacional Comercial

A Release 1 define a primeira fatia real da plataforma. **Não deve ser tratada como MVP nem protótipo descartável.**

**Módulos obrigatórios:**

- Identity / Auth
- Permission Guard
- Organization
- Audit
- Outbox
- Cache
- Localization
- Catalog
- CRM
- Inventory availability
- Pricing
- Commercial cart
- Quote
- Sale
- Approval
- Notification
- Read model workers
- Frontend conectado a contratos reais ou adapters de desenvolvimento

**Fluxos obrigatórios:**

- Login e autenticação
- PDV (ponto de venda)
- Orçamento
- Venda
- NF-e
- Estoque
- Aprovação de desconto
- Notificação

### 3.3 Escopo da Implementação Inicial — Decisão Premium Lub

A Premium Lub decidiu que a **implementação inicial não incluirá**:

- **Frota** — gestão de veículos, motoristas, telemetria (Spec existe em `ADR/Specs/domains/vehicle-fleet.md`, mas implementação adiada)
- **Frontend-store** — loja virtual (arquitetura suporta, mas implementação adiada)
- **Frontend-truck** — aplicação de logística/carga (não documentado na arquitetura)
- **Landingpage** — site institucional (arquitetura suporta, mas implementação adiada)

Esses itens permanecem na **arquitetura da plataforma** (ADRs e Specs) e podem ser ativados futuramente quando a Premium Lub decidir, sem necessidade de alteração arquitetural. A decisão é de escopo de implementação, não de arquitetura.

---

## 4. Contexto de Negócio

### 4.1 A Empresa

**Premium Lub** — empresa do segmento de lubrificantes e serviços automotivos, com operações que incluem venda de produtos, prestação de serviços de oficina, consignação, garantia, pós-venda e relacionamento comercial.

### 4.2 Problema Atual

Durante o estudo do Sankhya ERP foi identificado que grande parte da complexidade do sistema não está nas regras fiscais, mas sim na forma como elas são apresentadas ao usuário. O usuário normalmente precisa entender conceitos como TOP, Tipo de Movimento, Série, Modelo Fiscal, Atualiza Financeiro, Atualiza Estoque, Atualiza Comissão, Natureza Financeira, CFOP, Eventos e diversos outros parâmetros.

Além disso, a gestão de frota costuma ficar dispersa entre logística, oficina, patrimônio e planilhas externas. A operação fiscal se mistura com venda, financeiro e cadastro. A comunicação com SEFAZ fica acoplada ao módulo de negócio.

### 4.3 Solução Proposta

Uma **Business Operating Platform** onde:

- O usuário trabalha com **Atendimentos, Processos, Canais e Workflows** — não com TOPs e CFOP
- Toda a complexidade tributária, financeira, logística e fiscal permanece **encapsulada** em Domain Engines, Platform Services e Core Engines
- O sistema responde à pergunta **"O que o usuário deseja fazer?"** — nunca **"Qual documento fiscal ele deseja emitir?"**
- Novos processos são criados por **configuração**, nunca por alteração de código
- A plataforma suporta **novas empresas, novos canais e novos processos** sem alteração do núcleo

---

## 5. Stakeholders

### 5.1 Empresa

- **Premium Lub** — empresa principal, com múltiplas unidades (Imperatriz, Açailândia e futuras)

### 5.2 Usuários Finais

- **Vendedores** — operam PDV, orçamentos, vendas
- **Atendentes de oficina** — abrem e acompanham Ordens de Serviço
- **Gerentes** — aprovam descontos, compras, pagamentos
- **Financeiro** — gerencia contas a receber/pagar, conciliação
- **Fiscal** — emite e gerencia documentos fiscais
- **Estoque** — controla inventário, separação, expedição
- **Compradores** — geram requisições, cotações, pedidos de compra
- **Administradores** — configuram regras, permissões, workflows

> **Nota:** Motoristas não estão incluídos na implementação inicial (Frota adiada — ver seção 3.3).

### 5.3 Equipe Técnica

- **Tria Inova** — autora das decisões arquiteturais (ADRs)
- **Desenvolvedores** — implementam seguindo ADRs, Specs e Stack
- **IA / LLMs** — consomem contexto via dev-mcp-server

---

## 6. Premissas

### 6.1 Princípios Arquiteturais

A arquitetura segue: **Business First, Domain Driven Design, Event Driven Architecture, Configuration over Code, AI First, API First, Security by Design, Audit by Default, Multiempresa por padrão, Escalabilidade Horizontal, Baixo Acoplamento, Alta Coesão.**

### 6.2 Princípios de Desenvolvimento

- Não duplicar regra de negócio no frontend
- Não usar mock solto em componente como verdade do sistema
- Seeds e fixtures devem ficar centralizados
- Toda ação sensível deve passar por permissão no backend
- Toda alteração relevante deve gerar auditoria
- Escritas com evento devem usar outbox
- Read models podem alimentar telas, mas não substituem fonte da verdade
- IA deve respeitar o mesmo escopo de permissão do usuário
- O MCP de desenvolvimento deve usar `ADR/Specs/engineering/development-mcp.md` como contrato

### 6.3 Princípios do ERP

- **Simplicidade** — o usuário deve visualizar apenas aquilo que faz sentido para sua função
- **Orientação ao Negócio** — todas as telas devem representar processos reais da empresa, nunca conceitos técnicos
- **Separação de Responsabilidades** — cada camada do ERP possui uma única responsabilidade
- **Configurável** — novos processos deverão ser criados por configuração, nunca por alteração de código
- **Escalável** — a arquitetura deve suportar novas empresas, novos canais e novos processos

---

## 7. Restrições

### 7.1 Técnicas

- **Banco de dados:** PostgreSQL como fonte de verdade operacional e analítica
- **Vetores:** pgvector para busca semântica e recuperação de contexto
- **Arquitetura inicial:** Monolito modular antes de microserviços
- **Backend:** Node.js, TypeScript, NestJS, Fastify
- **ORM:** Prisma
- **Cache:** Redis
- **Filas:** BullMQ
- **Eventos:** Outbox Pattern + PostgreSQL
- **Frontend web:** React, TypeScript, Vite, shadcn/ui
- **Mobile:** Flutter + Dart
- **Deploy inicial:** Docker Compose, VPS + PM2

### 7.2 Operacionais

- Multiempresa desde o início
- Isolamento organizacional obrigatório
- LGPD compliance
- Auditoria por padrão
- Permissão por escopo (organização, unidade, usuário)

---

## 8. Riscos

| Risco | Mitigação |
|---|---|
| Complexidade fiscal brasileira | Fiscal Engine + Tax Service + Integration Service separados |
| Acoplamento entre domínios | Comunicação apenas por contratos, filas e eventos |
| Duplicação de regra no frontend | Backend como autoridade; frontend consome contratos |
| Cálculo duplicado em telas | Pricing Service e Tax Service como fontes únicas |
| Read models como fonte da verdade | ADR-020 define que read models não substituem fonte da verdade |
| IA sem escopo de permissão | IA respeita o mesmo escopo do usuário |
| Documentação desalinhada de código | dev-mcp-server valida planos contra ADRs e Specs |
| Evolução de ADRs gerando inconsistência | Notas de Evolução + regras de taxonomia no plan-validator |

---

## 9. Entregáveis

### 9.1 Aplicações

| Aplicação | Tecnologia | Descrição | Implementação inicial |
|---|---|---|---|
| Frontend-erp | React + Vite + shadcn/ui | ERP web principal | ✅ Sim |
| Frontend-app | Flutter + Dart | Mobile (PDV, estoque, perfil) | ✅ Sim |
| Backend | NestJS + Fastify + Prisma | API e regras de negócio | ✅ Sim |
| dev-mcp-server | TypeScript + MCP SDK | MCP de desenvolvimento | ✅ Sim |
| Frontend-store | React + Vite | Loja virtual | ⏳ Futuro (adiado — ver 3.3) |
| Landingpage | React + Vite | Site institucional | ⏳ Futuro (adiado — ver 3.3) |
| Frontend-truck | — | Logística/carga | ⏳ Futuro (não documentado na arquitetura) |

### 9.2 Documentação

| Documento | Papel |
|---|---|
| `ADR/00Blueprint.md` | Documento mestre da arquitetura |
| `ADR/*.md` | Decisões arquiteturais aceitas (ADRs) |
| `ADR/Stack.md` | Stack técnica recomendada |
| `ADR/Specs/` | Contratos operacionais derivados dos ADRs |
| `Docs/` | Documentação oficial de implementação (extrai da pasta ADR) |

### 9.3 Infraestrutura

- PostgreSQL com extensões: vector, pg_trgm, unaccent, uuid-ossp
- Redis para cache
- Docker Compose por stack
- PM2 para backend e workers
- S3 para storage de arquivos

---

## 10. Cronograma Macro

### 10.1 Fases Arquiteturais

| Fase | Itens |
|---|---|
| Fundamentos | ADR-001 a ADR-007 |
| Linguagem Universal | ADR-008 a ADR-017: Documents, Resources, Transactions, Parties, Assets, Places, Relationships, Attributes, Lifecycle e Identity |
| Platform Services e Core Engines | Approval, Communication, Integration, Audit, Scheduler, Search, File/Storage, Permission, Observability, AI e Analytics |
| Padrões Arquiteturais | Core Engine Architecture Pattern, BPO, Platform Services Architecture, Source of Truth, Projections e Read Models |
| Domínios | Comercial, CRM, Oficina, Estoque, Compras, Fiscal, Financeiro, RH, Logística, Frota |
| Inteligência | BI, IA, Plugins |

> **Nota:** Frota está na arquitetura (Spec em `ADR/Specs/domains/vehicle-fleet.md`), mas **não está na implementação inicial** (adiada pela Premium Lub — ver seção 3.3).

### 10.2 Releases de Implementação

| Release | Nome | Status |
|---|---|---|
| Release 1 | Fundação Operacional Comercial | Ativa |
| Release 2 | Advanced Features and Integrations | Planejada |

### 10.3 Specs de Migração Ativos

| Spec | Nome |
|---|---|
| `frontend-migration-tanstack-rhf-zod.md` | Migração Frontend — TanStack Query + React Hook Form + Zod |

---

## 11. Documentação Oficial

### 11.1 Ordem de Autoridade Documental

Se houver divergência entre documentos, prevalece esta ordem:

```text
ADR/00Blueprint.md
↓
ADRs numerados
↓
Stack.md
↓
ADR/Specs/README.md
↓
ADR/Specs específicos
↓
ADR/Specs/implementation
↓
Docs/ como histórico
```

### 11.2 Ordem de Leitura Recomendada

1. `ADR/00Blueprint.md`
2. `ADR/01ADR.md` a `ADR/07ADR.md` (fundamentos)
3. `ADR/19AADR.md`, `ADR/19BADR.md`, `ADR/19CADR.md` (padrões)
4. `ADR/20ADR.md` a `ADR/24ADR.md` (dados, configuração, integração)
5. `ADR/Stack.md`
6. `ADR/Specs/README.md`
7. `ADR/Specs/implementation/release-01-foundation-commercial.md`

### 11.3 Hierarquia Oficial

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
Implementação estrutural
```

---

## 12. Princípio Fundamental

Toda funcionalidade do ERP deve responder a uma destas perguntas:

| Camada | Pergunta |
|---|---|
| Frontend | Como o usuário interage? |
| Atendimento | O que o cliente deseja? |
| Workflow Engine | Qual é a próxima etapa? |
| Business Rules Engine | Essa etapa pode acontecer? |
| Organizational Engine | Onde essa operação acontece? |
| Authorization Engine | Quem pode fazer isso? |
| Event Bus | Quem precisa saber que isso aconteceu? |
| Platform Services / Domain Engines | Como executar a capacidade especializada? |
| Persistência | Onde armazenar os dados? |

Se uma funcionalidade não se encaixar claramente em uma dessas perguntas, provavelmente ela está na camada errada.