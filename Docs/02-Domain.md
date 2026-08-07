# 02 — Domain

> **Fonte oficial:** `ADR/00Blueprint.md`, `ADR/001`, `ADR/007`, `ADR-008` a `ADR-017`, `ADR-019C §5`, `ADR/Specs/domains/*`
> **Status:** Extraído da pasta ADR
> **Data:** 25/07/2026
> **Depende de:** `01-Project.md`

---

> **Natureza deste documento:** Este documento define a linguagem ubíqua e os conceitos
> de negócio do Lub System. É a base para Stories, Flow, Data e Entities. Os conceitos
> aqui descritos são extraídos fielmente dos ADRs e Specs da pasta ADR.

---

## 1. Linguagem Ubíqua

O Lub System usa uma linguagem de negócio — não uma linguagem fiscal ou técnica. O usuário trabalha com **Atendimentos, Processos, Canais e Workflows**, nunca com TOPs, CFOPs ou parametrizações.

### Glossário de Termos de Negócio

| Termo | Definição | Fonte |
|---|---|---|
| **Atendimento** | Ponto de entrada de qualquer operação da plataforma; origina um ou mais processos de negócio | ADR-001, Blueprint §25 |
| **Processo de Negócio** | O que o cliente deseja (Venda, OS, Consignação, Garantia, etc.) | ADR-001 §6 |
| **Canal** | Como o atendimento chegou até a empresa (Balcão, WhatsApp, Marketplace, etc.) | ADR-001 §8 |
| **Origem** | Quem iniciou o atendimento (Cliente, Funcionário, Sistema, Integração) | ADR-001 §9 |
| **Workflow** | Fluxo de execução de um Documento; controla o ciclo de vida documental | ADR-003, Blueprint §15 |
| **BPO** | Business Process Orchestrator — coordena processos compostos | ADR-019B |
| **BRE** | Business Rules Engine — decide se uma etapa pode acontecer | ADR-004 |
| **Domain Engine** | Executa uma capacidade especializada de um domínio | ADR-002, ADR-019C §5 |
| **Platform Service** | Capacidade transversal reutilizável por múltiplos domínios | ADR-019C §5 |
| **Core Engine** | Platform Service com processamento próprio, fila, estado, eventos e métricas | ADR-019A, ADR-019C §5 |
| **Identity** | Identidade única de qualquer elemento da plataforma (UUID global) | ADR-017, Blueprint §5 |
| **Resource** | Entidade permanente do negócio (Party, Asset, Place) | ADR-009, Blueprint §6 |
| **Party** | Pessoa ou organização participante do negócio | ADR-011, Blueprint §7 |
| **Asset** | Item administrado pela empresa | ADR-012, Blueprint §8 |
| **Place** | Local físico ou lógico | ADR-013, Blueprint §9 |
| **Relationship** | Conexão entre Resources | ADR-014, Blueprint §10 |
| **Attribute** | Característica configurável de um Resource | ADR-015, Blueprint §11 |
| **Document** | Intenção do negócio (Pedido, OS, NF, Contrato) | ADR-008, Blueprint §12 |
| **Transaction** | Alteração efetiva do estado do sistema | ADR-010, Blueprint §13 |
| **Event** | Notificação de uma alteração relevante | ADR-003, Blueprint §14 |
| **Lifecycle** | Ciclo de vida de qualquer entidade | ADR-016 |
| **Projection** | Visão derivada da fonte da verdade, reconstrutível | ADR-020 |
| **Read Model** | Modelo de leitura otimizado para telas, analytics, busca ou IA | ADR-020 |
| **Source of Truth** | Fonte autoritativa do dado | ADR-020 |
| **Organizational Node** | Nó da estrutura organizacional; fonte da verdade para hierarquia | ADR-005 |
| **Flex** | Crédito comercial gerado quando a venda fica acima da margem/tabela | Specs/platform-services/pricing.md |
| **Fila de atenção** | Lista de pendências e alertas operacionais | Specs/domains/fiscal.md |

---

## 2. Pilares da Plataforma

Toda a plataforma é construída sobre nove conceitos fundamentais:

```
Identity → Resource → Relationship → Attribute → Document → Transaction → Event → Workflow → Engine
```

Todo o restante do ERP é composto por especializações desses conceitos.

