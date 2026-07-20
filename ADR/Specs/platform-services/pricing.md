# Spec — Pricing Service

Versao: 0.1  
Status: Proposta tecnica inicial  
Data: 20/07/2026  
Base arquitetural: ADR-007, ADR-019B, ADR-019C, ADR-020, Stack.md, Specs/platform-services/permission-security.md, Specs/platform-services/ai-service.md

## 1. Objetivo

Definir o Pricing Service do Premium Lub ERP.

O Pricing Service e um Platform Service transversal responsavel por calcular, simular, explicar e validar:

- Preco de venda.
- Preco por tabela.
- Preco por cliente.
- Preco por canal.
- Preco por unidade.
- Preco por contrato.
- Margem.
- Desconto.
- Acrescimo acima da tabela.
- Comissao.
- Campanha.
- Saldo Flex.
- Excecoes comerciais.
- Impacto de custo de compra no preco estimado.

Ele deve ser consumido por:

- PDV.
- Orcamento.
- Vendas.
- E-commerce.
- Oficina.
- Contratos.
- Marketplace.
- Analytics.
- AI Service.
- BPO.
- Approval Engine.

## 2. Problema

Precificacao em ERP tende a ficar espalhada em telas, regras locais, planilhas, excecoes manuais e calculos duplicados.

Isso cria problemas:

- Vendedor nao entende se pode dar desconto.
- Gerente nao sabe por que a margem caiu.
- Comissao fica inconsistente.
- Preco no PDV diverge do e-commerce.
- Saldo Flex vira regra informal.
- Campanha atropela tabela.
- Custo de compra muda e o preco estimado nao acompanha.
- Aprovacao acontece tarde demais.
- IA nao consegue explicar o preco porque a regra esta espalhada.

O Pricing Service centraliza o calculo, mas nao vira dono das politicas comerciais. As politicas pertencem ao Dominio Comercial. O Pricing Service executa e explica essas politicas por contrato.

## 3. Decisao

O Premium Lub ERP deve implementar um Pricing Service transversal.

Ele deve receber um contexto de precificacao e retornar:

- Preco base.
- Preco final.
- Margem estimada.
- Desconto aplicado.
- Acrescimo aplicado.
- Comissao estimada.
- Flex gerado.
- Flex utilizado.
- Alertas.
- Necessidade de aprovacao.
- Explicacao do calculo.
- Fontes da regra.

Fluxo conceitual:

```text
Canal de venda
↓
BPO ou aplicacao solicita simulacao
↓
Permission Guard valida acao
↓
Pricing Service carrega contrato de preco
↓
Calcula tabela, custo, margem, desconto, comissao e Flex
↓
BRE valida regras comerciais
↓
Retorna preco, explicacao e pendencias
↓
Se houver excecao, BPO aciona Approval Engine
```

## 4. Principios

### 4.1 Um calculo, varias experiencias

PDV, orcamento, e-commerce e contratos devem chamar o mesmo Pricing Service.

A UI pode mudar, mas a regra de calculo nao deve ser duplicada.

### 4.2 Simular antes de aplicar

Toda operacao de preco deve poder ser simulada antes de alterar a venda.

### 4.3 Explicar sempre

O sistema deve conseguir explicar:

```text
Por que este preco foi calculado?
```

A explicacao deve incluir:

- Tabela usada.
- Custo usado.
- Margem alvo.
- Margem resultante.
- Desconto/acrescimo.
- Comissao.
- Flex.
- Campanha.
- Regra que exigiu aprovacao.

### 4.4 Custo de compra importa

Preco de venda nao pode ser analisado sem considerar custo.

O Pricing Service deve guardar ou receber:

- Custo medio.
- Ultimo custo de compra.
- Custo projetado.
- Custo por lote.
- Custo por fornecedor.
- Frete, impostos e despesas agregadas quando disponiveis.

### 4.5 Flex e ferramenta comercial, nao desconto solto

