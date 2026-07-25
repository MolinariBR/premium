# Spec — Domínio Compras

Versão: 1.0
Status: proposta operacional
Data: 20/07/2026
Base arquitetural: ADR-002, ADR-007, ADR-008, ADR-010, ADR-019B, ADR-019C, ADR-020, Stack.md, Specs/domains/inventory.md, Specs/domains/financial.md, Specs/domains/fiscal.md, Specs/platform-services/pricing.md

## 1. Objetivo

Definir o Domínio Compras do Lub System: responsável por requisição de compra, cotação, fornecedor, negociação, pedido de compra, recebimento operacional, divergência de recebimento, avaliação de fornecedor e formação de custo de reposição.

Responde: o que precisa ser comprado e por quê, qual unidade precisa, qual fornecedor atende melhor, qual prazo e custo previsto, o pedido foi aprovado, o produto chegou, o que chegou diverge do pedido, e qual impacto da compra no estoque, custo, preço e financeiro.

## 2. Limite de responsabilidade

Compras não assume responsabilidades de Estoque, Fiscal, Financeiro ou Pricing.

| Responsabilidade | Dono |
|---|---|
| Requisição, cotação, negociação, pedido de compra e fornecedor | Domínio Compras / Purchasing Engine |
| Saldo, localização, lote, validade e recebimento em estoque | Stock Engine |
| Documento fiscal de entrada, XML e lifecycle fiscal | Fiscal Engine |
| Tributos e validação fiscal/tributária | Tax Service |
| Contas a pagar, vencimentos, baixas e conciliação | Domínio Financeiro |
| Preço, margem e impacto comercial | Pricing Service |
| Coordenação compra + estoque + fiscal + financeiro | BPO |
| Comunicação com fornecedor | Communication Service |
| Integração com portal fornecedor, e-mail, EDI ou marketplace | Integration Service |
| Contratos, anexos, XML e evidências | File Service |
| Permissões e auditoria | Permission & Security / Audit |
| Relatórios e impressão | Reporting & Print |

## 3. Problema

Compras em ERP tradicional costuma ser tratada como uma tela de pedido, não como um processo de decisão. Isso gera: compra feita sem cruzar giro, cobertura e ruptura; fornecedor escolhido sem score operacional; custo novo não explicado no preço; pedido aprovado sem impacto financeiro claro; recebimento divergente tratado fora do fluxo; XML de entrada, estoque e financeiro desacoplados; produto chegando sem lote, validade ou endereço definido; falta de visibilidade sobre atrasos de fornecedor; e pouca previsão sobre excesso, capital parado e necessidade real.

O Domínio Compras deve transformar reposição e compra em um fluxo guiado por necessidade, custo, prazo, risco e impacto operacional.

## 4. Decisão

Implementar um Purchasing Engine como motor especializado do Domínio Compras.

```text
Necessidade de compra
↓
Purchasing Engine cria requisicao
↓
Search e AI apoiam produto, historico e fornecedor
↓
Cotacoes sao comparadas
↓
Approval valida alçada quando necessario
↓
BPO coordena pedido aprovado
↓
Fornecedor confirma prazo
↓
Recebimento operacional ocorre
↓
Stock Engine registra entrada, lote e validade
↓
Fiscal Engine trata documento fiscal de entrada
↓
Financeiro cria contas a pagar
↓
Pricing recebe custo atualizado para margem/preco estimado
```

Compras cria a intenção e o contrato comercial com fornecedor. Estoque, Fiscal, Financeiro e Pricing executam seus efeitos por contratos próprios.

## 5. Princípios

**5.1 Compra nasce de necessidade** — ruptura prevista, estoque abaixo do mínimo, pedido de venda sem saldo, cobertura baixa, sazonalidade, lote vencendo, contrato de fornecimento, campanha comercial ou reposição manual justificada.

**5.2 Fornecedor precisa ter score** — não deve ser escolhido apenas por preço; o score considera prazo, atraso, qualidade, divergência de entrega, custo total, condição de pagamento, histórico de devolução, confiabilidade fiscal e recorrência de ruptura após compra.

**5.3 Custo de compra precisa ser explicável** — deve carregar valor do produto, frete, impostos, descontos, bonificações, despesas acessórias, custo estimado e custo real após recebimento/documento.

**5.4 Recebimento não é apenas confirmar pedido** — deve validar quantidade, produto, lote, validade, avaria, divergência, documento fiscal, endereço de estoque e impacto de custo.

**5.5 Compra não altera preço diretamente** — atualiza custo e publica eventos; Pricing decide se deve recalcular preço, margem, tabela ou alerta comercial.

**5.6 Compra não cria pagamento diretamente** — compra aprovada e recebida pode gerar efeito financeiro; Financeiro decide título, vencimento, baixa e conciliação.

## 6. Capacidades

