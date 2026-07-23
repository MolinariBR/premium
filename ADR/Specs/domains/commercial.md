# Spec — Domínio Comercial

Versão: 0.1 · Status: Proposta técnica inicial · Data: 20/07/2026
Base: ADR-001, ADR-002, ADR-007, ADR-019B, ADR-019C, ADR-020, Stack.md, Specs/platform-services/pricing.md

## 1. Objetivo

Domínio Comercial: ciclo comercial da empresa, do atendimento e orçamento até venda, políticas comerciais, canais, contratos, comissões e relacionamento comercial com clientes.

Deve responder: o que vender, para quem vender, em qual canal, sob qual política comercial, qual vendedor é responsável, qual status comercial da negociação, quando converter orçamento em venda, quando exigir aprovação comercial.

## 2. Limite de responsabilidade

O Domínio Comercial não deve absorver responsabilidades de Platform Services.

| Responsabilidade | Dono |
|---|---|
| Políticas comerciais / processo comercial especializado | Domínio Comercial / **Commercial Engine** |
| Preço, margem, desconto, comissão e Flex calculados | Pricing Service |
| Validação tributária | Tax Service |
| Emissão fiscal | Fiscal Engine |
| Contas a receber e baixas | Domínio Financeiro |
| Estoque físico, separação e disponibilidade | Domínio Operacional / Stock Engine |
| Comunicação técnica com externos | Integration Service |
| Mensagens, templates e canais | Communication Service |
| Coordenação de venda completa | BPO |
| Permissões | Permission & Security Service |
| Auditoria | Audit Service |

## 3. Problema

Em ERPs tradicionais, vendas misturam comercial, estoque, fiscal, financeiro, logística, comissão e atendimento numa única operação. Isso gera: tela de venda cheia de regra escondida, preço calculado em mais de um lugar, desconto sem explicação, comissão inconsistente, cliente sem contexto, orçamento que não revalida preço, venda que tenta faturar sem estoque, fiscal e financeiro acoplados ao pedido, dificuldade para canais diferentes (balcão, atacado, WhatsApp, e-commerce, marketplace).

O Domínio Comercial deve modelar a intenção comercial e delegar capacidades transversais aos Platform Services.

## 4. Decisão

Domínio Comercial como Business Domain, com Commercial Engine para execução especializada e contratos claros com Platform Services.

**Fluxo de venda:** canal de venda → atendimento/carrinho/orçamento → workflow cria documento comercial → BPO coordena processo → Commercial Engine valida ciclo comercial → Pricing Service calcula preço/margem/comissão/Flex → Stock Engine valida disponibilidade/reserva → Tax Service valida impacto fiscal → Financeiro prepara contas a receber → Fiscal Engine emite documento fiscal quando aplicável → Communication Service envia recibos/notificações → eventos alimentam Audit, Analytics, Search e IA.

## 5. Princípios

1. **Comercial fala linguagem de negócio** — usuário lida com cliente, orçamento, venda, carrinho, pedido, canal, vendedor, tabela, campanha, aprovação — não conceitos internos de ERP técnico.
2. **Orçamento e venda são documentos comerciais** — tratados como documentos de negócio com lifecycle.
3. **PDV é experiência comercial, não outro domínio** — interface/fluxo do Domínio Comercial que usa: Search (produto/cliente), Pricing (preço), Estoque (disponibilidade), Tax (validação fiscal), Financeiro (pagamento/recebimento), Reporting (recibo/orçamento).
4. **Política comercial pertence ao domínio** — Pricing Service executa cálculo; regras como campanha, limite comercial, público alvo, tabela preferencial, elegibilidade e estratégia pertencem ao Domínio Comercial.
5. **Venda não conhece detalhes de integração externa** — não chama SEFAZ, banco, WhatsApp ou marketplace diretamente; emite eventos e solicita processos ao BPO.

## 6. Capacidades

- **Commercial Engine** — lifecycle comercial, validação de status, conversão de orçamento em venda, políticas comerciais de alto nível, regras de canal, elegibilidade de campanha, controle de vendedor, composição comercial de pedido.
- **Orçamentos** — criar, simular condições, vincular cliente/vendedor, definir validade, gerar PDF, enviar ao cliente, revalidar antes de converter, converter em venda.
- **Vendas** — criar, adicionar/remover itens, validar cliente/tabela/estoque/preço, fechar, cancelar conforme regra, gerar eventos comerciais.
- **PDV** — buscar cliente/produto/serviço, ver estoque e chegada prevista, ver marca/fornecedor, adicionar item, ajustar quantidade, usar desconto/Flex autorizado, exibir comissão do vendedor, finalizar venda, gerar recibo/NF-e quando aplicável.
- **Canais:** `balcao, atacado, whatsapp, ecommerce, marketplace, oficina, telefone, representante`
- **Contratos comerciais** — cliente contrato, tabela específica, condição de pagamento, limite comercial, produtos cobertos, vigência, política de desconto.
- **Campanhas** — período, unidade, canal, categoria, produto, cliente alvo, desconto, combo, brinde, condição de margem.

