# Spec — Domínio Inventário e Estoque

Versão: 1.0 · Status: proposta operacional · Data: 20/07/2026
Base: ADR-002, ADR-007, ADR-008, ADR-010, ADR-019B, ADR-019C, ADR-020, Stack.md, Specs/domains/commercial.md, Specs/domains/financial.md, Specs/domains/fiscal.md, Specs/platform-services/pricing.md

## 1. Objetivo

Domínio de Inventário e Estoque: disponibilidade, saldo físico, saldo lógico, endereçamento, lote, validade, custo de estoque, contagem, divergência, ocorrências, reserva, transferência e rastreabilidade de movimentações.

Deve responder: o produto existe, onde está, quanto existe, quanto está disponível para venda, quanto está reservado, qual lote vence primeiro, qual custo está associado ao saldo, qual unidade pode atender a demanda, quando vai faltar, quando deve ser contado, qual divergência precisa virar ajuste.

## 2. Limite de responsabilidade

Não deve absorver responsabilidades comerciais, fiscais, financeiras ou de precificação.

| Responsabilidade | Dono |
|---|---|
| Saldo físico/lógico, reserva, endereçamento, validade | Domínio Inventário / **Stock Engine** |
| Cadastro comercial do produto | Domínio Produto/Catálogo |
| Preço, margem, comissão, desconto, Flex | Pricing Service |
| Custo usado para margem/preço estimado | Pricing Service consome snapshots do estoque/compras |
| Documento fiscal de ajuste | Fiscal Engine |
| Valor financeiro da perda, compra ou ajuste | Domínio Financeiro |
| Processo composto de venda, compra, transferência ou ajuste | BPO |
| Separação, entrega, rota e expedição | Domínio Logística |
| Arquivos de contagem, fotos de avaria e comprovantes | File Service |
| Permissões e auditoria | Permission & Security / Audit |
| Relatórios e impressão | Reporting & Print |

## 3. Problema

Inventário em ERP tradicional costuma ficar fragmentado entre consultas de saldo, Kardex, WMS, relatórios fiscais, ajustes e telas de contagem. Isso gera: usuário circulando por muitas telas para entender o estoque real, saldo do ERP/físico/fiscal parecendo números diferentes sem explicação, validade e lote escondidos, custo de compra e preço de venda desconectados, ruptura e excesso percebidos tarde, contagem virando digitação manual e lenta, ajuste saindo do contexto e virando nota em outro módulo, ocorrências de avaria/perda/sobra/garantia pouco visíveis, PDV vendendo sem clareza de disponibilidade/chegada prevista/alternativa entre unidades.

## 4. Decisão

Stock Engine como motor especializado, fonte operacional para: disponibilidade, reserva, posição física, lote, validade, saldo por unidade/local, movimentos, contagem, divergência, transferência, ocorrência.

**Fluxo:** processo de negócio → BPO solicita efeito de estoque → Stock Engine valida disponibilidade/lote/local/regra operacional → Permission Guard valida ação sensível → movimento ou reserva é registrado → eventos de estoque são publicados → Read Models atualizam PDV, inventário, analytics, search e IA.

Nenhum módulo deve alterar saldo diretamente por update em tabela agregada.

## 5. Princípios

1. **Estoque é movimento, não apenas saldo** — saldo é resultado de eventos e movimentos rastreáveis.
2. **Disponibilidade não é estoque total** — considera saldo físico, reservas, bloqueios, validade, avarias, separação, transferência em andamento, restrições fiscais/comerciais.
3. **Lote e validade são primeira classe** — produto com validade mostra lote, data de fabricação (quando aplicável), data de validade, dias até vencimento, regra FEFO, impacto comercial do vencimento.
4. **Custo deve ser rastreável** — estoque fornece snapshots de custo; Pricing usa para margem/preço estimado; Financeiro registra valores financeiros; Fiscal registra documentos fiscais.
5. **Estoque físico é visual** — quando há endereçamento, o usuário vê onde o produto está e qual rota operacional leva até ele.
6. **Inventário físico é fluxo único** — unifica congelamento/cópia de saldo, contagem, segunda contagem quando necessário, divergência, aprovação, ajuste, impacto fiscal/financeiro, registro final.

## 6. Capacidades

