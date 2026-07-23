# Spec — Pricing Service

Versão: 0.1
Status: Proposta técnica inicial
Data: 20/07/2026
Base arquitetural: ADR-007, ADR-019B, ADR-019C, ADR-020, Stack.md, Specs/platform-services/permission-security.md, Specs/platform-services/ai-service.md

## 1. Objetivo

Definir o Pricing Service do Lub System: Platform Service transversal responsável por calcular, simular, explicar e validar preço de venda, preço por tabela/cliente/canal/unidade/contrato, margem, desconto, acréscimo acima da tabela, comissão, campanha, saldo Flex, exceções comerciais e o impacto do custo de compra no preço estimado.

Consumido por: PDV, orçamento, vendas, e-commerce, oficina, contratos, marketplace, analytics, AI Service, BPO e Approval Engine.

## 2. Problema

Precificação em ERP tende a ficar espalhada em telas, regras locais, planilhas, exceções manuais e cálculos duplicados. Isso cria problemas: vendedor não entende se pode dar desconto, gerente não sabe por que a margem caiu, comissão fica inconsistente, preço no PDV diverge do e-commerce, saldo Flex vira regra informal, campanha atropela tabela, custo de compra muda e o preço estimado não acompanha, aprovação acontece tarde demais e a IA não consegue explicar o preço porque a regra está espalhada.

O Pricing Service centraliza o cálculo, mas não vira dono das políticas comerciais — essas pertencem ao Domínio Comercial; o Pricing Service executa e explica essas políticas por contrato.

## 3. Decisão

Implementar um Pricing Service transversal que recebe um contexto de precificação e retorna: preço base, preço final, margem estimada, desconto aplicado, acréscimo aplicado, comissão estimada, Flex gerado, Flex utilizado, alertas, necessidade de aprovação, explicação do cálculo e fontes da regra.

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

## 4. Princípios

**4.1 Um cálculo, várias experiências** — PDV, orçamento, e-commerce e contratos chamam o mesmo Pricing Service; a UI pode mudar, mas a regra de cálculo não deve ser duplicada.

**4.2 Simular antes de aplicar** — toda operação de preço pode ser simulada antes de alterar a venda.

**4.3 Explicar sempre** — o sistema explica "por que este preço foi calculado?", incluindo tabela usada, custo usado, margem alvo, margem resultante, desconto/acréscimo, comissão, Flex, campanha e regra que exigiu aprovação.

**4.4 Custo de compra importa** — preço de venda não pode ser analisado sem custo; o Pricing Service guarda ou recebe custo médio, último custo de compra, custo projetado, custo por lote, custo por fornecedor e frete/impostos/despesas agregadas quando disponíveis.

**4.5 Flex é ferramenta comercial, não desconto solto** — precisa de regra clara: quando gera, quanto gera, quem pode usar, onde pode usar, limite por venda/cliente/vendedor, impacto na margem e auditoria.

**4.6 Aprovação é parte do fluxo** — se o vendedor tenta uma exceção, o retorno do Pricing Service informa se precisa de aprovação; o BPO decide o fluxo completo e aciona o Approval Engine quando necessário.

## 5. Conceitos principais

**Price Context** — campos comuns: `company_id, unit_id, channel, customer_id, customer_type, seller_id, operation_type, items, payment_method, price_table_id, campaign_id, contract_id, date`.

**Price Table** — ex.: Varejo, Atacado A, Atacado B, Oficina, E-commerce, Cliente especial, Contrato, Campanha.

**Cost Basis** — ex.: custo médio, último custo, custo do lote, custo reposição, custo estimado, custo com impostos/frete.

**Margin** — margem alvo, mínima, atual, projetada, após desconto, após uso de Flex.

**Discount** — comercial, de campanha, por volume, por tabela, por Flex, aprovado.

**Markup/Acréscimo** — valor vendido acima da tabela; pode aumentar margem, gerar Flex, aumentar comissão ou gerar alerta se abusivo.