## 7. Entidades principais

**Do domínio:** `commercial_opportunity, commercial_quote, commercial_order, commercial_sale, commercial_cart, commercial_cart_item, commercial_channel, commercial_campaign, commercial_contract, commercial_policy, seller_assignment, commission_context`

**Reutilizadas:**

| Entidade | Origem |
|---|---|
| Cliente | Resource/Party |
| Vendedor | Identity/Resource |
| Produto/Serviço | Asset/Catalog |
| Unidade | Organization/Place |
| Documento | Universal Document |
| Transação | Universal Transaction |

## 8. Lifecycles

- **Orçamento:** `draft → priced → sent → accepted → expired → converted → cancelled`
- **Venda:** `draft → priced → stock_checked → payment_pending → closed → in_separation → invoiced → delivered → cancelled`
- **Carrinho PDV:** `empty → active → customer_selected → priced → ready_to_checkout → completed → abandoned`

## 9. Processos principais

1. **Criar orçamento** — usuário inicia → seleciona cliente ou cria prospect → adiciona itens → Pricing simula preço → Commercial Engine valida política → Reporting gera PDF se solicitado → Communication envia ao cliente se solicitado → evento `quote.created`.
2. **Converter orçamento em venda** — cliente aceita → BPO inicia conversão → Commercial Engine valida validade/status → Pricing revalida preço → Stock Engine valida disponibilidade → Tax Service valida contexto fiscal → venda é criada/fechada conforme regra → eventos `quote.converted` e `sale.created`.
3. **Fechar venda PDV** — carrinho pronto → cliente selecionado ou consumidor final → Pricing valida preço/desconto/comissão/Flex → Permission valida ações sensíveis → Stock reserva ou baixa conforme política → Financeiro registra recebimento/conta → Fiscal emite documento se aplicável → Reporting gera recibo → Communication envia recibo/NF-e → eventos `sale.closed, transaction.created, commission.calculated`.

## 10. Contratos com Platform Services

- **Pricing Service** — simular preço, validar desconto, calcular margem/comissão/Flex, explicar preço, retornar aprovação necessária.
- **Permission Service** — criar/cancelar venda, aplicar desconto, usar Flex, aprovar exceção, ver custo/margem, exportar relatório comercial.
- **Search Service** — buscar cliente, produto, serviço, orçamento, venda, busca natural em histórico comercial.
- **Audit Service** — registra criação de orçamento, conversão, fechamento, cancelamento, desconto, uso de Flex, alteração de cliente, exportação.
- **Reporting Service** — gera orçamento PDF, recibo, pedido, relatório comercial.
- **AI Service** — responde: "Por que a margem caiu?", "Qual cliente devo reativar?", "Qual produto complementar oferecer?", "Posso dar desconto sem aprovação?", "O que falta para fechar a venda?"

## 11. APIs conceituais

**Orçamentos:**
```http
POST /commercial/quotes
GET  /commercial/quotes/{quote_id}
POST /commercial/quotes/{quote_id}/items
POST /commercial/quotes/{quote_id}/price
POST /commercial/quotes/{quote_id}/send
POST /commercial/quotes/{quote_id}/convert
POST /commercial/quotes/{quote_id}/cancel
```

**Vendas:**
```http
POST /commercial/sales
GET  /commercial/sales/{sale_id}
POST /commercial/sales/{sale_id}/items
POST /commercial/sales/{sale_id}/price
POST /commercial/sales/{sale_id}/close
POST /commercial/sales/{sale_id}/cancel
```

**PDV:**
```http
POST   /commercial/pdv/sessions
GET    /commercial/pdv/sessions/{session_id}
POST   /commercial/pdv/sessions/{session_id}/customer
POST   /commercial/pdv/sessions/{session_id}/items
PATCH  /commercial/pdv/sessions/{session_id}/items/{item_id}
DELETE /commercial/pdv/sessions/{session_id}/items/{item_id}
POST   /commercial/pdv/sessions/{session_id}/checkout
```