- **Consulta de estoque** — buscar por nome/código/SKU/código de barras/UUID/fornecedor; filtrar por unidade/local/categoria/validade/giro/status; alternar tabela/cards/mapa; abrir drawer.
- **Disponibilidade e reserva** — consultar disponível para venda, reservar item, liberar/expirar reserva, bloquear/desbloquear saldo, indicar chegada prevista, indicar unidade alternativa com saldo.
- **Endereçamento** — mapa de warehouse, rua/rack/coluna/nível/palete/zona, local de picking/armazenagem, destaque visual do produto, rota entre operador e endereço do produto.
- **Validade e lote** — controlar lote/validade, destacar vencimento próximo, aplicar FEFO, impedir venda de lote vencido, sugerir promoção ou transferência de item próximo do vencimento, registrar descarte/perda/avaria.
- **Movimentações** — entrada por compra/ajuste, saída por venda/perda/avaria, transferência entre unidades/interna, bloqueio/desbloqueio, reserva/liberação, inventário, devolução.
- **Inventário físico** — iniciar, selecionar escopo, congelar saldo de referência, contar por produto/endereço/código de barras, registrar 1ª e 2ª contagem, calcular e classificar divergência, aprovar ajuste, gerar eventos para Fiscal/Financeiro quando necessário, concluir.
- **Ocorrências** — avaria, perda, sobra, falta, produto vencido/próximo do vencimento, divergência recorrente, produto sem movimento, endereço inconsistente, recebimento divergente, item bloqueado para garantia.

## 7. Entidades principais

**Do domínio:** `stock_item, stock_position, stock_balance, stock_movement, stock_reservation, stock_lot, stock_expiration, stock_location, stock_zone, stock_address, stock_transfer, stock_block, stock_occurrence, stock_count_session, stock_count_line, stock_adjustment, stock_cost_snapshot, stock_coverage_snapshot, stock_forecast`

**Reutilizadas:**

| Entidade | Origem |
|---|---|
| Produto/Serviço | Produto/Catálogo |
| Unidade | Organizational Engine |
| Venda/Orçamento | Domínio Comercial |
| Compra | Domínio Compras |
| NF-e/Documento fiscal | Domínio Fiscal |
| Transação financeira | Domínio Financeiro |
| Usuário/Funcionário | Identity / Pessoas+ |
| Arquivos, fotos e anexos | File Service |

## 8. Tipos de saldo

| Tipo | Definição |
|---|---|
| Físico | Quantidade existente em local/endereço |
| Lógico | Saldo calculado pelo sistema a partir de movimentos |
| Disponível | Saldo que pode ser vendido ou separado |
| Reservado | Saldo comprometido com venda, orçamento ou separação |
| Bloqueado | Indisponível por avaria, garantia, fiscal, qualidade ou decisão operacional |
| Em trânsito | Saldo em transferência, compra ou reposição |
| Fiscal | Saldo usado para registros fiscais e inventário legal |

## 9. Lifecycles

| Entidade | Fluxo principal | Estados alternativos |
|---|---|---|
| Reserva | created → active → consumed | expired, released, cancelled, blocked |
| Transferência | draft → requested → approved → in_transit → received → closed | rejected, cancelled, partially_received, divergent |
| Inventário físico | draft → snapshot_created → counting → reviewing_divergences → pending_approval → adjusting → closed | cancelled, recount_required, fiscal_adjustment_pending, financial_review_pending |
| Ocorrência | opened → classified → in_review → resolved | rejected, converted_to_loss, converted_to_adjustment |

## 10. Custo, preço e impacto

**Base de custo (snapshots rastreáveis):** último custo de compra, custo médio, custo por lote, custo fiscal quando aplicável, custo de transferência, custo com frete/rateio quando aplicável.

**Relação com Pricing** — Pricing consome custo para: calcular margem, sugerir preço estimado, validar venda abaixo do custo, simular impacto de novo custo, calcular Flex, recalcular tabela quando compra recente alterar base.

**A UI deve mostrar ao abrir um produto:** custo atual, preço de venda atual, margem estimada, última compra, fornecedor da última compra, variação de custo no período, ocorrências que impactaram custo, efeito esperado no preço sugerido, alertas de venda abaixo da margem.

**Eventos que impactam custo/preço:** compra com custo maior/menor, frete rateado, perda ou avaria, vencimento próximo, promoção para desova, transferência entre unidades, campanha comercial, ajuste de inventário, devolução.

## 11. Processos principais