Saldo Flex deve ter regra clara:

- Quando gera.
- Quanto gera.
- Quem pode usar.
- Onde pode usar.
- Limite por venda.
- Limite por cliente.
- Limite por vendedor.
- Impacto na margem.
- Auditoria.

### 4.6 Aprovacao e parte do fluxo

Se o vendedor tenta uma excecao, o retorno do Pricing Service deve informar se precisa de aprovacao.

O BPO decide o fluxo completo e aciona o Approval Engine quando necessario.

## 5. Conceitos principais

### 5.1 Price Context

Contexto usado para calcular preco.

Campos comuns:

```text
company_id
unit_id
channel
customer_id
customer_type
seller_id
operation_type
items
payment_method
price_table_id
campaign_id
contract_id
date
```

### 5.2 Price Table

Tabela de preco aplicavel.

Exemplos:

- Varejo.
- Atacado A.
- Atacado B.
- Oficina.
- E-commerce.
- Cliente especial.
- Contrato.
- Campanha.

### 5.3 Cost Basis

Base de custo usada no calculo.

Exemplos:

- Custo medio.
- Ultimo custo.
- Custo do lote.
- Custo reposicao.
- Custo estimado.
- Custo com impostos/frete.

### 5.4 Margin

Margem pode ser:

- Margem alvo.
- Margem minima.
- Margem atual.
- Margem projetada.
- Margem apos desconto.
- Margem apos uso de Flex.

### 5.5 Discount

Reducao aplicada sobre preco.

Pode ser:

- Desconto comercial.
- Desconto de campanha.
- Desconto por volume.
- Desconto por tabela.
- Desconto por Flex.
- Desconto aprovado.

### 5.6 Markup / Acrescimo

Valor vendido acima da tabela.

Esse acrescimo pode:

- Aumentar margem.
- Gerar Flex.
- Aumentar comissao.
- Gerar alerta se abusivo.

### 5.7 Commission

Valor estimado da comissao do vendedor.

Deve considerar:

- Vendedor.
- Cargo.
- Produto.
- Categoria.
- Margem.
- Tabela.
- Campanha.
- Meta.
- Politica vigente.

### 5.8 Flex

Credito comercial gerado quando a venda fica acima da margem/tabela definida pela politica.

Pode ser usado como ferramenta de negociacao futura, respeitando limite e permissao.

## 6. Entradas do calculo

### 6.1 Payload de simulacao

```json
{
  "company_id": "cmp_001",
  "unit_id": "unit_matriz",
  "channel": "pdv",
  "operation_type": "sale",
  "customer": {
    "id": "party_456",
    "type": "wholesale",
    "price_table_id": "tbl_atacado_a",
    "credit_status": "ok"
  },
  "seller": {
    "id": "usr_123",
    "role": "vendedor"
  },
  "items": [
    {
      "product_id": "prd_0014",
      "quantity": 2,
      "requested_unit_price": 154.56,
      "requested_discount_percent": 0,
      "requested_flex_amount": 0
    }
  ],
  "payment": {
    "method": "boleto",
    "installments": 1
  }
}
```

### 6.2 Campos obrigatorios por item

```text
product_id
quantity
unit_id
channel
customer_type
operation_type
```

### 6.3 Campos opcionais

```text
requested_unit_price
requested_discount_percent
requested_discount_amount
requested_markup_percent
requested_markup_amount
requested_flex_amount
campaign_id
contract_id
payment_method
```

## 7. Saidas do calculo

### 7.1 Resultado por item

