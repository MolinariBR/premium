# Spec — Dominio Comercial

Versao: 0.1  
Status: Proposta tecnica inicial  
Data: 20/07/2026  
Base arquitetural: ADR-001, ADR-002, ADR-007, ADR-019B, ADR-019C, ADR-020, Stack.md, Specs/platform-services/pricing.md

## 1. Objetivo

Definir o Dominio Comercial do Premium Lub ERP.

O Dominio Comercial e responsavel pelo ciclo comercial da empresa, desde atendimento e orcamento ate venda, politicas comerciais, canais, contratos, comissoes e relacionamento comercial com clientes.

Ele responde:

- O que vender?
- Para quem vender?
- Em qual canal vender?
- Sob qual politica comercial?
- Qual vendedor e responsavel?
- Qual status comercial da negociacao?
- Quando converter orcamento em venda?
- Quando exigir aprovacao comercial?

## 2. Limite de responsabilidade

O Dominio Comercial nao deve absorver responsabilidades de Platform Services.

| Responsabilidade | Dono |
|---|---|
| Politicas comerciais | Dominio Comercial |
| Processo comercial especializado | Commercial Engine |
| Preco, margem, desconto, comissao e Flex calculados | Pricing Service |
| Validacao tributaria | Tax Service |
| Emissao fiscal | Fiscal Engine |
| Contas a receber e baixas | Dominio Financeiro |
| Estoque fisico, separacao e disponibilidade | Dominio Operacional / Stock Engine |
| Comunicacao tecnica com externos | Integration Service |
| Mensagens, templates e canais | Communication Service |
| Coordenacao de venda completa | BPO |
| Permissoes | Permission & Security Service |
| Auditoria | Audit Service |

## 3. Problema

Em ERPs tradicionais, vendas misturam comercial, estoque, fiscal, financeiro, logistica, comissao e atendimento em uma unica operacao.

Isso gera:

- Tela de venda cheia de regra escondida.
- Preco calculado em mais de um lugar.
- Desconto sem explicacao.
- Comissao inconsistente.
- Cliente sem contexto.
- Orcamento que nao revalida preco.
- Venda que tenta faturar sem estoque.
- Fiscal e financeiro acoplados ao pedido.
- Dificuldade para canais diferentes: balcao, atacado, WhatsApp, e-commerce e marketplace.

O Dominio Comercial deve modelar a intencao comercial e delegar capacidades transversais aos Platform Services.

## 4. Decisao

O Premium Lub ERP deve implementar o Dominio Comercial como Business Domain, com Commercial Engine para execucao especializada e contratos claros com Platform Services.

Fluxo conceitual de venda:

```text
Canal de venda
↓
Atendimento / Carrinho / Orcamento
↓
Workflow cria documento comercial
↓
BPO coordena processo
↓
Commercial Engine valida ciclo comercial
↓
Pricing Service calcula preco, margem, comissao e Flex
↓
Stock Engine valida disponibilidade/reserva
↓
Tax Service valida impacto fiscal
↓
Financeiro prepara contas a receber
↓
Fiscal Engine emite documento fiscal quando aplicavel
↓
Communication Service envia recibos/notificacoes
↓
Eventos alimentam Audit, Analytics, Search e IA
```

## 5. Principios

### 5.1 Comercial fala linguagem de negocio

O usuario deve lidar com:

- Cliente.
- Orcamento.
- Venda.
- Carrinho.
- Pedido.
- Canal.
- Vendedor.
- Tabela.
- Campanha.
- Aprovacao.

Nao com conceitos internos de ERP tecnico.

### 5.2 Orcamento e venda sao documentos comerciais

Orcamento e venda devem ser tratados como documentos de negocio com lifecycle.

### 5.3 PDV e uma experiencia comercial, nao outro dominio

PDV e uma interface/fluxo do Dominio Comercial.

Ele usa:

- Search para buscar produto/cliente.
- Pricing para preco.
- Estoque para disponibilidade.
- Tax para validacao fiscal.
- Financeiro para pagamento/recebimento.
- Reporting para recibo/orcamento.

### 5.4 Politica comercial pertence ao dominio

Pricing Service executa calculo.

Mas regras como campanha, limite comercial, publico alvo, tabela preferencial, elegibilidade e estrategia pertencem ao Dominio Comercial.