| Pilar | Responsabilidade | ADR |
|---|---|---|
| **Identity** | Identidade única (UUID, organização, status, auditoria, versionamento) | ADR-017 |
| **Resource** | Entidade permanente (Party, Asset, Place) | ADR-009 |
| **Relationship** | Conexões entre Resources | ADR-014 |
| **Attribute** | Características configuráveis de Resources | ADR-015 |
| **Document** | Intenção do negócio (Pedido, OS, NF, Contrato) | ADR-008 |
| **Transaction** | Alteração efetiva do estado | ADR-010 |
| **Event** | Notificação de alteração relevante | ADR-003 |
| **Workflow** | Fluxo de execução de Documents | ADR-003 |
| **Engine** | Especialista que executa uma parte do negócio | ADR-002 |

---

## 3. Resources

Resources representam entidades permanentes do negócio. Eles existem independentemente de existir um Documento. Não executam lógica — apenas representam conhecimento.

### 3.1 Party (Pessoas e Organizações)

Party representa qualquer entidade capaz de participar de um processo de negócio. Uma Party pode possuir diversos papéis (Roles) simultaneamente.

**Tipos:**
- **Pessoa Física** — Cliente, Funcionário, Representante, Técnico, Parceiro
- **Pessoa Jurídica** — Empresa, Fornecedor, Transportadora, Banco, Parceiro

**Roles (Papéis):**
| Role | Descrição |
|---|---|
| Cliente | Compra produtos ou serviços |
| Fornecedor | Fornece produtos ou serviços |
| Funcionário | Trabalha na empresa |
| Transportadora | Transporta mercadorias |
| Representante | Representa comercialmente |
| Parceiro | Parceria comercial |
| Técnico | Executa serviços técnicos |
| Motorista | Dirige veículos da frota (futuro) |
| Prestador | Presta serviços |

**Princípio:** "O ERP não cadastra clientes. O ERP cadastra Parties. Depois define como elas participam do negócio."

### 3.2 Asset (Itens Administrados)

Asset representa qualquer item administrado pela empresa.

**Tipos:**
| Categoria | Exemplos |
|---|---|
| Comercial | Produto, Serviço, Combo, Kit, Brinde |
| Produção | Matéria-Prima, Produto Semiacabado, Produto Acabado |
| Patrimonial | Equipamento, Ferramenta, Máquina, Veículo, Computador, Mobiliário |
| Operacional | Uniforme, EPI, Consumível, Material de Limpeza |
| Digital | Licença, Software, Assinatura, API |

**Princípio:** "O ERP não cadastra produtos. O ERP cadastra Assets. Depois define como eles participam do negócio."

### 3.3 Place (Locais)

Place representa qualquer local físico ou lógico utilizado pelo ERP.

**Tipos:**
| Categoria | Exemplos |
|---|---|
| Organizacionais | Grupo Empresarial, Empresa, Filial, Unidade |
| Operacionais | Loja, Oficina, Centro de Distribuição, Almoxarifado |
| Estoque | Armazém, Corredor, Rua, Prateleira, Coluna, Nível, Box, Posição |
| Administrativos | Sala, Departamento, Escritório |
| Externos | Endereço de Cliente, Endereço de Entrega, Obra |
| Logísticos | Porto, Aeroporto, Transportadora, Ponto de Coleta |

**Princípio:** "Place representa **onde** algo acontece. Ele nunca representa pessoas, produtos, documentos ou transações — apenas localização."

### 3.4 Três Perspectivas da Empresa

A empresa é representada sob três perspectivas complementares, conectadas por Relationships:

| Perspectiva | Modelo | Responsabilidade |
|---|---|---|
| Estrutural | Organizational Node | Hierarquia, capacidades, herança de configurações, permissões e isolamento |
| Negócio | Party (Pessoa Jurídica) | Participação em processos: cliente, fornecedor, transportadora, intercompanhia |
| Espacial | Place | Localização física ou lógica: origem e destino de estoque, endereços, armazéns |

---

## 4. Documents

Documents representam a **intenção** do negócio. Eles não alteram diretamente o estado do sistema — apenas iniciam processos.