```json
{
  "product_id": "prd_0014",
  "quantity": 2,
  "price_table": {
    "id": "tbl_atacado_a",
    "name": "Tabela Atacado A"
  },
  "cost": {
    "basis": "average_cost",
    "unit_cost": 92.40
  },
  "pricing": {
    "base_unit_price": 154.56,
    "final_unit_price": 154.56,
    "gross_total": 309.12,
    "discount_amount": 0,
    "markup_amount": 0,
    "net_total": 309.12
  },
  "margin": {
    "target_percent": 32.0,
    "minimum_percent": 24.0,
    "result_percent": 40.2,
    "result_amount": 124.32
  },
  "commission": {
    "base_percent": 4.0,
    "amount": 12.36
  },
  "flex": {
    "generated_amount": 8.20,
    "used_amount": 0,
    "available_after_sale": 428.20
  },
  "approval": {
    "required": false
  },
  "alerts": [],
  "explanation": [
    "Preco calculado pela Tabela Atacado A.",
    "Margem final ficou acima da margem alvo.",
    "Venda gera R$ 8,20 de saldo Flex."
  ]
}
```

### 7.2 Resultado consolidado

```json
{
  "summary": {
    "items_count": 3,
    "gross_total": 677.76,
    "discount_total": 0,
    "markup_total": 0,
    "net_total": 677.76,
    "margin_amount": 271.14,
    "margin_percent": 40.0,
    "commission_total": 27.41,
    "flex_generated_total": 18.60,
    "flex_used_total": 0
  },
  "approval": {
    "required": false
  },
  "status": "valid"
}
```

## 8. Regras de calculo

### 8.1 Ordem recomendada

```text
1. Identificar cliente, canal, unidade e operacao
2. Resolver tabela de preco aplicavel
3. Resolver custo aplicavel
4. Aplicar campanhas e contratos
5. Aplicar desconto/acrescimo solicitado
6. Calcular margem
7. Calcular comissao
8. Calcular Flex gerado/usado
9. Validar limites e politicas
10. Identificar necessidade de aprovacao
11. Gerar explicacao
```

### 8.2 Formula base

```text
receita_liquida_item = preco_final_unitario * quantidade
custo_total_item = custo_unitario * quantidade
margem_valor = receita_liquida_item - custo_total_item
margem_percentual = margem_valor / receita_liquida_item
```

### 8.3 Desconto

```text
preco_com_desconto = preco_base - desconto
```

Desconto nao pode levar margem abaixo da minima sem aprovacao.

### 8.4 Acrescimo acima da tabela

```text
preco_com_acrescimo = preco_base + acrescimo
```

O acrescimo pode gerar Flex conforme politica.

### 8.5 Comissao

Comissao deve ser calculada sobre uma base configuravel.

Possiveis bases:

- Valor liquido.
- Margem.
- Produto.
- Categoria.
- Campanha.
- Meta atingida.

Regra recomendada:

```text
comissao = base_comissionavel * percentual_comissao
```

### 8.6 Flex gerado

Regra conceitual:

```text
excedente = margem_real - margem_alvo
flex_gerado = excedente * percentual_flex
```

Flex so deve ser gerado quando:

- Politica permite.
- Produto/categoria permite.
- Margem real supera margem alvo.
- Venda foi concluida.
- Venda nao foi cancelada.

### 8.7 Flex utilizado

Flex utilizado reduz valor pago pelo cliente, mas deve recalcular margem.

Se uso de Flex derrubar margem abaixo da minima, exige aprovacao ou bloqueio.

## 9. Politicas comerciais

### 9.1 Tipos de politica

| Politica | Exemplo |
|---|---|
| price_table_selection | Cliente atacado usa Tabela Atacado A |
| minimum_margin | Produto nao pode vender abaixo de 24% |
| seller_discount_limit | Vendedor pode dar ate 8% |
| manager_discount_limit | Gerente pode aprovar ate 20% |
| commission_policy | Vendedor recebe 4% sobre margem |
| flex_generation | Excedente de margem gera Flex |
| flex_usage | Cliente pode usar ate R$ 200 por venda |
| campaign_price | Campanha troca filtros com desconto |
| contract_price | Cliente contrato tem preco fixo |
| payment_adjustment | Prazo maior reduz margem ou exige aprovacao |

