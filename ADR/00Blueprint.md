# Lub System
# Architecture Blueprint
## The Business Operating Platform

**Versão:** 1.1  
**Status:** Documento Mestre da Arquitetura  
**Última sincronização com ADRs:** 2026-07-25

---

# Sumário

1. Introdução
2. Visão
3. Filosofia Arquitetural
4. Princípios Fundamentais
5. A Linguagem Universal
6. Os Pilares da Plataforma
7. Arquitetura em Camadas
8. Fluxo Universal de Negócios
9. Resource Model
10. Document Model
11. Transaction Model
12. Event Model
13. Engines
14. Workflow
15. Business Rules
16. Organizational Model
17. Multiempresa
18. Inteligência Artificial
19. Analytics
20. Extensibilidade
21. Roadmap
22. Glossário

---

# 1. Introdução

O Lub System não foi concebido como um ERP tradicional — foi concebido como uma **Business Operating Platform**. Enquanto ERPs tradicionais organizam suas funcionalidades em módulos independentes, esta plataforma organiza todo o sistema em torno dos conceitos fundamentais do negócio.

O objetivo é permitir que qualquer processo empresarial seja modelado utilizando uma linguagem única, consistente e extensível. Essa decisão reduz a complexidade da arquitetura, facilita integrações, melhora a manutenção do sistema e prepara a plataforma para evolução contínua.

---

# 2. Visão

Nossa visão é construir uma plataforma capaz de administrar qualquer operação empresarial utilizando um conjunto reduzido de conceitos universais. Ao invés de centenas de modelos independentes, toda a plataforma será construída sobre poucos pilares arquiteturais reutilizáveis.

---

# 3. Filosofia Arquitetural

A arquitetura segue: **Business First, Domain Driven Design, Event Driven Architecture, Configuration over Code, AI First, API First, Security by Design, Audit by Default, Multiempresa por padrão, Escalabilidade Horizontal, Baixo Acoplamento, Alta Coesão.**

---

# 4. Os Grandes Pilares

Toda a plataforma é construída sobre nove conceitos:

```
Identity → Resource → Relationship → Attribute → Document → Transaction → Event → Workflow → Engine
```

Todo o restante do ERP é composto por especializações desses conceitos.

---

# 5. Identity

Identity representa a identidade única de qualquer elemento da plataforma. Todo objeto possui: **UUID Global, Organização, Status, Data de Criação, Última Alteração, Versionamento, Auditoria, Metadados.**

Identity é a base comum para Resources, Documents, Transactions e Events.

---

# 6. Resource

Resource representa qualquer entidade permanente do negócio:

```
Resource
├── Party
├── Asset
└── Place
```

Resources não executam lógica — eles representam conhecimento.

---

# 7. Party

Representa participantes do negócio: Cliente, Funcionário, Fornecedor, Empresa, Parceiro, Transportadora, Representante. Uma Party pode possuir diversos papéis simultaneamente.

Party representa a empresa sob a **perspectiva de negócio** — sua participação em processos (cliente, fornecedor, transportadora, operações intercompanhia). A estrutura hierárquica da empresa pertence ao Organizational Model e sua localização pertence ao Place.

---

# 8. Asset

Representa qualquer item administrado pela empresa: Produto, Serviço, Equipamento, Máquina, Veículo, Ferramenta, Software, Kit, Combo. Todos compartilham a mesma infraestrutura.

---

# 9. Place

Representa locais físicos ou lógicos: Grupo, Empresa, Filial, Loja, Oficina, Centro de Distribuição, Armazém, Rua, Prateleira, Posição. Toda localização da empresa é modelada como Place.

Place representa a empresa sob a **perspectiva espacial** — onde algo existe ou acontece. A estrutura organizacional (hierarquia, capacidades, herança de configurações) tem sua fonte da verdade no Organizational Model; a empresa como participante de negócio é representada como Party.

---

# 10. Relationship

Relacionamentos conectam Resources:

```
Cliente → é atendido por → Vendedor
Produto → fornecido por → Fornecedor
```

