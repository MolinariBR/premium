# ADR-013 — Modelo Universal de Places (Universal Place Model)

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
> - Architecture Blueprint — Complementa

---

# 1. Objetivo

Este ADR define o **Modelo Universal de Places**. Um **Place** representa qualquer local físico ou lógico utilizado pelo ERP.

Assim como Party representa pessoas e organizações, e Asset representa itens administrados, Place representa onde esses elementos existem, são armazenados, utilizados ou executam atividades.

---

# 2. Motivação

ERPs normalmente possuem dezenas de tabelas semelhantes: Empresa, Filial, Loja, Oficina, Centro de Distribuição, Armazém, Almoxarifado, Depósito, Rua, Prateleira, Box, Endereço, Sala. Todas representam lugares.

Entretanto cada módulo cria sua própria estrutura. O resultado é duplicação de código.

---

# 3. Decisão Arquitetural

Todo local será um Resource especializado:

```
Resource → Place
```

---

# 4. Filosofia

Place representa **onde** algo acontece. Ele nunca representa pessoas, produtos, documentos ou transações — apenas localização.

---

# 5. Estrutura Base

Todo Place possui: ID, Código, Nome, Tipo, Status, Organização, Descrição. Além disso, auditoria, anexos, comentários, relacionamentos e atributos são nativos.

---

# 6. Tipos de Places

- **Organizacionais** — Grupo Empresarial, Empresa, Filial, Unidade.
- **Operacionais** — Loja, Oficina, Centro de Distribuição, Almoxarifado.
- **Estoque** — Armazém, Corredor, Rua, Prateleira, Coluna, Nível, Box, Posição.
- **Administrativos** — Sala, Departamento, Escritório.
- **Externos** — Endereço de Cliente, Endereço de Entrega, Obra, Cliente, Fornecedor.
- **Logísticos** — Porto, Aeroporto, Transportadora, Ponto de Coleta.

Places organizacionais representam a empresa sob a perspectiva espacial — onde algo existe ou acontece. A fonte da verdade da estrutura organizacional (hierarquia, capacidades, herança de configurações) é o Organizational Engine (ADR-005); a empresa como participante de negócio é representada como Party (ADR-011). As três perspectivas são conectadas por Relationships (ADR-014).

---

# 7. Hierarquia

Places podem possuir filhos, sem limite de profundidade:

```
Grupo → Empresa → Filial → CD → Armazém → Rua → Prateleira → Posição
```

---

# 8. Endereçamento Inteligente

O sistema nunca grava apenas um texto. Exemplo de caminho navegável:

```
Empresa A → CD Norte → Armazém Principal → Rua A → Prateleira 05 → Nível 03 → Posição 12
```

---

# 9. Relacionamentos

Places podem possuir relações: Empresa → Oficina; Oficina → Elevador; CD → Armazém.

---

# 10. Integração com Assets

Assets existem em Places. Exemplos: Produto → Armazém; Equipamento → Oficina; Computador → Sala Financeira.

---

# 11. Integração com Parties

Parties também ocupam Places. Exemplos: Funcionário → Departamento; Cliente → Endereço.

---

# 12. Integração com Documentos

Um Documento referencia Places. Exemplos:

- **Pedido** — Origem: Loja; Destino: Cliente.
- **OS** — Execução: Oficina.
- **Transferência** — Origem: CD Norte; Destino: Filial Sul.

---

# 13. Integração com Transações

Toda movimentação possui origem e destino. Exemplos: Produto (Armazém A → Armazém B); Financeiro (Conta → Empresa); Patrimônio (Equipamento → Nova Oficina).

---

# 14. Banco de Dados

```
place: id, code, name, type, organization, status
```

Tabelas complementares: `place_relationship`, `place_attribute`, `place_attachment`, `place_history`, `place_comment`.

---

# 15. Benefícios

- Hierarquia ilimitada.
- Cadastro único.
- Reutilização entre módulos.
- APIs padronizadas.
- Auditoria centralizada.
- Integração simplificada.
- Preparado para múltiplas empresas e filiais.

---

# 16. Exemplo — Premium Lub

```
Grupo Premium Lub → Premium Lub Imperatriz → Centro de Distribuição
  → Armazém Principal → Rua B → Prateleira 03 → Posição 12
```

Outro exemplo:

```
Grupo Premium Lub → Premium Lub Açailândia → Oficina → Elevador 02
```

Tudo utilizando exatamente a mesma estrutura.

---

# 17. Arquitetura Geral

```
Resource
  ├── Party
  ├── Asset
  └── Place
       ├── Organização → Hierarquia
       └── Localização Física
```

---

# 18. Conclusão

O Modelo Universal de Places estabelece uma representação única para todos os locais utilizados pelo ERP.

Ao tratar empresas, filiais, oficinas, centros de distribuição, armazéns, prateleiras e endereços como especializações de um mesmo conceito, o sistema elimina duplicações, simplifica integrações e cria uma estrutura hierárquica capaz de suportar desde pequenas empresas até grupos empresariais com centenas de unidades.

Places tornam-se o elo espacial entre Parties, Assets, Documents e Transactions, completando a base conceitual dos Resources dentro da arquitetura do Lub System.

---

# 19. Papel como Fonte da Verdade

Este modelo é **fonte da verdade** para:

- Identidade e hierarquia de todos os locais (empresas, filiais, armazéns, prateleiras)
- Endereços físicos e virtuais
- Capacidade e características de locais
- Relacionamentos espaciais entre Places

**Não é fonte da verdade para:**

- Transações que ocorrem em locais (ver ADR-010)
- Documentos associados a locais (ver ADR-008)
- Assets localizados em Places (ver ADR-012)
- Parties vinculadas a Places (ver ADR-011)

Consultas operacionais de alta frequência devem usar **projeções** (ver ADR-020).

---

# 20. Specs Relacionados

| Spec | Descrição |
|------|-----------|
| `Specs/models/places.md` | Guia operacional do Place Model |
| `Specs/domains/organization.md` | Domínio de Organização |
| `Specs/domains/inventory.md` | Domínio de Estoque |

---