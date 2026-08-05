# ADR-018 — Approval Engine

> **Projeto:** Lub System
> **Versão:** 1.0
> **Status:** Aceito
> **Data:** 20/07/2026
> **Autor:** Tria Inova
> **Tipo:** Core Engine
> **Relacionamentos:**
> - ADR-003 — Workflow Engine e Event Bus — Depende de
> - ADR-004 — Business Rules Engine — Depende de
> - ADR-005 — Organizational Engine — Depende de
> - ADR-016 — Modelo Universal de Lifecycle — Complementa
> - ADR-017 — Modelo Universal de Identity — Complementa
> - Architecture Blueprint — Complementa

---

# 1. Objetivo

Este ADR define o **Approval Engine**, responsável por centralizar todos os processos de aprovação do ERP.

Ao invés de cada módulo implementar seu próprio fluxo de aprovação, toda solicitação será processada por um único motor reutilizável.

---

# 2. Motivação

Em um ERP existem dezenas de cenários de aprovação. Exemplos:

- **Comercial** — aprovação de desconto, de preço, de limite.
- **Financeiro** — aprovação de pagamento, de crédito.
- **Compras** — aprovação de solicitação, de pedido.
- **Fiscal** — cancelamento de Nota Fiscal.
- **RH** — aprovação de férias, de horas extras.

Todos representam exatamente o mesmo conceito: uma decisão.

---

# 3. Decisão Arquitetural

Nenhum módulo implementará aprovações próprias. Todos utilizarão o Approval Engine:

```
Documento → Solicitação → Approval Engine → Resultado
```

---

# 4. Filosofia

O Engine não conhece regras de negócio — ele conhece apenas o processo de aprovação. As regras permanecem no Business Rules Engine.

---

# 5. Fluxo Geral

```
Documento → Business Rules → Approval Request → Aprovadores
  → Decisão → Evento → Workflow
```

---

# 6. Estrutura Conceitual

```
Approval Request → Approval Step → Approval Decision → Approval Result
```

---

# 7. Solicitação

Toda aprovação gera uma solicitação, com: ID, Documento, Organização, Solicitante, Data, Prioridade, Status.

---

# 8. Etapas

Uma aprovação pode possuir várias etapas. Exemplos: `Vendedor → Supervisor → Gerente → Diretor` ou `Comprador → Gerente Financeiro → Diretoria`.

---

# 9. Tipos de Aprovação

O Engine suporta:

- **Individual** — uma pessoa.
- **Sequencial** — vários aprovadores, em ordem.
- **Paralela** — todos analisam ao mesmo tempo.
- **Primeiro que Aprovar** — o primeiro encerra o processo.
- **Todos Devem Aprovar** — necessário consenso.
- **Quórum** — ex.: 3 de 5 aprovadores.

---

# 10. Delegação

Um aprovador pode delegar (ex.: `Gerente → Supervisor`) durante férias, afastamentos ou ausência.

---

# 11. Substituição Automática

Caso o aprovador esteja indisponível, o sistema poderá utilizar substituto, superior imediato ou grupo de aprovadores.

---

# 12. Regras

O Approval Engine não decide quem aprova — ele consulta o Business Rules. Exemplos: `Desconto > 15% → Gerente Comercial`; `Pagamento > 100.000 → Diretor Financeiro`.

---

# 13. SLA

Cada aprovação possui prazo (ex.: 30 minutos, 4 horas, 24 horas, 3 dias). Após o vencimento: alerta, escalonamento, aprovação automática (configurável) ou rejeição automática (configurável).

---

# 14. Escalonamento

Caso o SLA expire: `Supervisor → Gerente → Diretor`.

---

# 15. Decisão

Cada aprovador poderá: Aprovar, Rejeitar, Solicitar Ajustes, Delegar, Cancelar. Comentários podem ser obrigatórios.

---

# 16. Histórico

Toda decisão registra: usuário, data, comentário, IP (quando aplicável), dispositivo (quando aplicável), motivo. Nada é removido.

---

# 17. Eventos

Cada alteração gera um Event: `ApprovalRequested`, `ApprovalGranted`, `ApprovalRejected`, `ApprovalExpired`, `ApprovalDelegated`.

---

# 18. Integração com Workflow

Enquanto houver aprovação pendente, o Workflow permanece aguardando:

