# Spec — Domínio Logística

Versão: 1.0 · Status: proposta operacional · Data: 20/07/2026
Base: ADR-002, ADR-007, ADR-008, ADR-010, ADR-019B, ADR-019C, ADR-020, Stack.md, Specs/domains/commercial.md, Specs/domains/inventory.md, Specs/domains/fiscal.md, Specs/domains/financial.md

## 1. Objetivo

Domínio Logística: separação, conferência, expedição, roteirização, entrega, coleta, recebimento operacional, ocorrências logísticas, comprovantes, produtividade e rastreabilidade da movimentação física após venda, transferência, compra ou devolução.

Deve responder: o que precisa ser separado, onde está o item, quem separa, o pedido está pronto para expedição, qual rota deve atender a entrega, qual motorista/veículo/transportadora executa, o que está atrasado, o que foi entregue, o que falhou, qual comprovante existe, qual custo operacional da entrega, qual etapa está bloqueando o fluxo.

## 2. Limite de responsabilidade

Logística não deve assumir venda, estoque, fiscal, financeiro ou precificação.

| Responsabilidade | Dono |
|---|---|
| Separação, conferência, expedição, rota, entrega e ocorrência logística | Domínio Logística / **Logistics Engine** |
| Saldo, reserva, localização, lote e validade | Stock Engine |
| Venda, orçamento, cliente e condição comercial | Domínio Comercial |
| Preço, margem, comissão e Flex | Pricing Service |
| Documento fiscal, DANFE e lifecycle fiscal | Fiscal Engine |
| Recebimento financeiro, baixa e conciliação | Domínio Financeiro |
| Coordenação completa do processo | BPO |
| Comunicação com cliente, vendedor, motorista e transportadora | Communication Service |
| Arquivos, fotos e comprovantes | File Service |
| Integração com mapas, transportadoras e tracking externo | Integration Service |
| Permissões e auditoria | Permission & Security / Audit |
| Relatórios e impressão | Reporting & Print |

## 3. Problema

Logística em ERP tradicional costuma ficar dispersa entre venda, estoque, nota fiscal, romaneio, transporte e ocorrências. Isso gera: pedido vendido sem clareza de separação, separação sem roteiro visual, estoque e logística disputando responsabilidade, entrega atrasada sem dono claro, ocorrências registradas tarde ou fora do fluxo, comprovantes anexados de forma solta, dificuldade de saber se a falha foi comercial/estoque/fiscal/transporte/cliente ausente, baixa visibilidade de produtividade por operador/rota/unidade/transportadora, pouca previsibilidade sobre atrasos e gargalos.

O Domínio Logística deve transformar a operação física em fluxo rastreável e visual, sem misturar responsabilidades de outros domínios.

## 4. Decisão

Logistics Engine como motor especializado para coordenar tarefas físicas e estados logísticos.

**Fluxo:** processo de negócio → BPO solicita etapa logística → Logistics Engine cria tarefas de separação/conferência/expedição/entrega → Stock Engine informa local/lote/disponibilidade/reserva → Permission Guard valida ações sensíveis → operador executa tarefa → Logistics Engine registra evento/ocorrência/conclusão → File Service guarda comprovantes/fotos → eventos alimentam Comercial, Estoque, Financeiro, Fiscal, Search, Analytics e IA.

Logística registra eventos de processo — **não altera saldo diretamente**: consumo, transferência ou baixa física são solicitados ao Stock Engine.

## 5. Princípios

1. **Logística é fluxo, não apenas entrega** — cobre separação, conferência, embalagem, expedição, rota, entrega, coleta, devolução, ocorrência, comprovante.
2. **Kanban é a visão principal** — para operação diária, mostra gargalos, fila e dono da próxima ação melhor que tabela pura; tabela existe para auditoria, exportação e operação densa.
3. **Estoque continua dono do saldo** — Logística confirma coleta/separação/entrega; Stock Engine decide e registra o movimento correspondente.
4. **Fiscal continua dono do documento** — Logística pode exigir DANFE antes da expedição; Fiscal Engine decide o estado fiscal.
5. **Financeiro continua dono do dinheiro** — Logística informa entrega concluída/parcial/devolução; Financeiro decide baixa, cobrança, pendência ou conciliação.
6. **Comprovante é evidência operacional** — foto, assinatura, geolocalização, canhoto, recibo e observação são evidências anexadas, não texto solto.
7. **Atraso precisa de causa** — aguardando estoque, aguardando fiscal, aguardando pagamento, cliente ausente, rota cheia, veículo indisponível, divergência de separação, endereço incompleto, ocorrência externa.

