# ADR-014 — Modelo Universal de Relacionamentos (Universal Relationship Model)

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
> - ADR-010 — Modelo Universal de Transações — Complementa
> - ADR-011 — Modelo Universal de Parties — Complementa
> - ADR-012 — Modelo Universal de Assets — Complementa
> - ADR-013 — Modelo Universal de Places — Complementa
> - Architecture Blueprint — Complementa

---

# 1. Objetivo

Este ADR define o **Modelo Universal de Relacionamentos**, responsável por estabelecer como qualquer Resource do ERP pode se relacionar com qualquer outro Resource.

Ao invés de criar dezenas de tabelas específicas como `cliente_produto`, `produto_fornecedor`, `funcionario_departamento`, `equipamento_oficina`, `empresa_filial` e `produto_compatibilidade`, o ERP passa a possuir **um único mecanismo universal de relacionamento**.

---

# 2. Motivação

Todo ERP possui milhares de relações. Por exemplo: um Cliente possui um Vendedor; um Produto possui vários Fornecedores; uma Oficina possui Equipamentos; um Funcionário pertence a um Departamento; uma Empresa possui Filiais; um Produto é compatível com outro Produto.

Tradicionalmente cada relação gera uma tabela diferente. Isso aumenta drasticamente a complexidade do banco de dados.

---

# 3. Decisão Arquitetural

Todo relacionamento será representado por uma entidade universal denominada **Relationship**:

```
Resource → Relationship → Resource
```

A arquitetura deixa de depender de tabelas específicas.

---

# 4. Filosofia

Resources representam entidades. Relationships representam vínculos entre entidades. Documentos utilizam Resources. Transações alteram Resources. Relationships conectam Resources.

---

# 5. Estrutura Geral

```
Resource A → Relationship → Resource B
```

Todo relacionamento possui direção. Exemplo: `Cliente → é atendido por → Vendedor`.

---

# 6. Estrutura Base

Todo relacionamento possui: ID, Tipo, Origem, Destino, Status, Data Inicial, Data Final, Organização, Descrição. Além disso, observações, anexos, auditoria, atributos e versionamento são nativos.

---

# 7. Tipos de Relacionamentos

Os tipos serão parametrizados. Exemplos:

- **Comerciais** — Compra de, Vende para, Representa, Indica, Distribui.
- **Organizacionais** — Pertence a, Gerencia, Subordinado a, Filial de.
- **Logísticos** — Armazena em, Localizado em, Transportado por.
- **Patrimoniais** — Instalado em, Responsável por, Mantido por.
- **Técnicos** — Compatível com, Substitui, Requer, Utiliza.
- **Financeiros** — Cobra de, Paga para, Banco Principal.

---

# 8. Cardinalidade

O modelo suporta `1 → 1`, `1 → N` e `N → N`, sem necessidade de tabelas adicionais.

---

# 9. Hierarquia

Relacionamentos podem formar árvores:

```
Grupo → Empresa → Filial → Departamento → Equipe
```

Toda a hierarquia utiliza o mesmo mecanismo.

---

# 10. Relacionamentos entre Parties

Exemplos: Cliente → Representado por → Representante Comercial; Funcionário → Gerenciado por → Supervisor; Fornecedor → Pertence ao Grupo → Empresa.

---

# 11. Relacionamentos entre Assets

Exemplos: Óleo → Compatível com → Motor Diesel; Filtro → Substitui → Filtro Antigo; Kit Revisão → Contém → Filtro.

---

# 12. Relacionamentos entre Places

Exemplos: Empresa → Possui → Centro de Distribuição; CD → Possui → Armazém; Armazém → Possui → Prateleira.

---

# 13. Relacionamentos Mistos

O modelo também suporta relacionamentos entre diferentes tipos de Resources:

- **Party → Asset** — Fornecedor → Fornece → Produto.
- **Asset → Place** — Produto → Armazenado em → Armazém.
- **Party → Place** — Funcionário → Trabalha em → Oficina.
- **Place → Asset** — Oficina → Possui → Elevador.

---

# 14. Temporalidade

Relacionamentos possuem validade (Início/Fim). **Exemplo:** um Representante Comercial vale de 01/01/2027 a 31/12/2027. Após isso, outro representante poderá assumir, sem apagar histórico.

