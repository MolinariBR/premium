# Spec — Domínio Oficina e Serviços Técnicos

Versão: 1.0
Status: proposta operacional
Data: 20/07/2026
Base arquitetural: ADR-002, ADR-007, ADR-008, ADR-010, ADR-019B, ADR-019C, ADR-020, Stack.md, Specs/domains/commercial.md, Specs/domains/product-catalog.md, Specs/domains/inventory.md, Specs/domains/people-hr.md, Specs/domains/fiscal.md, Specs/domains/financial.md

## 1. Objetivo

Definir o Domínio Oficina e Serviços Técnicos do Lub System: responsável por ordem de serviço, veículo/equipamento, checklist, diagnóstico, agenda, execução técnica, apontamento de mecânico, consumo de peças, retrabalho, produtividade, garantia de serviço e histórico técnico.

Responde: qual serviço será executado, qual veículo/equipamento será atendido, quem é o cliente e o mecânico responsável, quais peças serão usadas, o estoque possui as peças, qual checklist deve ser seguido, o serviço foi iniciado/concluído, houve retrabalho, qual histórico técnico existe, e quando deve ocorrer a próxima manutenção.

## 2. Limite de responsabilidade

Oficina não assume venda, estoque, fiscal, financeiro, pricing ou cadastro de produto.

| Responsabilidade | Dono |
|---|---|
| Ordem de serviço, checklist, execução técnica, apontamento, retrabalho e garantia de serviço | Domínio Oficina / Workshop Engine |
| Venda do serviço, orçamento e cliente da operação | Commercial Engine |
| Cadastro do serviço, peça, kit e atributos | Catalog Engine |
| Disponibilidade, reserva e consumo de peças | Stock Engine |
| Preço, margem, comissão e Flex | Pricing Service |
| Mecânico, equipe, jornada, produtividade e folha | People Engine |
| Documento fiscal e lifecycle fiscal | Fiscal Engine |
| Recebimento, contas e baixa | Financial Engine |
| Agenda e jobs recorrentes | Scheduler Service |
| Mensagens ao cliente | Communication Service |
| Fotos, laudos e anexos | File Service |
| Permissões e auditoria | Permission & Security / Audit |

## 3. Problema

Serviços de oficina em ERP costumam ser tratados como item de venda simples ou observação dentro de pedido. Isso gera: serviço vendido sem controle técnico, mecânico sem fila clara, peça consumida sem rastreabilidade, checklist esquecido, retrabalho sem indicador, produtividade de mecânico invisível, histórico de veículo desconectado do cliente, próxima manutenção sem previsão, garantia de serviço sem lifecycle, e fiscal/financeiro misturados com execução técnica.

Oficina precisa ser um domínio operacional próprio, conectado a venda e estoque, mas com workflow técnico independente.

## 4. Decisão

Implementar um Workshop Engine para ordens de serviço, execução técnica, checklist, apontamento, produtividade e histórico.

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

Oficina controla execução técnica. Venda, estoque, financeiro e fiscal continuam donos de seus efeitos.

## 5. Princípios

**5.1 Ordem de serviço é documento operacional** — OS tem lifecycle próprio, responsável, checklist, itens, evidências, tempo e conclusão.

**5.2 Serviço vendido não é serviço executado** — venda confirma intenção comercial; Oficina confirma execução técnica.

**5.3 Peça usada precisa ser rastreável** — peça aplicada em serviço deve ter produto, quantidade, lote quando aplicável, origem de estoque, mecânico, OS, horário e motivo de substituição.

**5.4 Checklist reduz retrabalho** — guia a execução, garante padrão e gera evidência.

**5.5 Veículo/equipamento tem histórico** — cliente pode ter frota, veículos ou equipamentos; histórico técnico alimenta CRM, recompra e manutenção preditiva.

**5.6 Produtividade não deve virar vigilância ruim** — indicadores ajudam gestão operacional (fila, tempo médio, capacidade, retrabalho, qualidade, gargalos) sem expor dados sensíveis sem permissão.

## 6. Capacidades

**6.1 Ordem de serviço** — criar, vincular cliente/venda-orçamento/veículo-equipamento/mecânico/unidade, definir prioridade e prazo, adicionar serviços e peças, iniciar, pausar, concluir, cancelar, reabrir.

**6.2 Checklist** — criar por tipo de serviço, exigir itens obrigatórios, registrar conforme/não conforme, anexar foto, registrar observação, bloquear conclusão quando item crítico faltar, versionar.

**6.3 Agenda** — agendar atendimento, reservar box/baia quando aplicável, alocar mecânico, reagendar, controlar atraso, registrar chegada do cliente, estimar duração, visualizar capacidade.

**6.4 Execução técnica** — iniciar serviço, apontar tempo e etapa, solicitar peça, registrar diagnóstico/laudo/impedimento, pausar por falta de peça, concluir.

