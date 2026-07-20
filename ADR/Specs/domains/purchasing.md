# Spec — Dominio Compras

Versao: 1.0  
Status: proposta operacional  
Data: 20/07/2026  
Base arquitetural: ADR-002, ADR-007, ADR-008, ADR-010, ADR-019B, ADR-019C, ADR-020, Stack.md, Specs/domains/inventory.md, Specs/domains/financial.md, Specs/domains/fiscal.md, Specs/platform-services/pricing.md

## 1. Objetivo

Definir o Dominio Compras do Premium Lub ERP.

Este dominio e responsavel por requisicao de compra, cotacao, fornecedor, negociacao, pedido de compra, recebimento operacional, divergencia de recebimento, avaliacao de fornecedor e formacao de custo de reposicao.

Ele responde:

- O que precisa ser comprado?
- Por que precisa comprar?
- Qual unidade precisa?
- Qual fornecedor atende melhor?
- Qual prazo de entrega?
- Qual custo previsto?
- O pedido foi aprovado?
- O produto chegou?
- O que chegou diverge do pedido?
- Qual impacto da compra no estoque, custo, preco e financeiro?

## 2. Limite de responsabilidade

Compras nao deve assumir responsabilidades de Estoque, Fiscal, Financeiro ou Pricing.

| Responsabilidade | Dono |
|---|---|
| Requisicao, cotacao, negociacao, pedido de compra e fornecedor | Dominio Compras / Purchasing Engine |
| Saldo, localizacao, lote, validade e recebimento em estoque | Stock Engine |
| Documento fiscal de entrada, XML e lifecycle fiscal | Fiscal Engine |
| Tributos e validacao fiscal/tributaria | Tax Service |
| Contas a pagar, vencimentos, baixas e conciliacao | Dominio Financeiro |
| Preco, margem e impacto comercial | Pricing Service |
| Coordenacao compra + estoque + fiscal + financeiro | BPO |
| Comunicacao com fornecedor | Communication Service |
| Integracao com portal fornecedor, e-mail, EDI ou marketplace | Integration Service |
| Contratos, anexos, XML e evidencias | File Service |
| Permissoes e auditoria | Permission & Security / Audit |
| Relatorios e impressao | Reporting & Print |

## 3. Problema

Compras em ERP tradicional costuma ser tratada como uma tela de pedido e nao como um processo de decisao.

Isso gera:

- compra feita sem cruzar giro, cobertura e ruptura;
- fornecedor escolhido sem score operacional;
- custo novo nao explicado no preco;
- pedido aprovado sem impacto financeiro claro;
- recebimento divergente tratado fora do fluxo;
- XML de entrada, estoque e financeiro desacoplados;
- produto chegando sem lote, validade ou endereco definido;
- falta de visibilidade sobre atrasos de fornecedor;
- pouca previsao sobre excesso, capital parado e necessidade real.

O Dominio Compras deve transformar reposicao e compra em um fluxo guiado por necessidade, custo, prazo, risco e impacto operacional.

## 4. Decisao

O Premium Lub ERP deve implementar um Purchasing Engine como motor especializado do Dominio Compras.

Fluxo conceitual:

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

Compras cria a intencao e o contrato comercial com fornecedor. Estoque, Fiscal, Financeiro e Pricing executam seus efeitos por contratos proprios.

## 5. Principios

### 5.1 Compra nasce de necessidade

Compra deve ser sugerida por:

- ruptura prevista;
- estoque abaixo do minimo;
- pedido de venda sem saldo;
- cobertura baixa;
- sazonalidade;
- lote vencendo;
- contrato de fornecimento;
- campanha comercial;
- reposicao manual justificada.

### 5.2 Fornecedor precisa ter score

Fornecedor nao deve ser escolhido apenas por preco.

O score deve considerar:

- prazo;
- atraso;
- qualidade;
- divergencia de entrega;
- custo total;
- condicao de pagamento;
- historico de devolucao;
- confiabilidade fiscal;
- recorrencia de ruptura apos compra.

### 5.3 Custo de compra precisa ser explicavel

