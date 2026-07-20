# Spec — Dominio Logistica

Versao: 1.0  
Status: proposta operacional  
Data: 20/07/2026  
Base arquitetural: ADR-002, ADR-007, ADR-008, ADR-010, ADR-019B, ADR-019C, ADR-020, Stack.md, Specs/domains/commercial.md, Specs/domains/inventory.md, Specs/domains/fiscal.md, Specs/domains/financial.md

## 1. Objetivo

Definir o Dominio Logistica do Premium Lub ERP.

Este dominio e responsavel por separacao, conferencia, expedicao, roteirizacao, entrega, coleta, recebimento operacional, ocorrencias logisticas, comprovantes, produtividade e rastreabilidade da movimentacao fisica apos uma venda, transferencia, compra ou devolucao.

Ele responde:

- O que precisa ser separado?
- Onde esta o item?
- Quem separa?
- O pedido esta pronto para expedicao?
- Qual rota deve atender a entrega?
- Qual motorista, veiculo ou transportadora executa?
- O que esta atrasado?
- O que foi entregue?
- O que falhou?
- Qual comprovante existe?
- Qual custo operacional da entrega?
- Qual etapa esta bloqueando o fluxo?

## 2. Limite de responsabilidade

Logistica nao deve assumir venda, estoque, fiscal, financeiro ou precificacao.

| Responsabilidade | Dono |
|---|---|
| Separacao, conferencia, expedicao, rota, entrega e ocorrencia logistica | Dominio Logistica / Logistics Engine |
| Saldo, reserva, localizacao, lote e validade | Stock Engine |
| Venda, orcamento, cliente e condicao comercial | Dominio Comercial |
| Preco, margem, comissao e Flex | Pricing Service |
| Documento fiscal, DANFE e lifecycle fiscal | Fiscal Engine |
| Recebimento financeiro, baixa e conciliacao | Dominio Financeiro |
| Coordenacao completa do processo | BPO |
| Comunicacao com cliente, vendedor, motorista e transportadora | Communication Service |
| Arquivos, fotos e comprovantes | File Service |
| Integracao com mapas, transportadoras e tracking externo | Integration Service |
| Permissoes e auditoria | Permission & Security / Audit |
| Relatorios e impressao | Reporting & Print |

## 3. Problema

Logistica em ERP tradicional costuma ficar dispersa entre venda, estoque, nota fiscal, romaneio, transporte e ocorrencias.

Isso gera:

- pedido vendido sem clareza de separacao;
- separacao sem roteiro visual;
- estoque e logistica disputando responsabilidade;
- entrega atrasada sem dono claro;
- ocorrencias registradas tarde ou fora do fluxo;
- comprovantes anexados de forma solta;
- dificuldade para saber se a falha foi comercial, estoque, fiscal, transporte ou cliente ausente;
- baixa visibilidade de produtividade por operador, rota, unidade e transportadora;
- pouca previsibilidade sobre atrasos e gargalos.

O Dominio Logistica deve transformar a operacao fisica em um fluxo rastreavel e visual, sem misturar responsabilidades de outros dominios.

## 4. Decisao

O Premium Lub ERP deve implementar um Logistics Engine como motor especializado para coordenar tarefas fisicas e estados logisticos.

Fluxo conceitual:

```text
Processo de negocio
↓
BPO solicita etapa logistica
↓
Logistics Engine cria tarefas de separacao, conferencia, expedicao ou entrega
↓
Stock Engine informa local, lote, disponibilidade e reserva
↓
Permission Guard valida acoes sensiveis
↓
Operador executa tarefa
↓
Logistics Engine registra evento, ocorrencia ou conclusao
↓
File Service guarda comprovantes e fotos
↓
Eventos alimentam Comercial, Estoque, Financeiro, Fiscal, Search, Analytics e IA
```

Logistica deve registrar eventos de processo. Ela nao deve alterar saldo diretamente: consumo, transferencia ou baixa fisica devem ser solicitados ao Stock Engine.

## 5. Principios

### 5.1 Logistica e fluxo, nao apenas entrega

O dominio cobre toda a jornada operacional:

- separacao;
- conferencia;
- embalagem;
- expedicao;
- rota;
- entrega;
- coleta;
- devolucao;
- ocorrencia;
- comprovante.

### 5.2 Kanban e a visao principal

Para operacao diaria, Kanban e melhor que uma tabela pura porque mostra gargalos, fila e dono da proxima acao.

Tabela pode existir para auditoria, exportacao e operacao densa.

