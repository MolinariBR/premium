# ADR-005 — Organizational Engine (Estrutura Organizacional)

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
> - ADR-004 — Business Rules Engine — Complementa
> - Architecture Blueprint — Complementa

---

# 1. Objetivo

Este documento define como o ERP representa a estrutura organizacional de qualquer empresa ou grupo empresarial.

Ao contrário da maioria dos ERPs, que possuem conceitos fixos como Empresa, Filial, Unidade ou Loja, o Lub System utilizará uma estrutura organizacional genérica baseada em uma árvore de nós (Nodes). Isso permitirá que o ERP acompanhe a evolução da empresa sem necessidade de alterações estruturais no banco de dados ou no código.

---

# 2. O Problema dos ERPs Tradicionais

Normalmente os ERPs assumem que a estrutura empresarial é fixa:

```
Empresa → Filial → Departamento
```

Esse modelo funciona apenas enquanto a empresa possui exatamente essa estrutura. Entretanto, empresas crescem. Hoje a Premium Lub possui aproximadamente:

```
Grupo Premium Lub
├── Premium Lub Imperatriz (CNPJ)
├── Premium Lub Açailândia (CNPJ)
├── Premium Lub Balsas (CNPJ)
└── Premium Lub Marabá (CNPJ)
```

Cada unidade possui seu próprio CNPJ. Amanhã o cenário pode mudar completamente:

```
Grupo Premium Lub
├── Premium Lub Comercial
│      ├── Filial Imperatriz
│      ├── Filial Açailândia
│      └── Filial Balsas
├── Premium Auto Center
│      ├── Filial Imperatriz
│      └── Filial Açailândia
└── Premium Truck
       ├── Filial Marabá
       └── Filial Palmas
```

Ou seja: hoje existem várias empresas; amanhã poderão existir empresas com filiais; depois poderão existir holdings, centros de distribuição, fábricas e escritórios administrativos. O ERP deve suportar tudo isso sem alterações estruturais.

---

# 3. Filosofia

O sistema nunca trabalhará diretamente com Empresa, Filial ou Loja — esses são apenas tipos organizacionais. O ERP trabalhará apenas com:

```
Organização → Nós Organizacionais
```

Cada nó representa uma entidade da organização.

## 3.1 Perspectivas de Representação

O nó organizacional é a fonte da verdade da estrutura empresarial: hierarquia, capacidades, herança de configurações, permissões e isolamento multiempresa.

Uma mesma empresa pode ser representada sob três perspectivas complementares, cada uma com responsabilidade própria:

| Perspectiva | Modelo | Responsabilidade |
|---|---|---|
| Estrutural | Organizational Node | Hierarquia, capacidades, herança de configurações, permissões e isolamento |
| Negócio | Party (Pessoa Jurídica) | Participação em processos: cliente, fornecedor, transportadora, operações intercompanhia |
| Espacial | Place | Localização física ou lógica: origem e destino de estoque, endereços, armazéns |

As três perspectivas são conectadas por Relationships (ADR-014). Exemplo: `Party Premium Lub Imperatriz → representada por → Nó Organizacional` e `Nó Organizacional → sediada em → Place`.

---

# 4. Organizational Engine

O Organizational Engine é responsável por toda a estrutura empresarial. Ele responde perguntas como: quem pertence a quem? Quem herda configurações? Quem possui autonomia? Quem possui CNPJ? Quem pode emitir NF? Quem possui estoque? Quem possui financeiro? Quem pertence ao grupo?

---

# 5. Estrutura Geral

```
Grupo → Empresa → Filial → Loja → Departamento → Equipe → Usuário
```

Mas essa estrutura não é fixa — ela é totalmente configurável.

---

# 6. Nós Organizacionais

Todo elemento da empresa será um nó. `Grupo Premium Lub` é um nó; `Premium Lub Imperatriz` é outro; `Departamento Financeiro` é outro; `Centro de Distribuição` também. Todos possuem exatamente a mesma estrutura.