### 5.5 Venda nao deve conhecer detalhes de integracao externa

Venda nao chama SEFAZ, banco, WhatsApp ou marketplace diretamente.

Ela emite eventos e solicita processos ao BPO.

## 6. Capacidades

### 6.1 Commercial Engine

Responsavel por:

- Lifecycle comercial.
- Validacao de status.
- Conversao de orcamento em venda.
- Politicas comerciais de alto nivel.
- Regras de canal.
- Elegibilidade de campanha.
- Controle de vendedor.
- Composicao comercial de pedido.

### 6.2 Orcamentos

Deve permitir:

- Criar orcamento.
- Simular condicoes.
- Vincular cliente.
- Vincular vendedor.
- Definir validade.
- Gerar PDF.
- Enviar ao cliente.
- Revalidar antes de converter.
- Converter em venda.

### 6.3 Vendas

Deve permitir:

- Criar venda.
- Adicionar/remover itens.
- Validar cliente.
- Validar tabela.
- Validar estoque.
- Validar preco.
- Fechar venda.
- Cancelar venda conforme regra.
- Gerar eventos comerciais.

### 6.4 PDV

Deve permitir:

- Buscar cliente.
- Buscar produto/servico.
- Ver estoque e chegada prevista.
- Ver marca e fornecedor.
- Adicionar item.
- Ajustar quantidade.
- Usar desconto autorizado.
- Usar Flex autorizado.
- Exibir comissao do vendedor.
- Finalizar venda.
- Gerar recibo/NF-e quando aplicavel.

### 6.5 Canais

Canais iniciais:

```text
balcao
atacado
whatsapp
ecommerce
marketplace
oficina
telefone
representante
```

### 6.6 Contratos comerciais

Devem suportar:

- Cliente contrato.
- Tabela especifica.
- Condicao de pagamento.
- Limite comercial.
- Produtos cobertos.
- Vigencia.
- Politica de desconto.

### 6.7 Campanhas

Devem suportar:

- Periodo.
- Unidade.
- Canal.
- Categoria.
- Produto.
- Cliente alvo.
- Desconto.
- Combo.
- Brinde.
- Condicao de margem.

## 7. Entidades principais

### 7.1 Entidades do dominio

```text
commercial_opportunity
commercial_quote
commercial_order
commercial_sale
commercial_cart
commercial_cart_item
commercial_channel
commercial_campaign
commercial_contract
commercial_policy
seller_assignment
commission_context
```

### 7.2 Entidades reutilizadas

| Entidade | Origem |
|---|---|
| Cliente | Resource/Party |
| Vendedor | Identity/Resource |
| Produto/Servico | Asset/Catalog |
| Unidade | Organization/Place |
| Documento | Universal Document |
| Transacao | Universal Transaction |

## 8. Lifecycles

### 8.1 Orcamento

```text
draft
priced
sent
accepted
expired
converted
cancelled
```

### 8.2 Venda

```text
draft
priced
stock_checked
payment_pending
closed
in_separation
invoiced
delivered
cancelled
```

### 8.3 Carrinho PDV

```text
empty
active
customer_selected
priced
ready_to_checkout
completed
abandoned
```

## 9. Processos principais

### 9.1 Criar orcamento

```text
Usuario inicia orcamento
↓
Seleciona cliente ou cria prospect
↓
Adiciona itens
↓
Pricing simula preco
↓
Commercial Engine valida politica
↓
Reporting gera PDF se solicitado
↓
Communication envia ao cliente se solicitado
↓
Evento quote.created
```

### 9.2 Converter orcamento em venda

```text
Cliente aceita orcamento
↓
BPO inicia conversao
↓
Commercial Engine valida validade/status
↓
Pricing revalida preco
↓
Stock Engine valida disponibilidade
↓
Tax Service valida contexto fiscal
↓
Venda e criada/fechada conforme regra
↓
Eventos quote.converted e sale.created
```

### 9.3 Fechar venda PDV

```text
Carrinho pronto
↓
Cliente selecionado ou consumidor final
↓
Pricing valida preco, desconto, comissao e Flex
↓
Permission valida acoes sensiveis
↓
Stock reserva ou baixa conforme politica
↓
Financeiro registra recebimento/conta
↓
Fiscal emite documento se aplicavel
↓
Reporting gera recibo
↓
Communication envia recibo/NF-e
↓
Eventos sale.closed, transaction.created, commission.calculated
```

