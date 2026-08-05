# ADR-019C — Arquitetura de Platform Services (Platform Services Architecture)

> **Projeto:** Lub System
> **Versão:** 1.0
> **Status:** Aceito
> **Data:** 20/07/2026
> **Autor:** Tria Inova
> **Tipo:** Arquitetura de Referência
> **Relacionamentos:** Architecture Blueprint · ADR-002 (Domain Engines e Platform Services) · ADR-003 (Workflow Engine e Event Bus) · ADR-004 (Business Rules Engine) · ADR-006 (ERP Core) · ADR-017 (Modelo Universal de Identity) · ADR-018 (Approval Engine) · ADR-019 (Communication Engine) · ADR-019A (Padrão Arquitetural dos Core Engines) · ADR-019B (Business Process Orchestrator)

---

# 1. Objetivo

Este ADR define a camada de **Platform Services** do Lub System: serviços compartilhados, reutilizáveis e transversais, consumidos por Business Domains, Applications, Workflow, BPO, Engines e IA. Eles representam capacidades de plataforma que não pertencem exclusivamente a um domínio de negócio.

---

# 2. Motivação

Nem todo componente transversal da plataforma é um Engine de negócio — alguns são serviços de infraestrutura ou capacidades compartilhadas: **Cache, Storage, Search, File Manager, Identity, Permission, Audit, Scheduler, AI, Analytics.**

Se cada domínio implementar esses recursos por conta própria, o ERP volta ao problema dos sistemas tradicionais: duplicação, inconsistência, integrações frágeis, permissões espalhadas, auditoria desigual e baixa reutilização.

---

# 3. Decisão Arquitetural

A plataforma possuirá uma camada oficial de Platform Services:

```
Applications → Business Domains → Business Process Orchestrator → Platform Services → Foundation
```

Domínios de negócio não implementam infraestrutura transversal — eles consomem Platform Services.

---

# 4. Filosofia

Business Domains representam capacidades do negócio. Platform Services representam capacidades reutilizáveis da plataforma. Foundation representa a base arquitetural.

```
Business Domains → usam → Platform Services → dependem da → Foundation
```

---

# 5. Taxonomia Oficial

| Conceito | Definição | Exemplos | Regra |
|---|---|---|---|
| **Business Domain** | Área de negócio, com regras, processos, documentos, eventos e responsabilidades próprias. | Comercial, Financeiro, Fiscal, Estoque, Logística, RH, Oficina | Comercial decide políticas comerciais · Fiscal define conhecimento fiscal · Financeiro administra dinheiro, títulos, caixa e conciliação · Estoque administra disponibilidade, reservas, inventário e localização |
| **Domain Engine** | Executa uma capacidade especializada de um Business Domain. | Commercial, Fiscal, Financial, Stock, Logistics, HR Engine | Não implementa infraestrutura transversal própria — quando precisa de busca, arquivos, permissões, auditoria, comunicação, integração ou IA, consome Platform Services |
| **Platform Service** | Fornece capacidade compartilhada consumida por qualquer domínio; categoria de responsabilidade transversal e reutilizável. | Search, File, Storage, Permission, Audit, Cache Service | Define que a capacidade é transversal e reutilizável |
| **Core Engine** | Platform Service com processamento próprio, fila, estado, eventos, métricas e histórico. | Approval, Communication, Integration, Scheduler, AI Engine | Não é categoria concorrente de Platform Service — é um tipo mais forte dele |

**Regra de Classificação:**

```
Business Domain → pode possuir → Domain Engines → que consomem → Platform Services → alguns são → Core Engines
```

Portanto, não existe contradição em dizer:
- `Approval Engine = Core Engine + Platform Service`
- `Communication Engine = Core Engine + Platform Service`
- `Pricing Service = Platform Service usado pelo Comercial, E-commerce, Oficina e Contratos`
- `Tax Service = Platform Service usado pelo Fiscal, Vendas, Compras e Transferências`

**Regra de Nomenclatura:**
- Use **Domain** para áreas de negócio.
- Use **Domain Engine** para execução especializada de uma área.
- Use **Platform Service** para capacidade transversal.
- Use **Core Engine** para Platform Service com processamento próprio.
- Evite o termo genérico **Motor** em novos documentos quando ele puder gerar ambiguidade.

