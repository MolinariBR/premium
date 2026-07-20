# ADR-009 — Modelo Universal de Recursos (Universal Resource Model)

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

---

# 1. Objetivo

Este ADR define o **Modelo Universal de Recursos (Resources)**.

Enquanto o ADR-008 definiu que um **Documento representa a intenção do negócio**, este ADR define **sobre o que essa intenção atua**. Todo elemento utilizado, manipulado, consumido, produzido ou referenciado pelo ERP será considerado um **Recurso**.

Essa decisão cria uma linguagem única para toda a plataforma.

---

# 2. Motivação

Nos ERPs tradicionais existem dezenas de cadastros independentes: Clientes, Fornecedores, Funcionários, Produtos, Serviços, Veículos, Equipamentos, Contas Bancárias, Transportadoras, Centros de Custo, Máquinas, Armazéns.

Cada cadastro possui sua própria lógica. Isso gera: duplicação de funcionalidades, diferentes modelos de auditoria, diferentes modelos de anexos, diferentes APIs, diferentes históricos.

O objetivo deste ADR é eliminar essa fragmentação.

---

# 3. Decisão Arquitetural

Todo elemento persistente do ERP será tratado como um **Resource**:

```
Resource → Pessoa, Produto, Veículo, Conta Bancária, Equipamento,
           Serviço, Empresa, Armazém, Centro de Custo
```

Todos compartilham uma infraestrutura comum.

---

# 4. O que é um Resource?

Um Resource representa qualquer entidade permanente da empresa. Ele existe independentemente de existir um Documento. Exemplos: uma pessoa continua existindo mesmo sem nenhum pedido; um produto continua existindo mesmo sem nenhuma venda; uma conta bancária continua existindo mesmo sem movimentações.

---

# 5. Filosofia

**Documento** responde: *o que queremos fazer?* **Resource** responde: *sobre quem ou sobre o que estamos trabalhando?*

**Exemplo:** o Documento `Pedido` utiliza os Resources Cliente, Produto, Vendedor, Empresa, Transportadora e Conta Bancária.

---

# 6. Estrutura Base

Todo Resource possui: ID, Código, Nome, Tipo, Status, Organização, Data de Criação, Última Alteração, Responsável, Observações.

Além disso, anexos, comentários, auditoria, etiquetas e relacionamentos são nativos.

---

# 7. Tipos de Recursos

- **Pessoas** — Cliente, Funcionário, Fornecedor, Transportadora, Representante, Técnico, Parceiro.
- **Organizações** — Grupo Empresarial, Empresa, Filial, Oficina, Loja, Centro de Distribuição.
- **Produtos** — Produto, Matéria-Prima, Kit, Combos, Brinde.
- **Serviços** — Serviço, Instalação, Manutenção, Revisão, Consultoria.
- **Logística** — Armazém, Endereço, Localização, Doca.
- **Financeiro** — Banco, Conta Bancária, Carteira, PIX, Cartão.
- **Patrimônio** — Máquina, Equipamento, Ferramenta, Veículo, Computador.
- **Gestão** — Centro de Custo, Projeto, Departamento, Equipe.

---

# 8. Resource não possui comportamento

Um Resource não executa processos. **Exemplo:** um Produto não vende, não compra, não movimenta estoque — ele apenas existe. Quem utiliza o Produto é um Documento. Quem movimenta o Produto é uma Transação.

---

# 9. Resource e Documento

Um Documento apenas referencia Resources. **Exemplo:** o Pedido referencia Cliente, Produto, Vendedor e Empresa. Nenhum desses Resources pertence ao Documento — eles apenas participam dele.

---

# 10. Resource e Transações

Uma Transação altera Resources. Exemplos:

- Transação de Estoque → Produto
- Transação Financeira → Conta Bancária
- Transação Patrimonial → Equipamento
- Transação RH → Funcionário

O Documento não altera diretamente o Resource.

---

# 11. Relacionamentos

Resources podem possuir relações. Exemplos:

```
Empresa → Departamento → Equipe → Funcionário
```

Produto → Fornecedor; Veículo → Cliente; Equipamento → Garantia.