## 10. Contratos com Platform Services

### 10.1 Pricing Service

Usado para:

- Simular preco.
- Validar desconto.
- Calcular margem.
- Calcular comissao.
- Calcular Flex.
- Explicar preco.
- Retornar aprovacao necessaria.

### 10.2 Permission Service

Usado para:

- Criar venda.
- Cancelar venda.
- Aplicar desconto.
- Usar Flex.
- Aprovar excecao.
- Ver custo/margem.
- Exportar relatorio comercial.

### 10.3 Search Service

Usado para:

- Buscar cliente.
- Buscar produto.
- Buscar servico.
- Buscar orcamento.
- Buscar venda.
- Busca natural em historico comercial.

### 10.4 Audit Service

Registra:

- Criacao de orcamento.
- Conversao.
- Fechamento.
- Cancelamento.
- Desconto.
- Uso de Flex.
- Alteracao de cliente.
- Exportacao.

### 10.5 Reporting Service

Gera:

- Orcamento PDF.
- Recibo.
- Pedido.
- Relatorio comercial.

### 10.6 AI Service

Responde:

- Por que a margem caiu?
- Qual cliente devo reativar?
- Qual produto complementar oferecer?
- Posso dar desconto sem aprovacao?
- O que falta para fechar a venda?

## 11. APIs conceituais

### 11.1 Orcamentos

```http
POST /commercial/quotes
GET /commercial/quotes/{quote_id}
POST /commercial/quotes/{quote_id}/items
POST /commercial/quotes/{quote_id}/price
POST /commercial/quotes/{quote_id}/send
POST /commercial/quotes/{quote_id}/convert
POST /commercial/quotes/{quote_id}/cancel
```

### 11.2 Vendas

```http
POST /commercial/sales
GET /commercial/sales/{sale_id}
POST /commercial/sales/{sale_id}/items
POST /commercial/sales/{sale_id}/price
POST /commercial/sales/{sale_id}/close
POST /commercial/sales/{sale_id}/cancel
```

### 11.3 PDV

```http
POST /commercial/pdv/sessions
GET /commercial/pdv/sessions/{session_id}
POST /commercial/pdv/sessions/{session_id}/customer
POST /commercial/pdv/sessions/{session_id}/items
PATCH /commercial/pdv/sessions/{session_id}/items/{item_id}
DELETE /commercial/pdv/sessions/{session_id}/items/{item_id}
POST /commercial/pdv/sessions/{session_id}/checkout
```

## 12. Eventos

### 12.1 Eventos publicados

```text
commercial.quote.created
commercial.quote.priced
commercial.quote.sent
commercial.quote.accepted
commercial.quote.expired
commercial.quote.converted
commercial.sale.created
commercial.sale.priced
commercial.sale.closed
commercial.sale.cancelled
commercial.cart.item_added
commercial.cart.item_removed
commercial.customer.selected
commercial.discount.requested
commercial.flex.requested
commercial.commission.context_created
```

### 12.2 Eventos consumidos

```text
pricing.validation.completed
pricing.approval.required
pricing.flex.generated
pricing.flex.used
stock.reservation.confirmed
stock.reservation.failed
tax.validation.completed
invoice.issued
transaction.created
payment.received
customer.updated
campaign.updated
```

## 13. Permissoes

### 13.1 Permissoes recomendadas

```text
commercial.quote.create
commercial.quote.view
commercial.quote.send
commercial.quote.convert
commercial.quote.cancel
commercial.sale.create
commercial.sale.view
commercial.sale.close
commercial.sale.cancel
commercial.pdv.open
commercial.pdv.checkout
commercial.discount.request
commercial.discount.approve
commercial.flex.use
commercial.margin.view
commercial.cost.view
commercial.commission.view
commercial.export
```

### 13.2 Dados sensiveis

Nem todo usuario deve ver:

- Custo.
- Margem real.
- Comissao de outros vendedores.
- Politica interna de Flex.
- Ranking completo.
- Dados financeiros do cliente.

## 14. UI/UX esperada