Novo custo deve carregar:

- valor do produto;
- frete;
- impostos;
- descontos;
- bonificacoes;
- despesas acessorias;
- custo estimado;
- custo real apos recebimento/documento.

### 5.4 Recebimento nao e apenas confirmar pedido

Recebimento deve validar:

- quantidade;
- produto;
- lote;
- validade;
- avaria;
- divergencia;
- documento fiscal;
- endereco de estoque;
- impacto de custo.

### 5.5 Compra nao altera preco diretamente

Compra atualiza custo e publica eventos.

Pricing decide se deve recalcular preco, margem, tabela ou alerta comercial.

### 5.6 Compra nao cria pagamento diretamente

Compra aprovada e recebida pode gerar efeito financeiro.

Financeiro decide titulo, vencimento, baixa e conciliacao.

## 6. Capacidades

### 6.1 Requisicao de compra

Deve permitir:

- criar requisicao manual;
- criar requisicao por ruptura prevista;
- criar requisicao por estoque minimo;
- criar requisicao por venda sem saldo;
- associar unidade;
- associar centro de resultado;
- priorizar;
- justificar;
- anexar evidencias;
- acompanhar status.

### 6.2 Cotacao

Deve permitir:

- solicitar cotacao a varios fornecedores;
- comparar preco;
- comparar prazo;
- comparar condicao de pagamento;
- comparar frete;
- comparar disponibilidade;
- registrar validade da proposta;
- anexar proposta;
- escolher fornecedor;
- justificar escolha.

### 6.3 Pedido de compra

Deve permitir:

- criar pedido a partir de cotacao;
- criar pedido direto quando permitido;
- informar itens;
- informar unidade;
- informar prazo;
- informar fornecedor;
- informar condicao de pagamento;
- informar frete;
- informar observacoes;
- submeter aprovacao;
- enviar ao fornecedor;
- acompanhar confirmacao.

### 6.4 Recebimento

Deve permitir:

- receber total;
- receber parcial;
- registrar divergencia;
- conferir XML;
- conferir quantidade;
- conferir lote;
- conferir validade;
- registrar avaria;
- definir endereco;
- gerar entrada de estoque;
- bloquear saldo em caso de pendencia;
- acionar devolucao ao fornecedor.

### 6.5 Fornecedor

Deve permitir:

- consultar dados do fornecedor;
- consultar historico de compras;
- consultar score;
- consultar atrasos;
- consultar divergencias;
- consultar condicoes comerciais;
- consultar documentos e contratos;
- registrar avaliacao;
- bloquear fornecedor quando permitido.

### 6.6 Reposicao inteligente

Deve permitir:

- sugerir compra por cobertura;
- sugerir compra por giro;
- sugerir compra por sazonalidade;
- sugerir compra por ruptura projetada;
- evitar excesso de estoque;
- comparar comprar vs transferir;
- simular impacto financeiro;
- simular impacto em preco/margem.

## 7. Entidades principais

### 7.1 Entidades do dominio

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

### 7.2 Entidades reutilizadas

| Entidade | Origem |
|---|---|
| Produto | Produto/Catalogo |
| Unidade | Organizational Engine |
| Estoque, lote, validade e local | Stock Engine |
| NF-e/XML de entrada | Fiscal Engine |
| Tributos | Tax Service |
| Contas a pagar | Dominio Financeiro |
| Custo para margem/preco | Pricing Service |
| Arquivos e contratos | File Service |
| Fornecedor como pessoa/empresa | Resource/Party |

## 8. Lifecycles

### 8.1 Requisicao

```text
draft
↓
submitted
↓
approved
↓
converted_to_quote_or_order
```

Estados alternativos:

```text
rejected
cancelled
expired
merged
```

### 8.2 Cotacao

```text
created
↓
sent
↓
responses_received
↓
under_analysis
↓
selected
```

Estados alternativos:

```text
expired
cancelled
no_response
reopened
```

### 8.3 Pedido de compra

```text
draft
↓
pending_approval
↓
approved
↓
sent_to_supplier
↓
confirmed
↓
partially_received
↓
received
↓
closed
```

