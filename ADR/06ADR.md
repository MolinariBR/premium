# ADR-006 — ERP Core (Núcleo Arquitetural)

> **Projeto:** Premium Lub ERP
> **Versão:** 1.0
> **Status:** Arquitetura Base
> **Relacionamentos:**
> - ADR-001 — Arquitetura Orientada a Processos de Negócio
> - ADR-002 — Arquitetura dos Motores
> - ADR-003 — Workflow Engine e Event Bus
> - ADR-004 — Business Rules Engine
> - ADR-005 — Organizational Engine

---

# 1. Objetivo

Este documento define o **ERP Core**, o núcleo central responsável por coordenar todo o funcionamento do sistema.

O ERP Core **não possui regras de negócio** e **não pertence a nenhum módulo específico**. Sua única responsabilidade é oferecer toda a infraestrutura necessária para que os motores especializados possam funcionar de forma integrada, desacoplada e escalável. Ele representa o "Sistema Operacional" do ERP.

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
  → Motores Especializados
```

---

# 4. Princípios

O ERP Core deve ser: Independente, Reutilizável, Configurável, Escalável, Desacoplado, Extensível e Orientado a Eventos.

---

# 5. Componentes do ERP Core

O núcleo será composto pelos seguintes Engines: Organizational Engine, Workflow Engine, Business Rules Engine, Event Bus, Identity Engine, Configuration Engine, Audit Engine, Scheduler Engine, Notification Engine, Observability Engine.

Cada um possui uma responsabilidade única.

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

Responsável pela comunicação. Todos os componentes publicam e recebem eventos. Nunca existe chamada direta entre motores.

---

# 10. Identity Engine

Responsável por toda identidade do sistema. Gerencia Usuários, Sessões, Login, MFA, OAuth, JWT, OTP, Tokens e API Keys. Também controla autenticação.

---

# 11. Authorization Engine

Embora relacionado ao Identity Engine, possui responsabilidade distinta. Responde: "o usuário pode fazer isso?"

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

# 15. Notification Engine

Centraliza todas as notificações. Suporta Email, WhatsApp, Push, SMS e Notificações internas. Nenhum motor envia mensagens diretamente.

---

# 16. Observability Engine

Responsável por monitoramento. Inclui Logs, Métricas, Tracing, Alertas, Performance e Uso do sistema. Esse componente será extremamente importante para o Frontend Admin.

---

# 17. Comunicação

Todos os motores utilizam apenas o ERP Core, nunca entre si:

```
Motor Comercial → ERP Core → Motor Fiscal
```

Ao invés de:

```
Motor Comercial → Motor Fiscal
```

---

# 18. Arquitetura Geral

```
Frontend
  → Atendimento
  → ERP CORE (Organização, Workflow, Regras, Eventos, Segurança,
              Configuração, Auditoria, Scheduler, Observabilidade)
  → Motores Especializados (Comercial, Fiscal, Financeiro, Estoque,
              Compras, CRM, Oficina, RH, Contabilidade, Produção,
              Logística, IA, BI)
  → Banco de Dados
```

---

# 19. O ERP Core NÃO faz

O ERP Core nunca deverá: calcular impostos, gerar comissão, reservar estoque, emitir documentos fiscais, processar pagamentos, aplicar regras comerciais, controlar veículos ou controlar contratos. Essas responsabilidades pertencem aos Motores.

---

# 20. Benefícios

- **Padronização** — todos os módulos seguem a mesma arquitetura.
- **Evolução** — novos motores podem ser adicionados sem alterar o núcleo.
- **Reutilização** — os mesmos componentes atendem qualquer módulo.
- **Desacoplamento** — os motores tornam-se independentes.
- **Observabilidade** — todo o ERP passa a ser monitorável.
- **Escalabilidade** — cada componente poderá evoluir separadamente.
- **Testabilidade** — o ERP Core pode ser testado isoladamente, e cada motor também.

---

# 21. Visão Arquitetural Completa

```
FRONTEND
  → Atendimento
  ────────────────────────────────────────────────
  ERP CORE
  ────────────────────────────────────────────────
  Organizational Engine, Workflow Engine, Business Rules Engine,
  Identity Engine, Authorization Engine, Configuration Engine,
  Event Bus, Audit Engine, Scheduler Engine, Notification Engine,
  Observability Engine
  ────────────────────────────────────────────────
  MOTORES ESPECIALIZADOS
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
| Motores | Como executar a operação? |
| Persistência | Onde armazenar os dados? |

Se uma funcionalidade não se encaixar claramente em uma dessas perguntas, provavelmente ela está na camada errada.

---

# Conclusão

O ERP Core representa a fundação tecnológica do Premium Lub ERP.

Ele separa claramente **infraestrutura**, **coordenação**, **decisão**, **execução** e **persistência**, permitindo que cada componente evolua de forma independente.

Essa arquitetura reduz o acoplamento, melhora a testabilidade, facilita integrações e cria uma plataforma preparada para crescer com a Premium Lub, independentemente da quantidade de empresas, filiais, módulos ou processos que venham a existir no futuro.