**6.5 Peças e consumo** — consultar disponibilidade, reservar, consumir, devolver peça não usada, substituir peça prevista, registrar lote e validade quando aplicável, abrir divergência.

**6.6 Garantia e retrabalho** — abrir retrabalho, vincular OS original, registrar causa/responsável/custo/garantia, concluir retrabalho, alimentar indicador de qualidade.

**6.7 Histórico técnico** — por cliente, veículo/equipamento, placa/chassi/identificador; serviços executados, peças usadas, km/horímetro, próxima manutenção, recomendações, laudos.

## 7. Entidades principais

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

Entidades reutilizadas:

| Entidade | Origem |
|---|---|
| Cliente | CRM |
| Venda/orçamento | Comercial |
| Serviço/peça/kit | Produto/Catálogo |
| Saldo, reserva, lote e validade | Estoque |
| Mecânico/equipe | Pessoas+ |
| Preço/margem/comissão | Pricing |
| NF-e/NFS-e | Fiscal |
| Recebimento | Financeiro |
| Fotos/laudos/anexos | File Service |

## 8. Lifecycles

**Ordem de serviço:** `draft → scheduled → waiting_customer → ready_to_start → in_progress → quality_check → completed`
Estados alternativos: `paused, waiting_parts, waiting_approval, cancelled, reopened, converted_to_rework`

**Checklist:** `pending → in_progress → completed`
Estados alternativos: `blocked, failed, not_applicable, reopened`

**Retrabalho:** `opened → analysis → approved → in_progress → completed`
Estados alternativos: `rejected, cancelled, warranty_denied`

**Manutenção prevista:** `predicted → notified → scheduled → converted_to_os`
Estados alternativos: `ignored, expired, cancelled`

## 9. Processos principais

**Criar OS a partir de venda:** Comercial fecha venda de serviço → BPO solicita criação de OS → Workshop Engine cria ordem de serviço → Catalog informa serviços e checklist aplicável → Stock Engine valida peças → People Engine sugere mecânico ou equipe → OS entra na agenda/fila.

**Executar serviço:** mecânico inicia OS → checklist é apresentado → peças previstas são confirmadas → tempo e etapas são apontados → fotos/laudo anexados quando necessário → OS vai para qualidade → OS é concluída.

**Falta de peça:** mecânico solicita peça → Stock Engine indica indisponibilidade → OS pausa como `waiting_parts` → Compras ou transferência pode ser acionada via BPO → cliente é avisado quando aplicável → OS retoma quando peça estiver disponível.

**Retrabalho:** cliente retorna ou qualidade detecta falha → Workshop Engine cria retrabalho → OS original é vinculada → causa e responsável são classificados → peças e tempo são apontados → indicadores de qualidade e custo são atualizados.

**Manutenção preditiva:** histórico técnico e km/dias indicam janela futura → CRM cria oportunidade ou pós-venda → Workshop sugere agenda → Comercial pode criar orçamento → cliente agenda ou ignora.

## 10. UI/UX operacional

**Página Oficina** — agenda ou fila de OS, filtros por unidade/status/mecânico/prioridade/prazo, busca por cliente/placa/OS/serviço/produto, cards compactos de fila/atraso/retrabalho/produtividade, Kanban ou lista por etapa, drawer de OS, fila de atenção `!`, leitura de oficina `?`.

**Lista/Kanban de OS** — cards mostram OS, cliente, veículo/equipamento, serviço principal, mecânico, prazo, status, bloqueio se houver, próxima ação. Evitar: colocar checklist inteiro no card, expor dados financeiros completos, misturar venda e execução, botões demais no card, altura irregular entre cards.

**Drawer da OS** — blocos: resumo, cliente, veículo/equipamento, serviços, peças, checklist, agenda, apontamentos, fotos/laudos, qualidade, garantia/retrabalho, fiscal/financeiro resumido autorizado, timeline, auditoria.

**Fila de atenção `!`** — OS atrasada, OS sem mecânico, OS parada por falta de peça, checklist crítico pendente, retrabalho aberto, cliente aguardando retorno, manutenção prevista vencendo, mecânico sobrecarregado.

**Leitura de oficina `?`** — por que OS está parada, qual peça falta, qual mecânico está disponível, qual etapa mais atrasa, por que houve retrabalho, quando sugerir manutenção, qual próxima ação.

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

**Publicados:**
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

**Consumidos:**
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

## 13. Permissões

Mínimas: `workshop.order.view, workshop.order.create, workshop.order.update, workshop.order.schedule, workshop.order.assign, workshop.order.start, workshop.order.pause, workshop.order.complete, workshop.order.reopen, workshop.checklist.view, workshop.checklist.submit, workshop.part.request, workshop.part.consume, workshop.rework.view, workshop.rework.create, workshop.rework.resolve, workshop.vehicle.view, workshop.vehicle.manage, workshop.performance.view, workshop.export`.