## 6. Capacidades

- **Separação** — criar tarefa, indicar prioridade/operador/endereço/lote sugerido/validade/quantidade, registrar item separado, registrar divergência, solicitar substituição, concluir, reabrir quando permitido.
- **Conferência** — conferir itens separados, comparar pedido/reserva/itens físicos, registrar divergência, bloquear/liberar expedição, anexar evidência, sinalizar erro de separação.
- **Embalagem e expedição** — agrupar volumes, informar peso/cubagem, selecionar transportadora ou frota própria, vincular DANFE/comprovante, gerar romaneio, liberar para rota, registrar saída da unidade.
- **Roteirização** — montar rota, ordenar paradas, estimar tempo/distância, calcular custo operacional, vincular motorista/veículo/entregas, reorganizar rota, destacar paradas com risco, registrar início/fim.
- **Entrega** — iniciar, registrar chegada, confirmar entregue/parcial, registrar cliente ausente/endereço incorreto/devolução, capturar assinatura, anexar foto, registrar geolocalização, enviar comprovante ao cliente.
- **Coleta e devolução** — criar coleta, vincular venda/nota/solicitação, registrar motivo, receber item, conferir condição, devolver ao estoque quando permitido, abrir ocorrência de perda/avaria, acionar Fiscal e Financeiro quando aplicável.
- **Ocorrências logísticas** — abrir, classificar causa, atribuir responsável, anexar evidência, bloquear etapa, resolver, publicar evento, alimentar indicadores.

## 7. Entidades principais

**Do domínio:** `logistics_task, picking_task, picking_line, packing_unit, shipping_batch, dispatch_order, route, route_stop, delivery, delivery_attempt, delivery_proof, logistics_occurrence, vehicle, driver, carrier, shipment, freight_quote, logistics_cost_snapshot, logistics_sla`

**Reutilizadas:**

| Entidade | Origem |
|---|---|
| Venda/Orçamento | Domínio Comercial |
| Produto, lote, endereço e reserva | Domínio Inventário / Stock Engine |
| NF-e, DANFE e eventos fiscais | Domínio Fiscal |
| Recebimento, cobrança e pendência financeira | Domínio Financeiro |
| Cliente/Fornecedor | Resource/Party |
| Unidade | Organizational Engine |
| Arquivos e fotos | File Service |
| Mensagens | Communication Service |
| Integrações de mapa/tracking | Integration Service |

## 8. Lifecycles

| Entidade | Fluxo principal | Estados alternativos |
|---|---|---|
| Separação | created → assigned → in_progress → picked → checked → ready_to_dispatch | blocked, divergent, partially_picked, cancelled, reopened |
| Expedição | draft → packing → ready → dispatched → in_route → closed | blocked_by_fiscal, blocked_by_financial, blocked_by_stock, cancelled, returned |
| Entrega | scheduled → in_route → arrived → delivered | failed, partial, customer_absent, wrong_address, refused, returned, rescheduled |
| Ocorrência | opened → triaged → assigned → in_resolution → resolved | rejected, escalated, converted_to_return, converted_to_loss |

## 9. Kanban operacional

**Colunas recomendadas:** Aguardando separação, Em separação, Conferência, Pronto para expedição, Em rota, Entregue, Ocorrência.

**Cada card exibe apenas o acionável:** pedido/venda, cliente, unidade, prioridade, status fiscal/financeiro quando bloqueante, quantidade de itens, prazo/SLA, responsável, próxima ação. Informações completas ficam no drawer.

## 10. Interações de UI/UX

**Kanban** — visual, denso, confortável: mover card por arrastar e soltar (nunca botões de seta); em touch, pressionar e segurar; duplo clique abre drawer; clique simples seleciona/destaca; largura de coluna consistente; altura de card previsível; badges indicam bloqueios; conteúdo longo vai para drawer; filtros não quebram altura da topbar.

**Drawer logístico:** resumo da venda/processo, cliente e contato, endereço, status fiscal, status financeiro, itens, separação, conferência, rota, motorista/transportadora, comprovantes, ocorrências, timeline, ações permitidas.

**Mapa e rota** — priorizar legibilidade; paradas com estado visual claro; atraso visível; ocorrência diferenciada de entrega normal; informação textual não cobre o mapa; painel lateral concentra detalhes.

