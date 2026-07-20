# Spec — Dominio Inventario e Estoque

Versao: 1.0  
Status: proposta operacional  
Data: 20/07/2026  
Base arquitetural: ADR-002, ADR-007, ADR-008, ADR-010, ADR-019B, ADR-019C, ADR-020, Stack.md, Specs/domains/commercial.md, Specs/domains/financial.md, Specs/domains/fiscal.md, Specs/platform-services/pricing.md

## 1. Objetivo

Definir o Dominio de Inventario e Estoque do Premium Lub ERP.

Este dominio e responsavel por disponibilidade, saldo fisico, saldo logico, enderecamento, lote, validade, custo de estoque, contagem, divergencia, ocorrencias, reserva, transferencia e rastreabilidade de movimentacoes.

Ele responde:

- O produto existe?
- Onde esta?
- Quanto existe?
- Quanto esta disponivel para venda?
- Quanto esta reservado?
- Qual lote vence primeiro?
- Qual custo esta associado ao saldo?
- Qual unidade pode atender a demanda?
- Quando vai faltar?
- Quando deve ser contado?
- Qual divergencia precisa virar ajuste?

## 2. Limite de responsabilidade

O Dominio de Inventario e Estoque nao deve absorver responsabilidades comerciais, fiscais, financeiras ou de precificacao.

| Responsabilidade | Dono |
|---|---|
| Saldo fisico, saldo logico, reserva, enderecamento e validade | Dominio Inventario / Stock Engine |
| Cadastro comercial do produto | Dominio Produto/Catalogo |
| Preco, margem, comissao, desconto e Flex | Pricing Service |
| Custo usado para margem/preco estimado | Pricing Service consome snapshots do estoque/compras |
| Documento fiscal de ajuste | Fiscal Engine |
| Valor financeiro da perda, compra ou ajuste | Dominio Financeiro |
| Processo composto de venda, compra, transferencia ou ajuste | BPO |
| Separacao, entrega, rota e expedicao | Dominio Logistica |
| Arquivos de contagem, fotos de avaria e comprovantes | File Service |
| Permissoes e auditoria | Permission & Security / Audit |
| Relatorios e impressao | Reporting & Print |

## 3. Problema

Inventario em ERP tradicional costuma ficar fragmentado entre consultas de saldo, Kardex, WMS, relatorios fiscais, ajustes e telas de contagem.

Isso gera:

- usuario precisa circular por muitas telas para entender o estoque real;
- saldo do ERP, saldo fisico e saldo fiscal parecem numeros diferentes sem explicacao;
- validade e lote ficam escondidos;
- custo de compra e preco de venda nao aparecem conectados;
- ruptura e excesso sao percebidos tarde;
- contagem de estoque vira digitacao manual e lenta;
- ajuste de estoque sai do contexto e vira uma nota em outro modulo;
- ocorrencias de avaria, perda, sobra e garantia ficam pouco visiveis;
- PDV vende sem clareza de estoque disponivel, chegada prevista e alternativa entre unidades.

## 4. Decisao

O Premium Lub ERP deve implementar um Stock Engine como motor especializado do Dominio de Inventario e Estoque.

O Stock Engine sera a fonte operacional para:

- disponibilidade;
- reserva;
- posicao fisica;
- lote;
- validade;
- saldo por unidade;
- saldo por local;
- movimentos de estoque;
- contagem;
- divergencia;
- transferencia;
- ocorrencia.

Fluxo conceitual:

```text
Processo de negocio
↓
BPO solicita efeito de estoque
↓
Stock Engine valida disponibilidade, lote, local e regra operacional
↓
Permission Guard valida acao sensivel
↓
Movimento ou reserva e registrado
↓
Eventos de estoque sao publicados
↓
Read Models atualizam PDV, inventario, analytics, search e IA
```

Nenhum modulo deve alterar saldo diretamente por update em tabela agregada.

## 5. Principios

### 5.1 Estoque e movimento, nao apenas saldo

Saldo e resultado de eventos e movimentos rastreaveis.

### 5.2 Disponibilidade nao e estoque total

Disponivel para venda deve considerar:

- saldo fisico;
- reservas;
- bloqueios;
- validade;
- avarias;
- separacao;
- transferencia em andamento;
- restricoes fiscais ou comerciais.

### 5.3 Lote e validade sao primeira classe

Produto com validade precisa mostrar:

- lote;
- data de fabricacao quando aplicavel;
- data de validade;
- dias ate vencimento;
- regra FEFO;
- impacto comercial do vencimento.

### 5.4 Custo deve ser rastreavel