```
Pedido → Aguardando Aprovação → Approval Engine → Workflow Continua
```

---

# 19. Integração com Communication Engine

O Approval Engine apenas publica eventos. O Communication Engine decide o canal: e-mail, WhatsApp, push, SMS ou notificação interna.

---

# 20. Banco de Dados (Modelo Conceitual)

Tabelas: `approval_request`, `approval_step`, `approval_decision`, `approval_history`, `approval_delegate`, `approval_rule_reference`.

---

# 21. Benefícios

- **Engine único** — todas as aprovações utilizam a mesma infraestrutura.
- **Configuração** — fluxos podem ser alterados sem programação.
- **Auditoria** — todas as decisões permanecem registradas.
- **Escalabilidade** — novos módulos reutilizam o mesmo Engine.
- **Segurança** — nenhuma aprovação ocorre fora do motor.
- **IA** — a IA pode responder perguntas como "quais pedidos aguardam aprovação?", "qual gerente mais rejeita descontos?" ou "quanto tempo cada setor demora para aprovar solicitações?".

---

# 22. Exemplo — Premium Lub

Um vendedor concede 18% de desconto. Business Rules identifica que descontos acima de 15% exigem aprovação:

```
Pedido → Business Rules → Approval Request → Gerente Comercial
  → Aprovado → Workflow Continua → Faturamento
```

**Outro exemplo:** solicitação de compra:

```
Comprador → Supervisor → Financeiro → Diretoria → Pedido Emitido
```

Sem que qualquer módulo implemente lógica própria de aprovação.

---

# 23. Arquitetura Geral

```
Documento
  → Workflow Engine
  → Business Process Orchestrator
  → Business Rules Engine
  → Approval Engine
      ├── Aprovar
      ├── Rejeitar
      └── Solicitar Ajustes
           → Event Bus
           → Communication Engine / Workflow
```

---

# 24. Consequências

A plataforma passa a possuir um único mecanismo de aprovação reutilizável para todos os domínios de negócio.

A lógica de aprovação deixa de estar espalhada entre módulos, reduzindo duplicação de código, facilitando auditoria e permitindo que novos fluxos sejam criados por configuração.

Essa decisão também prepara o sistema para futuras funcionalidades, como aprovações em dispositivos móveis, assinaturas eletrônicas, aprovação em lote e recomendações de IA.

---

# 25. Princípios de Integração

| Engine | Como o Approval Engine o utiliza |
|---|---|
| Workflow (ADR-003) | Recebe solicitações de aprovação durante a execução de processos |
| Business Rules (ADR-004) | Delega avaliação de regras de negócio para decisões de aprovação |
| Organizational (ADR-005) | Define hierarquia de aprovadores e delegação de autoridade |
| Configuration (ADR-021) | Configura fluxos de aprovação, SLAs e políticas por organização |
| Lifecycle (ADR-016) | Aprovações podem alterar estágio de lifecycle de entidades |
| Communication (ADR-019) | Notifica aprovadores e solicitantes sobre status |
| Event Bus (ADR-003) | Publica eventos de aprovação, rejeição e ajuste |

---

# 26. Papel como Fonte da Verdade

Este engine é **fonte da verdade** para:

- Estado de solicitações de aprovação
- Histórico de decisões (aprovado, rejeitado, ajustes)
- Cadeia de aprovadores e delegações
- SLAs e prazos de aprovação

**Não é fonte da verdade para:**

- Regras de negócio que originam aprovações (ver ADR-004)
- Workflow completo do processo (ver ADR-003)
- Comunicação com usuários (ver ADR-019)

---

# 26. Specs Relacionados

| Spec | Descrição |
|------|-----------|
| `Specs/platform-services/approval.md` | Guia operacional do Approval Service |
| `Specs/implementation/release-01-foundation-commercial.md` | Release 1 - Foundation |

---

# Conclusão

O Approval Engine estabelece uma infraestrutura única para processos de aprovação no Lub System.

Ao separar o mecanismo de aprovação das regras de negócio e dos Workflows específicos, a plataforma ganha flexibilidade, consistência e reutilização.

Todos os módulos passam a compartilhar um mesmo motor, garantindo comportamento uniforme, rastreabilidade completa e facilidade de evolução ao longo do tempo.