**Commission** — valor estimado da comissão do vendedor, considerando vendedor, cargo, produto, categoria, margem, tabela, campanha, meta e política vigente.

**Flex** — crédito comercial gerado quando a venda fica acima da margem/tabela definida pela política; usado como ferramenta de negociação futura, respeitando limite e permissão.

## 6. Entradas do cálculo

**Payload de simulação:**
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
  "seller": { "id": "usr_123", "role": "vendedor" },
  "items": [
    {
      "product_id": "prd_0014",
      "quantity": 2,
      "requested_unit_price": 154.56,
      "requested_discount_percent": 0,
      "requested_flex_amount": 0
    }
  ],
  "payment": { "method": "boleto", "installments": 1 }
}
```

Campos obrigatórios por item: `product_id, quantity, unit_id, channel, customer_type, operation_type`.

Campos opcionais: `requested_unit_price, requested_discount_percent, requested_discount_amount, requested_markup_percent, requested_markup_amount, requested_flex_amount, campaign_id, contract_id, payment_method`.

## 7. Saídas do cálculo

**Resultado por item:**
```json
{
  "product_id": "prd_0014",
  "quantity": 2,
  "price_table": { "id": "tbl_atacado_a", "name": "Tabela Atacado A" },
  "cost": { "basis": "average_cost", "unit_cost": 92.40 },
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
  "commission": { "base_percent": 4.0, "amount": 12.36 },
  "flex": { "generated_amount": 8.20, "used_amount": 0, "available_after_sale": 428.20 },
  "approval": { "required": false },
  "alerts": [],
  "explanation": [
    "Preco calculado pela Tabela Atacado A.",
    "Margem final ficou acima da margem alvo.",
    "Venda gera R$ 8,20 de saldo Flex."
  ]
}
```

**Resultado consolidado:**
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
  "approval": { "required": false },
  "status": "valid"
}
```

## 8. Regras de cálculo

**Ordem recomendada:**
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

**Fórmula base:**
```text
receita_liquida_item = preco_final_unitario * quantidade
custo_total_item = custo_unitario * quantidade
margem_valor = receita_liquida_item - custo_total_item
margem_percentual = margem_valor / receita_liquida_item
```

**Desconto:** `preco_com_desconto = preco_base - desconto` — não pode levar margem abaixo da mínima sem aprovação.

**Acréscimo acima da tabela:** `preco_com_acrescimo = preco_base + acrescimo` — pode gerar Flex conforme política.

**Comissão** é calculada sobre uma base configurável (valor líquido, margem, produto, categoria, campanha ou meta atingida): `comissao = base_comissionavel * percentual_comissao`.

**Flex gerado:**
```text
excedente = margem_real - margem_alvo
flex_gerado = excedente * percentual_flex
```
Só gera quando: política permite, produto/categoria permite, margem real supera margem alvo, venda foi concluída e não foi cancelada.

**Flex utilizado** reduz valor pago pelo cliente, mas recalcula margem — se derrubar margem abaixo da mínima, exige aprovação ou bloqueio.

## 9. Políticas comerciais

| Política | Exemplo |
|---|---|
| price_table_selection | Cliente atacado usa Tabela Atacado A |
| minimum_margin | Produto não pode vender abaixo de 24% |
| seller_discount_limit | Vendedor pode dar até 8% |
| manager_discount_limit | Gerente pode aprovar até 20% |
| commission_policy | Vendedor recebe 4% sobre margem |
| flex_generation | Excedente de margem gera Flex |
| flex_usage | Cliente pode usar até R$ 200 por venda |
| campaign_price | Campanha troca filtros com desconto |
| contract_price | Cliente contrato tem preço fixo |
| payment_adjustment | Prazo maior reduz margem ou exige aprovação |

Prioridade quando várias políticas se aplicam:
```text
Contrato → Campanha → Tabela especifica do cliente → Tabela por canal → Tabela por unidade → Tabela padrao
```

