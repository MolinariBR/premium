# ADR-016 — Modelo Universal de Lifecycle (Universal Lifecycle Model)

> **Projeto:** Lub System
> **Versão:** 1.0
> **Status:** Aceito
> **Data:** 20/07/2026
> **Autor:** Tria Inova
> **Tipo:** Arquitetura Fundamental
> **Relacionamentos:**
> - ADR-001 — Arquitetura Orientada a Processos de Negócio — Complementa
> - ADR-002 — Arquitetura de Domain Engines e Platform Services — Complementa
> - ADR-003 — Workflow Engine e Event Bus — Depende de
> - ADR-004 — Business Rules Engine — Depende de
> - ADR-005 — Organizational Engine — Depende de
> - ADR-006 — ERP Core — Complementa
> - ADR-007 — Arquitetura por Domínios — Complementa
> - ADR-008 — Modelo Universal de Documentos — Complementa
> - ADR-009 — Modelo Universal de Resources — Complementa
> - ADR-010 — Modelo Universal de Transactions — Complementa
> - ADR-011 — Modelo Universal de Parties — Complementa
> - ADR-012 — Modelo Universal de Assets — Complementa
> - ADR-013 — Modelo Universal de Places — Complementa
> - ADR-014 — Modelo Universal de Relationships — Complementa
> - ADR-015 — Modelo Universal de Attributes — Complementa
> - Architecture Blueprint — Complementa

---

# 1. Objetivo

Este ADR define o **Modelo Universal de Lifecycle**, responsável por controlar o ciclo de vida de qualquer entidade do ERP.

O objetivo é eliminar máquinas de estado específicas de cada módulo e substituí-las por um mecanismo único, reutilizável e configurável.

---

# 2. Motivação

Em um ERP tradicional encontramos diversos estados independentes:

- **Produto** — Ativo, Inativo, Bloqueado.
- **Cliente** — Prospect, Ativo, Suspenso.
- **Pedido** — Orçamento, Aprovado, Faturado.
- **Funcionário** — Contratado, Férias, Afastado, Desligado.
- **Equipamento** — Operacional, Manutenção, Inativo.

Todos representam exatamente o mesmo conceito: mudança de estado.

---

# 3. Decisão Arquitetural

Toda entidade da plataforma poderá possuir um Lifecycle:

```
Entity → Lifecycle → State → Transition
```

---

# 4. Filosofia

**Workflow** responde: "qual o próximo passo do processo?" **Lifecycle** responde: "em qual estado esta entidade se encontra?"

---

# 5. Estrutura Conceitual

```
Lifecycle → States → Transitions → Rules → Events
```

---

# 6. Estrutura Base

**Todo Lifecycle possui:** Nome, Código, Descrição, Tipo, Versão, Organização.

**Todo State possui:** Nome, Código, Ordem, Cor, Ícone, Final, Inicial.

**Toda Transition possui:** Origem, Destino, Condições, Permissões, Regras, Eventos.

---

# 7. Estados

Exemplos:

- **Produto** — Criado → Em Revisão → Ativo → Suspenso → Descontinuado.
- **Cliente** — Lead → Prospect → Cliente → Inadimplente → Bloqueado.
- **Equipamento** — Novo → Operacional → Manutenção → Reserva → Descartado.

---

# 7.1 Templates de Lifecycle

Os estados apresentados em ADRs específicos não são modelos concorrentes — eles são **templates de Lifecycle**. Exemplos: Document Lifecycle Template, Resource Lifecycle Template, Transaction Lifecycle Template, Approval Lifecycle Template, Communication Lifecycle Template.

O ADR-016 prevalece como modelo universal. ADRs como Document, Resource e Transaction podem declarar templates padrão, mas não devem implementar máquinas de estado paralelas e incompatíveis.

Assim, estados documentais, estados de recursos e estados transacionais são configurações especializadas do Lifecycle Model.

---

# 8. Transições

Nem toda mudança é permitida. Exemplo: `Ativo → Descontinuado` é permitido; `Descontinuado → Novo` não é permitido.

---

# 9. Regras

