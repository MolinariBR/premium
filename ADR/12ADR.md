# ADR-012 — Modelo Universal de Assets e Catálogo (Universal Assets & Catalog Model)

> **Projeto:** Premium Lub ERP
> **Versão:** 1.0
> **Status:** Aceito
> **Tipo:** Arquitetura Fundamental
> **Relacionamentos:**
> - ADR-001 — Arquitetura Orientada a Processos de Negócio
> - ADR-002 — Arquitetura dos Motores
> - ADR-003 — Workflow Engine e Event Bus
> - ADR-004 — Business Rules Engine
> - ADR-005 — Organizational Engine
> - ADR-006 — ERP Core
> - ADR-007 — Arquitetura por Domínios
> - ADR-008 — Modelo Universal de Documentos
> - ADR-009 — Modelo Universal de Recursos
> - ADR-010 — Modelo Universal de Transações
> - ADR-011 — Modelo Universal de Pessoas e Organizações

---

# 1. Objetivo

Este ADR define o **Modelo Universal de Assets e Catálogo**, responsável por representar tudo aquilo que a empresa vende, compra, utiliza, produz, instala, controla ou administra.

Ao invés de possuir dezenas de entidades independentes como Produto, Serviço, Matéria-prima, Equipamento, Ferramenta, Veículo, Kit, Brinde, Combo e Patrimônio, todos passam a fazer parte de um único modelo: **Asset**.

---

# 2. Motivação

Nos ERPs tradicionais normalmente encontramos estruturas separadas para Produtos, Serviços, Equipamentos, Patrimônio, Ferramentas e Veículos — embora todos compartilhem características semelhantes: código, nome, unidade, custos, imagens, documentos, histórico, anexos, relacionamentos.

Essa duplicação aumenta significativamente a complexidade do ERP.

---

# 3. Decisão Arquitetural

Todo item administrado pelo ERP será um Asset:

```
Resource → Asset
```

Posteriormente cada Asset recebe um ou mais papéis: Produto, Serviço, Equipamento, Ferramenta, Veículo, Matéria-Prima, Kit, Patrimônio.

---

# 4. Filosofia

O ERP não cadastra produtos. O ERP cadastra Assets. Depois define como eles participam do negócio.

---

# 5. Estrutura Geral

```
Resource → Asset → Asset Type → Roles → Especializações
```

---

# 6. Estrutura Base

Todo Asset possui: ID, Código, Nome, Descrição, Tipo, Status, Categoria, Marca, Modelo, Organização, Data de Cadastro, Observações. Além disso, anexos, comentários, auditoria, etiquetas e relacionamentos são nativos.

---

# 7. Papéis (Roles)

Um mesmo Asset poderá possuir vários papéis. Exemplos:

- Um **óleo lubrificante** — Produto, Estoque, Venda, Compra, Consignação.
- Uma **empilhadeira** — Equipamento, Patrimônio, Manutenção, Centro de Custo.
- Um **serviço de troca de óleo** — Serviço, Venda, OS, Garantia.

---

# 8. Tipos de Assets

- **Comercial** — Produto, Serviço, Combo, Kit, Brinde.
- **Produção** — Matéria-Prima, Produto Semiacabado, Produto Acabado.
- **Patrimonial** — Equipamento, Ferramenta, Máquina, Veículo, Computador, Mobiliário.
- **Operacional** — Uniforme, EPI, Consumível, Material de Limpeza.
- **Digital** — Licença, Software, Assinatura, API.

---

# 9. Catálogo

O Catálogo representa apenas a forma como os Assets são organizados para consulta. Exemplos: `Lubrificantes → Óleo de Motor → 5W30`; `Filtros → Filtro de Óleo`; `Serviços → Troca de Óleo`. O Catálogo não representa estoque.

---

# 10. Estoque

Um Asset pode ou não possuir estoque: Produto (sim), Serviço (não), Software (não), Equipamento (sim), Ferramenta (sim).

---

# 11. Precificação

O preço não pertence ao Asset — pertence às políticas comerciais:

```
Asset → Tabela de Preços → Promoções → Campanhas
```

Isso permite um mesmo Asset possuir diversos preços.

---

# 12. Custos

Custos também não pertencem ao Asset. Eles são calculados pelas Transações:

```
Compra → Transações → Custo Médio
```

---

# 13. Localização

Um Asset poderá existir em vários locais:

```
Empresa A → Armazém → Rua → Prateleira → Posição
```

A localização é dinâmica.

---

# 14. Serviços

Serviços são Assets. Exemplo: `Troca de Óleo → Serviço`. Durante uma Ordem de Serviço, `Serviço + Produtos → Documento → OS`. Isso permite vender somente serviço, somente produto, ou serviço + produto, sem arquiteturas diferentes.

---

# 15. Kits

Kits também são Assets. Exemplo: `Kit Revisão → Filtro, Óleo, Aditivo`. O Kit não duplica produtos — ele apenas referencia outros Assets.

---

# 16. Combos

Combos são composições comerciais. Exemplo: `Troca de Óleo + Filtro + Lavagem`. Tudo continua sendo Assets.

---

# 17. Patrimônio

Equipamentos também são Assets. Exemplo: `Elevador Automotivo → Patrimônio → Manutenção → Depreciação`.

---

# 18. Veículos

Veículos da empresa — Caminhão, Moto, Carro, Empilhadeira — também são Assets.

---

# 19. Relacionamentos

Assets podem possuir relações: Produto → Fornecedor; Produto → Produtos Compatíveis; Equipamento → Peças; Serviço → Produtos Necessários.

---

# 20. Banco de Dados (Modelo Conceitual)

```
asset: id, code, name, asset_type, status, organization_id
```

Tabelas complementares: `asset_role`, `asset_role_assignment`, `asset_category`, `asset_relationship`, `asset_attachment`, `asset_comment`, `asset_history`, `asset_attribute`.

Cada especialização poderá possuir tabelas próprias: `product_asset`, `service_asset`, `equipment_asset`, `vehicle_asset`, `tool_asset`, `software_asset`.

---

# 21. Integração com Documentos

Documentos apenas utilizam Assets. Exemplo: um Pedido referencia Óleo, Filtro e Troca de Óleo — tudo referenciado como Assets.

---

# 22. Integração com Transações

As Transações alteram os Assets. Exemplos: Entrada Estoque → Asset; Saída Estoque → Asset; Depreciação → Asset; Manutenção → Asset.

---

# 23. Benefícios

- **Cadastro único** — produtos, serviços e patrimônio compartilham a mesma infraestrutura.
- **Reutilização** — o mesmo Asset pode participar de diversos processos.
- **Flexibilidade** — novos tipos de Assets podem ser adicionados sem alterar a arquitetura.
- **IA** — a Inteligência Artificial compreende qualquer item utilizando um único modelo.
- **APIs** — integrações utilizam sempre a mesma estrutura.
- **Escalabilidade** — a expansão do ERP ocorre por configuração e não por duplicação de modelos.

---

# 24. Exemplo Completo

Cliente solicita uma troca de óleo. O Documento (`Pedido`) referencia os Assets: Óleo 5W30, Filtro e Serviço Troca de Óleo.

Posteriormente é criada uma Ordem de Serviço — os mesmos Assets continuam sendo utilizados. Após a execução, as Transações atualizam Estoque → Custos → Financeiro → Comissão.

Observe: os Assets nunca executam lógica. Eles apenas representam os elementos utilizados pelo negócio.

---

# 25. Arquitetura Geral

```
Resource
  → Asset
      ├── Produto → Kit
      ├── Serviço → Combo
      └── Equipamento → Patrimônio
                            ↓
                        Catálogo
```

---

# 26. Consequências

A adoção do Modelo Universal de Assets elimina a necessidade de múltiplos modelos independentes para produtos, serviços e patrimônio.

Toda a empresa passa a trabalhar sobre um único conceito, reduzindo duplicidade, simplificando integrações e permitindo reutilização de funcionalidades como auditoria, anexos, versionamento, histórico, IA e APIs.

Além disso, a separação entre **Asset**, **Documento** e **Transação** torna a arquitetura mais desacoplada e preparada para futuras evoluções.

---

# Conclusão

O Modelo Universal de Assets e Catálogo estabelece uma base única para todos os itens administrados pelo ERP.

Assets representam os elementos permanentes utilizados pela organização. Documentos representam a intenção do negócio. Transações representam as alterações realizadas sobre esses Assets.

Essa separação permite que produtos, serviços, patrimônio, ferramentas, veículos e qualquer outro item compartilhem a mesma infraestrutura, garantindo simplicidade, escalabilidade e consistência arquitetural para todo o ecossistema do Premium Lub ERP.