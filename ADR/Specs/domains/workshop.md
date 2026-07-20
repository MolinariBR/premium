# Spec — Dominio Oficina e Servicos Tecnicos

Versao: 1.0  
Status: proposta operacional  
Data: 20/07/2026  
Base arquitetural: ADR-002, ADR-007, ADR-008, ADR-010, ADR-019B, ADR-019C, ADR-020, Stack.md, Specs/domains/commercial.md, Specs/domains/product-catalog.md, Specs/domains/inventory.md, Specs/domains/people-hr.md, Specs/domains/fiscal.md, Specs/domains/financial.md

## 1. Objetivo

Definir o Dominio Oficina e Servicos Tecnicos do Premium Lub ERP.

Este dominio e responsavel por ordem de servico, veiculo/equipamento, checklist, diagnostico, agenda, execucao tecnica, apontamento de mecanico, consumo de pecas, retrabalho, produtividade, garantia de servico e historico tecnico.

Ele responde:

- Qual servico sera executado?
- Qual veiculo ou equipamento sera atendido?
- Quem e o cliente?
- Quem e o mecanico responsavel?
- Quais pecas serao usadas?
- O estoque possui as pecas?
- Qual checklist deve ser seguido?
- O servico foi iniciado?
- O servico foi concluido?
- Houve retrabalho?
- Qual historico tecnico existe?
- Quando deve ocorrer a proxima manutencao?

## 2. Limite de responsabilidade

Oficina nao deve assumir venda, estoque, fiscal, financeiro, pricing ou cadastro de produto.

| Responsabilidade | Dono |
|---|---|
| Ordem de servico, checklist, execucao tecnica, apontamento, retrabalho e garantia de servico | Dominio Oficina / Workshop Engine |
| Venda do servico, orcamento e cliente da operacao | Commercial Engine |
| Cadastro do servico, peca, kit e atributos | Catalog Engine |
| Disponibilidade, reserva e consumo de pecas | Stock Engine |
| Preco, margem, comissao e Flex | Pricing Service |
| Mecanico, equipe, jornada, produtividade e folha | People Engine |
| Documento fiscal e lifecycle fiscal | Fiscal Engine |
| Recebimento, contas e baixa | Financial Engine |
| Agenda e jobs recorrentes | Scheduler Service |
| Mensagens ao cliente | Communication Service |
| Fotos, laudos e anexos | File Service |
| Permissoes e auditoria | Permission & Security / Audit |

## 3. Problema

Servicos de oficina em ERP costumam ser tratados como item de venda simples ou observacao dentro de pedido.

Isso gera:

- servico vendido sem controle tecnico;
- mecanico sem fila clara;
- peca consumida sem rastreabilidade;
- checklist esquecido;
- retrabalho sem indicador;
- produtividade de mecanico invisivel;
- historico de veiculo desconectado do cliente;
- proxima manutencao sem previsao;
- garantia de servico sem lifecycle;
- fiscal e financeiro misturados com execucao tecnica.

Oficina precisa ser um dominio operacional proprio, conectado a venda e estoque, mas com workflow tecnico independente.

## 4. Decisao

O Premium Lub ERP deve implementar um Workshop Engine para ordens de servico, execucao tecnica, checklist, apontamento, produtividade e historico.

Fluxo conceitual:

```text
Cliente solicita servico
↓
Comercial cria orcamento/venda de servico
↓
BPO solicita ordem de servico
↓
Workshop Engine cria OS e checklist
↓
Stock Engine valida/reserva pecas
↓
People Engine indica mecanico/equipe
↓
Servico e executado e apontado
↓
Stock Engine consome pecas usadas
↓
Fiscal/Financeiro recebem efeitos quando aplicavel
↓
CRM recebe historico tecnico e proxima manutencao
↓
Analytics e IA recebem eventos
```

Oficina controla execucao tecnica. Venda, estoque, financeiro e fiscal continuam donos de seus efeitos.

## 5. Principios

### 5.1 Ordem de servico e documento operacional

OS deve ter lifecycle proprio, responsavel, checklist, itens, evidencias, tempo e conclusao.

### 5.2 Servico vendido nao e servico executado