### 14.1 Vendas

A pagina de vendas deve priorizar PDV/orcamento quando esse for o fluxo ativo.

Historico, pipeline e analitico podem existir, mas nao devem competir com a experiencia principal do vendedor.

### 14.2 PDV

O PDV deve ser funcional:

- Busca de cliente e produto.
- Modo tabela e modo grid.
- Fotos de produtos.
- Controle + e - por item.
- Carrinho lateral.
- Remover item.
- Cliente carregado abaixo da busca.
- Drawer de detalhes do cliente.
- Historico de compras.
- Estoque e previsao de chegada.
- Marca e fornecedor.
- Comissao e Flex em local unico e nao repetitivo.

### 14.3 Orcamento

Orcamento deve ser tratado como fluxo proprio, nao apenas botao.

Deve permitir:

- Montar itens.
- Simular condicoes.
- Gerar PDF.
- Enviar.
- Converter em venda.

## 15. IA

### 15.1 Copiloto Comercial

Perguntas esperadas:

```text
Qual produto posso oferecer junto?
Por que este cliente esta ha 39 dias sem comprar?
Posso usar Flex nesta venda?
Quanto posso dar de desconto sem aprovacao?
Essa venda esta abaixo da margem?
Qual item esta reduzindo minha comissao?
```

### 15.2 Tools candidatas

```text
commercial_get_customer_context
commercial_get_purchase_history
commercial_get_cart_context
commercial_suggest_upsell
commercial_validate_quote_conversion
commercial_get_seller_performance
commercial_explain_sale_margin
```

## 16. Analytics

Indicadores comerciais:

- Receita.
- Margem.
- Ticket medio.
- Conversao de orcamento.
- Vendas por canal.
- Vendas por vendedor.
- Clientes reativados.
- Produtos complementares vendidos.
- Flex gerado/usado.
- Comissao.
- Campanhas.
- Ranking comercial.

Esses indicadores devem vir de read models/projections, nao de consultas diretas no PDV.

## 17. Auditoria

Auditar:

- Desconto aplicado.
- Desconto negado.
- Uso de Flex.
- Cancelamento.
- Conversao de orcamento.
- Alteracao de vendedor.
- Venda abaixo da margem.
- Consulta de custo.
- Exportacao.

## 18. Observabilidade

Metricas:

```text
commercial_quote_created_count
commercial_quote_conversion_rate
commercial_sale_closed_count
commercial_sale_cancelled_count
commercial_pdv_checkout_latency_ms
commercial_discount_approval_required_count
commercial_flex_used_amount
commercial_cart_abandonment_count
```

Alertas:

- PDV com erro alto.
- Checkout lento.
- Conversao de orcamento caindo.
- Muitos descontos exigindo aprovacao.
- Flex usado fora do padrao.
- Venda cancelada acima do normal.

## 19. Criterios de aceite

Este Spec sera considerado implementado quando:

- Orcamento e venda tiverem lifecycle claro.
- PDV consumir Search, Pricing, Permission e Audit.
- Pricing for fonte unica de preco/margem/comissao/Flex.
- Tax validar venda antes de emissao fiscal.
- BPO coordenar fechamento de venda.
- Estoque for validado por contrato com Dominio Operacional.
- Cliente for tratado como Party/Resource, nao tabela isolada.
- Eventos comerciais forem publicados.
- Acoes sensiveis forem auditadas.
- IA responder usando contexto comercial autorizado.
- UI de vendas conseguir operar PDV e orcamento sem duplicidade de contexto.

## 20. Fora de escopo nesta versao

Nao sera definido agora:

- Regra contabil final de comissao.
- Algoritmo definitivo de sugestao de upsell.
- Marketplace especifico.
- Motor completo de CRM.
- Politicas comerciais reais finais da Premium Lub.
- Implementacao final de e-commerce.

## 21. Proximos passos

1. Criar Spec do Dominio Financeiro.
2. Mapear entidades comerciais para documentos universais.
3. Definir contrato OpenAPI de PDV, vendas e orcamentos.
4. Definir read models comerciais iniciais.
5. Integrar Pricing Service ao fluxo comercial.
6. Definir eventos comerciais com schema.
7. Revisar pagina de Vendas para aderencia a este Spec.