### 9.2 Politica por prioridade

Quando varias politicas se aplicam, prioridade recomendada:

```text
Contrato
↓
Campanha
↓
Tabela especifica do cliente
↓
Tabela por canal
↓
Tabela por unidade
↓
Tabela padrao
```

### 9.3 Conflito de regras

Conflitos devem ser resolvidos por:

- Prioridade.
- Vigencia.
- Escopo.
- Regra mais especifica.
- Deny/bloqueio quando houver risco.

## 10. Aprovacoes

### 10.1 Quando exigir aprovacao

Exemplos:

- Desconto acima do limite do vendedor.
- Margem abaixo da minima.
- Uso de Flex acima do limite.
- Preco manual fora da tabela.
- Venda abaixo do custo.
- Campanha vencida.
- Cliente com credito irregular.
- Condicao de pagamento fora da politica.

### 10.2 Resposta com aprovacao

```json
{
  "status": "approval_required",
  "approval": {
    "required": true,
    "flow": "sales.margin_exception",
    "reason": "Margem final de 18% abaixo da minima de 24%.",
    "approvers": ["gerente_unidade"],
    "risk_level": "high"
  }
}
```

### 10.3 BPO e Approval Engine

O Pricing Service nao deve conduzir o fluxo de aprovacao sozinho.

Ele informa a necessidade.  
O BPO aciona o Approval Engine.

## 11. APIs conceituais

### 11.1 Simular preco

```http
POST /platform/pricing/simulate
```

### 11.2 Validar preco

```http
POST /platform/pricing/validate
```

### 11.3 Explicar preco

```http
POST /platform/pricing/explain
```

### 11.4 Consultar tabelas aplicaveis

```http
GET /platform/pricing/tables/applicable?customer_id=party_456&channel=pdv
```

### 11.5 Consultar saldo Flex

```http
GET /platform/pricing/flex/balance?customer_id=party_456
```

### 11.6 Simular uso de Flex

```http
POST /platform/pricing/flex/simulate
```

### 11.7 Publicar politica

```http
POST /platform/pricing/policies
```

### 11.8 Simular impacto de politica

```http
POST /platform/pricing/policies/simulate-impact
```

## 12. Modelo de dados sugerido

### 12.1 Tabelas principais

```text
platform.price_tables
platform.price_table_items
platform.pricing_policies
platform.pricing_policy_rules
platform.pricing_simulations
platform.pricing_decisions
platform.commission_policies
platform.commission_results
platform.flex_accounts
platform.flex_movements
platform.cost_snapshots
platform.campaigns
platform.campaign_items
```

### 12.2 `platform.price_tables`

```text
id
code
name
scope
channel
customer_type
company_id
unit_id
valid_from
valid_until
status
priority
created_at
updated_at
```

### 12.3 `platform.price_table_items`

```text
id
price_table_id
product_id
base_price
minimum_price
target_margin_percent
minimum_margin_percent
commission_group
flex_enabled
valid_from
valid_until
```

### 12.4 `platform.flex_accounts`

```text
id
owner_type
owner_id
customer_id
seller_id
unit_id
balance
status
created_at
updated_at
```

### 12.5 `platform.flex_movements`

```text
id
account_id
movement_type
source_type
source_id
amount
reason
expires_at
created_at
```

### 12.6 `platform.cost_snapshots`

```text
id
product_id
unit_id
supplier_id
cost_basis
unit_cost
tax_cost
freight_cost
total_cost
source_type
source_id
captured_at
```

## 13. Eventos

### 13.1 Eventos publicados

```text
pricing.simulation.created
pricing.validation.completed
pricing.exception.detected
pricing.approval.required
pricing.policy.created
pricing.policy.updated
pricing.table.updated
pricing.flex.generated
pricing.flex.used
pricing.commission.calculated
pricing.cost_snapshot.created
```