A arquitetura permite qualquer Resource relacionar-se com qualquer outro Resource.

---

# 11. Attribute

Os Resources não possuem centenas de colunas específicas — características variáveis são representadas por Attributes:

| Resource | Attributes |
|---|---|
| Produto | Cor, Peso, Viscosidade, API, SAE |
| Equipamento | Potência, Voltagem, Capacidade |

Tudo utilizando o mesmo mecanismo.

---

# 12. Document

Document representa intenção: Pedido, Orçamento, Ordem de Serviço, Contrato, Nota Fiscal, Solicitação, Transferência. Documentos nunca alteram diretamente o estado do sistema.

---

# 13. Transaction

Transações representam alterações efetivas: Entrada de Estoque, Saída de Estoque, Conta a Receber, Pagamento, Comissão, Depreciação, Produção. Somente Transações alteram Resources.

---

# 14. Event

Toda alteração relevante gera um Event: `PedidoCriado`, `PagamentoRecebido`, `EstoqueAtualizado`, `NFEmitida`, `OSConcluída`. Eventos desacoplam os módulos.

---

# 15. Workflow

Workflow controla o ciclo de vida dos Documents. Exemplo — Pedido:

```
Orçamento → Pedido → Separação → Faturamento → Entrega → Conclusão
```

---

# 16. Business Rules

As regras do negócio não ficam distribuídas pelo código — toda regra será parametrizada: Aprovações, Limites, Comissões, Tributos, Descontos, Promoções, Validações.

---

# 17. Engines

Os Engines representam especialistas: Comercial, CRM, Oficina, Estoque, Financeiro, Fiscal, Compras, RH, Logística. Eles não conhecem diretamente uns aos outros — todos trabalham através de Documents, Transactions e Events.

Na taxonomia da plataforma:
- **Business Domain** — representa uma área de negócio.
- **Domain Engine** — executa uma capacidade especializada de um domínio.
- **Platform Service** — fornece uma capacidade transversal reutilizável.
- **Core Engine** — é um Platform Service com processamento próprio, fila, estado, eventos, métricas e histórico.

Assim, um componente pode ser simultaneamente Platform Service e Core Engine quando for transversal e possuir processamento próprio.

---

# 18. Fluxo Universal

Todo processo segue exatamente o mesmo fluxo — este é o fluxo canônico da plataforma:

```
Application → API → Atendimento/Process Request → Document → Workflow → Business Process Orchestrator
  → Business Rules Engine → Platform Services/Domain Engines → Transaction → Event
  → Projections/Read Models → Analytics/Artificial Intelligence → Applications
```

- **Workflow** — controla o fluxo documental.
- **Business Process Orchestrator** — coordena processos compostos.
- **Business Rules Engine** — decide permissões, condições e políticas.
- **Platform Services / Domain Engines** — executam capacidades especializadas por contrato.
- **Transactions** — registram efeitos reais.
- **Events** — propagam fatos.
- **Projections / Read Models** — entregam leitura operacional, analytics e contexto para IA.

Essa é a espinha dorsal da plataforma.

---

# 19. Arquitetura em Camadas

```
Aplicações → APIs → Workflow → Business Process Orchestrator → Business Rules Engine
  → Platform Services → Domain Engines → Documents → Transactions → Events
  → Projections/Read Models → Resources/PostgreSQL → Storage → Observability
```

Cada camada possui responsabilidade única.

---

# 20. Multiempresa

A plataforma suporta naturalmente:

```
Grupo → Empresa → Filial → Departamento
```

Cada organização possui: documentos, permissões, estoque, financeiro, usuários, configurações. Tudo isolado.

A estrutura organizacional é mantida pelo **Organizational Engine** como fonte da verdade estrutural (hierarquia, capacidades, herança de configurações e permissões). Uma mesma empresa pode ser representada sob três perspectivas complementares, conectadas por Relationships:

| Perspectiva | Modelo | Responsabilidade |
|---|---|---|
| Estrutural | Organizational Node | Hierarquia, capacidades, herança de configurações, permissões e isolamento |
| Negócio | Party (Pessoa Jurídica) | Participação em processos: cliente, fornecedor, transportadora, intercompanhia |
| Espacial | Place | Localização física ou lógica: origem e destino de estoque, endereços, armazéns |

---

# 21. Inteligência Artificial

A IA não conversa com tabelas — ela conversa com conceitos. Ela compreende: Parties, Assets, Places, Documents, Transactions, Relationships. Isso permite respostas contextualizadas e automações inteligentes.

---

# 22. Analytics

Toda informação analítica deriva das Transações. Os dashboards nunca consultam diretamente módulos específicos — eles consultam o histórico universal de transações e eventos, o que garante consistência dos indicadores.

---

# 23. Extensibilidade

Novos módulos não exigem alteração do núcleo. Para adicionar um novo domínio basta definir:

- novos Resources (quando necessário);
- novos Document Types;
- novos Transaction Types;
- novos Workflows;
- novas Business Rules;
- novos Domain Engines quando necessário;
- novos Platform Services apenas quando a capacidade for transversal.

A infraestrutura permanece a mesma.

---

# 24. Roadmap Arquitetural

| Fase | Itens |
|---|---|
| Fundamentos | ADR-001 a ADR-007 |
| Linguagem Universal | ADR-008 a ADR-017: Documents, Resources, Transactions, Parties, Assets, Places, Relationships, Attributes, Lifecycle e Identity |
| Platform Services e Core Engines | Approval Engine, Communication Engine, Integration Engine, Audit Service, Scheduler Service, Search Service, File/Storage Service, Permission Service, Observability Service, AI Service e Analytics Service |
| Padrões Arquiteturais | Core Engine Architecture Pattern, Business Process Orchestrator, Platform Services Architecture, Source of Truth, Projections e Read Models |
| Domínios | Comercial, CRM, Oficina, Estoque, Compras, Fiscal, Financeiro, RH |
| Inteligência | BI, IA, Plugins |

---

# 25. Glossário

| Termo | Definição |
|---|---|
| **Atendimento** | Ponto de entrada de qualquer operação da plataforma; origina um ou mais processos de negócio. |
| **Identity** | Identidade única de qualquer elemento da plataforma. |
| **Organizational Node** | Nó da estrutura organizacional; fonte da verdade para hierarquia, capacidades, herança de configurações e isolamento multiempresa. |
| **Resource** | Entidade permanente do negócio. |
| **Party** | Pessoa ou organização. |
| **Asset** | Item administrado pela empresa. |
| **Place** | Local físico ou lógico. |
| **Relationship** | Conexão entre Resources. |
| **Attribute** | Característica configurável de um Resource. |
| **Document** | Intenção do negócio. |
| **Transaction** | Alteração efetiva do estado do sistema. |
| **Event** | Notificação de uma alteração relevante. |
| **Workflow** | Fluxo de execução de um Document. |
| **Engine** | Especialista responsável por executar uma parte do negócio. |
| **Business Domain** | Área de negócio com regras, processos e responsabilidades próprias. |
| **Domain Engine** | Engine especializado em uma capacidade de um Business Domain. |
| **Platform Service** | Serviço transversal reutilizável por múltiplos domínios e aplicações. |
| **Core Engine** | Platform Service com processamento próprio, fila, estado, eventos, métricas e histórico. |
| **Business Process Orchestrator** | Camada que coordena processos compostos entre Workflow, Rules, Services, Engines, Transactions e Events. |
| **Projection** | Visão derivada da fonte da verdade, reconstruível e otimizada para leitura. |
| **Read Model** | Modelo de leitura específico para telas, analytics, busca, mobile ou IA. |

---

# Conclusão

O Lub System adota uma arquitetura baseada em conceitos universais, substituindo modelos isolados e módulos fortemente acoplados por uma linguagem comum de domínio. Essa abordagem permite construir um sistema mais simples de compreender, mais fácil de evoluir e preparado para atender organizações de diferentes portes e segmentos.