## 12. Eventos

**Publicados:** `commercial.quote.created/priced/sent/accepted/expired/converted, commercial.sale.created/priced/closed/cancelled, commercial.cart.item_added/item_removed, commercial.customer.selected, commercial.discount.requested, commercial.flex.requested, commercial.commission.context_created`

**Consumidos:** `pricing.validation.completed, pricing.approval.required, pricing.flex.generated/used, stock.reservation.confirmed/failed, tax.validation.completed, invoice.issued, transaction.created, payment.received, customer.updated, campaign.updated`

## 13. Permissões

**Recomendadas:** `commercial.quote.create/view/send/convert/cancel, commercial.sale.create/view/close/cancel, commercial.pdv.open/checkout, commercial.discount.request/approve, commercial.flex.use, commercial.margin.view, commercial.cost.view, commercial.commission.view, commercial.export`

**Dados sensíveis** (nem todo usuário deve ver): custo, margem real, comissão de outros vendedores, política interna de Flex, ranking completo, dados financeiros do cliente.

## 14. UI/UX esperada

**Vendas** — página deve priorizar PDV/orçamento quando esse for o fluxo ativo; histórico, pipeline e analítico podem existir mas não devem competir com a experiência principal do vendedor.

**PDV** — funcional: busca de cliente e produto, modo tabela e modo grid, fotos de produtos, controle +/- por item, carrinho lateral, remover item, cliente carregado abaixo da busca, drawer de detalhes do cliente, histórico de compras, estoque e previsão de chegada, marca e fornecedor, comissão e Flex em local único e não repetitivo.

**Orçamento** — fluxo próprio, não apenas botão: montar itens, simular condições, gerar PDF, enviar, converter em venda.

## 15. IA

**Perguntas esperadas:** "Qual produto posso oferecer junto?", "Por que este cliente está há 39 dias sem comprar?", "Posso usar Flex nesta venda?", "Quanto posso dar de desconto sem aprovação?", "Essa venda está abaixo da margem?", "Qual item está reduzindo minha comissão?"

**Tools candidatas:** `commercial_get_customer_context, commercial_get_purchase_history, commercial_get_cart_context, commercial_suggest_upsell, commercial_validate_quote_conversion, commercial_get_seller_performance, commercial_explain_sale_margin`

## 16. Analytics

**Indicadores:** receita, margem, ticket médio, conversão de orçamento, vendas por canal, vendas por vendedor, clientes reativados, produtos complementares vendidos, Flex gerado/usado, comissão, campanhas, ranking comercial.

Devem vir de read models/projections — não de consultas diretas no PDV.

## 17. Auditoria

**Auditar:** desconto aplicado/negado, uso de Flex, cancelamento, conversão de orçamento, alteração de vendedor, venda abaixo da margem, consulta de custo, exportação.

## 18. Observabilidade

**Métricas:** `commercial_quote_created_count, commercial_quote_conversion_rate, commercial_sale_closed_count, commercial_sale_cancelled_count, commercial_pdv_checkout_latency_ms, commercial_discount_approval_required_count, commercial_flex_used_amount, commercial_cart_abandonment_count`

**Alertas:** PDV com erro alto, checkout lento, conversão de orçamento caindo, muitos descontos exigindo aprovação, Flex usado fora do padrão, venda cancelada acima do normal.

## 19. Critérios de aceite

- Orçamento e venda têm lifecycle claro; PDV consome Search, Pricing, Permission e Audit.
- Pricing é fonte única de preço/margem/comissão/Flex; Tax valida venda antes de emissão fiscal.
- BPO coordena fechamento de venda; estoque é validado por contrato com Domínio Operacional.
- Cliente é tratado como Party/Resource, não tabela isolada; eventos comerciais são publicados.
- Ações sensíveis são auditadas; IA responde usando contexto comercial autorizado.
- UI de vendas opera PDV e orçamento sem duplicidade de contexto.

## 20. Fora de escopo nesta versão

Regra contábil final de comissão, algoritmo definitivo de sugestão de upsell, marketplace específico, motor completo de CRM, políticas comerciais reais finais da Premium Lub, implementação final de e-commerce.

## 21. Próximos passos

1. Criar Spec do Domínio Financeiro.
2. Mapear entidades comerciais para documentos universais.
3. Definir contrato OpenAPI de PDV, vendas e orçamentos.
4. Definir read models comerciais iniciais.
5. Integrar Pricing Service ao fluxo comercial.
6. Definir eventos comerciais com schema.
7. Revisar página de Vendas para aderência a este Spec.