### 13.2 Eventos consumidos

```text
product.created
product.updated
purchase.received
inventory.cost.updated
sale.created
sale.closed
sale.cancelled
customer.updated
campaign.created
campaign.updated
payment.condition.updated
```

## 14. Integracao com dominios

### 14.1 Comercial

O Dominio Comercial e dono das politicas comerciais.

Pricing Service executa as politicas.

### 14.2 Financeiro

Financeiro usa o Pricing Service para entender:

- Valor liquido.
- Condicao de pagamento.
- Desconto.
- Receita prevista.
- Comissao provisionada.
- Impacto de inadimplencia quando aplicavel.

### 14.3 Fiscal

Fiscal usa resultados de preco para:

- Base de calculo.
- Descontos.
- Acrescimos.
- Itens da nota.

Tax Service calcula tributos. Pricing Service nao substitui Tax Service.

### 14.4 Estoque e Compras

Compras e estoque alimentam custo.

Pricing Service usa custo para margem e preco estimado.

### 14.5 Analytics

Analytics usa decisoes de preco para:

- Margem por produto.
- Margem por vendedor.
- Margem por unidade.
- Efeito de campanha.
- Uso de Flex.
- Desvios de preco.
- Recomendacoes.

## 15. IA

### 15.1 Perguntas suportadas

Exemplos:

```text
Por que a margem desta venda caiu?
Quanto posso dar de desconto sem pedir aprovacao?
Este cliente pode usar Flex nesta venda?
Qual produto esta vendendo acima da tabela?
Se eu aumentar 3% no atacado, qual impacto previsto?
Essa campanha esta destruindo margem?
```

### 15.2 Tools candidatas

```text
pricing_simulate
pricing_validate
pricing_explain
pricing_get_applicable_tables
pricing_get_flex_balance
pricing_simulate_flex
pricing_simulate_policy_impact
```

### 15.3 Resposta da IA

A IA deve responder com base em facts do Pricing Service.

Resposta ruim:

```text
O modulo preditivo recomenda revisar variaveis sensiveis.
```

Resposta melhor:

```text
Voce pode dar ate 6% de desconto sem aprovacao. Acima disso, a margem do item cai abaixo de 24%. Se usar R$ 80 de Flex, a venda continua valida e sua comissao estimada fica em R$ 21,40.
```

## 16. Frontend e UX

### 16.1 PDV

No PDV, o Pricing Service deve alimentar:

- Preco do item.
- Tabela aplicada.
- Margem.
- Comissao do vendedor.
- Flex disponivel.
- Flex usado.
- Valor acima da tabela.
- Alerta de aprovacao.
- Explicacao rapida.

### 16.2 Orcamento

No orcamento, deve permitir:

- Simular condicoes.
- Salvar precos simulados.
- Exibir validade.
- Converter para venda revalidando preco.

### 16.3 Precificacao

Na tela de precificacao, o usuario deve configurar regras e simular impacto.

Ela nao deve conter calculo hardcoded.

### 16.4 Analytics

Analytics deve mostrar impacto de:

- Custo.
- Preco.
- Desconto.
- Margem.
- Campanha.
- Flex.
- Comissao.

## 17. Permissoes

### 17.1 Permissoes recomendadas

```text
pricing.view
pricing.simulate
pricing.validate
pricing.explain
pricing.update_table
pricing.update_policy
pricing.apply_discount
pricing.apply_markup
pricing.use_flex
pricing.approve_exception
pricing.view_cost
pricing.view_commission
pricing.view_margin
pricing.export
```

### 17.2 Dados sensiveis

Nem todo usuario deve ver:

- Custo de compra.
- Margem real.
- Comissao de outros vendedores.
- Politica interna de Flex.
- Simulacoes de impacto executivo.

## 18. Auditoria

### 18.1 Auditar

