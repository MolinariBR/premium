# ADR-010 — Modelo Universal de Transações (Universal Transaction Model)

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
> - ADR-009 — Modelo Universal de Recursos — Complementa
> - Architecture Blueprint — Complementa

---

# 1. Objetivo

Este ADR define o **Modelo Universal de Transações**, responsável por representar todos os efeitos produzidos pelos processos de negócio dentro do ERP.

Enquanto **Resources** representam os ativos permanentes da empresa e **Documents** representam a intenção do negócio, as **Transactions** representam **as alterações reais produzidas sobre esses recursos**.

Uma transação nunca existe sozinha. Ela sempre nasce como consequência de um Documento ou de um processo automatizado autorizado pelo sistema.

---

# 2. Motivação

Nos ERPs tradicionais, normalmente cada módulo altera diretamente o banco de dados:

```
Pedido → Atualiza Estoque → Cria Financeiro → Gera Comissão → Emite NF
```

Isso cria: alto acoplamento, difícil auditoria, regras espalhadas, difícil reversão e baixa rastreabilidade.

---

# 3. Decisão Arquitetural

Todo efeito produzido pelo ERP será representado por uma Transação:

```
Documento → Workflow → Business Rules → Motores → Transações → Eventos
```

Nenhum motor altera diretamente um Resource. Toda alteração deverá ocorrer através de Transações.

---

# 4. Filosofia

**Documento** responde: *o que queremos fazer?* **Resource** responde: *sobre o que estamos trabalhando?* **Transaction** responde: *o que realmente foi alterado?*

---

# 5. O que é uma Transação?

Uma Transação representa uma alteração permanente em um ou mais Resources. Exemplos: saída de estoque, entrada de estoque, lançamento financeiro, reserva de estoque, baixa financeira, geração de comissão, apropriação de custos, depreciação patrimonial.

---

# 6. Estrutura Base

Toda Transação possui: ID, Tipo, Status, Documento de Origem, Motor Responsável, Organização, Data, Usuário, Descrição, Valor, Quantidade, Moeda, Observações, Data Efetiva.

---

# 7. Tipos de Transações

- **Estoque** — Entrada, Saída, Reserva, Transferência, Ajuste, Inventário, Consumo, Produção.
- **Financeiro** — Conta a Receber, Conta a Pagar, Pagamento, Recebimento, Estorno, Juros, Multa, Desconto.
- **Fiscal** — Emissão, Cancelamento, Carta de Correção, Evento Fiscal, Crédito Tributário, Débito Tributário.
- **Comercial** — Comissão, Cashback, Bonificação, Crédito Comercial, Consignação.
- **Patrimonial** — Aquisição, Baixa, Transferência, Depreciação.
- **Produção** — Consumo de Matéria-Prima, Produção, Reprocesso, Perda.
- **RH** — Horas Trabalhadas, Banco de Horas, Férias, Folha.

---

# 8. Estados

Toda Transação possui um ciclo de vida:

```
Criada → Pendente → Processando → Efetivada
```

Estados adicionais: Cancelada, Estornada, Rejeitada.

---

# 9. Documento x Transação

Um Documento pode gerar várias Transações independentes:

```
Pedido → Financeiro, Estoque, Fiscal, Comissão
```

---

# 10. Resource x Transação

Uma Transação altera um ou mais Resources. Exemplos: Transação Estoque → Produto; Transação Financeira → Conta Bancária; Transação Patrimonial → Equipamento.

---

# 11. Atomicidade

Cada Transação deve ser atômica: ou acontece completamente, ou não acontece — nunca parcialmente.

---

# 12. Idempotência

Toda Transação deverá ser idempotente. Se processada duas vezes, o resultado deve permanecer o mesmo. Isso evita pagamentos duplicados, estoque duplicado e comissão duplicada.

---

# 13. Reversibilidade

Sempre que possível, uma Transação nunca será apagada — ela será compensada por outra. Exemplos: Saída Estoque → Estorno Estoque; Pagamento → Estorno Financeiro.

---

# 14. Auditoria

Toda Transação gera auditoria: quem executou, quando, qual Documento originou, quais Resources foram alterados.

---

# 15. Relacionamentos

Transações podem depender umas das outras. Exemplo:

```
NF Emitida → Financeiro → Comissão
```

A Comissão depende da existência da Transação Financeira.

---

# 16. Eventos

Após efetivada, toda Transação publica eventos, como `StockUpdated`, `PaymentReceived`, `InvoiceIssued`, `CommissionGenerated`. Esses eventos alimentam Domain Engines, Platform Services, projeções, read models, analytics e IA.