Cada transição poderá possuir regras. Exemplos: `Cliente → Bloqueado` requer condição "mais de 90 dias em atraso"; `Produto → Ativo` requer condição "cadastro completo".

---

# 10. Permissões

Uma transição pode exigir autorização. Exemplo: `Pedido → Cancelado` somente por Gerente ou Supervisor.

---

# 11. Aprovação

Uma transição poderá depender de aprovação:

```
Solicitado → Aguardando Aprovação → Aprovado (ou Rejeitado)
```

---

# 12. Eventos

Toda mudança de estado gera um Event. Exemplos: `ProdutoAtivado`, `ClienteBloqueado`, `FuncionárioDesligado`.

---

# 13. Histórico

Toda alteração permanece registrada: Estado anterior, Estado novo, Usuário, Data, Motivo, Observações. Nada é perdido.

---

# 14. Integração com Workflow

Workflow controla documentos. Lifecycle controla entidades. Quando um Document, Resource ou Transaction possuir estados próprios, esses estados devem ser representados como templates ou instâncias do Lifecycle Model.

**Exemplo:** Pedido (Workflow) → Orçamento → Pedido → Separação → Entrega. Produto (Lifecycle) → Ativo → Suspenso → Descontinuado. São mecanismos independentes.

---

# 15. Integração com Business Rules

As Rules validam se uma transição pode ocorrer. Exemplo: `SE estoque == 0 ENTÃO permitir Descontinuação`.

---

# 16. Banco de Dados (Modelo Conceitual)

Tabelas: `lifecycle`, `lifecycle_state`, `lifecycle_transition`, `lifecycle_instance`, `lifecycle_history`, `lifecycle_rule`.

---

# 17. Benefícios

- Um único mecanismo de estados.
- Reutilização entre módulos.
- Histórico completo.
- Configuração por interface.
- Auditoria automática.
- Menor duplicação de código.
- Integração natural com Workflow.

---

# 18. Exemplo — Premium Lub

- **Produto** — Criado → Homologação → Ativo → Suspenso → Descontinuado.
- **Cliente** — Lead → Cliente → Inadimplente → Bloqueado.
- **Equipamento** — Novo → Instalado → Operacional → Manutenção → Baixado.

Todos utilizando exatamente o mesmo motor.

---

# 19. Arquitetura Geral

```
Identity
  → Resource
      ├── Party
      ├── Asset
      └── Place
           → Relationship → Attributes
                → Lifecycle
                     → Documents → Workflow
                          → Transactions → Events
```

---

# 20. Consequências

A plataforma passa a possuir uma única máquina de estados reutilizável para qualquer entidade.

Isso reduz significativamente a quantidade de código específico de cada módulo e permite que administradores configurem estados, transições e aprovações diretamente pela interface, sem necessidade de alterações no código-fonte.

Além disso, o Lifecycle torna-se a base para auditoria, automação, notificações e inteligência artificial.

---

# 21. Papel como Fonte da Verdade

Este modelo é **fonte da verdade** para:

- Definição de estágios de lifecycle por tipo de entidade
- Estado atual de lifecycle de cada entidade
- Regras de transição e validações
- Histórico de mudanças de estado

**Não é fonte da verdade para:**

- Estado de documentos de negócio (ver ADR-008)
- Workflow de processos (ver ADR-003)
- Identidade de entidades (ver ADR-017)
- Atributos de entidades (ver ADR-015)

Consultas operacionais de alta frequência devem usar **projeções** (ver ADR-020).

---

# 22. Specs Relacionados

| Spec | Descrição |
|------|-----------|
| `Specs/domains/fiscal.md` | Domínio Fiscal com lifecycle de documentos |
| `Specs/platform-services/workflow.md` | Workflow e lifecycle |

---

# Conclusão

O Modelo Universal de Lifecycle estabelece uma forma padronizada de representar a evolução de qualquer entidade do Lub System.

Ao separar claramente Lifecycle (estado da entidade) de Workflow (processo do documento), a arquitetura ganha clareza, flexibilidade e capacidade de configuração, eliminando máquinas de estado redundantes e consolidando um único mecanismo reutilizável para toda a plataforma.