**Tipos Documentais:**
| Categoria | Documentos |
|---|---|
| Comercial | Orçamento, Pedido de Venda, Pedido de Compra, Cotação |
| Operacional | Ordem de Serviço, Ordem de Produção, Ordem de Separação, Ordem de Transferência |
| Fiscal | NF-e, NFC-e, NFS-e, CT-e, MDF-e |
| Financeiro | Cobrança, Conta a Receber, Conta a Pagar, Recibo |
| Contratual | Contrato, Garantia, Convênio, Consignação |
| Administrativo | Solicitação, Requisição, Aprovação, Chamado Interno |

**Estados Universais:**
```
Criado → Rascunho → Em Edição → Em Validação → Em Aprovação
  → Aprovado → Em Execução → Concluído → Arquivado
```
Estados opcionais: Cancelado, Rejeitado, Suspenso, Expirado.

---

## 5. Transactions

Transactions representam **alterações efetivas** produzidas sobre os Resources. Somente Transactions alteram Resources.

**Tipos de Transações:**
| Categoria | Exemplos |
|---|---|
| Estoque | Entrada, Saída, Reserva, Transferência, Ajuste, Inventário, Consumo, Produção |
| Financeiro | Conta a Receber, Conta a Pagar, Pagamento, Recebimento, Estorno, Juros, Multa, Desconto |
| Fiscal | Emissão, Cancelamento, Carta de Correção, Evento Fiscal, Crédito Tributário, Débito Tributário |
| Comercial | Comissão, Cashback, Bonificação, Crédito Comercial, Consignação |
| Patrimonial | Aquisição, Baixa, Transferência, Depreciação |
| Produção | Consumo de Matéria-Prima, Produção, Reprocesso, Perda |
| RH | Horas Trabalhadas, Banco de Horas, Férias, Folha |

**Princípios:**
- Cada Transação é atômica: ou acontece completamente, ou não acontece
- Toda Transação é idempotente
- Transações nunca são apagadas — são compensadas por outras
- Toda Transação gera auditoria

---

## 6. Events

Events representam **fatos publicados**. Eles desacoplam os módulos e alimentam projeções, notificações, analytics, integrações e IA.

**Exemplos:**
`PedidoCriado`, `PedidoAprovado`, `EstoqueReservado`, `NotaEmitida`, `PagamentoRecebido`, `ProdutoSeparado`, `ProdutoEntregue`, `OSCriada`, `OSFinalizada`, `ConsignacaoIniciada`, `ConsumoRegistrado`, `GarantiaAberta`, `ClienteCriado`, `ApprovalRequested`, `MessageDelivered`

**Princípios:**
- Eventos são idempotentes, rastreáveis, versionados
- Associados a `organization_id`, `source_id` e `correlation_id`
- Nenhum módulo conhece outro módulo — todos reagem a eventos

---

## 7. Domínios de Negócio

O Lub System é organizado por **Domínios de Negócio** (Business Domains), cada um com regras, processos, documentos, eventos e responsabilidades próprias.

### 7.1 Domínios e Classificação

| Domínio | Domain Engine | Classificação | Spec | Implementação inicial |
|---|---|---|---|---|
| **Comercial** | Commercial Engine | Business Domain | `domains/commercial.md` | ✅ Sim |
| **Financeiro** | Financial Engine | Business Domain | `domains/financial.md` | ✅ Sim |
| **Fiscal** | Fiscal Engine | Business Domain | `domains/fiscal.md` | ✅ Sim |
| **Estoque** | Stock Engine | Business Domain | `domains/inventory.md` | ✅ Sim |
| **Logística** | Logistics Engine | Business Domain | `domains/logistics.md` | ✅ Sim |
| **CRM** | CRM Engine | Business Domain | `domains/crm.md` | ✅ Sim |
| **Oficina** | Workshop Engine | Business Domain | `domains/workshop.md` | ✅ Sim |
| **Compras** | Purchasing Engine | Business Domain | `domains/purchasing.md` | ✅ Sim |
| **Catálogo** | — | Business Domain | `domains/product-catalog.md` | ✅ Sim |
| **Pessoas+** | People Engine | Business Domain | `domains/people-hr.md` | ✅ Sim |
| **Suporte** | — | Business Domain | `domains/support.md` | ✅ Sim |
| **Organização** | Organizational Engine | Foundation | `domains/organization.md` | ✅ Sim |
| **Analytics & BI** | Analytics Engine | Business Domain | `domains/analytics-bi.md` | ✅ Sim |
| **Marketing** | — | Business Domain | `domains/marketing.md` | ⏳ Release 2+ |
| **Frota** | Fleet Engine | Business Domain | `domains/vehicle-fleet.md` | ⏳ Adiado (ver 01-Project §3.3) |