Estados alternativos:

```text
rejected
cancelled
delayed
divergent
returned
```

### 8.4 Recebimento

```text
scheduled
↓
in_receipt
↓
checked
↓
accepted
↓
posted_to_stock
```

Estados alternativos:

```text
partial
divergent
blocked
returned_to_supplier
fiscal_pending
```

## 9. Custo de compra

### 9.1 Componentes

O custo de compra deve distinguir custo previsto e custo realizado.

Componentes:

- valor bruto;
- desconto;
- frete;
- seguro;
- despesas acessorias;
- impostos recuperaveis;
- impostos nao recuperaveis;
- bonificacao;
- rateio;
- custo unitario previsto;
- custo unitario realizado.

### 9.2 Impacto em Pricing

Ao atualizar custo, Compras deve publicar evento para Pricing.

Pricing pode:

- recalcular margem estimada;
- sugerir novo preco;
- indicar produto abaixo da margem;
- indicar impacto por tabela;
- indicar necessidade de aprovacao para manter preco antigo;
- simular repasse parcial ou total do aumento.

### 9.3 Impacto em Inventario

Ao receber produto, Estoque deve registrar:

- quantidade;
- lote;
- validade;
- local;
- custo snapshot;
- origem de compra;
- divergencia se houver.

## 10. Processos principais

### 10.1 Reposicao por ruptura prevista

1. Stock Engine detecta ruptura prevista.
2. Purchasing Engine cria sugestao de reposicao.
3. Usuario avalia comprar, transferir ou ignorar.
4. Cotacao e solicitada quando necessario.
5. Pedido e aprovado.
6. Fornecedor confirma prazo.
7. Estoque e Analytics acompanham chegada prevista.

### 10.2 Compra por pedido de venda sem saldo

1. Comercial identifica venda sem saldo suficiente.
2. Stock Engine indica indisponibilidade e chegada inexistente.
3. BPO solicita avaliacao de compra.
4. Purchasing Engine cria requisicao vinculada a venda.
5. Usuario decide compra, transferencia ou promessa de prazo.

### 10.3 Recebimento com XML

1. XML de entrada e importado.
2. Fiscal Engine valida documento.
3. Purchasing Engine compara XML com pedido.
4. Tax Service valida requisitos tributarios quando necessario.
5. Recebimento operacional confere produtos.
6. Stock Engine registra entrada.
7. Financeiro cria titulo a pagar.

### 10.4 Recebimento divergente

1. Operador identifica quantidade, produto, lote ou validade divergente.
2. Purchasing Engine abre divergencia.
3. Estoque pode bloquear saldo.
4. Fiscal avalia efeito documental.
5. Financeiro pode bloquear pagamento.
6. Fornecedor e notificado.
7. Divergencia e resolvida por aceite, devolucao, complemento ou desconto.

### 10.5 Reavaliar fornecedor

1. Pedido fecha.
2. Sistema compara prazo prometido, prazo real, divergencias e ocorrencias.
3. Supplier Score e atualizado.
4. Compras usa score nas proximas cotacoes.

## 11. UI/UX operacional

### 11.1 Tela de compras

A tela deve ser orientada a decisao, nao apenas lista de pedidos.

Deve conter:

- fila de necessidades de compra;
- cotacoes em aberto;
- pedidos pendentes de aprovacao;
- pedidos atrasados;
- recebimentos previstos;
- divergencias de recebimento;
- score de fornecedores;
- impacto em estoque e preco.

### 11.2 Colunas visiveis na tabela

Colunas recomendadas:

- pedido/requisicao;
- fornecedor;
- unidade;
- tipo;
- status;
- prazo previsto;
- valor;
- impacto;
- aprovacao;
- detalhes;
- acoes.

Campos que devem ir para drawer:

- itens;
- condicao de pagamento;
- frete;
- impostos;
- custo previsto/realizado;
- lote e validade esperados;
- historico de cotacoes;
- comparativo de fornecedores;
- XML/documentos;
- recebimentos;
- divergencias;
- auditoria.

