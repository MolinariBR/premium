# ADR-006 — ERP Core (Núcleo Arquitetural)

> **Projeto:** Lub System
> **Versão:** 1.0
> **Status:** Aceito
> **Tipo:** Arquitetura Fundamental
> **Data:** 20/07/2026
> **Autor:** Tria Inova
> **Relacionamentos:**
> - ADR-001 — Arquitetura Orientada a Processos de Negócio — Complementa
> - ADR-002 — Arquitetura de Domain Engines e Platform Services — Complementa
> - ADR-003 — Workflow Engine e Event Bus — Depende de
> - ADR-004 — Business Rules Engine — Depende de
> - ADR-005 — Organizational Engine — Depende de
> - Architecture Blueprint — Complementa

---

# 1. Objetivo

Este documento define o **ERP Core**, o núcleo central responsável por coordenar todo o funcionamento do sistema.

O ERP Core **não possui regras de negócio** e **não pertence a nenhum módulo específico**. Sua única responsabilidade é oferecer toda a infraestrutura necessária para que Domain Engines, Platform Services e Core Engines funcionem de forma integrada, desacoplada e escalável. Ele representa o "Sistema Operacional" do ERP.

---

# 2. Filosofia

Uma analogia simples: Windows e Linux não editam documentos — quem faz isso é o Word ou LibreOffice, mas eles oferecem toda a infraestrutura para que esses programas funcionem.

O ERP Core possui exatamente essa função. Ele não vende, não compra, não emite nota, não controla estoque. Ele apenas fornece a infraestrutura para que tudo isso aconteça.

---

# 3. Visão Geral

```
ERP CORE
  (Organização, Workflow, Business Rules, Event Bus, Segurança,
   Configuração, Auditoria, Scheduler, Observabilidade)
  → Platform Services / Domain Engines
```

---

# 4. Princípios

O ERP Core deve ser: Independente, Reutilizável, Configurável, Escalável, Desacoplado, Extensível e Orientado a Eventos.

---

# 5. Componentes do ERP Core

O núcleo será composto pelos seguintes componentes: Organizational Engine, Workflow Engine, Business Rules Engine, Event Bus, Authentication Engine, Authorization Engine, Configuration Engine, Audit Engine, Scheduler Engine e Observability Engine.

Cada um possui uma responsabilidade única.

## 5.1 Classificação dos Componentes

O ERP Core é o conceito lógico da infraestrutura da plataforma. A classificação oficial de cada componente segue a taxonomia do ADR-019C:

- **Foundation** — Organizational Engine, Workflow Engine, Business Rules Engine, Business Process Orchestrator, Event Bus, Configuration Engine.
- **Platform Services / Core Engines** — Authentication, Authorization, Audit, Scheduler, Communication, Observability, Search e demais serviços transversais.

---

# 6. Organizational Engine

Responsável por representar a empresa. Ele conhece Empresas, Filiais, Lojas, Departamentos e Equipes. Nenhum outro componente deve conhecer essa estrutura.

---

# 7. Workflow Engine

Responsável por controlar o fluxo. Pergunta: "qual é a próxima etapa?" Nunca toma decisões, nunca executa regras.

---

# 8. Business Rules Engine

Responsável por responder: "isso pode acontecer?" Ele decide, nunca executa.

---

# 9. Event Bus

Responsável pela comunicação por eventos. Todos os componentes publicam e recebem eventos. Nunca existe chamada direta entre domínios sem contrato, fila ou evento.

---

# 10. Authentication Engine

Responsável por toda autenticação do sistema. Gerencia Usuários, Sessões, Login, MFA, OAuth, JWT, OTP, Tokens e API Keys.

---

# 11. Authorization Engine

Embora relacionado ao Authentication Engine, possui responsabilidade distinta. Responde: "o usuário pode fazer isso?"

**Exemplos:** Usuário → Permissão → "Pode Aprovar?" → `SIM`. Outro: "Pode emitir NF?" → `NÃO`.

---

# 12. Configuration Engine

Todo parâmetro do ERP fica aqui. Exemplos: Desconto máximo (20%), Série Fiscal, Banco padrão, Cor da empresa, Integração ativa. Nenhum motor deve armazenar configurações próprias.