Conflitos são resolvidos por prioridade, vigência, escopo, regra mais específica, e deny/bloqueio quando houver risco.

## 10. Aprovações

**Exigir aprovação quando:** desconto acima do limite do vendedor, margem abaixo da mínima, uso de Flex acima do limite, preço manual fora da tabela, venda abaixo do custo, campanha vencida, cliente com crédito irregular, condição de pagamento fora da política.

**Resposta com aprovação:**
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

O Pricing Service não conduz o fluxo de aprovação sozinho — apenas informa a necessidade; o BPO aciona o Approval Engine.

## 11. APIs conceituais

```http
POST /platform/pricing/simulate
POST /platform/pricing/validate
POST /platform/pricing/explain
GET /platform/pricing/tables/applicable?customer_id=party_456&channel=pdv
GET /platform/pricing/flex/balance?customer_id=party_456
POST /platform/pricing/flex/simulate
POST /platform/pricing/policies
POST /platform/pricing/policies/simulate-impact
```

## 12. Modelo de dados sugerido

Tabelas principais:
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

`price_tables`: `id, code, name, scope, channel, customer_type, company_id, unit_id, valid_from, valid_until, status, priority, created_at, updated_at`

`price_table_items`: `id, price_table_id, product_id, base_price, minimum_price, target_margin_percent, minimum_margin_percent, commission_group, flex_enabled, valid_from, valid_until`

`flex_accounts`: `id, owner_type, owner_id, customer_id, seller_id, unit_id, balance, status, created_at, updated_at`

`flex_movements`: `id, account_id, movement_type, source_type, source_id, amount, reason, expires_at, created_at`

`cost_snapshots`: `id, product_id, unit_id, supplier_id, cost_basis, unit_cost, tax_cost, freight_cost, total_cost, source_type, source_id, captured_at`

## 13. Eventos

**Publicados:**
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

**Consumidos:**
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

## 14. Integração com domínios

**Comercial** — dono das políticas comerciais; Pricing Service executa as políticas.

**Financeiro** — usa Pricing Service para valor líquido, condição de pagamento, desconto, receita prevista, comissão provisionada e impacto de inadimplência quando aplicável.

**Fiscal** — usa resultados de preço como base de cálculo, descontos, acréscimos e itens da nota; Tax Service calcula tributos — Pricing Service não substitui Tax Service.

**Estoque e Compras** — alimentam custo; Pricing Service usa custo para margem e preço estimado.

**Analytics** — usa decisões de preço para margem por produto/vendedor/unidade, efeito de campanha, uso de Flex, desvios de preço e recomendações.

## 15. IA

Perguntas suportadas, ex.: "Por que a margem desta venda caiu?", "Quanto posso dar de desconto sem pedir aprovação?", "Este cliente pode usar Flex nesta venda?", "Qual produto está vendendo acima da tabela?", "Se eu aumentar 3% no atacado, qual impacto previsto?", "Essa campanha está destruindo margem?"

Tools candidatas:
```text
pricing_simulate
pricing_validate
pricing_explain
pricing_get_applicable_tables
pricing_get_flex_balance
pricing_simulate_flex
pricing_simulate_policy_impact
```

A IA deve responder com base em facts do Pricing Service.

Resposta ruim: "O módulo preditivo recomenda revisar variáveis sensíveis."
Resposta melhor: "Você pode dar até 6% de desconto sem aprovação. Acima disso, a margem do item cai abaixo de 24%. Se usar R$ 80 de Flex, a venda continua válida e sua comissão estimada fica em R$ 21,40."

## 16. Frontend e UX

**PDV** — Pricing Service alimenta: preço do item, tabela aplicada, margem, comissão do vendedor, Flex disponível/usado, valor acima da tabela, alerta de aprovação e explicação rápida.

