# ADR-017 — Modelo Universal de Identity (Universal Identity Model)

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
> - ADR-016 — Modelo Universal de Lifecycle — Complementa
> - Architecture Blueprint — Complementa

---

# 1. Objetivo

Este ADR define o **Modelo Universal de Identity**, responsável por fornecer uma identidade única, consistente e rastreável para qualquer elemento da plataforma.

Identity é a base comum compartilhada por Resources, Documents, Transactions, Events e demais entidades da arquitetura.

O objetivo é eliminar duplicação de conceitos como id, uuid, auditoria, versionamento, soft delete, ownership e metadados, centralizando essas responsabilidades em um único modelo.

---

# 2. Motivação

Praticamente todas as entidades do ERP possuem informações semelhantes. Exemplos:

- **Produto** — ID, Data Cadastro, Usuário Cadastro, Status, Última Alteração.
- **Cliente** — ID, Status, Organização, Auditoria.
- **Pedido** — UUID, Versão, Criado em, Atualizado em.

Esses campos aparecem repetidamente em dezenas de tabelas. Identity elimina essa repetição.

---

# 3. Decisão Arquitetural

Toda entidade persistente possuirá uma Identity:

```
Identity → Resource → Document → Transaction → Event
```

Identity não representa um objeto de negócio — ela representa a identidade arquitetural.

---

# 4. Filosofia

Identity responde à pergunta: "quem é esta entidade dentro da plataforma?" Ela não responde o que faz, onde está ou como funciona — essas responsabilidades pertencem aos demais modelos.

---

# 5. Estrutura Conceitual

```
Identity → Ownership → Version → Audit → Metadata → Lifecycle
```

---

# 6. Estrutura Base

Toda Identity possui: UUID Global, Código, Organização Proprietária, Versão, Status, Criado Em, Criado Por, Atualizado Em, Atualizado Por, Removido Em, Removido Por.

---

# 7. UUID Global

Toda entidade recebe um UUID permanente (ex.: `3f39a2d7-2d74-48d2-a78d-0d9d7ef8e9d5`). Esse identificador nunca muda, mesmo que código, organização ou nome sejam alterados.

---

# 8. Código de Negócio

Além do UUID, uma entidade poderá possuir um código legível, como `CLI-00001234`, `PROD-000567` ou `PED-2027-000198`. O código pode ser configurável — o UUID nunca.

---

# 9. Ownership

Toda entidade pertence a uma organização (`Grupo → Empresa → Filial`). Isso garante isolamento entre empresas.

---

# 10. Versionamento

Toda alteração incrementa a versão (`v1 → v2 → v3`). Isso facilita sincronização, auditoria e integração.

---

# 11. Auditoria

Toda alteração registra: usuário, data, operação, origem, motivo. Nada é perdido.

---

# 12. Soft Delete

Nenhuma entidade é removida fisicamente. Ela apenas recebe `deleted_at` e `deleted_by`. Isso preserva histórico e integridade referencial.

---

# 13. Metadados

Cada entidade pode armazenar informações adicionais em JSON, utilizado para integrações, importações, sincronizações e IA.

---

# 14. Origem

Identity registra a origem da entidade: Sistema, API, Importação, Marketplace, E-commerce, WhatsApp, Aplicativo, Integração Externa.

---

# 15. Tags

Uma entidade pode possuir tags. Exemplos: Cliente (`VIP`, `Agronegócio`, `Inadimplente`); Produto (`Promoção`, `Alto Giro`, `Importado`). As tags complementam o modelo de Attributes.

---

# 16. Banco de Dados (Modelo Conceitual)

```
identity: uuid, organization_id, business_code, status, version,
          created_at, created_by, updated_at, updated_by, deleted_at, deleted_by
```

Tabelas complementares: `identity_metadata`, `identity_tag`, `identity_audit`.

---

# 17. Integração com Resources

`Identity → Party`, `Identity → Asset`, `Identity → Place`. Todos compartilham a mesma infraestrutura.

---

# 18. Integração com Documents

Todo documento possui uma Identity. Isso permite auditoria, rastreamento e integrações.

---

# 19. Integração com Transactions

Cada transação também possui uma Identity. Isso garante rastreabilidade financeira, fiscal e operacional.

---

# 20. Integração com Events

Eventos também possuem identidade. Isso facilita replay de eventos e auditoria distribuída.

---

# 21. Benefícios

- **Padronização** — todas as entidades compartilham o mesmo modelo.
- **Auditoria** — toda alteração permanece rastreável.
- **Integração** — sistemas externos utilizam UUIDs estáveis.
- **Escalabilidade** — novos módulos reutilizam a infraestrutura.
- **Segurança** — ownership garante isolamento organizacional.
- **IA** — a Inteligência Artificial pode referenciar qualquer entidade por uma identidade única e permanente.

---

# 22. Arquitetura Geral

```
Identity
  ├── Resources → Relationships → Attributes → Lifecycle
  ├── Documents
  └── Transactions → Events
```

Identity torna-se a camada transversal da plataforma.

---

# 23. Relação com os demais ADRs

```
Identity → Resources → Relationships → Attributes → Lifecycle
  → Documents → Workflow → Transactions → Events
```

Todos os conceitos arquiteturais passam a compartilhar uma identidade comum.

---

# 24. Exemplo — Premium Lub

Um Pedido criado no WhatsApp:

```
UUID → Pedido → Workflow → Faturamento → Transações → Eventos
```

Durante todo o seu ciclo de vida, o UUID permanece o mesmo.

Da mesma forma, um Produto cadastrado hoje poderá existir durante décadas. Mesmo mudando código, descrição, categoria ou fornecedor, sua identidade permanecerá inalterada.

---

# 25. Papel como Fonte da Verdade

Este modelo é **fonte da verdade** para:

- Identidade única (UUID) de todas as entidades da plataforma
- Metadados de auditoria (created_at, updated_at, created_by, updated_by)
- Versionamento e histórico de alterações
- Ownership e origem dos dados

**Não é fonte da verdade para:**

- Dados específicos de domínio (ver ADRs 009-016)
- Transações (ver ADR-010)
- Documentos (ver ADR-008)
- Relacionamentos (ver ADR-014)

Consultas operacionais de alta frequência devem usar **projeções** (ver ADR-020).

---

# 26. Specs Relacionados

| Spec | Descrição |
|------|-----------|
| `Specs/platform-services/permission-security.md` | Segurança baseada em Identity |
| `Specs/platform-services/audit.md` | Auditoria de entidades |
| `Specs/platform-services/localization.md` | Localização de entidades |

---

# Conclusão

O Modelo Universal de Identity estabelece a base transversal da arquitetura do Lub System.

Ao centralizar identidade, auditoria, versionamento, ownership e metadados em um único conceito, a plataforma reduz duplicação, aumenta a consistência entre módulos e fornece uma fundação sólida para integrações, inteligência artificial, sincronização e evolução contínua.

Identity torna-se o elemento comum que conecta toda a linguagem arquitetural da plataforma, permitindo que qualquer entidade seja identificada, rastreada e auditada de maneira uniforme durante todo o seu ciclo de vida.