**Responsividade** — Kanban pode virar lista por status; drawer ocupa tela inteira; filtros recolhem em botão; cards preservam ações principais; arrastar tem alternativa por menu de status.

## 11. Processos principais

1. **Venda pronta para separação** — Comercial fecha venda → Fiscal e Financeiro indicam bloqueio se houver → BPO solicita etapa logística → Logistics Engine cria tarefa → Stock Engine informa locais/lotes/reservas → operador inicia separação → divergência gera ocorrência ou substituição → separação concluída avança para conferência.
2. **Expedir pedido** — separação e conferência concluídas → Fiscal Engine confirma documento necessário → Logistics Engine cria expedição → itens agrupados em volume → romaneio/etiqueta gerado → pedido entra em rota ou coleta.
3. **Entregar pedido** — rota inicia → motorista atualiza parada → entrega confirmada → comprovante anexado → evento alimenta Comercial, Financeiro e Atendimento → se falhar, ocorrência é criada.
4. **Entrega parcial** — motorista informa divergência/aceite parcial → Logistics Engine registra entrega parcial → Stock Engine recebe efeito de retorno quando aplicável → Fiscal e Financeiro recebem evento para tratamento → cliente e vendedor notificados quando permitido.
5. **Devolução operacional** — cliente solicita devolução ou entrega falha → Logistics Engine cria coleta/retorno → operador recebe item → Stock Engine define se volta ao estoque, bloqueia ou vira perda → Fiscal e Financeiro recebem eventos.

## 12. APIs conceituais

```http
GET  /logistics/tasks
GET  /logistics/tasks/{task_id}
POST /logistics/tasks
POST /logistics/tasks/{task_id}/assign
POST /logistics/tasks/{task_id}/start
POST /logistics/tasks/{task_id}/complete
POST /logistics/tasks/{task_id}/block
POST /logistics/picking/{picking_id}/lines/{line_id}/confirm
POST /logistics/dispatch-orders
POST /logistics/dispatch-orders/{dispatch_id}/release
GET  /logistics/routes
POST /logistics/routes
POST /logistics/routes/{route_id}/start
POST /logistics/routes/{route_id}/close
POST /logistics/deliveries/{delivery_id}/attempts
POST /logistics/deliveries/{delivery_id}/proof
POST /logistics/occurrences
POST /logistics/occurrences/{occurrence_id}/resolve
```

## 13. Eventos

**Publicados:** `logistics.task_created/assigned, logistics.picking_started/completed, logistics.picking_divergence_found, logistics.checking_completed, logistics.dispatch_ready/released, logistics.route_created/started/closed, logistics.delivery_started/completed/failed/partial, logistics.proof_attached, logistics.occurrence_opened/resolved, logistics.return_requested/received`

**Consumidos:** `commercial.sale_closed/cancelled, inventory.stock_reserved/reservation_released, inventory.transfer_approved, fiscal.document.authorized/cancelled, financial.title_settled, financial.payment_overdue, file.available, integration.tracking_updated`

## 14. Permissões

**Mínimas:** `logistics.task.view/create/assign/move/block, logistics.picking.start/confirm, logistics.checking.confirm, logistics.dispatch.release, logistics.route.create/edit/start/close, logistics.delivery.confirm/fail, logistics.proof.attach, logistics.occurrence.create/resolve, logistics.export`

**Sensíveis:** liberar expedição bloqueada, alterar rota iniciada, concluir entrega sem comprovante, registrar entrega parcial, cancelar tarefa, reabrir separação, alterar motorista/transportadora depois da saída, exportar dados logísticos.

## 15. Inteligência artificial

Copiloto Logístico responde com base no estado real do Kanban, rota, SLA, ocorrências e dependências com estoque/fiscal/financeiro.

**Perguntas esperadas:** "Por que esta entrega atrasou?", "Qual pedido está travando a expedição?", "Qual rota tem mais risco hoje?", "O que devo separar primeiro?", "Quais entregas estão sem comprovante?", "Esse pedido está parado por estoque, fiscal ou financeiro?", "Qual operador está com maior fila?", "Qual entrega deve ser reagendada?"

**Tools candidatas:** `logistics_get_board, logistics_get_task, logistics_get_route, logistics_get_delivery, logistics_explain_delay, logistics_list_blockers, logistics_suggest_next_tasks, logistics_simulate_route_change, logistics_get_proof_status, logistics_get_operator_workload`