---

# 12. Estados

Cada Resource possui um ciclo de vida:

```
Criado → Ativo → Inativo → Bloqueado → Arquivado
```

Cada tipo poderá possuir estados adicionais.

---

# 13. Comentários

Todo Resource possui comentários. Exemplos: Cliente — "prefere atendimento pelo WhatsApp"; Produto — "descontinuado pelo fabricante".

---

# 14. Anexos

Todos os Resources suportam anexos. Exemplos: Cliente (Contrato Social, RG, CPF); Produto (Manual, Catálogo, Fotos); Equipamento (Nota Fiscal, Certificados, Garantias).

---

# 15. Etiquetas

Todo Resource poderá possuir Tags. Exemplos: Cliente (`VIP`, `Atacado`); Produto (`Promoção`, `Importado`).

---

# 16. Auditoria

Toda alteração gera auditoria: quem alterou, quando, o que mudou, motivo.

---

# 17. Versionamento

Resources também podem ser versionados, principalmente Produtos, Serviços, Contratos e Equipamentos.

---

# 18. Banco de Dados (Modelo Conceitual)

```
resource: id, code, name, resource_type, organization_id, status, created_at, updated_at
```

Complementado por: `resource_type`, `resource_relationship`, `resource_comment`, `resource_attachment`, `resource_tag`, `resource_history`, `resource_version`, `resource_attribute`.

Cada tipo especializado poderá possuir sua própria extensão: `person_resource`, `organization_resource`, `product_resource`, `service_resource`, `vehicle_resource`, `warehouse_resource`, `equipment_resource`, `bank_account_resource`.

---

# 19. Integração com o ERP Core

Todos os Engines consultam Resources. Exemplos:

- Motor Comercial — qual cliente? Qual vendedor? Qual produto?
- Motor Oficina — qual veículo? Qual equipamento?
- Motor Financeiro — qual conta bancária?
- Motor Fiscal — qual empresa emissora?

Todos utilizam a mesma linguagem.

---

# 20. Benefícios

- **Cadastro padronizado** — todos os recursos seguem o mesmo padrão.
- **APIs padronizadas** — todas as APIs trabalham com Resources.
- **Auditoria unificada** — todos os recursos possuem rastreabilidade.
- **Reutilização** — novos tipos de recursos reutilizam toda infraestrutura.
- **IA** — a Inteligência Artificial compreenderá qualquer entidade utilizando um único modelo.
- **Escalabilidade** — novos Resources poderão ser adicionados sem alterar a arquitetura.

---

# 21. Visão Arquitetural

```
Resources
  ├── Pessoas → Serviços → Logística
  ├── Organizações → Equipamentos → Patrimônio
  └── Produtos → Financeiro → Gestão
```

---

# 22. Relação com os demais ADRs

```
Resources → Documentos → Workflow → Business Rules → Motores → Transações → Eventos
```

Resources são permanentes. Documentos são temporários. Transações modificam Resources. Eventos notificam alterações.

---

# 23. Exemplo Completo

Cliente chega pelo WhatsApp. Os seguintes Resources já existem: Cliente, Produto, Vendedor, Empresa, Oficina, Conta Bancária.

É criado um Documento (`Pedido`). Durante o Workflow, os Motores geram Transações (Financeira, Estoque, Fiscal, Comissão). Essas Transações alteram os Resources: Produto → Quantidade; Conta Bancária → Saldo; Cliente → Histórico de Compras.

Observe: o Documento nunca altera Resources diretamente. Ele apenas inicia o processo.

---

# Conclusão

O Modelo Universal de Resources estabelece uma linguagem única para todas as entidades permanentes do ERP.

Ao substituir dezenas de modelos isolados por um conceito comum, o sistema ganha consistência, reutilização e capacidade de evolução.

Resources representam os ativos do negócio. Documentos representam a intenção do negócio. Transações representam os efeitos produzidos sobre esses ativos.

Essa separação reduz o acoplamento entre módulos, simplifica integrações e estabelece uma base sólida para todos os motores especializados do Premium Lub ERP.