---

# 13. Audit Engine

Tudo que acontece gera auditoria. Exemplos: "Usuário entrou", "Pedido alterado", "Preço modificado", "Permissão alterada". Tudo fica registrado.

---

# 14. Scheduler Engine

Responsável por tarefas automáticas. Exemplos:

- Todo dia às 08:00 → gerar cobranças.
- Todo domingo → backup.
- Todo mês → fechar comissão.

---

# 15. Communication Engine

Centraliza toda comunicação da plataforma. Suporta e-mail, WhatsApp, push, SMS, notificações internas, webhooks, templates, preferências, retentativas e status de entrega. Nenhum domínio envia mensagens diretamente.

---

# 16. Observability Engine

Responsável por monitoramento. Inclui Logs, Métricas, Tracing, Alertas, Performance e Uso do sistema. Esse componente será extremamente importante para o Frontend Admin.

---

# 17. Comunicação

Todos os Domain Engines e Platform Services utilizam contratos, eventos e capacidades do ERP Core, nunca chamadas diretas entre si:

```
Commercial Domain Engine → ERP Core / Event Bus / BPO → Tax/Fiscal Domain Engine
```

Ao invés de:

```
Commercial Domain Engine → Tax/Fiscal Domain Engine
```

---

# 18. Arquitetura Geral

```
Frontend
  → Atendimento
  → ERP CORE (Organização, Workflow, Regras, Eventos, Segurança,
              Configuração, Auditoria, Scheduler, Observabilidade)
  → Platform Services / Domain Engines (Comercial, Fiscal, Financeiro,
              Estoque, Compras, CRM, Oficina, RH, Contabilidade,
              Produção, Logística, Comunicação, IA, BI)
  → Banco de Dados
```

---

# 19. O ERP Core NÃO faz

O ERP Core nunca deverá: calcular impostos, gerar comissão, reservar estoque, emitir documentos fiscais, processar pagamentos, aplicar regras comerciais, controlar veículos ou controlar contratos. Essas responsabilidades pertencem aos Domain Engines e Platform Services apropriados.

---

# 20. Benefícios

- **Padronização** — todos os módulos seguem a mesma arquitetura.
- **Evolução** — novos Domain Engines e Platform Services podem ser adicionados sem alterar o núcleo.
- **Reutilização** — os mesmos componentes atendem qualquer módulo.
- **Desacoplamento** — os componentes tornam-se independentes.
- **Observabilidade** — todo o ERP passa a ser monitorável.
- **Escalabilidade** — cada componente poderá evoluir separadamente.
- **Testabilidade** — o ERP Core pode ser testado isoladamente, e cada componente também.

---

# 21. Visão Arquitetural Completa

```
FRONTEND
  → Atendimento
  ────────────────────────────────────────────────
  ERP CORE
  ────────────────────────────────────────────────
  Organizational Engine, Workflow Engine, Business Rules Engine,
  Authentication Engine, Authorization Engine, Configuration Engine,
  Event Bus, Audit Engine, Scheduler Engine, Communication Engine,
  Observability Engine
  ────────────────────────────────────────────────
  PLATFORM SERVICES / DOMAIN ENGINES
  ────────────────────────────────────────────────
  Comercial, Fiscal, Financeiro, Compras, Estoque, Oficina, CRM,
  Logística, RH, Produção, BI, IA, Integrações, Documentos,
  Contabilidade, Compliance
  ────────────────────────────────────────────────
  Persistência: Banco de Dados, Cache, Filas, Storage, APIs Externas
```

---

# 22. O Princípio Fundamental

Toda funcionalidade do ERP deve responder a uma destas perguntas:

| Camada | Pergunta |
|---------|----------|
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

---

# Conclusão

O ERP Core representa a fundação tecnológica do Lub System.

Ele separa claramente **infraestrutura**, **coordenação**, **decisão**, **execução** e **persistência**, permitindo que cada componente evolua de forma independente.

Essa arquitetura reduz o acoplamento, melhora a testabilidade, facilita integrações e cria uma plataforma preparada para crescer com a Premium Lub, independentemente da quantidade de empresas, filiais, módulos ou processos que venham a existir no futuro.
