# ADR-011 — Modelo Universal de Pessoas e Organizações (Universal Party Model)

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
> - ADR-010 — Modelo Universal de Transações — Complementa
> - Architecture Blueprint — Complementa

---

# 1. Objetivo

Este ADR define o **Modelo Universal de Pessoas e Organizações**, estabelecendo uma arquitetura única para representar todos os indivíduos e entidades jurídicas utilizados pelo ERP.

Ao invés de existirem diversos cadastros independentes como Cliente, Fornecedor, Funcionário, Transportadora, Representante, Parceiro e Empresa, todos passam a ser especializações de um único conceito: **Party**.

O conceito **Party** representa qualquer entidade capaz de participar de um processo de negócio.

---

# 2. Motivação

Em praticamente todos os ERPs tradicionais encontramos duplicação de informações. Um mesmo CNPJ pode existir como Cliente, Fornecedor e Transportadora ao mesmo tempo. Da mesma forma, uma pessoa pode ser Funcionário, Cliente, Parceiro Comercial e Representante.

Cada cadastro possui telefones, endereços, documentos, contatos e histórico próprios. Isso gera inconsistências.

---

# 3. Decisão Arquitetural

Toda Pessoa ou Organização será representada por uma Party. Depois serão atribuídos papéis (Roles):

```
Party → Roles → Cliente, Fornecedor, Funcionário, Representante, Transportadora, Parceiro, Técnico
```

Assim, uma única Party poderá exercer diversos papéis simultaneamente.

---

# 4. Filosofia

O ERP não cadastra clientes. O ERP cadastra Parties. Depois define como elas participam do negócio.

---

# 5. Modelo Conceitual

```
Resource → Party → Pessoa Física / Pessoa Jurídica
Party → Roles → Cliente, Fornecedor, Funcionário, Transportadora, Representante, Parceiro, Técnico
```

---

# 6. Estrutura Base

Toda Party possui: ID, Código, Tipo, Status, Nome, Nome Fantasia, Razão Social, CPF/CNPJ, Inscrição Estadual, Inscrição Municipal, Data de Cadastro, Organização, Observações. Além disso, anexos, auditoria, comentários e etiquetas são nativos.

---

# 7. Pessoa Física

Especialização de Party. Campos adicionais: Nome, CPF, RG, Nascimento, Sexo, Estado Civil, Profissão.

---

# 8. Pessoa Jurídica

Especialização. Campos: Razão Social, Nome Fantasia, CNPJ, Inscrição Estadual, Inscrição Municipal, Regime Tributário, Natureza Jurídica.

---

# 9. Papéis (Roles)

O comportamento da Party será definido pelos seus papéis. **Exemplo:** a `Empresa ABC` pode ser Fornecedor, Cliente e Transportadora tudo ao mesmo tempo. **Outro exemplo:** `João` pode ser Funcionário, Cliente e Representante Comercial simultaneamente.

---

# 10. Endereços

Endereços deixam de pertencer ao Cliente — eles pertencem à Party. Uma Party poderá possuir vários endereços: Comercial, Entrega, Cobrança, Fiscal, Correspondência. Cada Documento escolhe qual utilizar.

---

# 11. Contatos

Uma Party possui diversos contatos: Telefone, Celular, WhatsApp, E-mail, Site, Instagram. Cada contato possui finalidade, prioridade e horário preferencial.

---

# 12. Pessoas de Contato

Empresas podem possuir diversos contatos internos. **Exemplo:** a Premium Lub pode ter Comprador, Financeiro, Gerente e Diretor como contatos — todos pertencem à mesma Party.

---

# 13. Documentos

Todos os documentos legais ficam centralizados. Exemplos: Pessoa Física (CPF, RG, CNH, Passaporte); Empresa (Contrato Social, Alvará, Licenças, Certificados).

---

# 14. Relacionamentos

Parties podem possuir relacionamentos: Empresa → Funcionário; Cliente → Representante; Fornecedor → Fabricante; Empresa → Filial. Todos registrados através de relacionamentos.

---

# 15. Organização

Uma Party poderá pertencer a uma Organização. No caso da Premium Lub:

```
Grupo Premium Lub → Empresa A, Empresa B, Empresa C
```

Cada empresa possui seu próprio CNPJ. No futuro, uma empresa poderá possuir filiais (`Empresa → Filial`), sem alteração na arquitetura.

A Party Pessoa Jurídica representa a empresa sob a perspectiva de negócio — sua participação em processos (cliente, fornecedor, transportadora, operações intercompanhia). A estrutura hierárquica da organização (hierarquia, capacidades, herança de configurações) pertence ao Organizational Engine (ADR-005) e a localização física ao modelo de Places (ADR-013). As três perspectivas são conectadas por Relationships (ADR-014).