---

# 7. Tipos de Nós

Inicialmente o sistema poderá possuir:

| Tipo | Descrição |
|---------|------------------------------|
| Grupo Empresarial | Organização principal |
| Empresa | Pessoa Jurídica |
| Filial | Unidade pertencente à empresa |
| Loja | Unidade comercial |
| Oficina | Prestação de serviços |
| Centro de Distribuição | Logística |
| Escritório | Administrativo |
| Fábrica | Produção |
| Departamento | Área interna |
| Equipe | Grupo de trabalho |

No futuro novos tipos poderão ser adicionados, sem alterar código.

---

# 8. Hierarquia

Cada nó possui apenas um pai, mas pode possuir vários filhos:

```
Grupo Premium Lub
├── Premium Lub Comercial
│       ├── Loja Imperatriz
│       ├── Loja Açailândia
│       └── Loja Balsas
├── Premium Auto Center
│       ├── Oficina Imperatriz
│       └── Oficina Açailândia
└── Premium Truck
        ├── Loja Marabá
        └── Loja Palmas
```

---

# 9. Capacidades Organizacionais

Cada nó informa quais funcionalidades estão habilitadas:

| Tipo de Nó | Venda | Compra | Ordem de Serviço | Estoque | Transferência | Produção | Financeiro | RH |
|---|---|---|---|---|---|---|---|---|
| Loja | ✔ | ✔ | ✘ | ✔ | — | — | — | — |
| Oficina | ✔ | — | ✔ | ✔ | — | ✘ | — | — |
| Centro de Distribuição | ✘ | ✔ | — | ✔ | ✔ | — | — | — |
| Escritório Administrativo | ✘ | — | — | — | — | — | ✔ | ✔ |

---

# 10. Configurações Herdadas

Todo nó pode herdar configurações. Exemplos:

- Grupo define **Plano de Contas** → todas as empresas herdam.
- Empresa define **Série Fiscal** → todas as filiais herdam.
- Filial define **Tabela de Preços** → todas as lojas herdam.
- Departamento define **Permissões** → toda equipe herda.

Sempre será possível sobrescrever.

---

# 11. Configurações Próprias

Cada nó poderá possuir configurações específicas:

- **Dados Fiscais** — CNPJ, IE, IM, Regime Tributário.
- **Financeiro** — Contas Bancárias, PIX, Carteiras.
- **Estoque** — Armazéns, Localizações.
- **CRM** — Equipe Comercial.

---

# 12. Relacionamento com Domain Engines e Platform Services

Todos os Domain Engines e Platform Services consultam o Organizational Engine quando precisam de contexto organizacional. Exemplos:

- Tax/Fiscal Domain Engine pergunta: "quem emitirá esta NF?" → Organizational Engine responde: `Empresa X`.
- Financial Domain Engine pergunta: "qual conta bancária utilizar?"
- Stock Domain Engine pergunta: "qual estoque pertence a esta loja?"
- Commercial Domain Engine pergunta: "qual tabela de preços esta unidade utiliza?"

---

# 13. Relacionamento com Workflow

O Workflow sempre executa dentro de um Nó Organizacional. Exemplos:

- Venda → Loja Imperatriz
- Transferência → Centro de Distribuição
- Ordem de Serviço → Oficina Açailândia

---

# 14. Relacionamento com Business Rules

As regras poderão considerar o contexto organizacional. Exemplos:

```
SE Tipo do Nó = Centro de Distribuição ENTÃO Bloquear Venda
SE Tipo = Oficina ENTÃO Permitir Ordem de Serviço
SE Empresa = Premium Truck ENTÃO Tabela de preços específica
```

---

# 15. Permissões

As permissões também seguem a árvore organizacional:

```
Grupo → Empresa → Filial → Departamento → Equipe → Usuário
```