1. **Consultar produto no PDV** — usuário busca → Search retorna produtos permitidos → Comercial solicita contexto de disponibilidade → Stock Engine retorna estoque por unidade/local/validade/chegada prevista → Pricing calcula preço/margem/comissão/Flex → UI exibe foto, código, marca, fornecedor, estoque e previsão.
2. **Reservar item para venda** — carrinho adiciona item → Comercial solicita reserva → Stock Engine valida saldo disponível → reserva é criada com prazo → evento atualiza read models de PDV, estoque e analytics.
3. **Separar item** — venda aprovada gera tarefa de separação → Stock Engine indica endereço e lote recomendado → Logística/Warehouse confirma coleta → reserva vira consumo ou separação → divergência abre ocorrência.
4. **Transferir entre unidades** — unidade destino solicita → Stock Engine valida excedente na origem e risco de ruptura → BPO coordena aprovação quando necessário → Fiscal Engine trata documento fiscal se aplicável → Logística executa transporte → Stock Engine registra saída/trânsito/recebimento.
5. **Inventário físico** — usuário cria sessão → Stock Engine cria snapshot de referência → equipe conta → divergências destacadas → segunda contagem quando necessário → ajuste aprovado → Fiscal/Financeiro recebem efeitos quando aplicável → inventário encerrado com auditoria.
6. **Tratar produto vencendo** — Scheduler identifica proximidade de vencimento → Stock Engine cria alerta → Pricing pode sugerir promoção controlada → Comercial recebe oportunidade → se não vendido, ocorrência de perda/descarte pode ser aberta.

## 12. UI/UX operacional

**Tela de inventário** — leitura operacional: cards compactos, filtros por unidade/status/validade/categoria, tabela principal, modo cards quando útil, drawer completo, fila de atenção `!`, leitura operacional `?`, gráficos apenas quando ajudarem decisão.

**Colunas na tabela:** código, produto, unidade, saldo, disponível, reservado, local, validade mais próxima, cobertura, giro, status, detalhes, ações.

**No drawer:** custo histórico, preço de venda, margem estimada, fornecedor, lote completo, histórico de movimentos, ocorrências, auditoria, documentos fiscais, compras relacionadas, vendas relacionadas, forecast.

**Drawer do produto** — leitura completa, moderna e acionável: resumo do produto, disponibilidade por unidade, mapa/localização, lote e validade, custo vs. preço de venda, movimentos recentes, ocorrências, compras, vendas, previsão de ruptura, recomendações.

**Warehouse map** — separar ruas de racks com clareza, evitar sobreposição entre racks e ruas, desenhar rota apenas pelas ruas, destacar posição do produto e do operador quando informada, não cobrir o mapa com modal fixo, usar drawer/painel lateral para descrição.

**Inventário físico** — deve parecer processo único, não várias telas: etapa atual, progresso, contagens pendentes, divergências, impacto financeiro estimado, responsável, próxima ação.

## 13. APIs conceituais