### 7.2 Platform Services Transversais

| Platform Service | Classificação | Spec | Implementação inicial |
|---|---|---|---|
| **Pricing** | Platform Service | `platform-services/pricing.md` | ✅ Sim |
| **Tax** | Platform Service | `platform-services/tax.md` | ✅ Sim |
| **Approval** | Core Engine + Platform Service | `platform-services/approval.md` | ✅ Sim |
| **Communication** | Core Engine + Platform Service | `platform-services/communication.md` | ✅ Sim |
| **Integration** | Platform Service | `platform-services/integration.md` | ✅ Sim |
| **Audit** | Platform Service | `platform-services/audit.md` | ✅ Sim |
| **Scheduler** | Platform Service / Core Engine | `platform-services/scheduler.md` | ✅ Sim |
| **Search** | Platform Service | `platform-services/search.md` | ✅ Sim |
| **AI Service** | Platform Service | `platform-services/ai-service.md` | ✅ Sim |
| **Permission & Security** | Platform Service | `platform-services/permission-security.md` | ✅ Sim |
| **Configuration** | Core Engine | `platform-services/configuration.md` | ✅ Sim |
| **Cache** | Platform Service | `platform-services/cache.md` | ✅ Sim |
| **Localization** | Platform Service | `platform-services/localization.md` | ✅ Sim |
| **Notification** | Platform Service | `platform-services/notification.md` | ✅ Sim |
| **File & Storage** | Platform Service | `platform-services/files-storage.md` | ✅ Sim |
| **Reporting & Print** | Platform Service | `platform-services/reporting-print.md` | ✅ Sim |
| **Observability** | Platform Service | `platform-services/observability.md` | ✅ Sim |
| **Workflow** | Foundation (Core Engine) | `platform-services/workflow.md` | ✅ Sim |
| **Business Rules** | Foundation (Core Engine) | `platform-services/business-rules.md` | ✅ Sim |

### 7.3 Taxonomia Oficial (ADR-019C §5)

| Conceito | Definição | Regra |
|---|---|---|
| **Business Domain** | Área de negócio com regras, processos e responsabilidades próprias | Representa a área, não executa |
| **Domain Engine** | Executa uma capacidade especializada de um Business Domain | Não implementa infraestrutura transversal própria |
| **Platform Service** | Capacidade compartilhada, transversal, reutilizável | Define que a capacidade é transversal |
| **Core Engine** | Platform Service com processamento próprio, fila, estado, eventos e métricas | Tipo mais forte de Platform Service |

**Regra de classificação:**
```
Business Domain → pode possuir → Domain Engines → que consomem → Platform Services → alguns são → Core Engines
```

---

## 8. Processos de Negócio

### 8.1 Processos Iniciais (ADR-001 §6)

| Processo | Descrição |
|---|---|
| Venda de Produtos | Venda tradicional |
| Venda Consignada | Consignação |
| Prestação de Serviço | Serviço sem OS |
| Ordem de Serviço | Oficina |
| Contrato de Serviço | Serviços recorrentes |
| Garantia | Garantias |
| Troca / Devolução | Pós-venda |
| Bonificação | Brindes |
| Transferência | Entre empresas |
| Compra | Compras |

### 8.2 Composição de Processos

Um atendimento pode possuir vários processos. O ERP apenas compõe processos — não existe um processo chamado "Venda + Serviço".

**Exemplo:** cliente compra óleo e filtro, e solicita troca:
```
Atendimento
├── Venda de Produtos
└── Ordem de Serviço
```

### 8.3 Workflows por Processo

| Processo | Workflow |
|---|---|
| Venda | Novo Atendimento → Venda → Pagamento → Emissão Fiscal → Entrega → Finalizado |
| Ordem de Serviço | Novo Atendimento → Abrir OS → Diagnóstico → Orçamento → Aprovação → Execução → Conferência → Pagamento → Entrega |
| Venda Consignada | Novo Atendimento → Contrato de Consignação → Remessa → Período de Consumo → Faturamento Parcial → Devolução → Encerramento |
| Serviço Recorrente | Contrato → Agenda → Execução → Faturamento → Próximo Ciclo |