Venda confirma intencao comercial.

Oficina confirma execucao tecnica.

### 5.3 Peca usada precisa ser rastreavel

Peca aplicada em servico deve ter:

- produto;
- quantidade;
- lote quando aplicavel;
- origem de estoque;
- mecanico;
- OS;
- horario;
- motivo de substituicao.

### 5.4 Checklist reduz retrabalho

Checklist deve guiar execucao, garantir padrao e gerar evidencia.

### 5.5 Veiculo/equipamento tem historico

Cliente pode ter frota, veiculos ou equipamentos.

Historico tecnico deve alimentar CRM, recompra e manutencao preditiva.

### 5.6 Produtividade nao deve virar vigilância ruim

Indicadores devem ajudar gestao operacional:

- fila;
- tempo medio;
- capacidade;
- retrabalho;
- qualidade;
- gargalos.

Nao devem expor dados sensiveis sem permissao.

## 6. Capacidades

### 6.1 Ordem de servico

Deve permitir:

- criar OS;
- vincular cliente;
- vincular venda/orcamento;
- vincular veiculo/equipamento;
- vincular mecanico;
- vincular unidade;
- definir prioridade;
- definir prazo;
- adicionar servicos;
- adicionar pecas;
- iniciar;
- pausar;
- concluir;
- cancelar;
- reabrir.

### 6.2 Checklist

Deve permitir:

- criar checklist por tipo de servico;
- exigir itens obrigatorios;
- registrar conforme/nao conforme;
- anexar foto;
- registrar observacao;
- bloquear conclusao quando item critico faltar;
- versionar checklist.

### 6.3 Agenda

Deve permitir:

- agendar atendimento;
- reservar box/baia quando aplicavel;
- alocar mecanico;
- reagendar;
- controlar atraso;
- registrar chegada do cliente;
- estimar duracao;
- visualizar capacidade.

### 6.4 Execucao tecnica

Deve permitir:

- iniciar servico;
- apontar tempo;
- apontar etapa;
- solicitar peca;
- registrar diagnostico;
- registrar laudo;
- registrar impedimento;
- pausar por falta de peca;
- concluir.

### 6.5 Pecas e consumo

Deve permitir:

- consultar disponibilidade;
- reservar peca;
- consumir peca;
- devolver peca nao usada;
- substituir peca prevista;
- registrar lote;
- registrar validade quando aplicavel;
- abrir divergencia.

### 6.6 Garantia e retrabalho

Deve permitir:

- abrir retrabalho;
- vincular OS original;
- registrar causa;
- registrar responsavel;
- registrar custo;
- registrar garantia;
- concluir retrabalho;
- alimentar indicador de qualidade.

### 6.7 Historico tecnico

Deve permitir:

- historico por cliente;
- historico por veiculo/equipamento;
- historico por placa/chassi/identificador;
- servicos executados;
- pecas usadas;
- km/horimetro;
- proxima manutencao;
- recomendacoes;
- laudos.

## 7. Entidades principais

### 7.1 Entidades do dominio

```text
workshop_order
workshop_order_service
workshop_order_part
workshop_checklist
workshop_checklist_item
workshop_checklist_result
workshop_schedule
workshop_bay
workshop_assignment
workshop_time_entry
workshop_diagnosis
workshop_report
workshop_rework
workshop_warranty
vehicle
vehicle_history
maintenance_plan
maintenance_prediction
```

### 7.2 Entidades reutilizadas

| Entidade | Origem |
|---|---|
| Cliente | CRM |
| Venda/orcamento | Comercial |
| Servico/peca/kit | Produto/Catalogo |
| Saldo, reserva, lote e validade | Estoque |
| Mecanico/equipe | Pessoas+ |
| Preco/margem/comissao | Pricing |
| NF-e/NFS-e | Fiscal |
| Recebimento | Financeiro |
| Fotos/laudos/anexos | File Service |

## 8. Lifecycles

### 8.1 Ordem de servico

```text
draft
↓
scheduled
↓
waiting_customer
↓
ready_to_start
↓
in_progress
↓
quality_check
↓
completed
```

Estados alternativos:

```text
paused
waiting_parts
waiting_approval
cancelled
reopened
converted_to_rework
```

### 8.2 Checklist

```text
pending
↓
in_progress
↓
completed
```

Estados alternativos:

```text
blocked
failed
not_applicable
reopened
```

### 8.3 Retrabalho

```text
opened
↓
analysis
↓
approved
↓
in_progress
↓
completed
```

Estados alternativos:

```text
rejected
cancelled
warranty_denied
```

### 8.4 Manutencao prevista

```text
predicted
↓
notified
↓
scheduled
↓
converted_to_os
```

Estados alternativos:

```text
ignored
expired
cancelled
```

## 9. Processos principais

### 9.1 Criar OS a partir de venda

1. Comercial fecha venda de servico.
2. BPO solicita criacao de OS.
3. Workshop Engine cria ordem de servico.
4. Catalog informa servicos e checklist aplicavel.
5. Stock Engine valida pecas.
6. People Engine sugere mecanico ou equipe.
7. OS entra na agenda/fila.

### 9.2 Executar servico

1. Mecanico inicia OS.
2. Checklist e apresentado.
3. Pecas previstas sao confirmadas.
4. Tempo e etapas sao apontados.
5. Fotos/laudo sao anexados quando necessario.
6. OS vai para qualidade.
7. OS e concluida.

### 9.3 Falta de peca

1. Mecanico solicita peca.
2. Stock Engine indica indisponibilidade.
3. OS pausa como `waiting_parts`.
4. Compras ou transferencia pode ser acionada via BPO.
5. Cliente e avisado quando aplicavel.
6. OS retoma quando peca estiver disponivel.

### 9.4 Retrabalho

1. Cliente retorna ou qualidade detecta falha.
2. Workshop Engine cria retrabalho.
3. OS original e vinculada.
4. Causa e responsavel sao classificados.
5. Pecas e tempo sao apontados.
6. Indicadores de qualidade e custo sao atualizados.

### 9.5 Manutencao preditiva

1. Historico tecnico e km/dias indicam janela futura.
2. CRM cria oportunidade ou pos-venda.
3. Workshop sugere agenda.
4. Comercial pode criar orcamento.
5. Cliente agenda ou ignora.

## 10. UI/UX operacional

### 10.1 Pagina Oficina

Deve conter:

- agenda ou fila de OS;
- filtros por unidade, status, mecanico, prioridade e prazo;
- busca por cliente, placa, OS, servico ou produto;
- cards compactos de fila, atraso, retrabalho e produtividade;
- Kanban ou lista por etapa;
- drawer de OS;
- fila de atencao `!`;
- leitura de oficina `?`.

### 10.2 Lista/Kanban de OS

Cards devem mostrar:

- OS;
- cliente;
- veiculo/equipamento;
- servico principal;
- mecanico;
- prazo;
- status;
- bloqueio se houver;
- proxima acao.

Evitar:

- colocar checklist inteiro no card;
- expor dados financeiros completos;
- misturar venda e execucao;
- botoes demais no card;
- altura irregular entre cards.

### 10.3 Drawer da OS

Blocos:

- resumo;
- cliente;
- veiculo/equipamento;
- servicos;
- pecas;
- checklist;
- agenda;
- apontamentos;
- fotos/laudos;
- qualidade;
- garantia/retrabalho;
- fiscal/financeiro resumido autorizado;
- timeline;
- auditoria.

### 10.4 Fila de atencao

Botao compacto `!` abre drawer com:

- OS atrasada;
- OS sem mecanico;
- OS parada por falta de peca;
- checklist critico pendente;
- retrabalho aberto;
- cliente aguardando retorno;
- manutencao prevista vencendo;
- mecanico sobrecarregado.

### 10.5 Leitura de oficina

Botao compacto `?` explica:

- por que OS esta parada;
- qual peca falta;
- qual mecanico esta disponivel;
- qual etapa mais atrasa;
- por que houve retrabalho;
- quando sugerir manutencao;
- qual proxima acao.

## 11. APIs conceituais