O estoque fornece snapshots de custo.

Pricing usa esses snapshots para margem e preco estimado.

Financeiro registra valores financeiros.

Fiscal registra documentos fiscais.

### 5.5 Estoque fisico e visual

Quando existir enderecamento, o usuario deve ver onde o produto esta e qual rota operacional leva ate ele.

### 5.6 Inventario fisico deve ser fluxo unico

O processo deve unificar:

- congelamento/copia de saldo;
- contagem;
- segunda contagem quando necessario;
- divergencia;
- aprovacao;
- ajuste;
- impacto fiscal e financeiro;
- registro final.

## 6. Capacidades

### 6.1 Consulta de estoque

Deve permitir:

- buscar produto por nome, codigo, SKU, codigo de barras, UUID ou fornecedor;
- filtrar por unidade;
- filtrar por local;
- filtrar por categoria;
- filtrar por validade;
- filtrar por giro;
- filtrar por status;
- alternar visao tabela, cards e mapa;
- abrir drawer do produto/posicao.

### 6.2 Disponibilidade e reserva

Deve permitir:

- consultar disponivel para venda;
- reservar item para venda/orcamento;
- liberar reserva;
- expirar reserva;
- bloquear saldo;
- desbloquear saldo;
- indicar chegada prevista;
- indicar unidade alternativa com saldo.

### 6.3 Enderecamento

Deve permitir:

- mapa de warehouse;
- rua;
- rack;
- coluna;
- nivel;
- palete;
- zona;
- local de picking;
- local de armazenagem;
- destaque visual do produto;
- rota entre origem do operador e endereco do produto.

### 6.4 Validade e lote

Deve permitir:

- controlar lote;
- controlar validade;
- destacar vencimento proximo;
- aplicar FEFO;
- impedir venda de lote vencido;
- sugerir promocao ou transferencia de item proximo do vencimento;
- registrar descarte, perda ou avaria.

### 6.5 Movimentacoes

Deve registrar:

- entrada por compra;
- entrada por ajuste;
- saida por venda;
- saida por perda;
- saida por avaria;
- transferencia entre unidades;
- transferencia interna;
- bloqueio;
- desbloqueio;
- reserva;
- liberacao de reserva;
- inventario;
- devolucao.

### 6.6 Inventario fisico

Deve permitir:

- iniciar inventario;
- selecionar escopo;
- congelar saldo de referencia;
- contar por produto;
- contar por endereco;
- contar por codigo de barras;
- registrar primeira contagem;
- registrar segunda contagem;
- calcular divergencia;
- classificar divergencia;
- aprovar ajuste;
- gerar eventos para Fiscal e Financeiro quando necessario;
- concluir inventario.

### 6.7 Ocorrencias

Deve permitir:

- avaria;
- perda;
- sobra;
- falta;
- produto vencido;
- produto proximo do vencimento;
- divergencia recorrente;
- produto sem movimento;
- endereco inconsistente;
- recebimento divergente;
- item bloqueado para garantia.

## 7. Entidades principais

### 7.1 Entidades do dominio

```text
stock_item
stock_position
stock_balance
stock_movement
stock_reservation
stock_lot
stock_expiration
stock_location
stock_zone
stock_address
stock_transfer
stock_block
stock_occurrence
stock_count_session
stock_count_line
stock_adjustment
stock_cost_snapshot
stock_coverage_snapshot
stock_forecast
```

### 7.2 Entidades reutilizadas

| Entidade | Origem |
|---|---|
| Produto/Servico | Produto/Catalogo |
| Unidade | Organizational Engine |
| Venda/Orcamento | Dominio Comercial |
| Compra | Dominio Compras |
| NF-e/Documento fiscal | Dominio Fiscal |
| Transacao financeira | Dominio Financeiro |
| Usuario/Funcionario | Identity / Pessoas+ |
| Arquivos, fotos e anexos | File Service |

## 8. Tipos de saldo

O sistema deve deixar claro que existem leituras diferentes de estoque.

| Tipo | Definicao |
|---|---|
| Fisico | Quantidade existente em local/endereco |
| Logico | Saldo calculado pelo sistema a partir de movimentos |
| Disponivel | Saldo que pode ser vendido ou separado |
| Reservado | Saldo comprometido com venda, orcamento ou separacao |
| Bloqueado | Saldo indisponivel por avaria, garantia, fiscal, qualidade ou decisao operacional |
| Em transito | Saldo em transferencia, compra ou reposicao |
| Fiscal | Saldo usado para registros fiscais e inventario legal |

## 9. Lifecycles

### 9.1 Reserva