**Orçamento** — permite simular condições, salvar preços simulados, exibir validade e converter para venda revalidando preço.

**Precificação** — usuário configura regras e simula impacto; a tela não deve conter cálculo hardcoded.

**Analytics** — mostra impacto de custo, preço, desconto, margem, campanha, Flex e comissão.

## 17. Permissões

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

Dados sensíveis (acesso restrito): custo de compra, margem real, comissão de outros vendedores, política interna de Flex, simulações de impacto executivo.

## 18. Auditoria

Auditar: alteração de tabela, alteração de política, desconto acima do limite, uso de Flex, geração de Flex, venda abaixo da margem, aprovação de exceção, consulta de custo por usuário não executivo, simulação de impacto de política.

Campos: `id, user_id, action, resource_type, resource_id, sale_id, customer_id, product_id, old_value, new_value, policy_id, decision_id, approval_id, created_at, metadata`.

## 19. Observabilidade

Métricas: `pricing_simulation_latency_ms, pricing_validation_latency_ms, pricing_approval_required_count, pricing_below_margin_count, pricing_flex_generated_amount, pricing_flex_used_amount, pricing_commission_calculated_amount, pricing_policy_error_count, pricing_cost_missing_count`.

Alertar quando: produto sem custo, produto sem tabela aplicável, campanha gerando margem negativa, uso de Flex fora do padrão, vendedor tenta desconto alto com frequência, tabela vencida continua sendo usada.

## 20. Performance

| Fluxo | Meta |
|---|---:|
| Simular item no PDV | até 150ms p95 |
| Simular carrinho | até 400ms p95 |
| Validar venda | até 700ms p95 |
| Explicar preço | até 1200ms p95 |
| Simular política em lote | assíncrono |

**Cache** — pode cachear tabelas, políticas e campanhas vigentes, e custo médio recente. Não cachear sem cuidado: exceções manuais, saldo Flex em uso, aprovações pendentes, custo de lote quando estoque muda rapidamente.

## 21. Riscos

| Risco | Mitigação |
|---|---|
| Cálculo duplicado no frontend | Pricing Service como fonte de cálculo |
| Margem incorreta por custo desatualizado | Cost snapshots e alerta de custo ausente |
| Flex virar desconto sem controle | Conta, movimentos, limites e auditoria |
| Vendedor aplicar exceção sem aprovação | Permission Guard + Approval Engine |
| Preço divergir entre canais | Mesmo contrato de precificação para todos |
| IA explicar errado | Facts estruturados do Pricing Service |
| Campanha destruir margem | Simulação de impacto antes de publicar |

## 22. Fora de escopo nesta versão

Algoritmo definitivo de precificação dinâmica, otimização automática de preço sem aprovação humana, precificação por machine learning em produção, integração final com todos os marketplaces, política contábil definitiva de comissão e regra fiscal detalhada de imposto (pertence ao Tax Service).

## 23. Critérios de aceite

- PDV e orçamento chamam Pricing Service para calcular preço.
- Tabela aplicável é resolvida por contexto.
- Margem é calculada com base de custo rastreável.
- Desconto/acréscimo são simulados antes de aplicar.
- Comissão é calculada por item e consolidada.
- Saldo Flex pode ser consultado, gerado e utilizado com regra.
- Exceções retornam `approval_required`.
- BPO aciona Approval Engine quando necessário.
- IA consegue explicar preço com facts estruturados.
- Alterações de política e uso de Flex são auditados.
- Analytics pode consumir eventos e decisões de preço.

## 24. Próximos passos

1. Definir schema Prisma/PostgreSQL das tabelas de Pricing.
2. Mapear políticas comerciais atuais da Premium Lub.
3. Definir contrato OpenAPI de simulação, validação e explicação.
4. Definir fórmula inicial de comissão por vendedor.
5. Definir política inicial de Flex.
6. Integrar Pricing Service ao PDV e orçamento.
7. Criar Spec complementar de `tax.md`.