```http
GET /workshop/orders
POST /workshop/orders
GET /workshop/orders/{order_id}
PATCH /workshop/orders/{order_id}
POST /workshop/orders/{order_id}/schedule
POST /workshop/orders/{order_id}/assign
POST /workshop/orders/{order_id}/start
POST /workshop/orders/{order_id}/pause
POST /workshop/orders/{order_id}/complete
POST /workshop/orders/{order_id}/reopen
POST /workshop/orders/{order_id}/parts
POST /workshop/orders/{order_id}/time-entries
POST /workshop/orders/{order_id}/checklist-results
POST /workshop/reworks
GET /workshop/vehicles
POST /workshop/vehicles
GET /workshop/vehicles/{vehicle_id}/history
GET /workshop/maintenance-predictions
```

## 12. Eventos

### 12.1 Eventos publicados

```text
workshop.order_created
workshop.order_scheduled
workshop.order_assigned
workshop.order_started
workshop.order_paused
workshop.order_waiting_parts
workshop.order_completed
workshop.order_reopened
workshop.checklist_completed
workshop.part_requested
workshop.part_consumed
workshop.rework_opened
workshop.rework_completed
workshop.vehicle_history_updated
workshop.maintenance_predicted
```

### 12.2 Eventos consumidos

```text
commercial.sale_closed
commercial.quote_converted
catalog.item_updated
inventory.stock_reserved
inventory.stock_consumed
inventory.rupture_predicted
people.employee_transferred
fiscal.document_authorized
financial.title_settled
crm.after_sales_task_created
support.ticket_created
file.available
```

## 13. Permissoes

Permissoes minimas:

- `workshop.order.view`
- `workshop.order.create`
- `workshop.order.update`
- `workshop.order.schedule`
- `workshop.order.assign`
- `workshop.order.start`
- `workshop.order.pause`
- `workshop.order.complete`
- `workshop.order.reopen`
- `workshop.checklist.view`
- `workshop.checklist.submit`
- `workshop.part.request`
- `workshop.part.consume`
- `workshop.rework.view`
- `workshop.rework.create`
- `workshop.rework.resolve`
- `workshop.vehicle.view`
- `workshop.vehicle.manage`
- `workshop.performance.view`
- `workshop.export`

Permissoes sensiveis:

- reabrir OS concluida;
- concluir OS sem checklist;
- consumir peca sem reserva;
- alterar mecanico depois da execucao;
- abrir retrabalho;
- negar garantia;
- ver produtividade individual;
- exportar historico tecnico;
- alterar historico de veiculo.

## 14. Inteligencia artificial

O Copiloto de Oficina deve responder com contexto da OS, veiculo, servico, pecas, mecanico, checklist e historico autorizado.

Perguntas esperadas:

- "Por que esta OS esta parada?"
- "Qual peca falta para concluir?"
- "Qual mecanico pode assumir?"
- "Esse veiculo ja fez esse servico?"
- "Quando devo sugerir a proxima troca?"
- "Por que houve retrabalho?"
- "Qual checklist falta preencher?"
- "Qual servico mais atrasa na oficina?"

Tools candidatas:

```text
workshop_get_order
workshop_get_vehicle_history
workshop_get_checklist_status
workshop_get_parts_status
workshop_get_mechanic_capacity
workshop_explain_order_delay
workshop_predict_next_maintenance
workshop_list_rework_causes
workshop_suggest_next_action
workshop_get_product_service_requirements
```

Resposta ruim:

```text
A ordem de servico depende de variaveis operacionais.
```

Resposta melhor:

```text
A OS-2048 esta parada porque o filtro diesel previsto nao foi separado. A Matriz tem 3 unidades disponiveis no Rack B-02, mas a reserva ainda nao foi consumida. A proxima acao e confirmar a peca no estoque e liberar o checklist final.
```

## 15. Indicadores

Indicadores minimos:

- OS abertas;
- OS em execucao;
- OS atrasadas;
- OS aguardando pecas;
- OS concluidas;
- tempo medio por servico;
- produtividade por mecanico;
- retrabalho;
- taxa de retrabalho;
- servicos por unidade;
- pecas consumidas;
- checklist pendente;
- garantia acionada;
- satisfacao pos-servico;
- manutencoes previstas;
- capacidade da agenda;
- gargalo por etapa.