**Qualidade de resposta** — evitar genérico ("O módulo logístico apresenta oportunidades de melhoria operacional"); preferir específico e acionável:
> "A entrega VEN-2026-1211 está atrasada porque ficou 2h18min aguardando autorização fiscal e perdeu a janela da rota Norte. A melhor ação agora é reagendar para a rota das 15h com prioridade alta, mantendo o cliente avisado por WhatsApp."

## 16. Indicadores

Pedidos aguardando separação, em separação, prontos para expedição; entregas em rota, atrasadas, concluídas, sem comprovante; tempo médio de separação/conferência/expedição/entrega; taxa de falha de entrega; taxa de entrega parcial; ocorrências por tipo; custo por entrega/rota; produtividade por operador/motorista; SLA por unidade; gargalo por etapa.

## 17. Auditoria

**Auditar:** movimentação de card no Kanban, atribuição de responsável, início/conclusão de tarefa, bloqueio/desbloqueio, divergência de separação, liberação de expedição, alteração de rota, confirmação de entrega, entrega parcial, falha de entrega, comprovante anexado, ocorrência aberta/resolvida, exportação.

**Dados obrigatórios:** `usuário, unidade, tarefa, processo de origem, status anterior, status novo, motivo, horário, localização (quando aplicável), correlation_id`

## 18. Observabilidade

**Métricas:** `logistics_task_cycle_time_minutes, logistics_picking_latency_minutes, logistics_dispatch_latency_minutes, logistics_delivery_latency_minutes, logistics_delivery_failure_count, logistics_partial_delivery_count, logistics_route_delay_minutes, logistics_occurrence_open_count, logistics_proof_missing_count, logistics_board_move_latency_ms`

**Alertas:** fila parada por mais de X minutos, entrega atrasada, rota com muitas falhas, pedido pronto sem expedição, entrega concluída sem comprovante, bloqueio fiscal ou financeiro repetitivo, divergência de separação acima do normal, operador com fila excessiva, Kanban com erro de atualização.

## 19. Regras de consistência

Tarefa logística deve ter origem rastreável. Pedido bloqueado fiscalmente não pode ser expedido sem permissão explícita. Pedido bloqueado financeiramente não pode ser liberado sem regra formal. Entrega concluída deve ter evidência mínima configurável. Divergência de separação deve gerar ocorrência ou ajuste. Card movido no Kanban deve gerar evento. Rota iniciada não deve ser alterada sem auditoria. Logística não altera saldo diretamente. Retorno de produto passa pelo Stock Engine. Comprovante deve ser armazenado no File Service.

## 20. UI/UX esperada na página `/logistica`

Ferramenta operacional, não dashboard genérico. Deve conter: Kanban como área principal, filtros compactos por unidade/status/responsável/prazo, busca por pedido/cliente/nota/motorista/rota, drawer para detalhes, botões compactos com tooltip quando o texto for redundante, indicadores de fila e atraso sem excesso de cards, estados vazios claros, feedback visual ao mover card, responsividade para tablet e desktop.

**Evitar:** botões de seta para mover card, textos longos em cards pequenos, cards dentro de cards, modais cobrindo mapa ou Kanban, excesso de badges, informação fiscal/financeira completa fora do drawer, altura irregular entre cards da mesma coluna.

## 21. Critérios de aceite

- Logistics Engine controla separação, conferência, expedição, rota e entrega; Kanban reflete estados reais.
- Movimento de card gera evento e auditoria; duplo clique abre drawer; touch suporta pressionar e segurar.
- Estoque continua dono do saldo; Fiscal continua dono do documento fiscal; Financeiro continua dono do dinheiro.
- Comprovantes armazenados via File Service; ocorrências têm causa, responsável e resolução.
- IA responde com contexto logístico específico; read models alimentam Analytics, Search e fila operacional.

## 22. Fora de escopo nesta versão

Algoritmo final de otimização de rota, integração final com Google Maps/Waze ou outro provedor, app motorista completo, telemetria veicular avançada, TMS completo, precificação de frete completa, contrato com transportadoras.

## 23. Próximos passos

1. Criar Spec do Domínio Compras.
2. Criar Spec do Domínio Produto/Catálogo.
3. Criar Spec do Domínio Pessoas+.
4. Mapear página atual de `/logistica` contra este spec.
5. Definir mocks de Kanban, rotas, entregas e ocorrências.