```http
GET  /inventory/items
GET  /inventory/items/{product_id}
GET  /inventory/items/{product_id}/availability
GET  /inventory/items/{product_id}/movements
GET  /inventory/items/{product_id}/lots
GET  /inventory/items/{product_id}/cost
GET  /inventory/locations
GET  /inventory/locations/{location_id}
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

**Publicados:** `inventory.stock_received, inventory.stock_moved, inventory.stock_reserved, inventory.stock_reservation_released, inventory.stock_consumed, inventory.stock_blocked/unblocked, inventory.stock_adjusted, inventory.transfer_requested/approved/in_transit/received, inventory.count_session_created, inventory.count_divergence_found, inventory.count_session_closed, inventory.occurrence_opened/resolved, inventory.lot_expiring, inventory.rupture_predicted, inventory.cost_snapshot_updated`

**Consumidos:** `commercial.cart_item_added, commercial.sale_closed/cancelled, purchase.invoice_received, fiscal.document.authorized/cancelled, financial.cost_allocated, logistics.separation_started, logistics.delivery_failed, pricing.policy_updated`

## 15. Permissões

**Mínimas:** `inventory.item.view, inventory.balance.view, inventory.cost.view, inventory.location.view, inventory.reservation.create/release, inventory.transfer.create/approve/receive, inventory.count.create/submit/approve, inventory.adjustment.create/approve, inventory.occurrence.create/resolve, inventory.export`

**Sensíveis:** consultar custo, ajustar estoque, aprovar divergência, bloquear/desbloquear saldo, transferir entre unidades, descartar produto, exportar inventário.

## 16. Inteligência artificial

Copiloto de Inventário deve responder com dados de estoque, validade, giro, custo e venda, respeitando sempre permissão de custo.

**Perguntas esperadas:** "Onde está o produto PRD-0014?", "Esse produto vai faltar quando?", "Qual lote devo vender primeiro?", "Por que o preço sugerido subiu?", "Qual produto está parado há mais tempo?", "Vale transferir esse produto da Matriz para Ananindeua?", "Quais produtos vencem nos próximos 30 dias?", "Qual divergência tem maior impacto financeiro?"

**Tools candidatas:** `inventory_get_product, inventory_get_availability, inventory_locate_product, inventory_get_lots, inventory_get_cost_history, inventory_get_movements, inventory_list_expiring, inventory_list_slow_moving, inventory_simulate_transfer, inventory_explain_divergence, inventory_predict_rupture`

**Qualidade de resposta** — evitar genérico ("O módulo preditivo indica uma variável sensível no estoque"); preferir específico e acionável:
> "O Filtro Diesel Blindado tem 18 unidades disponíveis na Matriz, mas a média de venda é 4,2 unidades por dia. A ruptura prevista é em 4 dias. Existem 32 unidades em Balsas com cobertura de 41 dias. Transferir 20 unidades reduz o risco na Matriz sem criar falta em Balsas."

## 17. Indicadores

Valor total em estoque, disponibilidade por unidade, cobertura em dias, produtos abaixo do mínimo/acima do máximo, produtos sem movimento, produtos vencidos/vencendo, giro de estoque, acurácia do inventário, taxa de divergência, custo da divergência, valor em perdas, reservas abertas, transferências em andamento, ruptura prevista, capital parado, estoque em trânsito.

## 18. Auditoria

**Auditar:** ajuste de estoque, aprovação de divergência, contagem enviada, segunda contagem, bloqueio/desbloqueio, transferência, recebimento, consulta de custo, descarte, ocorrência, exportação, alteração de local, alteração de validade/lote.

**Dados obrigatórios:** `usuário, unidade, produto, local, lote, quantidade anterior, quantidade nova, motivo, documento de origem, horário, correlation_id`

## 19. Observabilidade

**Métricas:** `inventory_availability_query_latency_ms, inventory_reservation_latency_ms, inventory_reservation_failure_count, inventory_stockout_predicted_count, inventory_adjustment_count, inventory_count_divergence_rate, inventory_transfer_cycle_time_hours, inventory_expiring_lot_count, inventory_cost_snapshot_update_count, inventory_occurrence_open_count`

**Alertas:** consulta de disponibilidade lenta no PDV, reserva falhando, ruptura prevista em item de alto giro, validade crítica, divergência acima do limite, ajuste manual fora do padrão, custo ausente para produto ativo, estoque negativo, transferência parada.

## 20. Regras de consistência

Saldo disponível não pode ficar negativo sem permissão explícita. Produto vencido não pode ser vendido sem regra formal. Reserva deve ter prazo de expiração. Ajuste deve exigir motivo. Divergência relevante exige aprovação. Movimento deve ter origem rastreável. Custo usado por Pricing deve ser versionado. Transferência precisa registrar origem, destino e trânsito. Estoque fiscal não deve ser sobrescrito por ajuste operacional sem processo fiscal. Download/exportação de inventário deve ser auditado.

## 21. Critérios de aceite

- Stock Engine é fonte operacional de disponibilidade; PDV consome disponibilidade e reserva por contrato.
- Produto tem posição, lote e validade quando aplicável; custo tem snapshot rastreável.
- Pricing consome custo sem assumir estoque; inventário físico tem fluxo único.
- Divergências geram eventos e auditoria; ajustes acionam Fiscal/Financeiro quando aplicável.
- Warehouse map não mistura ruas e racks visualmente.
- IA responde com contexto real de produto, unidade, lote e custo permitido.
- Read models alimentam Analytics, Search e telas operacionais.

## 22. Fora de escopo nesta versão

Domínio completo de Compras, domínio completo de Logística, algoritmo final de roteamento interno, integração real com coletores externos, contabilidade fiscal completa do inventário, WMS avançado com picking wave completo.

## 23. Próximos passos

1. Criar Spec do Domínio Logística.
2. Criar Spec do Domínio Compras.
3. Criar Spec do Domínio Produto/Catálogo.
4. Mapear tela atual de `/inventario` contra este spec.
5. Mapear tela atual de `/estoque` e warehouse map contra este spec.