---

# 17. Banco de Dados (Modelo Conceitual)

```
transaction: id, type, status, organization_id, document_id, engine, created_at, effective_at
```

Tabelas de apoio: `transaction_item`, `transaction_resource`, `transaction_history`, `transaction_event`, `transaction_dependency`, `transaction_metadata`.

Cada domínio poderá possuir extensões: `financial_transaction`, `stock_transaction`, `tax_transaction`, `commission_transaction`, `asset_transaction`, `production_transaction`.

---

# 18. Fluxo Completo

```
Cliente realiza compra → Documento: Pedido → Workflow → BPO → Business Rules
  → Platform Services / Domain Engines
  → Gerar Transações (Financeira, Estoque, Fiscal, Comissão)
  → Atualizar Resources → Publicar Eventos
```

---

# 19. Exemplo — Venda Balcão

**Documento:** Pedido de Venda.

**Transações geradas:** Saída Estoque → Conta a Receber → Comissão → NF-e.

**Resources alterados:** Produto, Cliente, Conta Bancária, Vendedor.

---

# 20. Exemplo — Ordem de Serviço

**Documento:** OS.

**Transações:** Consumo de Produto → Horas Técnicas → Serviço Prestado → Conta a Receber → NF de Serviço.

---

# 21. Exemplo — Consignação

**Documento:** Contrato de Consignação.

**Primeira etapa:** Transação de Remessa Estoque. Nenhuma movimentação financeira.

**Depois**, quando o cliente informa consumo, são criadas: Saída Definitiva → Conta a Receber → Comissão → Nota Fiscal.

---

# 22. Benefícios

- **Desacoplamento** — Domain Engines e Platform Services não alteram Resources diretamente.
- **Auditoria** — toda alteração é rastreável.
- **Reversão** — operações podem ser compensadas.
- **Escalabilidade** — novos tipos de Transações podem ser adicionados sem alterar Documentos.
- **Integração** — integrações trabalham sobre Eventos gerados pelas Transações.
- **Inteligência Artificial** — a IA pode explicar exatamente quais efeitos um Documento produziu.

---

# 23. Relação com os ADRs

```
Resources → Documents → Workflow → Business Rules → Motores → Transactions → Events
```

Cada camada possui uma responsabilidade única.

---

# 24. Arquitetura Geral

```
Documento
  → Workflow Engine
  → Business Rules Engine
  → Platform Services / Domain Engines
  → Transactions
      ├── Financeiro
      ├── Estoque
      └── Fiscal
  → Atualizar Resources
  → Publicar Eventos
```

---

# 25. Consequências

A adoção do Modelo Universal de Transações estabelece uma separação clara entre intenção, execução e efeitos produzidos.

Essa arquitetura elimina o acoplamento entre módulos, melhora a rastreabilidade, facilita auditorias, permite reversões seguras e prepara o ERP para integrações, processamento assíncrono e escalabilidade.

---

# 24. Papel como Fonte da Verdade

Este modelo é **fonte da verdade** para:

- Registro imutável de todos os fatos econômicos e operacionais
- Efeitos sobre Resources (saldo, estado, quantidade)
- Rastreabilidade completa de origem (documento, processo, motor, usuário)
- Capacidade de reversão e auditoria

**Não é fonte da verdade para:**

- Documentos de negócio (ver ADR-008)
- Estado atual de Resources (ver ADR-009)
- Eventos de domínio (ver ADR-003)
- Workflow e aprovações (ver ADR-003, ADR-018)

Consultas operacionais de alta frequência devem usar **projeções** (ver ADR-020).

---

# 25. Specs Relacionados

| Spec | Descrição |
|------|-----------|
| `Specs/platform-services/audit.md` | Auditoria de transações |
| `Specs/platform-services/approval.md` | Aprovações de transações |
| `Specs/domains/financial.md` | Domínio Financeiro |
| `Specs/domains/inventory.md` | Domínio de Estoque |

---

# Conclusão

As Transações representam a única forma autorizada de modificar o estado permanente do ERP.

Documentos nunca alteram diretamente Resources. Motores não modificam Resources diretamente. Toda alteração acontece por meio de Transações, que são auditáveis, reversíveis, rastreáveis e orientadas a eventos.

Essa decisão estabelece um modelo consistente para toda a plataforma, permitindo que qualquer processo de negócio produza efeitos de maneira uniforme, previsível e desacoplada.