### 5.3 Estoque continua dono do saldo

Logistica pode confirmar que um item foi coletado, separado ou entregue.

Stock Engine decide e registra o movimento de estoque correspondente.

### 5.4 Fiscal continua dono do documento

Logistica pode exigir DANFE ou documento autorizado antes da expedicao.

Fiscal Engine decide o estado fiscal.

### 5.5 Financeiro continua dono do dinheiro

Logistica pode informar entrega concluida, entrega parcial ou devolucao.

Financeiro decide baixa, cobranca, pendencia ou conciliacao.

### 5.6 Comprovante e evidencia operacional

Foto, assinatura, geolocalizacao, canhoto, recibo e observacao devem ser tratados como evidencias anexadas, nao texto solto.

### 5.7 Atraso precisa de causa

Todo atraso relevante deve ter motivo operacional:

- aguardando estoque;
- aguardando fiscal;
- aguardando pagamento;
- cliente ausente;
- rota cheia;
- veiculo indisponivel;
- divergencia de separacao;
- endereco incompleto;
- ocorrencia externa.

## 6. Capacidades

### 6.1 Separacao

Deve permitir:

- criar tarefa de separacao;
- indicar prioridade;
- indicar operador;
- indicar endereco do produto;
- indicar lote sugerido;
- indicar validade;
- indicar quantidade;
- registrar item separado;
- registrar divergencia;
- solicitar substituicao;
- concluir separacao;
- reabrir separacao quando permitido.

### 6.2 Conferencia

Deve permitir:

- conferir itens separados;
- comparar pedido, reserva e itens fisicos;
- registrar divergencia;
- bloquear expedicao;
- liberar expedicao;
- anexar evidencia;
- sinalizar erro de separacao.

### 6.3 Embalagem e expedicao

Deve permitir:

- agrupar volumes;
- informar peso e cubagem quando aplicavel;
- selecionar transportadora ou frota propria;
- vincular DANFE;
- vincular comprovante;
- gerar romaneio;
- liberar para rota;
- registrar saida da unidade.

### 6.4 Roteirizacao

Deve permitir:

- montar rota;
- ordenar paradas;
- estimar tempo;
- estimar distancia;
- calcular custo operacional;
- vincular motorista;
- vincular veiculo;
- vincular entregas;
- reorganizar rota;
- destacar paradas com risco;
- registrar inicio e fim.

### 6.5 Entrega

Deve permitir:

- iniciar entrega;
- registrar chegada;
- confirmar entregue;
- confirmar entrega parcial;
- registrar cliente ausente;
- registrar endereco incorreto;
- registrar devolucao;
- capturar assinatura;
- anexar foto;
- registrar geolocalizacao;
- enviar comprovante ao cliente.

### 6.6 Coleta e devolucao

Deve permitir:

- criar coleta;
- vincular venda, nota ou solicitacao;
- registrar motivo;
- receber item;
- conferir condicao;
- devolver ao estoque quando permitido;
- abrir ocorrencia de perda/avaria;
- acionar Fiscal e Financeiro quando aplicavel.

### 6.7 Ocorrencias logisticas

Deve permitir:

- abrir ocorrencia;
- classificar causa;
- atribuir responsavel;
- anexar evidencia;
- bloquear etapa;
- resolver;
- publicar evento;
- alimentar indicadores.

## 7. Entidades principais

### 7.1 Entidades do dominio

```text
logistics_task
picking_task
picking_line
packing_unit
shipping_batch
dispatch_order
route
route_stop
delivery
delivery_attempt
delivery_proof
logistics_occurrence
vehicle
driver
carrier
shipment
freight_quote
logistics_cost_snapshot
logistics_sla
```

### 7.2 Entidades reutilizadas

| Entidade | Origem |
|---|---|
| Venda/Orcamento | Dominio Comercial |
| Produto, lote, endereco e reserva | Dominio Inventario / Stock Engine |
| NF-e, DANFE e eventos fiscais | Dominio Fiscal |
| Recebimento, cobranca e pendencia financeira | Dominio Financeiro |
| Cliente/Fornecedor | Resource/Party |
| Unidade | Organizational Engine |
| Arquivos e fotos | File Service |
| Mensagens | Communication Service |
| Integracoes de mapa/tracking | Integration Service |

## 8. Lifecycles

### 8.1 Separacao

```text
created
↓
assigned
↓
in_progress
↓
picked
↓
checked
↓
ready_to_dispatch
```