A combinação de Resources, Relationships, Attributes, Documents, Transactions e Events estabelece uma base consistente para processos de negócio, integrações, inteligência artificial e análise de dados.

Este documento representa a visão arquitetural de longo prazo da plataforma e serve como referência para todas as decisões de engenharia, modelagem e desenvolvimento do Lub System.

---

# 22. Matriz de Rastreabilidade

Esta seção mapeia cada conceito do Blueprint para seu ADR de implementação correspondente.

## 22.1 Core Engines

| Conceito do Blueprint | ADR de Implementação | Status | Observação |
|---|---|---|---|
| Workflow Engine | ADR-003 | ✅ Implementado | Inclui Event Bus |
| Business Rules Engine | ADR-004 | ✅ Implementado | - |
| Organizational Engine | ADR-005 | ✅ Implementado | - |
| Configuration Engine | ADR-021 | ✅ Implementado | Criado em 2026-07-25 |

## 22.2 Core Platform Components

| Conceito do Blueprint | ADR de Implementação | Status |
|---|---|---|
| ERP Core | ADR-006 | ✅ Implementado |
| Business Domain Architecture | ADR-007 | ✅ Implementado |
| Business Process Orchestrator | ADR-019B | ✅ Aceito |
| Platform Services | ADR-019C | ✅ Aceito |

## 22.3 Modelos Universais

| Modelo Universal | ADR de Implementação | Status |
|---|---|---|
| Identity | ADR-017 | ✅ Implementado |
| Resource | ADR-009 | ✅ Implementado |
| Party | ADR-011 | ✅ Implementado |
| Asset | ADR-012 | ✅ Implementado |
| Place | ADR-013 | ✅ Implementado |
| Relationship | ADR-014 | ✅ Implementado |
| Attribute | ADR-015 | ✅ Implementado |
| Document | ADR-008 | ✅ Implementado |
| Transaction | ADR-010 | ✅ Implementado |
| Event | ADR-003 | ✅ Implementado |
| Lifecycle | ADR-016 | ✅ Implementado |
| Workflow | ADR-003 | ✅ Implementado |

## 22.4 Engines Transversais

| Engine | ADR de Implementação | Status |
|---|---|---|
| Approval Engine | ADR-018 | ✅ Implementado |
| Communication Engine | ADR-019 | ✅ Implementado |

## 22.5 Arquitetura de Dados

| Conceito | ADR de Implementação | Status |
|---|---|---|
| Source of Truth | ADR-020 | ✅ Implementado |
| Projections e Read Models | ADR-020 | ✅ Implementado |

## 22.6 Arquitetura de Processos

| Conceito do Blueprint | ADR de Implementação | Status |
|---|---|---|
| Arquitetura Orientada a Processos | ADR-001 | ✅ Aceito |
| Domain Engines e Platform Services | ADR-002 | ✅ Aceito |

## 22.7 Padrões Arquiteturais

| Conceito do Blueprint | ADR de Implementação | Status |
|---|---|---|
| Core Engine Architecture Pattern | ADR-019A | ✅ Aceito |

## 22.8 Integração Externa

| Conceito do Blueprint | ADR de Implementação | Status |
|---|---|---|
| External Systems Architecture | ADR-022 | ✅ Aceito |
| Integration Platform | ADR-023 | ✅ Aceito |
| Integration Governance | ADR-024 | ✅ Aceito |

---

# 23. Arquitetura Geral (Diagrama Mestre)