**6.1 Requisição de compra** — criar manual, por ruptura prevista, por estoque mínimo, por venda sem saldo; associar unidade/centro de resultado; priorizar, justificar, anexar evidências, acompanhar status.

**6.2 Cotação** — solicitar a vários fornecedores; comparar preço, prazo, condição de pagamento, frete, disponibilidade; registrar validade da proposta; anexar proposta; escolher fornecedor com justificativa.

**6.3 Pedido de compra** — criar a partir de cotação ou direto quando permitido; informar itens, unidade, prazo, fornecedor, condição de pagamento, frete, observações; submeter aprovação; enviar ao fornecedor; acompanhar confirmação.

**6.4 Recebimento** — receber total ou parcial, registrar divergência, conferir XML/quantidade/lote/validade, registrar avaria, definir endereço, gerar entrada de estoque, bloquear saldo em caso de pendência, acionar devolução ao fornecedor.

**6.5 Fornecedor** — consultar dados, histórico de compras, score, atrasos, divergências, condições comerciais, documentos e contratos; registrar avaliação; bloquear fornecedor quando permitido.

**6.6 Reposição inteligente** — sugerir compra por cobertura, giro, sazonalidade ou ruptura projetada; evitar excesso de estoque; comparar comprar vs. transferir; simular impacto financeiro e em preço/margem.

## 7. Entidades principais

```text
purchase_request
purchase_request_line
purchase_quote
purchase_quote_line
supplier_offer
purchase_order
purchase_order_line
purchase_receipt
purchase_receipt_line
purchase_divergence
supplier
supplier_score
supplier_contract
supplier_condition
purchase_cost_snapshot
purchase_approval
purchase_replenishment_suggestion
```

Entidades reutilizadas:

| Entidade | Origem |
|---|---|
| Produto | Produto/Catálogo |
| Unidade | Organizational Engine |
| Estoque, lote, validade e local | Stock Engine |
| NF-e/XML de entrada | Fiscal Engine |
| Tributos | Tax Service |
| Contas a pagar | Domínio Financeiro |
| Custo para margem/preço | Pricing Service |
| Arquivos e contratos | File Service |
| Fornecedor como pessoa/empresa | Resource/Party |

## 8. Lifecycles

**Requisição:** `draft → submitted → approved → converted_to_quote_or_order`
Estados alternativos: `rejected, cancelled, expired, merged`

**Cotação:** `created → sent → responses_received → under_analysis → selected`
Estados alternativos: `expired, cancelled, no_response, reopened`

**Pedido de compra:** `draft → pending_approval → approved → sent_to_supplier → confirmed → partially_received → received → closed`
Estados alternativos: `rejected, cancelled, delayed, divergent, returned`

**Recebimento:** `scheduled → in_receipt → checked → accepted → posted_to_stock`
Estados alternativos: `partial, divergent, blocked, returned_to_supplier, fiscal_pending`

## 9. Custo de compra

**Componentes** — o custo distingue previsto e realizado: valor bruto, desconto, frete, seguro, despesas acessórias, impostos recuperáveis/não recuperáveis, bonificação, rateio, custo unitário previsto/realizado.

**Impacto em Pricing** — ao atualizar custo, Compras publica evento para Pricing, que pode recalcular margem estimada, sugerir novo preço, indicar produto abaixo da margem, impacto por tabela, necessidade de aprovação para manter preço antigo, ou simular repasse parcial/total do aumento.

**Impacto em Inventário** — ao receber produto, Estoque registra quantidade, lote, validade, local, custo snapshot, origem de compra e divergência se houver.

## 10. Processos principais

**Reposição por ruptura prevista:** Stock Engine detecta ruptura prevista → Purchasing Engine cria sugestão de reposição → usuário avalia comprar/transferir/ignorar → cotação solicitada quando necessário → pedido aprovado → fornecedor confirma prazo → Estoque e Analytics acompanham chegada prevista.

**Compra por pedido de venda sem saldo:** Comercial identifica venda sem saldo suficiente → Stock Engine indica indisponibilidade e chegada inexistente → BPO solicita avaliação de compra → Purchasing Engine cria requisição vinculada à venda → usuário decide compra, transferência ou promessa de prazo.

**Recebimento com XML:** XML de entrada é importado → Fiscal Engine valida documento → Purchasing Engine compara XML com pedido → Tax Service valida requisitos tributários quando necessário → recebimento operacional confere produtos → Stock Engine registra entrada → Financeiro cria título a pagar.

**Recebimento divergente:** operador identifica quantidade/produto/lote/validade divergente → Purchasing Engine abre divergência → Estoque pode bloquear saldo → Fiscal avalia efeito documental → Financeiro pode bloquear pagamento → fornecedor é notificado → divergência é resolvida por aceite, devolução, complemento ou desconto.