Um gerente da Empresa A não possui acesso automático à Empresa B. Mas um diretor do Grupo poderá acessar todas.

---

# 16. Banco de Dados (Modelo Conceitual)

```
Organization: id, nome, tipo, parent_id
```

Todo o restante referencia apenas `organization_id`. Exemplos: `pedido.organization_id`, `nota_fiscal.organization_id`, `usuario.organization_id`, `estoque.organization_id`. Tudo utiliza a mesma referência.

---

# 17. Benefícios

- **Escalabilidade** — novas empresas, filiais, marcas e departamentos, sem nenhuma alteração estrutural.
- **Flexibilidade** — uma empresa pode nascer já como filial ou como empresa independente.
- **Reutilização** — toda a árvore utiliza a mesma estrutura.
- **Herança** — configurações podem ser compartilhadas.
- **Isolamento** — cada organização mantém seus próprios dados.
- **Governança** — toda a estrutura empresarial fica centralizada.

---

# 18. Exemplo Real da Premium Lub

**Hoje:**

```
Grupo Premium Lub
├── Premium Lub Imperatriz
├── Premium Lub Açailândia
├── Premium Lub Balsas
└── Premium Lub Marabá
```

Cada unidade possui seu próprio CNPJ.

**No futuro:**

```
Grupo Premium Lub
├── Premium Lub Comercial
│       ├── Filial Imperatriz
│       ├── Filial Açailândia
│       └── Filial Balsas
├── Premium Auto Center
│       ├── Oficina Imperatriz
│       └── Oficina Açailândia
└── Premium Truck
        ├── Loja Marabá
        └── Loja Palmas
```

O ERP continuará funcionando exatamente da mesma maneira.

---

# 19. Arquitetura Geral

```
Organizational Engine
  → Workflow Engine
  → Business Rules Engine
  → Event Bus
  → Platform Services / Domain Engines
  → Banco de Dados
```

---

# 20. Evoluções Futuras

O Organizational Engine permitirá adicionar futuramente: Holdings, Franquias, Empresas Coligadas, Cooperativas, Distribuidores, Representantes, Parceiros Comerciais, Centros Logísticos, Fábricas e Escritórios Internacionais — sem qualquer alteração na arquitetura principal.

---

# 21. Princípios de Integração

| Engine | Como o Organizational Engine o utiliza |
|---|---|
| Workflow (ADR-003) | Define responsáveis por etapas baseado na estrutura organizacional |
| Business Rules (ADR-004) | Fornece contexto hierárquico para avaliação de regras |
| Approval (ADR-018) | Determina cadeia de aprovadores e delegação de autoridade |
| Configuration (ADR-021) | Fornece escopo organizacional para resolução de configurações |
| Communication (ADR-019) | Determina canais e destinatários por estrutura organizacional |
| Lifecycle (ADR-016) | Define estágios de lifecycle por tipo de nó organizacional |
| Event Bus (ADR-003) | Publica eventos de mudança estrutural |

---

# 22. Specs Relacionados

| Spec | Descrição |
|------|-----------|
| `Specs/domains/organization.md` | Domínio de Organização |
| `Specs/platform-services/localization.md` | Localização por estrutura organizacional |
| `Specs/platform-services/permission-security.md` | Permissões por hierarquia |

---

# Conclusão

O Organizational Engine substitui o conceito tradicional de "Empresa" por uma estrutura organizacional genérica, baseada em nós hierárquicos.

Essa decisão permite que o ERP acompanhe a evolução da Premium Lub sem depender de estruturas fixas. Empresas, filiais, lojas, oficinas, centros de distribuição e futuros modelos organizacionais passam a ser apenas diferentes tipos de nós dentro de uma única árvore organizacional.

Essa abordagem estabelece uma base sólida para permissões, workflows, Domain Engines, Platform Services, integrações e regras de negócio, tornando o sistema preparado para crescer junto com o grupo empresarial por muitos anos.