```
┌─────────────────────────────────────────────────────────────────┐
│                        Applications                              │
│                    (ERP UI, Portais, Apps)                       │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                          API Layer                               │
│              (REST / GraphQL / gRPC / WebSocket)                 │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                         Documents                                │
│                    (ADR-008 — Universal Document)                │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                        Workflow Engine                           │
│              (ADR-003 — Orquestração de processos)               │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│              Business Process Orchestrator (BPO)                 │
│                    (ADR-019B — Coordenação)                      │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                     Business Rules Engine                        │
│              (ADR-004 — Avaliação de regras)                     │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│    ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐    │
│    │   Approval  │  │    Comm     │  │    Configuration    │    │
│    │   Engine    │  │   Engine    │  │      Engine         │    │
│    │  (ADR-018)  │  │  (ADR-019)  │  │     (ADR-021)       │    │
│    └─────────────┘  └─────────────┘  └─────────────────────┘    │
│                                                                  │
│    ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐    │
│    │    Org      │  │   Identity  │  │      Lifecycle      │    │
│    │   Engine    │  │   Model     │  │       Model         │    │
│    │  (ADR-005)  │  │  (ADR-017)  │  │     (ADR-016)       │    │
│    └─────────────┘  └─────────────┘  └─────────────────────┘    │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│              Services / Domain Engines (ERP Core)                │
│         (ADR-006/007 — Lógica de domínio especializada)          │
│                                                                  │
│   Procurement  Inventory  Sales  Financial  Manufacturing  HR   │
│   Logistics    Asset      Project   Tax     Analytics            │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                        Transactions                              │
│              (ADR-010 — Registro imutável de fatos)              │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                          Events                                  │
│              (ADR-003 — Event Bus / Event Store)                 │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│              Read Models / Projections / Analytics               │
│              (ADR-020 — Fonte da verdade para leitura)           │
└─────────────────────────────────────────────────────────────────┘
```

> **Nota:** Este diagrama é a referência oficial. ADRs individuais podem mostrar visões parciais, mas não devem contradizê-lo.

---

# 24. Checklist de Aderência para Novos ADRs

Antes de propor um novo ADR, verifique:

- [ ] **Referência ao Blueprint:** O ADR cita o Blueprint (00) corretamente?
- [ ] **Relacionamentos:** Todos os ADRs relacionados estão listados com tipo de relação (Complementa / Depende de / Estende)?
- [ ] **Vocabulário:** Usa termos consistentes com o Glossário (Seção 21)?
- [ ] **Fonte da Verdade:** Se aplicável, indica seu papel como fonte da verdade?
- [ ] **Diagrama:** Inclui diagrama de arquitetura alinhado ao mestre (Seção 23)?
- [ ] **Matriz de Rastreabilidade:** Atualiza a Seção 22 do Blueprint?
- [ ] **Status:** Define status correto (Proposto / Aceito / Depreciado)?
- [ ] **Versionamento:** Inclui versão e data no cabeçalho?

---

# 25. Princípios de Integração entre Core Engines

| Engine Origem | Engine Destino | Tipo de Integração | Descrição |
|---|---|---|---|
| Workflow (ADR-003) | Rules (ADR-004) | Consulta | Workflow avalia condições via Rules |
| Workflow (ADR-003) | Approval (ADR-018) | Delegação | Workflow aciona Approval para decisões humanas |
| Workflow (ADR-003) | Comm (ADR-019) | Notificação | Workflow dispara notificações via Comm |
| Rules (ADR-004) | Config (ADR-021) | Parâmetro | Rules consomem valores de configuração |
| Rules (ADR-004) | Org (ADR-005) | Contexto | Rules avaliam contexto organizacional |
| Approval (ADR-018) | Rules (ADR-004) | Decisão | Approval delega avaliação de regras |
| Approval (ADR-018) | Org (ADR-005) | Atribuição | Approval usa Org para definir aprovadores |
| Approval (ADR-018) | Comm (ADR-019) | Notificação | Approval dispara notificações |
| Comm (ADR-019) | Config (ADR-021) | Template | Comm usa templates configuráveis |
| Config (ADR-021) | Org (ADR-005) | Escopo | Config resolve hierarquia organizacional |
| Config (ADR-021) | Lifecycle (ADR-016) | Estado | Config pode variar por estágio de lifecycle |
| Todos | Event Bus (ADR-003) | Publicação | Todos publicam eventos de domínio |
| Todos | Identity (ADR-017) | Identificação | Todos referenciam entidades via Identity |