```text
created
↓
active
↓
consumed
```

Estados alternativos:

```text
expired
released
cancelled
blocked
```

### 9.2 Transferencia

```text
draft
↓
requested
↓
approved
↓
in_transit
↓
received
↓
closed
```

Estados alternativos:

```text
rejected
cancelled
partially_received
divergent
```

### 9.3 Inventario fisico

```text
draft
↓
snapshot_created
↓
counting
↓
reviewing_divergences
↓
pending_approval
↓
adjusting
↓
closed
```

Estados alternativos:

```text
cancelled
recount_required
fiscal_adjustment_pending
financial_review_pending
```

### 9.4 Ocorrencia

```text
opened
↓
classified
↓
in_review
↓
resolved
```

Estados alternativos:

```text
rejected
converted_to_loss
converted_to_adjustment
```

## 10. Custo, preco e impacto

### 10.1 Base de custo

O estoque deve manter snapshots rastreaveis de custo.

Exemplos:

- ultimo custo de compra;
- custo medio;
- custo por lote;
- custo fiscal quando aplicavel;
- custo de transferencia;
- custo com frete/rateio quando aplicavel.

### 10.2 Relacao com Pricing

Pricing Service consome custo para:

- calcular margem;
- sugerir preco estimado;
- validar venda abaixo do custo;
- simular impacto de novo custo;
- calcular Flex;
- recalcular tabela quando compra recente alterar base.

### 10.3 O que a UI deve mostrar

Ao abrir um produto no inventario, o usuario deve conseguir ver:

- custo atual;
- preco de venda atual;
- margem estimada;
- ultima compra;
- fornecedor da ultima compra;
- variacao de custo no periodo;
- ocorrencias que impactaram custo;
- efeito esperado no preco sugerido;
- alertas de venda abaixo da margem.

### 10.4 Eventos que impactam custo/preco

- compra com custo maior;
- compra com custo menor;
- frete rateado;
- perda ou avaria;
- vencimento proximo;
- promocao para desova;
- transferencia entre unidades;
- campanha comercial;
- ajuste de inventario;
- devolucao.

## 11. Processos principais

### 11.1 Consultar produto no PDV

1. Usuario busca produto.
2. Search retorna produtos permitidos.
3. Comercial solicita contexto de disponibilidade.
4. Stock Engine retorna estoque por unidade, local, validade e chegada prevista.
5. Pricing calcula preco, margem, comissao e Flex.
6. UI exibe foto, codigo, marca, fornecedor, estoque e previsao.

### 11.2 Reservar item para venda

1. Carrinho adiciona item.
2. Comercial solicita reserva.
3. Stock Engine valida saldo disponivel.
4. Reserva e criada com prazo.
5. Evento atualiza read models de PDV, estoque e analytics.

### 11.3 Separar item

1. Venda aprovada gera tarefa de separacao.
2. Stock Engine indica endereco e lote recomendado.
3. Logistica/Warehouse confirma coleta.
4. Reserva vira consumo ou separacao.
5. Divergencia abre ocorrencia.

### 11.4 Transferir entre unidades

1. Unidade destino solicita transferencia.
2. Stock Engine valida excedente na origem e risco de ruptura.
3. BPO coordena aprovacao quando necessario.
4. Fiscal Engine trata documento fiscal se aplicavel.
5. Logistica executa transporte.
6. Stock Engine registra saida, transito e recebimento.

### 11.5 Inventario fisico

1. Usuario cria sessao de inventario.
2. Stock Engine cria snapshot de referencia.
3. Equipe realiza contagem.
4. Divergencias sao destacadas.
5. Segunda contagem e solicitada quando necessario.
6. Ajuste e aprovado.
7. Fiscal e Financeiro recebem efeitos quando aplicavel.
8. Inventario e encerrado com auditoria.

### 11.6 Tratar produto vencendo

1. Scheduler identifica produto proximo do vencimento.
2. Stock Engine cria alerta.
3. Pricing pode sugerir promocao controlada.
4. Comercial recebe oportunidade.
5. Se nao vendido, ocorrencia de perda/descarte pode ser aberta.

## 12. UI/UX operacional

### 12.1 Tela de inventario

A tela deve priorizar leitura operacional:

- cards compactos de estoque;
- filtros por unidade, status, validade e categoria;
- tabela principal;
- modo cards quando util;
- drawer completo;
- fila de atencao com `!`;
- leitura operacional com `?`;
- graficos apenas quando ajudarem decisao.

### 12.2 Colunas visiveis na tabela

Colunas recomendadas:

- codigo;
- produto;
- unidade;
- saldo;
- disponivel;
- reservado;
- local;
- validade mais proxima;
- cobertura;
- giro;
- status;
- detalhes;
- acoes.

Campos que devem ir para drawer:

- custo historico;
- preco de venda;
- margem estimada;
- fornecedor;
- lote completo;
- historico de movimentos;
- ocorrencias;
- auditoria;
- documentos fiscais;
- compras relacionadas;
- vendas relacionadas;
- forecast.

### 12.3 Drawer do produto

O drawer deve ser uma leitura completa, moderna e acionavel.

Blocos:

- resumo do produto;
- disponibilidade por unidade;
- mapa/localizacao;
- lote e validade;
- custo vs preco de venda;
- movimentos recentes;
- ocorrencias;
- compras;
- vendas;
- previsao de ruptura;
- recomendacoes.

### 12.4 Warehouse map

Quando a pagina for visual, o mapa deve:

- separar ruas de racks com clareza;
- evitar sobreposicao entre racks e ruas;
- desenhar rota apenas pelas ruas;
- destacar posicao do produto;
- destacar posicao atual do operador quando informada;
- nao cobrir o mapa com modal fixo;
- usar drawer ou painel lateral para descricao.

### 12.5 Inventario fisico

O fluxo deve parecer um processo unico, nao varias telas.

Deve mostrar:

- etapa atual;
- progresso;
- contagens pendentes;
- divergencias;
- impacto financeiro estimado;
- responsavel;
- proxima acao.

## 13. APIs conceituais

```http
GET /inventory/items
GET /inventory/items/{product_id}
GET /inventory/items/{product_id}/availability
GET /inventory/items/{product_id}/movements
GET /inventory/items/{product_id}/lots
GET /inventory/items/{product_id}/cost
GET /inventory/locations
GET /inventory/locations/{location_id}
POST /inventory/reservations
POST /inventory/reservations/{reservation_id}/release
POST /inventory/transfers
POST /inventory/transfers/{transfer_id}/approve
POST /inventory/transfers/{transfer_id}/receive
POST /inventory/count-sessions
POST /inventory/count-sessions/{session_id}/lines
POST /inventory/count-sessions/{session_id}/close
POST /inventory/occurrences
POST /inventory/adjustments
```

## 14. Eventos

### 14.1 Eventos publicados

```text
inventory.stock_received
inventory.stock_moved
inventory.stock_reserved
inventory.stock_reservation_released
inventory.stock_consumed
inventory.stock_blocked
inventory.stock_unblocked
inventory.stock_adjusted
inventory.transfer_requested
inventory.transfer_approved
inventory.transfer_in_transit
inventory.transfer_received
inventory.count_session_created
inventory.count_divergence_found
inventory.count_session_closed
inventory.occurrence_opened
inventory.occurrence_resolved
inventory.lot_expiring
inventory.rupture_predicted
inventory.cost_snapshot_updated
```

### 14.2 Eventos consumidos

```text
commercial.cart_item_added
commercial.sale_closed
commercial.sale_cancelled
purchase.invoice_received
fiscal.document.authorized
fiscal.document.cancelled
financial.cost_allocated
logistics.separation_started
logistics.delivery_failed
pricing.policy_updated
```

## 15. Permissoes

Permissoes minimas:

- `inventory.item.view`
- `inventory.balance.view`
- `inventory.cost.view`
- `inventory.location.view`
- `inventory.reservation.create`
- `inventory.reservation.release`
- `inventory.transfer.create`
- `inventory.transfer.approve`
- `inventory.transfer.receive`
- `inventory.count.create`
- `inventory.count.submit`
- `inventory.count.approve`
- `inventory.adjustment.create`
- `inventory.adjustment.approve`
- `inventory.occurrence.create`
- `inventory.occurrence.resolve`
- `inventory.export`

Permissoes sensiveis:

- consultar custo;
- ajustar estoque;
- aprovar divergencia;
- bloquear/desbloquear saldo;
- transferir entre unidades;
- descartar produto;
- exportar inventario.

## 16. Inteligencia artificial

O Copiloto de Inventario deve responder com dados de estoque, validade, giro, custo e venda, sempre respeitando permissao de custo.

Perguntas esperadas:

- "Onde esta o produto PRD-0014?"
- "Esse produto vai faltar quando?"
- "Qual lote devo vender primeiro?"
- "Por que o preco sugerido subiu?"
- "Qual produto esta parado ha mais tempo?"
- "Vale transferir esse produto da Matriz para Ananindeua?"
- "Quais produtos vencem nos proximos 30 dias?"
- "Qual divergencia tem maior impacto financeiro?"