Estados alternativos:

```text
blocked
divergent
partially_picked
cancelled
reopened
```

### 8.2 Expedicao

```text
draft
↓
packing
↓
ready
↓
dispatched
↓
in_route
↓
closed
```

Estados alternativos:

```text
blocked_by_fiscal
blocked_by_financial
blocked_by_stock
cancelled
returned
```

### 8.3 Entrega

```text
scheduled
↓
in_route
↓
arrived
↓
delivered
```

Estados alternativos:

```text
failed
partial
customer_absent
wrong_address
refused
returned
rescheduled
```

### 8.4 Ocorrencia

```text
opened
↓
triaged
↓
assigned
↓
in_resolution
↓
resolved
```

Estados alternativos:

```text
rejected
escalated
converted_to_return
converted_to_loss
```

## 9. Kanban operacional

O Kanban logistico deve representar estados reais de trabalho.

Colunas recomendadas:

- Aguardando separacao.
- Em separacao.
- Conferencia.
- Pronto para expedicao.
- Em rota.
- Entregue.
- Ocorrencia.

Cada card deve exibir apenas informacoes acionaveis:

- pedido/venda;
- cliente;
- unidade;
- prioridade;
- status fiscal/financeiro quando bloqueante;
- quantidade de itens;
- prazo/SLA;
- responsavel;
- proxima acao.

Informacoes completas devem ficar no drawer.

## 10. Interacoes de UI/UX

### 10.1 Kanban

O Kanban deve ser visual, denso e confortavel.

Regras:

- nao usar botoes de seta para mover cards;
- mover card por arrastar e soltar;
- em touch, pressionar e segurar para mover;
- duplo clique abre drawer;
- clique simples seleciona ou destaca;
- cada coluna deve ter largura consistente;
- cards devem ter altura previsivel;
- badges devem indicar bloqueios;
- conteudo longo deve ir para drawer;
- filtros nao devem quebrar a altura da topbar.

### 10.2 Drawer logistico

O drawer deve conter:

- resumo da venda/processo;
- cliente e contato;
- endereco;
- status fiscal;
- status financeiro;
- itens;
- separacao;
- conferencia;
- rota;
- motorista/transportadora;
- comprovantes;
- ocorrencias;
- timeline;
- acoes permitidas.

### 10.3 Mapa e rota

Quando houver mapa:

- rota deve priorizar legibilidade;
- paradas precisam ter estado visual claro;
- atraso deve ser visivel;
- ocorrencia deve ser diferenciada de entrega normal;
- informacao textual nao deve cobrir mapa;
- painel lateral deve concentrar detalhes.

### 10.4 Responsividade

Em telas menores:

- Kanban pode virar lista por status;
- drawer deve ocupar tela inteira;
- filtros devem recolher em botao;
- cards devem preservar acoes principais;
- arrastar deve ter alternativa por menu de status.

## 11. Processos principais

### 11.1 Venda pronta para separacao

1. Comercial fecha venda.
2. Fiscal e Financeiro indicam se existe bloqueio.
3. BPO solicita etapa logistica.
4. Logistics Engine cria tarefa.
5. Stock Engine informa locais, lotes e reservas.
6. Operador inicia separacao.
7. Divergencia gera ocorrencia ou substituicao.
8. Separacao concluida avanca para conferencia.

### 11.2 Expedir pedido

1. Separacao e conferencia estao concluida.
2. Fiscal Engine confirma documento necessario.
3. Logistics Engine cria expedicao.
4. Itens sao agrupados em volume.
5. Romaneio ou etiqueta e gerado.
6. Pedido entra em rota ou coleta.

### 11.3 Entregar pedido

1. Rota inicia.
2. Motorista atualiza parada.
3. Entrega e confirmada.
4. Comprovante e anexado.
5. Evento alimenta Comercial, Financeiro e Atendimento.
6. Se falhar, ocorrencia e criada.

### 11.4 Entrega parcial

1. Motorista informa divergencia ou aceite parcial.
2. Logistics Engine registra entrega parcial.
3. Stock Engine recebe efeito de retorno quando aplicavel.
4. Fiscal e Financeiro recebem evento para tratamento.
5. Cliente e vendedor sao notificados quando permitido.

### 11.5 Devolucao operacional

1. Cliente solicita devolucao ou entrega falha.
2. Logistics Engine cria coleta/retorno.
3. Operador recebe item.
4. Stock Engine define se volta ao estoque, bloqueia ou vira perda.
5. Fiscal e Financeiro recebem eventos.