---

# 6. Catálogo Inicial de Platform Services

| Platform Services |
|---|
| Approval, Communication, Integration Platform, Audit, Scheduler |
| Search, Identity, Permission, File, Storage |
| AI, Pricing, Tax, Communication |
| Cache, Localization, Reporting |

**Nota sobre Analytics:** Analytics & BI é um **Business Domain** com Analytics Engine (ver Spec `domains/analytics-bi.md`), não um Platform Service. O Analytics Engine consome Platform Services (Search, AI, Reporting) mas é um domínio de negócio com métricas, dashboards, widgets e projections analíticas próprias.

**Nota sobre Integration:** A nomenclatura oficial é **Integration Platform** (ver ADR-023), não "Integration Service" ou "Integration Engine".

Esse catálogo pode crescer, mas novos serviços devem respeitar esta arquitetura.

---

# 7. Contrato Comum

Todo Platform Service deve possuir contratos claros: **API, Events, Permissions, Audit, Configuration, Observability, Health, Versioning.** Nenhum domínio deve acessar implementação interna de um Platform Service.

---

# 8. API

Todo Platform Service expõe APIs internas padronizadas: `create()`, `get()`, `list()`, `update()`, `execute()`, `cancel()`, `status()`, `history()`. As operações variam por serviço, mas a previsibilidade do contrato deve permanecer.

---

# 9. Eventos

Todo Platform Service publica eventos relevantes: `ApprovalRequested`, `MessageDelivered`, `FileUploaded`, `SearchIndexed`, `ReportGenerated`, `ScheduleTriggered`, `PermissionChanged`. Eventos permitem desacoplamento entre serviços, domínios, analytics e IA.

---

# 10. Configuração

Platform Services devem ser configuráveis: canais habilitados, templates, filas, retries, limites, provedores externos, políticas de retenção, níveis de auditoria, permissões, feature flags. Configuração não deve exigir recompilação do sistema.

---

# 11. Segurança

Todo Platform Service deve respeitar: autenticação, autorização, permissões por organização, escopo por usuário, trilha de auditoria, LGPD, segregação multiempresa e princípio do menor privilégio. Nenhum serviço transversal pode ignorar isolamento organizacional.

---

# 12. Observabilidade

Todo Platform Service deve produzir: logs estruturados, métricas, traces, health checks, eventos de falha e alertas operacionais. Esses dados devem alimentar Analytics e suporte técnico.

---

# 13. Administração

Cada Platform Service deve possuir superfície administrativa quando necessário.

| Service | Superfície administrativa |
|---|---|
| Communication Service | templates, canais, tentativas, preferências |
| Approval Service | fluxos, aprovadores, SLA, delegações |
| Search Service | índices, fontes, relevância, reindexação |
| Reporting Service | relatórios, parâmetros, agendamentos, permissões |

---

# 14. Platform Services e Business Domains

Domínios usam Platform Services por contrato:

```
Comercial → solicita aprovação de desconto → Approval Service
Fiscal    → envia XML ao cliente           → Communication Service
Estoque   → agenda inventário cíclico      → Scheduler Service
RH        → anexa documento de admissão    → File Service
```

---

# 15. Platform Services e BPO

O Business Process Orchestrator utiliza Platform Services para coordenar processos:

```
BPO → Approval Service / Communication Service / Integration Service / Audit Service / Scheduler Service
```

O BPO decide quando acionar. O Platform Service executa sua capacidade.

---

# 16. Platform Services e IA

A IA não acessa diretamente tabelas internas ou serviços privados sem mediação — ela consome contexto por serviços autorizados:

- **Search Service** — localizar entidades.
- **Analytics Service** — indicadores.
- **Audit Service** — trilhas.
- **BPO** — explicar processos.
- **Permission Service** — validar escopo.
- **Reporting Service** — gerar relatórios.
- **Communication Service** — sugerir respostas.

A IA nunca deve executar uma ação operacional ignorando regras, permissões ou auditoria.

---

# 17. Platform Services e Aplicações