**Reavaliar fornecedor:** pedido fecha → sistema compara prazo prometido, prazo real, divergências e ocorrências → Supplier Score é atualizado → Compras usa score nas próximas cotações.

## 11. UI/UX operacional

**Tela de compras** — orientada a decisão, não apenas lista de pedidos: fila de necessidades de compra, cotações em aberto, pedidos pendentes de aprovação, pedidos atrasados, recebimentos previstos, divergências de recebimento, score de fornecedores, impacto em estoque e preço.

**Tabela** — colunas: pedido/requisição, fornecedor, unidade, tipo, status, prazo previsto, valor, impacto, aprovação, detalhes, ações. Vão para drawer: itens, condição de pagamento, frete, impostos, custo previsto/realizado, lote e validade esperados, histórico de cotações, comparativo de fornecedores, XML/documentos, recebimentos, divergências, auditoria.

**Drawer de compra** — blocos: resumo do pedido, necessidade que originou a compra, fornecedor, itens, cotações, custo, impacto em estoque/preço, recebimento, fiscal, financeiro, timeline, ações permitidas.

**Fila de atenção `!`** — pedido atrasado, produto crítico sem fornecedor, cotação vencendo, pedido aguardando aprovação, recebimento divergente, XML divergente, custo acima do esperado, fornecedor com score em queda.

**Leitura de compras `?`** — por que comprar agora, comprar ou transferir, fornecedor recomendado, impacto em ruptura, impacto em margem, risco de atraso, explicação de divergência.

## 12. APIs conceituais

```http
GET /purchasing/requests
POST /purchasing/requests
GET /purchasing/requests/{request_id}
POST /purchasing/requests/{request_id}/submit
POST /purchasing/requests/{request_id}/approve
GET /purchasing/quotes
POST /purchasing/quotes
POST /purchasing/quotes/{quote_id}/send
POST /purchasing/quotes/{quote_id}/select-offer
GET /purchasing/orders
POST /purchasing/orders
GET /purchasing/orders/{order_id}
POST /purchasing/orders/{order_id}/approve
POST /purchasing/orders/{order_id}/confirm
POST /purchasing/orders/{order_id}/cancel
POST /purchasing/receipts
POST /purchasing/receipts/{receipt_id}/confirm
POST /purchasing/divergences
POST /purchasing/divergences/{divergence_id}/resolve
GET /purchasing/suppliers/{supplier_id}/score
GET /purchasing/replenishment-suggestions
```

## 13. Eventos

**Publicados:**
```text
purchasing.request_created
purchasing.request_submitted
purchasing.request_approved
purchasing.quote_created
purchasing.quote_sent
purchasing.offer_received
purchasing.offer_selected
purchasing.order_created
purchasing.order_approved
purchasing.order_sent
purchasing.order_confirmed
purchasing.order_delayed
purchasing.order_cancelled
purchasing.receipt_started
purchasing.receipt_accepted
purchasing.receipt_divergent
purchasing.receipt_closed
purchasing.divergence_opened
purchasing.divergence_resolved
purchasing.cost_snapshot_updated
purchasing.supplier_score_updated
```

**Consumidos:**
```text
inventory.rupture_predicted
inventory.lot_expiring
inventory.stock_received
inventory.count_divergence_found
commercial.sale_pending_stock
fiscal.document.authorized
fiscal.document.rejected
financial.payment_overdue
pricing.policy_updated
integration.supplier_message_received
file.available
```

## 14. Permissões

Mínimas: `purchasing.request.view, purchasing.request.create, purchasing.request.approve, purchasing.quote.view, purchasing.quote.create, purchasing.quote.send, purchasing.offer.select, purchasing.order.view, purchasing.order.create, purchasing.order.approve, purchasing.order.cancel, purchasing.receipt.view, purchasing.receipt.confirm, purchasing.divergence.create, purchasing.divergence.resolve, purchasing.supplier.view, purchasing.supplier_score.view, purchasing.cost.view, purchasing.export`.

Sensíveis: aprovar compra, escolher fornecedor fora da recomendação, alterar custo, cancelar pedido aprovado, aceitar recebimento divergente, liberar pagamento com divergência, bloquear fornecedor, consultar custo detalhado, exportar compras.

## 15. Inteligência artificial

O Copiloto de Compras responde com base em estoque, giro, ruptura, fornecedor, custo, prazo, financeiro e histórico.

Perguntas esperadas: "Por que preciso comprar este produto agora?", "Qual fornecedor devo escolher?", "Comprar ou transferir entre unidades?", "Esse aumento de custo deve alterar o preço?", "Qual compra está atrasada e impacta venda?", "Qual fornecedor atrasou mais no mês?", "O XML recebido diverge do pedido?", "Esse pedido vai gerar excesso de estoque?"