## 12. APIs conceituais

```http
GET /logistics/tasks
GET /logistics/tasks/{task_id}
POST /logistics/tasks
POST /logistics/tasks/{task_id}/assign
POST /logistics/tasks/{task_id}/start
POST /logistics/tasks/{task_id}/complete
POST /logistics/tasks/{task_id}/block
POST /logistics/picking/{picking_id}/lines/{line_id}/confirm
POST /logistics/dispatch-orders
POST /logistics/dispatch-orders/{dispatch_id}/release
GET /logistics/routes
POST /logistics/routes
POST /logistics/routes/{route_id}/start
POST /logistics/routes/{route_id}/close
POST /logistics/deliveries/{delivery_id}/attempts
POST /logistics/deliveries/{delivery_id}/proof
POST /logistics/occurrences
POST /logistics/occurrences/{occurrence_id}/resolve
```

## 13. Eventos

### 13.1 Eventos publicados

```text
logistics.task_created
logistics.task_assigned
logistics.picking_started
logistics.picking_completed
logistics.picking_divergence_found
logistics.checking_completed
logistics.dispatch_ready
logistics.dispatch_released
logistics.route_created
logistics.route_started
logistics.route_closed
logistics.delivery_started
logistics.delivery_completed
logistics.delivery_failed
logistics.delivery_partial
logistics.proof_attached
logistics.occurrence_opened
logistics.occurrence_resolved
logistics.return_requested
logistics.return_received
```

### 13.2 Eventos consumidos

```text
commercial.sale_closed
commercial.sale_cancelled
inventory.stock_reserved
inventory.stock_reservation_released
inventory.transfer_approved
fiscal.document.authorized
fiscal.document.cancelled
financial.title_settled
financial.payment_overdue
file.available
integration.tracking_updated
```

## 14. Permissoes

Permissoes minimas:

- `logistics.task.view`
- `logistics.task.create`
- `logistics.task.assign`
- `logistics.task.move`
- `logistics.task.block`
- `logistics.picking.start`
- `logistics.picking.confirm`
- `logistics.checking.confirm`
- `logistics.dispatch.release`
- `logistics.route.create`
- `logistics.route.edit`
- `logistics.route.start`
- `logistics.route.close`
- `logistics.delivery.confirm`
- `logistics.delivery.fail`
- `logistics.proof.attach`
- `logistics.occurrence.create`
- `logistics.occurrence.resolve`
- `logistics.export`

Permissoes sensiveis:

- liberar expedicao bloqueada;
- alterar rota iniciada;
- concluir entrega sem comprovante;
- registrar entrega parcial;
- cancelar tarefa;
- reabrir separacao;
- alterar motorista/transportadora depois da saida;
- exportar dados logisticos.

## 15. Inteligencia artificial

O Copiloto Logistico deve responder com base no estado real do Kanban, rota, SLA, ocorrencias e dependencias com estoque/fiscal/financeiro.

Perguntas esperadas:

- "Por que esta entrega atrasou?"
- "Qual pedido esta travando a expedicao?"
- "Qual rota tem mais risco hoje?"
- "O que devo separar primeiro?"
- "Quais entregas estao sem comprovante?"
- "Esse pedido esta parado por estoque, fiscal ou financeiro?"
- "Qual operador esta com maior fila?"
- "Qual entrega deve ser reagendada?"

Tools candidatas:

```text
logistics_get_board
logistics_get_task
logistics_get_route
logistics_get_delivery
logistics_explain_delay
logistics_list_blockers
logistics_suggest_next_tasks
logistics_simulate_route_change
logistics_get_proof_status
logistics_get_operator_workload
```

Resposta ruim:

```text
O modulo logistico apresenta oportunidades de melhoria operacional.
```

Resposta melhor:

```text
A entrega VEN-2026-1211 esta atrasada porque ficou 2h18min aguardando autorizacao fiscal e perdeu a janela da rota Norte. A melhor acao agora e reagendar para a rota das 15h com prioridade alta, mantendo o cliente avisado por WhatsApp.
```

## 16. Indicadores

Indicadores minimos:

- pedidos aguardando separacao;
- pedidos em separacao;
- pedidos prontos para expedicao;
- entregas em rota;
- entregas atrasadas;
- entregas concluida;
- entregas sem comprovante;
- tempo medio de separacao;
- tempo medio de conferencia;
- tempo medio de expedicao;
- tempo medio de entrega;
- taxa de falha de entrega;
- taxa de entrega parcial;
- ocorrencias por tipo;
- custo por entrega;
- custo por rota;
- produtividade por operador;
- produtividade por motorista;
- SLA por unidade;
- gargalo por etapa.