Aplicações podem consumir Platform Services via APIs apropriadas.

| Aplicação | Consome |
|---|---|
| Frontend ERP | busca global, upload de anexos, notificações, relatórios, copiloto de IA |
| Mobile | notificações push, busca, autorização, anexos, aprovação em campo |
| Portal Cliente | documentos, mensagens, chamados, segunda via, acompanhamento |

---

# 18. Documentação por Níveis

```
Architecture Blueprint → Foundation ADRs → Architectural Patterns → Platform Services → Business Domains → Applications
```

Essa hierarquia evita crescimento descontrolado de ADRs. Nem toda funcionalidade futura deve virar ADR.

---

# 19. Quando criar um novo ADR

Um novo ADR deve ser criado apenas quando houver:
- decisão arquitetural irreversível ou difícil de mudar;
- novo padrão transversal;
- nova responsabilidade de plataforma;
- mudança em fonte da verdade;
- mudança em segurança, autorização ou auditoria;
- mudança na separação entre domínio, serviço e aplicação.

Funcionalidades comuns devem ser documentadas em especificações de domínio, não em ADR.

---

# 20. Quando não criar um novo ADR

Não criar ADR para: tela específica, campo de formulário, relatório específico, regra comercial isolada, variação visual, configuração de cliente, ajuste de copy, endpoint simples ou melhoria incremental. Esses itens devem ir para documentação funcional, backlog, issue ou especificação do domínio.

---

# 21. Exemplo — Search Service

O Search Service não pertence ao Comercial, Financeiro, Estoque ou RH — todos precisam buscar: cliente, produto, nota, transação, funcionário, documento. Portanto, busca é Platform Service.

---

# 22. Exemplo — Pricing Service

Pricing Service é transversal. Pode ser usado por: Comercial, E-commerce, Balcão, Atacado, Oficina, Orçamento, Contratos, Promoções. Não pertence apenas à página de Precificação — é uma capacidade compartilhada.

- O **Domínio Comercial** é dono das políticas comerciais.
- O **Pricing Service** calcula, simula e explica preço, margem, desconto, comissão, tabela, campanha e Flex por contrato.
- O **BPO** aciona o Pricing Service durante venda, orçamento, e-commerce, atacado, oficina, contratos e cenários de aprovação.

---

# 23. Exemplo — Tax Service

Tax Service é transversal. Pode ser usado por: Fiscal, Vendas, Compras, Devoluções, Transferências, Serviços, Relatórios. O domínio Fiscal define conhecimento fiscal; o Tax Service fornece cálculo, validação e simulação tributária por contrato.

- O **Fiscal Engine** é dono do processo fiscal, dos documentos fiscais, do lifecycle fiscal, da emissão e do compliance.
- O **Integration Service** executa a comunicação técnica com SEFAZ, prefeitura, bancos, marketplaces, provedores fiscais e sistemas externos.
- O **BPO** coordena o uso desses serviços quando um processo comercial, financeiro, operacional ou fiscal exigir efeitos fiscais.

---

# 24. Benefícios

- **Menos duplicação** — capacidades compartilhadas existem em um único lugar.
- **Padronização** — todos os domínios consomem contratos previsíveis.
- **Segurança** — autorização e auditoria deixam de ser implementações dispersas.
- **Escalabilidade** — serviços podem evoluir, escalar e ser observados separadamente.
- **Governança documental** — novos ADRs deixam de ser criados para qualquer assunto.

---

# 25. Consequências

A plataforma passa a separar claramente domínios de negócio, serviços compartilhados e fundação arquitetural. Essa separação reduz duplicidade, melhora governança e evita que módulos implementem infraestrutura própria. Por outro lado, exige disciplina de contratos, versionamento e observabilidade para que os Platform Services não se tornem dependências opacas.

---

# Conclusão

A camada de Platform Services formaliza as capacidades compartilhadas do Lub System. Ela impede que cada domínio recrie infraestrutura própria e estabelece uma forma sustentável de crescimento.

A partir deste ADR, novos serviços transversais devem ser classificados, projetados e documentados como Platform Services, seguindo contratos comuns e respeitando segurança, auditoria, eventos e observabilidade.