Tools candidatas:
```text
purchasing_get_request
purchasing_get_order
purchasing_get_supplier_score
purchasing_compare_offers
purchasing_explain_replenishment
purchasing_simulate_buy_vs_transfer
purchasing_get_receipt_divergences
purchasing_get_cost_impact
purchasing_predict_supplier_delay
purchasing_list_pending_approvals
```

Resposta ruim: "O módulo de compras recomenda avaliar variáveis de fornecedor."
Resposta melhor: "Recomendo comprar 48 unidades do fornecedor Mobil Nordeste. Ele não é o menor preço unitário, mas entrega em 3 dias, tem 96% de pontualidade e evita ruptura prevista na Matriz para segunda-feira. O fornecedor mais barato tem lead time de 9 dias e aumentaria o risco de perda de venda."

## 16. Indicadores

Compras em aberto, pendentes de aprovação, cotações em andamento, pedidos atrasados, recebimentos previstos e divergentes, lead time médio, economia por negociação, variação de custo, custo por fornecedor, fill rate de fornecedor, score de fornecedor, compras emergenciais, ruptura evitada, excesso gerado por compra, valor comprado por unidade, valor a receber em bonificação, impacto de compra no preço sugerido.

## 17. Auditoria

Auditar: requisição criada, aprovação/reprovação, cotação enviada, oferta escolhida, escolha fora da recomendação, pedido criado/aprovado/cancelado, custo alterado, recebimento confirmado, divergência aberta/resolvida, aceite de divergência, bloqueio de fornecedor, exportação, consulta de custo.

Dados obrigatórios: usuário, unidade, fornecedor, pedido/requisição, valor anterior, valor novo, motivo, documento origem, horário, correlation id.

## 18. Observabilidade

Métricas: `purchasing_request_cycle_time_hours, purchasing_quote_response_time_hours, purchasing_order_approval_time_hours, purchasing_supplier_delay_count, purchasing_receipt_divergence_count, purchasing_cost_variation_percent, purchasing_emergency_purchase_count, purchasing_replenishment_suggestion_count, purchasing_supplier_score_update_count, purchasing_order_integration_failure_count`.

Alertas: pedido crítico atrasado, fornecedor com score caindo, custo subiu acima do limite, cotação sem resposta, pedido pendente de aprovação, recebimento divergente, produto crítico sem fornecedor ativo, compra emergencial recorrente, excesso previsto após compra.

## 19. Regras de consistência

Compra aprovada precisa de fornecedor, unidade, itens, prazo e condição. Pedido acima de alçada exige aprovação. Recebimento divergente não pode atualizar estoque livre sem tratamento. XML divergente bloqueia fluxo quando regra fiscal exigir. Custo atualizado gera snapshot versionado. Pedido cancelado não pode gerar recebimento. Recebimento parcial mantém saldo pendente. Escolha de fornecedor fora do menor custo exige justificativa. Compra emergencial precisa de motivo. Compras não alteram saldo, preço nem geram baixa financeira diretamente.

## 20. UI/UX esperada

A página de Compras deve ser confortável para decisão e acompanhamento: visão por unidade e consolidada, fila de necessidades, tabela de pedidos, cards compactos apenas para indicadores essenciais, drawer completo por pedido, comparativo de fornecedores, filtros por prazo/status/fornecedor/unidade/impacto, busca natural, botão `!` para fila de atenção, botão `?` para leitura de compras, indicadores visuais de atraso/divergência/custo.

Evitar: expor todos os campos na tabela, misturar XML/estoque/financeiro na linha principal, cards demais no topo, textos longos competindo com tabela, fornecedor sem score, custo sem explicação, recebimento divergente sem próxima ação.

## 21. Critérios de aceite

- Purchasing Engine controla requisição, cotação, pedido e recebimento.
- Compra nasce de necessidade rastreável ou justificativa manual.
- Fornecedor tem score operacional.
- Cotações permitem comparação objetiva.
- Pedido tem lifecycle claro.
- Recebimento trata lote, validade e divergência.
- Estoque continua dono do saldo.
- Fiscal continua dono do documento fiscal.
- Financeiro continua dono do dinheiro.
- Pricing consome custo atualizado por evento/snapshot.
- IA responde com contexto de fornecedor, prazo, custo e estoque.
- Eventos alimentam Search, Analytics, Auditoria e read models.

## 22. Fora de escopo nesta versão

Portal completo do fornecedor, marketplace de fornecedores, EDI completo, contrato jurídico completo, importação automática universal de catálogo externo, compras internacionais, algoritmo final de previsão de demanda.

## 23. Próximos passos

1. Criar Spec do Domínio Produto/Catálogo.
2. Criar Spec do Domínio Pessoas+.
3. Criar Spec do Domínio CRM/Relacionamento.
4. Mapear futura página de Compras contra este spec.
5. Definir mocks de fornecedor, cotação, pedido, recebimento e divergência.