---

# 15. Versionamento

Alterações não removem relacionamentos — uma nova versão é criada. Isso preserva histórico completo.

---

# 16. Auditoria

Toda alteração registra: usuário, data, motivo, alterações realizadas.

---

# 17. Banco de Dados (Modelo Conceitual)

```
relationship: id, relationship_type, source_resource_id, target_resource_id,
              organization_id, status, start_date, end_date, created_at
```

Tabelas complementares: `relationship_type`, `relationship_attribute`, `relationship_attachment`, `relationship_comment`, `relationship_history`.

---

# 18. Consultas

Exemplos de perguntas respondidas via Relationship:

- "Quais produtos este fornecedor fornece?" → Relationship → Assets.
- "Quais clientes pertencem a este representante?" → Relationship → Parties.
- "Quais equipamentos existem nesta oficina?" → Relationship → Assets.
- "Quais filiais pertencem à empresa?" → Relationship → Places.

---

# 19. Benefícios

- **Modelo único** — todos os vínculos utilizam a mesma arquitetura.
- **Escalabilidade** — novos relacionamentos não exigem novas tabelas.
- **Reutilização** — os módulos reutilizam a mesma infraestrutura.
- **Histórico** — todas as relações permanecem auditáveis.
- **Flexibilidade** — relacionamentos podem ser criados por configuração.
- **IA** — a Inteligência Artificial consegue navegar por toda a rede de conexões entre os Resources.

---

# 20. Exemplo — Premium Lub

Imagine um cliente atacadista:

```
Cliente → Atendido por → Vendedor Externo
  → Compra → Óleo Lubrificante
  → (Produto) Fornecido por → Fornecedor X
  → (Produto) Armazenado em → CD Imperatriz
  → (CD) Pertence à → Premium Lub Imperatriz
```

Toda essa cadeia utiliza exatamente o mesmo mecanismo de relacionamento.

---

# 21. Arquitetura Geral

```
Resource
  ├── Party
  ├── Asset
  └── Place
       ↓
  Relationship Engine
       ↓
  Qualquer Resource pode relacionar-se com qualquer outro Resource
```

---

# 22. Relação com os demais ADRs

```
Resources → Relationships → Documents → Transactions → Events
```

Os **Relationships** não executam processos. Eles apenas definem como os Resources se conectam. Essa separação permite que os Motores consultem essas relações sem depender de estruturas específicas de cada módulo.

---

# 23. Conclusão

O Modelo Universal de Relacionamentos estabelece uma camada única para representar todas as conexões existentes entre os elementos do ERP.

Ao substituir dezenas de tabelas especializadas por um mecanismo genérico, a arquitetura ganha simplicidade, reutilização, flexibilidade e capacidade de evolução.

Essa decisão transforma o ERP em um sistema orientado por um **grafo de Resources**, onde Parties, Assets e Places deixam de ser entidades isoladas e passam a formar uma rede de conhecimento sobre a operação da empresa.

Essa abordagem reduz significativamente a complexidade estrutural, facilita integrações, potencializa consultas analíticas e cria uma base ideal para mecanismos de IA, recomendação e automação de processos.

---

# 24. Papel como Fonte da Verdade

Este modelo é **fonte da verdade** para:

- Definição e instâncias de todos os tipos de relacionamentos entre Resources
- Regras e validações de relacionamentos
- Histórico de criação e remoção de vínculos

**Não é fonte da verdade para:**

- Identidade de Resources individuais (ver ADR-009, ADR-011, ADR-012, ADR-013)
- Transações envolvendo relacionamentos (ver ADR-010)
- Documentos que originam relacionamentos (ver ADR-008)
- Atributos específicos de Resources (ver ADR-015)

Consultas operacionais de alta frequência devem usar **projeções** (ver ADR-020).

---

# 25. Specs Relacionados

| Spec | Descrição |
|------|-----------|
| `Specs/models/relationships.md` | Guia operacional do Relationship Model |
| `Specs/domains/organization.md` | Domínio de Organização |
| `Specs/domains/product-catalog.md` | Domínio de Catálogo de Produtos |

---