Sensíveis: reabrir OS concluída, concluir OS sem checklist, consumir peça sem reserva, alterar mecânico depois da execução, abrir retrabalho, negar garantia, ver produtividade individual, exportar histórico técnico, alterar histórico de veículo.

## 14. Inteligência artificial

O Copiloto de Oficina responde com contexto da OS, veículo, serviço, peças, mecânico, checklist e histórico autorizado.

Perguntas esperadas: "Por que esta OS está parada?", "Qual peça falta para concluir?", "Qual mecânico pode assumir?", "Esse veículo já fez esse serviço?", "Quando devo sugerir a próxima troca?", "Por que houve retrabalho?", "Qual checklist falta preencher?", "Qual serviço mais atrasa na oficina?"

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

Resposta ruim: "A ordem de serviço depende de variáveis operacionais."
Resposta melhor: "A OS-2048 está parada porque o filtro diesel previsto não foi separado. A Matriz tem 3 unidades disponíveis no Rack B-02, mas a reserva ainda não foi consumida. A próxima ação é confirmar a peça no estoque e liberar o checklist final."

## 15. Indicadores

OS abertas/em execução/atrasadas/aguardando peças/concluídas, tempo médio por serviço, produtividade por mecânico, retrabalho e taxa de retrabalho, serviços por unidade, peças consumidas, checklist pendente, garantia acionada, satisfação pós-serviço, manutenções previstas, capacidade da agenda, gargalo por etapa.

## 16. Auditoria

Auditar: OS criada/alterada, mecânico atribuído, início/pausa/conclusão, checklist enviado, peça solicitada/consumida/devolvida, laudo anexado, retrabalho aberto, garantia negada, OS reaberta, histórico de veículo alterado, exportação.

Dados obrigatórios: usuário, OS, cliente, veículo/equipamento, mecânico, status anterior, status novo, campo alterado, valor anterior, valor novo, motivo quando sensível, horário, correlation id.

## 17. Observabilidade

Métricas: `workshop_order_cycle_time_minutes, workshop_order_delay_count, workshop_waiting_parts_count, workshop_checklist_completion_rate, workshop_rework_rate, workshop_mechanic_utilization_percent, workshop_part_request_latency_ms, workshop_vehicle_history_query_latency_ms, workshop_maintenance_prediction_count`.

Alertas: OS atrasada, OS sem responsável, OS aguardando peça crítica, checklist crítico pendente, retrabalho acima do normal, mecânico sobrecarregado, baixa produtividade por gargalo, histórico de veículo duplicado, serviço concluído sem evidência exigida.

## 18. Regras de consistência

OS precisa ter cliente ou origem interna; OS de cliente precisa ter serviço. Serviço técnico deve existir no Catálogo. Peça consumida precisa passar pelo Stock Engine. OS concluída deve cumprir checklist obrigatório. Retrabalho precisa vincular OS original. Garantia precisa ter critério e motivo. Histórico técnico deve preservar origem. Produtividade individual exige permissão. Fiscal e Financeiro não devem ser executados diretamente pela Oficina. IA não pode acessar dados fora do escopo do usuário.

## 19. UI/UX esperada na página `/oficina`

Operacional, visual e focada em fila de execução: agenda ou Kanban de OS, busca por OS/cliente/placa/serviço/peça, filtros por unidade/mecânico/status/prazo, drawer completo, checklist claro, status de peças, timeline técnica, fila `!`, leitura `?`, indicadores compactos, responsividade para tablet em ambiente operacional.

Evitar: transformar OS em venda, esconder falta de peça, mostrar fiscal/financeiro completo no card, checklist longo dentro do card, cards com alturas muito diferentes, botões sem ação real, dados de mecânico sem permissão.

## 20. Critérios de aceite

- Workshop Engine controla OS, checklist, agenda, execução, retrabalho e histórico técnico.
- Serviços e peças vêm do Catálogo.
- Peças são reservadas/consumidas via Stock Engine.
- Comercial continua dono da venda/orçamento.
- Fiscal e Financeiro recebem efeitos por BPO.
- Mecânicos e produtividade respeitam Pessoas+ e Permission.
- OS tem lifecycle claro.
- Drawer concentra detalhes operacionais.
- IA responde com contexto específico da OS.
- Eventos alimentam CRM, Analytics, Search e Auditoria.

## 21. Fora de escopo nesta versão

App técnico offline completo, gestão avançada de garantia, integração com scanner veicular, catálogo técnico externo completo, telemetria de frota, algoritmo final de agenda ótima, assinatura digital de laudo.

## 22. Próximos passos

1. Criar Spec do Domínio BI/Analytics.
2. Criar Spec do Domínio Administrativo/Organizacional.
3. Mapear futura página de Oficina contra este spec.
4. Definir mocks de OS, veículos, checklists, peças, mecânicos e retrabalho.
5. Revisar Produto/Catálogo para garantir serviços técnicos e kits de oficina.