### 11.3 Drawer de compra

Blocos:

- resumo do pedido;
- necessidade que originou a compra;
- fornecedor;
- itens;
- cotacoes;
- custo;
- impacto em estoque;
- impacto em preco;
- recebimento;
- fiscal;
- financeiro;
- timeline;
- acoes permitidas.

### 11.4 Fila de atencao

A fila de atencao deve abrir em drawer por botao compacto `!`.

Itens esperados:

- pedido atrasado;
- produto critico sem fornecedor;
- cotacao vencendo;
- pedido aguardando aprovacao;
- recebimento divergente;
- XML divergente;
- custo acima do esperado;
- fornecedor com score em queda.

### 11.5 Leitura de compras

A leitura deve abrir por botao compacto `?`.

Conteudos esperados:

- por que comprar agora;
- comprar ou transferir;
- fornecedor recomendado;
- impacto em ruptura;
- impacto em margem;
- risco de atraso;
- explicacao de divergencia.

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

### 13.1 Eventos publicados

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

### 13.2 Eventos consumidos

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

## 14. Permissoes

Permissoes minimas:

- `purchasing.request.view`
- `purchasing.request.create`
- `purchasing.request.approve`
- `purchasing.quote.view`
- `purchasing.quote.create`
- `purchasing.quote.send`
- `purchasing.offer.select`
- `purchasing.order.view`
- `purchasing.order.create`
- `purchasing.order.approve`
- `purchasing.order.cancel`
- `purchasing.receipt.view`
- `purchasing.receipt.confirm`
- `purchasing.divergence.create`
- `purchasing.divergence.resolve`
- `purchasing.supplier.view`
- `purchasing.supplier_score.view`
- `purchasing.cost.view`
- `purchasing.export`

Permissoes sensiveis:

- aprovar compra;
- escolher fornecedor fora da recomendacao;
- alterar custo;
- cancelar pedido aprovado;
- aceitar recebimento divergente;
- liberar pagamento com divergencia;
- bloquear fornecedor;
- consultar custo detalhado;
- exportar compras.

## 15. Inteligencia artificial

O Copiloto de Compras deve responder com base em estoque, giro, ruptura, fornecedor, custo, prazo, financeiro e historico.

Perguntas esperadas:

- "Por que preciso comprar este produto agora?"
- "Qual fornecedor devo escolher?"
- "Comprar ou transferir entre unidades?"
- "Esse aumento de custo deve alterar o preco?"
- "Qual compra esta atrasada e impacta venda?"
- "Qual fornecedor atrasou mais no mes?"
- "O XML recebido diverge do pedido?"
- "Esse pedido vai gerar excesso de estoque?"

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

Resposta ruim:

```text
O modulo de compras recomenda avaliar variaveis de fornecedor.
```

Resposta melhor:

```text
Recomendo comprar 48 unidades do fornecedor Mobil Nordeste. Ele nao e o menor preco unitario, mas entrega em 3 dias, tem 96% de pontualidade e evita ruptura prevista na Matriz para segunda-feira. O fornecedor mais barato tem lead time de 9 dias e aumentaria o risco de perda de venda.
```

## 16. Indicadores

Indicadores minimos:

- compras em aberto;
- compras pendentes de aprovacao;
- cotacoes em andamento;
- pedidos atrasados;
- recebimentos previstos;
- recebimentos divergentes;
- lead time medio;
- economia por negociacao;
- variacao de custo;
- custo por fornecedor;
- fill rate de fornecedor;
- score de fornecedor;
- compras emergenciais;
- ruptura evitada;
- excesso gerado por compra;
- valor comprado por unidade;
- valor a receber em bonificacao;
- impacto de compra no preco sugerido.

## 17. Auditoria

Auditar:

- requisicao criada;
- aprovacao/reprovacao;
- cotacao enviada;
- oferta escolhida;
- escolha fora da recomendacao;
- pedido criado;
- pedido aprovado;
- pedido cancelado;
- custo alterado;
- recebimento confirmado;
- divergencia aberta;
- divergencia resolvida;
- aceite de divergencia;
- bloqueio de fornecedor;
- exportacao;
- consulta de custo.