- Alteracao de tabela.
- Alteracao de politica.
- Desconto acima do limite.
- Uso de Flex.
- Geracao de Flex.
- Venda abaixo da margem.
- Aprovacao de excecao.
- Consulta de custo por usuario nao executivo.
- Simulacao de impacto de politica.

### 18.2 Campos

```text
id
user_id
action
resource_type
resource_id
sale_id
customer_id
product_id
old_value
new_value
policy_id
decision_id
approval_id
created_at
metadata
```

## 19. Observabilidade

### 19.1 Metricas

```text
pricing_simulation_latency_ms
pricing_validation_latency_ms
pricing_approval_required_count
pricing_below_margin_count
pricing_flex_generated_amount
pricing_flex_used_amount
pricing_commission_calculated_amount
pricing_policy_error_count
pricing_cost_missing_count
```

### 19.2 Alertas

Alertar quando:

- Produto sem custo.
- Produto sem tabela aplicavel.
- Campanha gerando margem negativa.
- Uso de Flex fora do padrao.
- Vendedor tenta desconto alto com frequencia.
- Tabela vencida continua sendo usada.

## 20. Performance

### 20.1 Metas iniciais

| Fluxo | Meta |
|---|---:|
| Simular item no PDV | ate 150ms p95 |
| Simular carrinho | ate 400ms p95 |
| Validar venda | ate 700ms p95 |
| Explicar preco | ate 1200ms p95 |
| Simular politica em lote | assincrono |

### 20.2 Cache

Pode cachear:

- Tabelas vigentes.
- Politicas vigentes.
- Campanhas vigentes.
- Custo medio recente.

Nao cachear sem cuidado:

- Excecoes manuais.
- Saldo Flex em uso.
- Aprovacoes pendentes.
- Custo de lote quando estoque muda rapidamente.

## 21. Riscos

| Risco | Mitigacao |
|---|---|
| Calculo duplicado no frontend | Pricing Service como fonte de calculo |
| Margem incorreta por custo desatualizado | Cost snapshots e alerta de custo ausente |
| Flex virar desconto sem controle | Conta, movimentos, limites e auditoria |
| Vendedor aplicar excecao sem aprovacao | Permission Guard + Approval Engine |
| Preco divergir entre canais | Mesmo contrato de precificacao para todos |
| IA explicar errado | Facts estruturados do Pricing Service |
| Campanha destruir margem | Simulacao de impacto antes de publicar |

## 22. Fora de escopo nesta versao

Nao sera definido agora:

- Algoritmo definitivo de precificacao dinamica.
- Otimizacao automatica de preco sem aprovacao humana.
- Precificacao por machine learning em producao.
- Integracao final com todos os marketplaces.
- Politica contabil definitiva de comissao.
- Regra fiscal detalhada de imposto, que pertence ao Tax Service.

## 23. Criterios de aceite

Este Spec sera considerado implementado quando:

- PDV e orcamento chamarem Pricing Service para calcular preco.
- Tabela aplicavel for resolvida por contexto.
- Margem for calculada com base de custo rastreavel.
- Desconto/acrescimo forem simulados antes de aplicar.
- Comissao for calculada por item e consolidada.
- Saldo Flex puder ser consultado, gerado e utilizado com regra.
- Excecoes retornarem `approval_required`.
- BPO acionar Approval Engine quando necessario.
- IA conseguir explicar preco com facts estruturados.
- Alteracoes de politica e uso de Flex forem auditados.
- Analytics puder consumir eventos e decisoes de preco.

## 24. Proximos passos

1. Definir schema Prisma/PostgreSQL das tabelas de Pricing.
2. Mapear politicas comerciais atuais da Premium Lub.
3. Definir contrato OpenAPI de simulacao, validacao e explicacao.
4. Definir formula inicial de comissao por vendedor.
5. Definir politica inicial de Flex.
6. Integrar Pricing Service ao PDV e orcamento.
7. Criar Spec complementar de `tax.md`.
