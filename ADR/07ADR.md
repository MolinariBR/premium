# ADR-007 — Arquitetura por Domínios (Business Domain Architecture)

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
> - ADR-006 — ERP Core — Complementa
> - Architecture Blueprint — Complementa

---

# 1. Objetivo

Este documento define como o ERP será organizado internamente. Ao invés de organizar o sistema apenas por módulos técnicos, o Lub System será organizado por **Domínios de Negócio**.

Essa abordagem reduz dependências, melhora a compreensão do sistema e permite que equipes trabalhem de forma independente.

---

# 2. O Problema dos ERPs Tradicionais

A maioria dos ERPs possui uma estrutura semelhante: Financeiro, Fiscal, Compras, Estoque, CRM, RH, Contabilidade.

À medida que o ERP cresce, todos esses módulos começam a depender uns dos outros. O resultado é: alto acoplamento, código difícil de manter, muitas integrações internas e alterações perigosas.

---

# 3. Nova Filosofia

No Lub System a divisão será por responsabilidades do negócio. Primeiro vêm os Domínios, depois os Domain Engines:

```
Domínio → Domain Engines → Serviços → Eventos
```

---

# 4. Arquitetura Geral

```
ERP
├── ERP Core
├── Domínio Comercial
├── Domínio Financeiro
├── Domínio Fiscal
├── Domínio Operacional
├── Domínio Administrativo
├── Domínio Relacionamento
└── Domínio Inteligência
```

---

# 5. ERP Core

O ERP Core já foi definido no ADR-006. Ele fornece infraestrutura e não pertence a nenhum domínio.

---

# 6. Domínio Comercial

Responsável por todo o ciclo comercial.

**Capacidades:** Commercial Engine, Comissão, Contratos, Pricing Service, Promoções, Marketplace, E-commerce, WhatsApp Commerce.

Esse domínio responde perguntas como: o que vender? Quanto cobrar? Quem vendeu? O Domínio Comercial é dono das políticas comerciais.

O Pricing Service calcula, simula e explica preço, margem, desconto, comissão, tabela, campanha e Flex por contrato. O BPO aciona o Commercial Engine e o Pricing Service durante vendas, orçamentos, contratos, e-commerce, atacado e oficina.

---

# 7. Domínio Financeiro

**Domain Engines:** Financeiro, Cobrança, Caixa, Bancos, PIX, Cartões, Conciliação, Fluxo de Caixa.

Responsável pelo dinheiro. Nunca pelo imposto.

---

# 8. Domínio Fiscal

**Capacidades:** Fiscal Engine, Compliance Tributário, Documentos Fiscais, Reforma Tributária, Tax Service, Integration Service.

Responsável pelo conhecimento fiscal, lifecycle fiscal, documentos fiscais e compliance.

O Tax Service calcula, valida e simula tributação por contrato. O Integration Service executa a comunicação técnica com SEFAZ, prefeitura, provedores fiscais e sistemas externos. O Fiscal Engine conduz o processo fiscal e utiliza esses serviços quando necessário.

---

# 9. Domínio Operacional

**Domain Engines:** Estoque, Compras, Logística, Oficina, Produção, Patrimônio.

Responsável pela operação física.

---

# 10. Domínio Relacionamento

**Domain Engines:** CRM, Atendimento, Pós-venda, Marketing, Chat, SAC.

Responsável pelo relacionamento.

---

# 11. Domínio Administrativo

**Domain Engines:** RH, Segurança, Auditoria, Configuração, Permissões.

Responsável pela gestão interna.

---

# 12. Domínio Inteligência

**Domain Engines:** BI, IA, Analytics, Dashboards, Previsões, Recomendações.

Responsável por apoiar decisões. Nunca executá-las.

---

# 13. Comunicação

Nenhum domínio conhece outro. Toda comunicação acontece por Eventos:

```
Domínio Comercial → PedidoCriado → Event Bus → Domínio Operacional → Reserva Estoque
```

---

# 14. Independência

Cada domínio possui: Banco lógico, Eventos, Serviços, APIs, Testes, Documentação.

---

# 15. Organização Física

Exemplo:

```
src/
  core/
  domains/
    commercial/
    financial/
    fiscal/
    operations/
    relationship/
    administration/
    intelligence/
  shared/
  infrastructure/
```

---

# 16. Estrutura de um Domínio

```
commercial/
  application/
  domain/
  infrastructure/
  presentation/
  events/
  workflows/
  rules/
  tests/
```

Todos seguem exatamente a mesma organização.

---

# 17. Vantagens

- Menor acoplamento.
- Melhor organização.
- Equipes independentes.
- Facilidade de testes.
- Escalabilidade.
- Evolução contínua.
- **Preparação para microsserviços** — mesmo que o ERP continue sendo um monólito modular inicialmente, essa divisão permitirá extrair domínios específicos no futuro, caso seja necessário.

---

# 18. Visão Completa

```
ERP
  → ERP CORE
  → Domínio Comercial:      Comercial, Comissão, Marketplace, WhatsApp, Contratos
  → Domínio Financeiro:     Financeiro, Cobrança, Caixa, Tesouraria
  → Domínio Fiscal:         Fiscal, Compliance, Documentos
  → Domínio Operacional:    Estoque, Compras, Oficina, Logística
  → Domínio Relacionamento: CRM, Marketing, Chat, Atendimento
  → Domínio Administrativo: RH, Permissões, Segurança, Auditoria
  → Domínio Inteligência:   BI, Analytics, IA, Dashboards
```

---

# Conclusão

A arquitetura por Domínios organiza o ERP em torno das responsabilidades reais do negócio, e não apenas de módulos técnicos.

Cada domínio torna-se uma unidade coesa, responsável por uma área específica da empresa, enquanto o ERP Core fornece toda a infraestrutura compartilhada.

Essa abordagem facilita o crescimento do sistema, melhora a organização do código e cria uma base sólida para a evolução do Lub System por muitos anos.