Tools candidatas:

```text
inventory_get_product
inventory_get_availability
inventory_locate_product
inventory_get_lots
inventory_get_cost_history
inventory_get_movements
inventory_list_expiring
inventory_list_slow_moving
inventory_simulate_transfer
inventory_explain_divergence
inventory_predict_rupture
```

Resposta ruim:

```text
O modulo preditivo indica uma variavel sensivel no estoque.
```

Resposta melhor:

```text
O Filtro Diesel Blindado tem 18 unidades disponiveis na Matriz, mas a media de venda e 4,2 unidades por dia. A ruptura prevista e em 4 dias. Existem 32 unidades em Balsas com cobertura de 41 dias. Transferir 20 unidades reduz o risco na Matriz sem criar falta em Balsas.
```

## 17. Indicadores

Indicadores minimos:

- valor total em estoque;
- disponibilidade por unidade;
- cobertura em dias;
- produtos abaixo do minimo;
- produtos acima do maximo;
- produtos sem movimento;
- produtos vencidos;
- produtos vencendo;
- giro de estoque;
- acuracia do inventario;
- taxa de divergencia;
- custo da divergencia;
- valor em perdas;
- reservas abertas;
- transferencias em andamento;
- ruptura prevista;
- capital parado;
- estoque em transito.

## 18. Auditoria

Auditar:

- ajuste de estoque;
- aprovacao de divergencia;
- contagem enviada;
- segunda contagem;
- bloqueio/desbloqueio;
- transferencia;
- recebimento;
- consulta de custo;
- descarte;
- ocorrencia;
- exportacao;
- alteracao de local;
- alteracao de validade/lote.

Dados obrigatorios:

- usuario;
- unidade;
- produto;
- local;
- lote;
- quantidade anterior;
- quantidade nova;
- motivo;
- documento de origem;
- horario;
- correlation id.

## 19. Observabilidade

Metricas:

```text
inventory_availability_query_latency_ms
inventory_reservation_latency_ms
inventory_reservation_failure_count
inventory_stockout_predicted_count
inventory_adjustment_count
inventory_count_divergence_rate
inventory_transfer_cycle_time_hours
inventory_expiring_lot_count
inventory_cost_snapshot_update_count
inventory_occurrence_open_count
```

Alertas:

- consulta de disponibilidade lenta no PDV;
- reserva falhando;
- ruptura prevista em item de alto giro;
- validade critica;
- divergencia acima do limite;
- ajuste manual fora do padrao;
- custo ausente para produto ativo;
- estoque negativo;
- transferencia parada.

## 20. Regras de consistencia

- Saldo disponivel nao pode ficar negativo sem permissao explicita.
- Produto vencido nao pode ser vendido sem regra formal.
- Reserva deve ter prazo de expiracao.
- Ajuste deve exigir motivo.
- Divergencia relevante deve exigir aprovacao.
- Movimento deve ter origem rastreavel.
- Custo usado por Pricing deve ser versionado.
- Transferencia precisa registrar origem, destino e transito.
- Estoque fiscal nao deve ser sobrescrito por ajuste operacional sem processo fiscal.
- Download/exportacao de inventario deve ser auditado.

## 21. Criterios de aceite

Este Spec sera considerado implementado quando:

- Stock Engine for fonte operacional de disponibilidade.
- PDV consumir disponibilidade e reserva por contrato.
- Produto tiver posicao, lote e validade quando aplicavel.
- Custo tiver snapshot rastreavel.
- Pricing consumir custo sem assumir estoque.
- Inventario fisico tiver fluxo unico.
- Divergencias gerarem eventos e auditoria.
- Ajustes acionarem Fiscal/Financeiro quando aplicavel.
- Warehouse map nao misturar ruas e racks visualmente.
- IA responder com contexto real de produto, unidade, lote e custo permitido.
- Read models alimentarem Analytics, Search e telas operacionais.

## 22. Fora de escopo nesta versao

Nao sera definido agora:

- Dominio completo de Compras.
- Dominio completo de Logistica.
- Algoritmo final de roteamento interno.
- Integracao real com coletores externos.
- Contabilidade fiscal completa do inventario.
- WMS avancado com picking wave completo.

## 23. Proximos passos

1. Criar Spec do Dominio Logistica.
2. Criar Spec do Dominio Compras.
3. Criar Spec do Dominio Produto/Catalogo.
4. Mapear tela atual de `/inventario` contra este spec.
5. Mapear tela atual de `/estoque` e warehouse map contra este spec.