---

# 16. Papéis Dinâmicos

Papéis nunca serão fixos em código. Novos papéis poderão ser criados, como Revendedor, Franqueado, Prestador, Consultor, Auditor, Terceirizado — tudo parametrizado.

---

# 17. Permissões

Permissões pertencem ao usuário. Papéis representam participação no negócio:

```
Party → Funcionário → Usuário → Permissões
```

Não existe relação direta entre Party e permissões.

---

# 18. Histórico

Toda Party possui histórico. Exemplos: Cliente (Compras, Chamados, OS, Contratos, Financeiro); Fornecedor (Compras, Entregas, Notas, Pagamentos). Tudo centralizado.

---

# 19. Banco de Dados (Modelo Conceitual)

```
party: id, type, status, organization_id, created_at
```

Tabelas complementares: `party_person`, `party_company`, `party_role`, `party_role_assignment`, `party_address`, `party_contact`, `party_relationship`, `party_document`, `party_attachment`, `party_comment`, `party_history`.

---

# 20. Integração com os Documentos

Documentos nunca conhecem Clientes — conhecem Parties. Exemplos: Pedido → Cliente → Party; Fornecedor → Party; Transportadora → Party. A função é determinada pelo Role.

---

# 21. Integração com Transações

Transações também utilizam Parties. Exemplos: Conta a Receber → Party (Role = Cliente); Conta a Pagar → Party (Role = Fornecedor); Comissão → Party (Role = Representante).

---

# 22. Benefícios

- **Cadastro único** — cada Pessoa ou Empresa é cadastrada apenas uma vez.
- **Eliminação de duplicidade** — um mesmo CNPJ pode assumir diversos papéis.
- **Escalabilidade** — novos papéis não exigem alterações estruturais.
- **Auditoria** — histórico completo em um único local.
- **APIs padronizadas** — todas as integrações utilizam Party.
- **IA** — a Inteligência Artificial compreenderá qualquer participante do negócio utilizando um único modelo.

---

# 23. Exemplo Completo

Uma oficina parceira compra produtos da Premium Lub. Inicialmente é cadastrada como Party com papel **Fornecedor**. Depois passa a comprar mercadorias e recebe o papel **Cliente**. Posteriormente torna-se um ponto autorizado e recebe o papel **Prestador de Serviço**. Mais tarde passa a receber comissões por indicação e recebe o papel **Parceiro Comercial**.

Tudo isso ocorre sem criar novos cadastros — existe apenas uma Party.

---

# 24. Arquitetura Geral

```
Resource
  → Party
      ├── Pessoa Física
      └── Pessoa Jurídica
          → Roles
              ├── Cliente
              ├── Funcionário
              ├── Fornecedor
              └── Parceiro
```

---

# 25. Consequências

A adoção do Modelo Universal de Parties elimina duplicidade de cadastros e estabelece uma linguagem única para todos os participantes do negócio.

Papéis deixam de ser entidades independentes e passam a representar apenas funções desempenhadas por uma Party dentro de determinado contexto.

Essa arquitetura facilita integrações, reduz inconsistências e prepara o ERP para crescer sem aumento de complexidade.

---

# 25. Papel como Fonte da Verdade

Este modelo é **fonte da verdade** para:

- Identidade única de pessoas e organizações (Party)
- Papéis (Roles) desempenhados por cada Party
- Capacidades (Capabilities) e endereços
- Relacionamentos entre Parties (básicos)

**Não é fonte da verdade para:**

- Atributos detalhados de produtos/serviços (ver ADR-015)
- Relacionamentos complexos entre recursos (ver ADR-014)
- Transações envolvendo parties (ver ADR-010)
- Documentos de negócio (ver ADR-008)

Consultas operacionais de alta frequência devem usar **projeções** (ver ADR-020).

---

# 26. Specs Relacionados

| Spec | Descrição |
|------|-----------|
| `Specs/models/parties.md` | Guia operacional do Party Model |
| `Specs/domains/organization.md` | Domínio de Organização |
| `Specs/domains/commercial.md` | Domínio Comercial |
| `Specs/domains/financial.md` | Domínio Financeiro |

---

# Conclusão

O Modelo Universal de Pessoas e Organizações estabelece uma base única para representar todos os participantes do ecossistema do ERP.

Ao separar a identidade (**Party**) dos papéis (**Roles**), o sistema ganha flexibilidade para atender diferentes cenários de negócio sem duplicar informações.

Essa decisão permite que uma mesma pessoa ou empresa desempenhe múltiplas funções ao longo do tempo, mantendo um cadastro único, histórico consolidado, integrações simplificadas e uma arquitetura preparada para evolução contínua.