Dados obrigatorios:

- usuario;
- unidade;
- fornecedor;
- pedido/requisicao;
- valor anterior;
- valor novo;
- motivo;
- documento origem;
- horario;
- correlation id.

## 18. Observabilidade

Metricas:

```text
purchasing_request_cycle_time_hours
purchasing_quote_response_time_hours
purchasing_order_approval_time_hours
purchasing_supplier_delay_count
purchasing_receipt_divergence_count
purchasing_cost_variation_percent
purchasing_emergency_purchase_count
purchasing_replenishment_suggestion_count
purchasing_supplier_score_update_count
purchasing_order_integration_failure_count
```

Alertas:

- pedido critico atrasado;
- fornecedor com score caindo;
- custo subiu acima do limite;
- cotacao sem resposta;
- pedido pendente de aprovacao;
- recebimento divergente;
- produto critico sem fornecedor ativo;
- compra emergencial recorrente;
- excesso previsto apos compra.

## 19. Regras de consistencia

- Compra aprovada deve ter fornecedor, unidade, itens, prazo e condicao.
- Pedido acima de alçada deve exigir aprovacao.
- Recebimento divergente nao pode atualizar estoque livre sem tratamento.
- XML divergente deve bloquear fluxo quando regra fiscal exigir.
- Custo atualizado deve gerar snapshot versionado.
- Pedido cancelado nao pode gerar recebimento.
- Recebimento parcial deve manter saldo pendente.
- Escolha de fornecedor fora do menor custo deve exigir justificativa.
- Compra emergencial deve ter motivo.
- Compras nao alteram saldo diretamente.
- Compras nao alteram preco diretamente.
- Compras nao geram baixa financeira diretamente.

## 20. UI/UX esperada

A pagina de Compras deve ser confortavel para decisao e acompanhamento.

Deve conter:

- visao por unidade e consolidada;
- fila de necessidades;
- tabela de pedidos;
- cards compactos apenas para indicadores essenciais;
- drawer completo por pedido;
- comparativo de fornecedores;
- filtros por prazo, status, fornecedor, unidade e impacto;
- busca natural;
- botao `!` para fila de atencao;
- botao `?` para leitura de compras;
- indicadores visuais de atraso, divergencia e custo.

O que evitar:

- expor todos os campos na tabela;
- misturar XML, estoque e financeiro na linha principal;
- cards demais no topo;
- textos longos competindo com tabela;
- fornecedor sem score;
- custo sem explicacao;
- recebimento divergente sem proxima acao.

## 21. Criterios de aceite

Este Spec sera considerado implementado quando:

- Purchasing Engine controlar requisicao, cotacao, pedido e recebimento.
- Compra nascer de necessidade rastreavel ou justificativa manual.
- Fornecedor tiver score operacional.
- Cotacoes permitirem comparacao objetiva.
- Pedido tiver lifecycle claro.
- Recebimento tratar lote, validade e divergencia.
- Estoque continuar dono do saldo.
- Fiscal continuar dono do documento fiscal.
- Financeiro continuar dono do dinheiro.
- Pricing consumir custo atualizado por evento/snapshot.
- IA responder com contexto de fornecedor, prazo, custo e estoque.
- Eventos alimentarem Search, Analytics, Auditoria e read models.

## 22. Fora de escopo nesta versao

Nao sera definido agora:

- portal completo do fornecedor;
- marketplace de fornecedores;
- EDI completo;
- contrato juridico completo;
- importacao automatica universal de catalogo externo;
- compras internacionais;
- algoritmo final de previsao de demanda.

## 23. Proximos passos

1. Criar Spec do Dominio Produto/Catalogo.
2. Criar Spec do Dominio Pessoas+.
3. Criar Spec do Dominio CRM/Relacionamento.
4. Mapear futura pagina de Compras contra este spec.
5. Definir mocks de fornecedor, cotacao, pedido, recebimento e divergencia.