---

## 9. Canais

O Canal informa apenas como o atendimento chegou até a empresa. Ele não altera o processo de negócio.

| Canal | Descrição |
|---|---|
| Balcão | Atendimento presencial na loja |
| Vendedor Externo | Vendedor em campo |
| Televendas | Venda por telefone |
| WhatsApp | Atendimento via WhatsApp |
| E-commerce | Loja virtual (futuro — ver 01-Project §3.3) |
| Marketplace | Mercado Livre, Amazon, etc. |
| Aplicativo | App mobile |
| API | Integração programática |
| Portal do Cliente | Portal web do cliente |

---

## 10. Origens

A origem informa quem iniciou o atendimento.

| Origem | Exemplo |
|---|---|
| Cliente | Canal WhatsApp → Origem Cliente |
| Funcionário | Canal Balcão → Origem Funcionário |
| Sistema | Canal Marketplace → Origem Sistema |
| Integração | Canal API → Origem Integração |

---

## 11. Fluxo Canonical da Plataforma

Todo processo segue exatamente o mesmo fluxo canônico:

```
Application → API → Atendimento/Process Request → Document → Workflow → Business Process Orchestrator
  → Business Rules Engine → Platform Services/Domain Engines → Transaction → Event
  → Projections/Read Models → Analytics/Artificial Intelligence → Applications
```

| Camada | Responsabilidade |
|---|---|
| Workflow | Controla o fluxo documental |
| BPO | Coordena processos compostos |
| BRE | Decide permissões, condições e políticas |
| Platform Services / Domain Engines | Executam capacidades especializadas por contrato |
| Transactions | Registram efeitos reais |
| Events | Propagam fatos |
| Projections / Read Models | Entregam leitura operacional, analytics e contexto para IA |

---

## 12. Organização e Estrutura

### 12.1 Estrutura Organizacional (ADR-005)

O Lub System usa uma árvore organizacional flexível baseada em **Organizational Nodes**:

```
Grupo Premium Lub
├── Empresa Premium Lub MA
│   ├── Unidade Matriz (Imperatriz)
│   │   ├── Departamento Comercial
│   │   ├── Departamento Financeiro
│   │   └── Equipe Balcão
│   └── Centro de Distribuição
└── Empresa Premium Auto Center
    └── Oficina Açailândia
```

### 12.2 Capacidades Organizacionais

Um nó pode declarar capacidades: vende, compra, emite documento fiscal, possui estoque, transfere estoque, executa serviço, possui financeiro/caixa/RH/atendimento/logística, consolida indicadores, permite portal externo.

### 12.3 Herança de Configuração

Um nó pode herdar do pai: tabela de preço, regra de desconto, centro de resultado, plano de contas, conta bancária, série fiscal, perfil fiscal, horário de funcionamento, política de estoque, política de aprovação.

### 12.4 Centro de Resultado ≠ Departamento

- **Departamento** — estrutura humana/operacional
- **Centro de Resultado** — leitura gerencial/financeira
- Podem se relacionar, mas não são a mesma entidade

---

## 13. Escopo da Implementação Inicial

### Incluído na implementação inicial

- Comercial, Financeiro, Fiscal, Estoque, Logística, CRM, Oficina, Compras, Catálogo, Pessoas+, Suporte, Organização, Analytics & BI
- Todos os Platform Services e Core Engines listados em §7.2
- Processos: Venda, OS, Consignação, Garantia, Troca/Devolução, Bonificação, Transferência, Compra

### Adiado (decisão Premium Lub — ver 01-Project.md §3.3)

- **Frota** — Spec existe (`domains/vehicle-fleet.md`), mas implementação adiada
- **Marketing** — Release 2+
- **Frontend-store** — loja virtual adiada
- **Frontend-truck** — logística/carga adiada
- **Landingpage** — site institucional adiada

> **Nota:** Os conceitos de Frota (veículo como Asset, motorista como Party com Role) permanecem
> válidos na linguagem ubíqua e na arquitetura. A decisão é de escopo de implementação, não de arquitetura.