## 17. Auditoria

Auditar:

- movimentacao de card no Kanban;
- atribuicao de responsavel;
- inicio e conclusao de tarefa;
- bloqueio e desbloqueio;
- divergencia de separacao;
- liberacao de expedicao;
- alteracao de rota;
- confirmacao de entrega;
- entrega parcial;
- falha de entrega;
- comprovante anexado;
- ocorrencia aberta;
- ocorrencia resolvida;
- exportacao.

Dados obrigatorios:

- usuario;
- unidade;
- tarefa;
- processo de origem;
- status anterior;
- status novo;
- motivo;
- horario;
- localizacao quando aplicavel;
- correlation id.

## 18. Observabilidade

Metricas:

```text
logistics_task_cycle_time_minutes
logistics_picking_latency_minutes
logistics_dispatch_latency_minutes
logistics_delivery_latency_minutes
logistics_delivery_failure_count
logistics_partial_delivery_count
logistics_route_delay_minutes
logistics_occurrence_open_count
logistics_proof_missing_count
logistics_board_move_latency_ms
```

Alertas:

- fila parada por mais de X minutos;
- entrega atrasada;
- rota com muitas falhas;
- pedido pronto sem expedicao;
- entrega concluida sem comprovante;
- bloqueio fiscal ou financeiro repetitivo;
- divergencia de separacao acima do normal;
- operador com fila excessiva;
- Kanban com erro de atualizacao.

## 19. Regras de consistencia

- Tarefa logistica deve ter origem rastreavel.
- Pedido bloqueado fiscalmente nao pode ser expedido sem permissao explicita.
- Pedido bloqueado financeiramente nao pode ser liberado sem regra formal.
- Entrega concluida deve ter evidencia minima configuravel.
- Divergencia de separacao deve gerar ocorrencia ou ajuste.
- Card movido no Kanban deve gerar evento.
- Rota iniciada nao deve ser alterada sem auditoria.
- Logistica nao altera saldo diretamente.
- Retorno de produto deve passar pelo Stock Engine.
- Comprovante deve ser armazenado no File Service.

## 20. UI/UX esperada na pagina `/logistica`

A pagina deve ser uma ferramenta operacional, nao um dashboard generico.

Deve conter:

- Kanban como area principal;
- filtros compactos por unidade, status, responsavel e prazo;
- busca por pedido, cliente, nota, motorista ou rota;
- drawer para detalhes;
- botoes compactos com tooltip quando o texto for redundante;
- indicadores de fila e atraso sem excesso de cards;
- estados vazios claros;
- feedback visual ao mover card;
- responsividade para tablet e desktop.

O que evitar:

- botoes de seta para mover card;
- textos longos dentro de cards pequenos;
- cards dentro de cards;
- modais cobrindo mapa ou Kanban;
- excesso de badges;
- informacao fiscal/financeira completa fora do drawer;
- altura irregular entre cards da mesma coluna.

## 21. Criterios de aceite

Este Spec sera considerado implementado quando:

- Logistics Engine controlar separacao, conferencia, expedicao, rota e entrega.
- Kanban refletir estados reais.
- Movimento de card gerar evento e auditoria.
- Duplo clique abrir drawer de detalhe.
- Touch suportar pressionar e segurar para mover.
- Estoque continuar dono do saldo.
- Fiscal continuar dono do documento fiscal.
- Financeiro continuar dono do dinheiro.
- Comprovantes forem armazenados via File Service.
- Ocorrencias tiverem causa, responsavel e resolucao.
- IA responder com contexto logistico especifico.
- Read models alimentarem Analytics, Search e fila operacional.

## 22. Fora de escopo nesta versao

Nao sera definido agora:

- algoritmo final de otimizacao de rota;
- integracao final com Google Maps, Waze ou outro provedor;
- app motorista completo;
- telemetria veicular avancada;
- TMS completo;
- precificacao de frete completa;
- contrato com transportadoras.

## 23. Proximos passos

1. Criar Spec do Dominio Compras.
2. Criar Spec do Dominio Produto/Catalogo.
3. Criar Spec do Dominio Pessoas+.
4. Mapear pagina atual de `/logistica` contra este spec.
5. Definir mocks de Kanban, rotas, entregas e ocorrencias.
