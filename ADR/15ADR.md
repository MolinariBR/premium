# ADR-015 — Modelo Universal de Attributes (Universal Attribute Model)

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
> - Architecture Blueprint — Complementa

---

# 1. Objetivo

Este ADR define o **Modelo Universal de Attributes**, responsável por representar propriedades configuráveis de qualquer Resource da plataforma.

Ao invés de criar centenas de colunas específicas em tabelas diferentes, o ERP passa a utilizar um mecanismo único para armazenar atributos de Parties, Assets, Places e futuros tipos de Resources.

---

# 2. Motivação

Um ERP cresce continuamente. Novos clientes solicitam novos campos. Exemplos:

- **Produto** — SAE, API, ACEA, Viscosidade, Cor, Peso.
- **Veículo** — Ano, Chassi, Motor, Potência.
- **Cliente** — Limite de Crédito, Segmento, Canal Preferencial.
- **Fornecedor** — Certificações, Prazo Médio, Avaliação.

Em um ERP tradicional, cada necessidade gera novas colunas, migrações e alterações de código.

---

# 3. Decisão Arquitetural

Todo dado variável será representado por um **Attribute**:

```
Resource → Attributes
```

O núcleo do Resource permanece pequeno e estável. As características específicas são configuradas através de atributos.

---

# 4. Filosofia

Resources representam identidade. Attributes representam características. Um Resource existe sem atributos — os atributos apenas descrevem esse Resource.

---

# 5. Estrutura Conceitual

```
Resource → Attribute Definition → Attribute Value
```

A definição informa como o atributo funciona. O valor representa a informação armazenada.

---

# 6. Estrutura Base

**Toda definição de atributo possui:** ID, Nome, Código, Tipo, Categoria, Descrição, Obrigatório, Permite Múltiplos Valores, Valor Padrão, Status.

**Todo valor possui:** Resource, Attribute, Valor, Data, Usuário, Origem.

---

# 7. Tipos de Dados

O modelo suporta: Texto, Texto Longo, Número, Decimal, Booleano, Data, Hora, Data e Hora, Moeda, Percentual, Arquivo, Imagem, JSON, UUID.

Além disso: Lista, Lista Múltipla, Resource, Party, Asset, Place — ou seja, um atributo pode referenciar outro Resource.

---

# 8. Escopo

Os atributos podem existir em diferentes níveis:

- **Global** — disponível para todo o sistema.
- **Organização** — disponível apenas para uma empresa.
- **Domínio** — disponível apenas para um módulo.
- **Tipo** — disponível apenas para um tipo de Resource (ex.: `Asset → Produto`).

---

# 9. Validações

Cada atributo pode possuir validações: Obrigatório, Valor mínimo, Valor máximo, Expressão Regular, Lista de Valores, Fórmula, Dependência de outro atributo.

---

# 10. Atributos Calculados

Um atributo poderá ser calculado automaticamente. Exemplos:

```
Margem = Preço - Custo
Idade do Veículo = Hoje - Ano Fabricação
```

---

# 11. Versionamento

Alterações de atributos nunca removem histórico. Cada mudança gera uma nova versão.

---

# 12. Auditoria

Todo atributo registra: quem alterou, quando alterou, valor anterior, valor novo, motivo.

---

# 13. Internacionalização

Os atributos suportam múltiplos idiomas. Exemplo: `Viscosidade → Viscosity → Viscosidad`.

---

# 14. Banco de Dados (Modelo Conceitual)

Tabelas: `attribute_definition`, `attribute_group`, `attribute_value`, `attribute_validation`, `attribute_option`, `attribute_history`.

---

# 15. Exemplo

Asset: `Óleo Mobil 5W30`. Atributos: SAE = 5W30; API = SN; ACEA = C3; Volume = 1 Litro; Peso = 950 g.

Nenhum desses campos precisa existir fisicamente na tabela `asset`.

---

# 16. Benefícios

- Redução de migrações.
- Menor acoplamento.
- Customização por configuração.
- Histórico completo.
- APIs padronizadas.
- IA compreende novos atributos automaticamente.
- Evolução sem alteração estrutural.

---

# 17. Integração com IA

Como todos os atributos seguem o mesmo modelo, a IA pode interpretar qualquer informação nova sem necessidade de treinamento específico para cada módulo. Por exemplo: "Quais produtos possuem atributo SAE igual a 5W30?" ou "Quais clientes possuem Segmento = Agronegócio?" — a IA utiliza a mesma estrutura para navegar e responder.

---

# 18. Relação com os demais ADRs

```
Identity → Resource → Relationship → Attribute → Document → Transaction → Event
```

Os Attributes enriquecem os Resources. Eles não executam lógica — apenas descrevem características.

---

# 19. Conclusão

O Modelo Universal de Attributes estabelece uma camada única para representar informações variáveis dentro do ERP.

Essa decisão elimina a necessidade de criar colunas específicas para cada novo requisito de negócio, reduz a complexidade da modelagem, melhora a extensibilidade da plataforma e permite que novos cenários sejam atendidos por configuração, sem alterações estruturais no banco de dados.

Com este ADR, o núcleo da linguagem universal do Lub System passa a contar com quatro pilares fundamentais: **Resources**, **Relationships**, **Attributes** e **Transactions**, formando uma base consistente para todos os domínios da plataforma.

---

# 20. Papel como Fonte da Verdade

Este modelo é **fonte da verdade** para:

- Definição e instâncias de todos os atributos configuráveis
- Valores de atributos por Resource
- Regras de validação e obrigatoriedade
- Comportamentos especiais (cálculo, integração, IA)

**Não é fonte da verdade para:**

- Identidade de Resources (ver ADR-009, ADR-011, ADR-012, ADR-013)
- Relacionamentos entre Resources (ver ADR-014)
- Transações envolvendo Resources (ver ADR-010)
- Documentos de negócio (ver ADR-008)

Consultas operacionais de alta frequência devem usar **projeções** (ver ADR-020).

---

# 21. Specs Relacionados

| Spec | Descrição |
|------|-----------|
| `Specs/models/attributes.md` | Guia operacional do Attribute Model |
| `Specs/domains/product-catalog.md` | Domínio de Catálogo de Produtos |
| `Specs/platform-services/search.md` | Busca baseada em atributos |

---