## 16. Auditoria

Auditar:

- OS criada;
- OS alterada;
- mecanico atribuido;
- inicio/pausa/conclusao;
- checklist enviado;
- peca solicitada;
- peca consumida;
- peca devolvida;
- laudo anexado;
- retrabalho aberto;
- garantia negada;
- OS reaberta;
- historico de veiculo alterado;
- exportacao.

Dados obrigatorios:

- usuario;
- OS;
- cliente;
- veiculo/equipamento;
- mecanico;
- status anterior;
- status novo;
- campo alterado;
- valor anterior;
- valor novo;
- motivo quando sensivel;
- horario;
- correlation id.

## 17. Observabilidade

Metricas:

```text
workshop_order_cycle_time_minutes
workshop_order_delay_count
workshop_waiting_parts_count
workshop_checklist_completion_rate
workshop_rework_rate
workshop_mechanic_utilization_percent
workshop_part_request_latency_ms
workshop_vehicle_history_query_latency_ms
workshop_maintenance_prediction_count
```

Alertas:

- OS atrasada;
- OS sem responsavel;
- OS aguardando peca critica;
- checklist critico pendente;
- retrabalho acima do normal;
- mecanico sobrecarregado;
- baixa produtividade por gargalo;
- historico de veiculo duplicado;
- servico concluido sem evidencia exigida.

## 18. Regras de consistencia

- OS precisa ter cliente ou origem interna.
- OS de cliente precisa ter servico.
- Servico tecnico deve existir no Catalogo.
- Peca consumida precisa passar pelo Stock Engine.
- OS concluida deve cumprir checklist obrigatorio.
- Retrabalho precisa vincular OS original.
- Garantia precisa ter criterio e motivo.
- Historico tecnico deve preservar origem.
- Produtividade individual exige permissao.
- Fiscal e Financeiro nao devem ser executados diretamente pela Oficina.
- IA nao pode acessar dados fora do escopo do usuario.

## 19. UI/UX esperada na pagina `/oficina`

A pagina deve ser operacional, visual e focada em fila de execucao.

Deve conter:

- agenda ou Kanban de OS;
- busca por OS, cliente, placa, servico ou peca;
- filtros por unidade, mecanico, status e prazo;
- drawer completo;
- checklist claro;
- status de pecas;
- timeline tecnica;
- fila `!`;
- leitura `?`;
- indicadores compactos;
- responsividade para tablet em ambiente operacional.

O que evitar:

- transformar OS em venda;
- esconder falta de peca;
- mostrar fiscal/financeiro completo no card;
- checklist longo dentro do card;
- cards com alturas muito diferentes;
- botoes sem acao real;
- dados de mecanico sem permissao.

## 20. Criterios de aceite

Este Spec sera considerado implementado quando:

- Workshop Engine controlar OS, checklist, agenda, execucao, retrabalho e historico tecnico.
- Servicos e pecas vierem do Catalogo.
- Pecas forem reservadas/consumidas via Stock Engine.
- Comercial continuar dono da venda/orcamento.
- Fiscal e Financeiro receberem efeitos por BPO.
- Mecanicos e produtividade respeitarem Pessoas+ e Permission.
- OS tiver lifecycle claro.
- Drawer concentrar detalhes operacionais.
- IA responder com contexto especifico da OS.
- Eventos alimentarem CRM, Analytics, Search e Auditoria.

## 21. Fora de escopo nesta versao

Nao sera definido agora:

- app tecnico offline completo;
- gestao avancada de garantia;
- integracao com scanner veicular;
- catalogo tecnico externo completo;
- telemetria de frota;
- algoritmo final de agenda otima;
- assinatura digital de laudo.

## 22. Proximos passos

1. Criar Spec do Dominio BI/Analytics.
2. Criar Spec do Dominio Administrativo/Organizacional.
3. Mapear futura pagina de Oficina contra este spec.
4. Definir mocks de OS, veiculos, checklists, pecas, mecanicos e retrabalho.
5. Revisar Produto/Catalogo para garantir servicos tecnicos e kits de oficina.
