# Spec — Domínio de Frota de Veículos

Versão: 0.1 · Status: Proposta técnica inicial · Data: 25/07/2026
Base: ADR-001, ADR-002, ADR-007, ADR-012, ADR-019B, ADR-019C, ADR-020, Stack.md, Specs/domains/logistics.md, Specs/domains/workshop.md, Specs/domains/crm.md, Specs/platform-services/integration.md

## 1. Objetivo

Domínio de Frota de Veículos: gestão do patrimônio veicular da empresa, incluindo cadastro de veículos, motoristas, abastecimento, manutenção preventiva e corretiva, licenciamento, seguro, inspeções, telemetria, rastreamento, depreciação e indicadores operacionais.

Deve responder: qual veículo está disponível, qual motorista está escalado, qual a próxima manutenção, qual o custo por km, qual o consumo de combustível, qual veículo está licenciado, qual seguro está vencendo, qual rota o veículo está executando, qual a quilometragem atual, qual o histórico técnico do veículo, qual veículo precisa de inspeção.

## 2. Limite de responsabilidade

O Domínio de Frota não deve absorver responsabilidades de Platform Services ou de outros domínios.

| Responsabilidade | Dono |
|---|---|
| Gestão de veículos, motoristas, manutenção preventiva, licenciamento, seguro, inspeções, telemetria e indicadores de frota | Domínio de Frota / **Fleet Domain Engine** |
| Roteirização, expedição, entrega e comprovante | Domínio de Logística |
| Execução técnica de serviços na oficina (diagnóstico, execução, peças) | Domínio de Oficina |
| Preço, margem, desconto, comissão | Pricing Service |
| Validação tributária | Tax Service |
| Emissão fiscal | Fiscal Engine |
| Contas a pagar, baixas, conciliação | Domínio Financeiro |
| Comunicação técnica com externos | Integration Service |
| Mensagens, templates e canais | Communication Service |
| Coordenação de processo completo | BPO |
| Permissões | Permission & Security Service |
| Auditoria | Audit Service |
| Busca de veículos, motoristas e históricos | Search Service |

## 3. Problema

Em ERPs tradicionais, gestão de frota costuma ficar dispersa entre logística, oficina, patrimônio e planilhas externas. Isso gera: veículo sem cadastro completo, manutenção preventiva sem calendário, licenciamento vencido sem alerta, seguro vencido sem renovação, abastecimento sem controle de consumo, telemetria sem integração com ERP, custo de frota sem indicador claro, motorista sem escala, veículo em manutenção mas aparecendo como disponível, histórico técnico disperso entre oficina e frota, depreciação sem regra consistente.

O Domínio de Frota deve centralizar a gestão do patrimônio veicular e delegar capacidades transversais aos Platform Services.

## 4. Decisão

Domínio de Frota como Business Domain, com Fleet Domain Engine para execução especializada e contratos claros com Platform Services.

**Fluxo de manutenção preventiva:** calendário de frota → Fleet Engine identifica vencimento → BPO coordena processo → Workshop Engine executa manutenção → Stock Engine valida peças → Financial Engine registra custo → Audit, Analytics e IA recebem eventos.

**Fluxo de abastecimento:** motorista registra abastecimento → Fleet Engine valida veículo/motorista → Financial Engine registra despesa → Fleet Engine atualiza consumo e custo por km → eventos alimentam Analytics e IA.

**Fluxo de telemetria:** Integration Service recebe dados de telemetria → Fleet Engine processa → eventos alimentam Logística (posição), Oficina (manutenção preditiva), Analytics (indicadores) e IA (recomendações).

## 5. Princípios

1. **Veículo é Asset, não entidade isolada** — veículos da frota são especializações de Asset (ADR-012), compartilhando infraestrutura de cadastro, atributos, relacionamentos e auditoria.
2. **Motorista é Party com Role** — motorista é uma Party (ADR-011) com papel de Motorista, vinculado a veículos e rotas por Relationships.
3. **Frota não faz entrega** — Logística faz entrega; Frota fornece o veículo, o motorista e o contexto operacional.
4. **Frota não faz serviço de oficina** — Oficina executa serviços técnicos; Frota agenda, autoriza e acompanha manutenção.
5. **Telemetria é Platform Service** — dados de telemetria são consumidos por Frota, Logística, Oficina e Analytics; não pertencem exclusivamente a nenhum domínio.
6. **Custo de frota é rastreável** — abastecimento, manutenção, seguro, licenciamento, multa e depreciação são Transactions que alimentam indicadores de custo por km, custo por veículo e custo por rota.
7. **Manutenção preventiva é obrigatória** — todo veículo da frota possui calendário de manutenção preventiva; a ausência de calendário é um alerta operacional.

## 6. Capacidades

- **Fleet Domain Engine** — lifecycle de veículos, lifecycle de motoristas, calendário de manutenção preventiva, controle de abastecimento, controle de licenciamento, controle de seguro, controle de inspeções, escala de motoristas, indicadores de frota (custo por km, consumo, disponibilidade, produtividade), integração com telemetria.
- **Veículos** — cadastrar, classificar (caminhão, moto, carro, empilhadeira, utilitário), vincular unidade, definir status, registrar atributos (placa, chassi, ano, modelo, capacidade, combustível, hodômetro/horímetro), controlar lifecycle, vincular motorista, vincular rota, registrar manutenções, registrar abastecimentos, registrar inspeções.
- **Motoristas** — cadastrar (Party com Role Motorista), vincular CNH, categoria, validade, vincular veículo, escalar por turno/rota, registrar horas, controlar jornada, registrar ocorrências.
- **Manutenção preventiva** — definir calendário por veículo/tipo, gerar ordens de manutenção automáticas, coordenar com Oficina, acompanhar execução, registrar custo, atualizar lifecycle do veículo.
- **Manutenção corretiva** — registrar avaria, criar ordem de manutenção, coordenar com Oficina, acompanhar execução, registrar custo, atualizar lifecycle.
- **Abastecimento** — registrar (veículo, motorista, data, combustível, litros, valor, hodômetro), calcular consumo (km/l), calcular custo por km, vincular despesa financeira.
- **Licenciamento** — controlar vencimento por veículo/unidade, gerar alertas, registrar renovação, vincular despesa, atualizar status.
- **Seguro** — controlar apólices por veículo, vencimento, cobertura, sinistros, vincular despesa, atualizar status.
- **Inspeções** — definir checklist por tipo de veículo, agendar inspeções, registrar resultado, gerar ações corretivas, atualizar lifecycle.
- **Telemetria** — consumir dados de telemetria (Platform Service), processar posição, velocidade, hodômetro, combustível, diagnóstico, alertas; alimentar Logística, Oficina e Analytics.
- **Depreciação** — calcular depreciação por veículo (km, idade, valor residual), gerar transações patrimoniais, alimentar Financeiro e Analytics.

## 7. Entidades principais

**Do domínio:**

| Entidade | Descrição |
|---|---|
| `fleet_vehicle` | Veículo da frota (especialização de Asset) |
| `fleet_driver` | Motorista (especialização de Party com Role) |
| `fleet_maintenance_schedule` | Calendário de manutenção preventiva |
| `fleet_maintenance_order` | Ordem de manutenção (preventiva ou corretiva) |
| `fleet_fuel_record` | Registro de abastecimento |
| `fleet_license` | Licenciamento por veículo |
| `fleet_insurance` | Apólice de seguro por veículo |
| `fleet_inspection` | Inspeção periódica |
| `fleet_inspection_checklist` | Checklist de inspeção |
| `fleet_telemetry_record` | Registro de telemetria (consumido de Platform Service) |
| `fleet_driver_assignment` | Atribuição de motorista a veículo/turno |
| `fleet_depreciation_record` | Registro de depreciação |
| `fleet_incident` | Ocorrência/multa/sinistro |

**Reutilizadas:**

| Entidade | Origem |
|---|---|
| Veículo | Asset (ADR-012) |
| Motorista | Party/Identity (ADR-011, ADR-017) |
| Unidade | Organization/Place (ADR-005, ADR-013) |
| Documento | Universal Document (ADR-008) |
| Transação | Universal Transaction (ADR-010) |
| Relacionamento | Universal Relationship (ADR-014) |
| Atributo | Universal Attribute (ADR-015) |
| Lifecycle | Universal Lifecycle (ADR-016) |

## 8. Lifecycles

- **Veículo:** `ativo → em_manutencao → ativo → inativo → baixado` — alternativos: `sinistrado, leiload, transferido`
- **Motorista:** `ativo → afastado → ativo → desligado` — alternativos: `suspenso, em_ferias`
- **Manutenção:** `solicitada → agendada → em_execucao → concluida → cancelada`
- **Abastecimento:** `registrado → confirmado → estornado`
- **Licenciamento:** `vigor → proximo_vencimento → vencido → renovado`
- **Seguro:** `vigor → proximo_vencimento → vencido → renovado → sinistrado`
- **Inspeção:** `agendada → em_execucao → aprovada → reprovada → corrigida`

## 9. Processos principais

1. **Manutenção preventiva** — Fleet Engine identifica vencimento no calendário → BPO coordena → Fleet Engine cria ordem de manutenção → Workshop Engine executa → Stock Engine valida peças → Financial Engine registra custo → Fleet Engine atualiza lifecycle e hodômetro → Communication notifica responsável → eventos `fleet.maintenance.scheduled/completed`.
2. **Manutenção corretiva** — usuário registra avaria → Fleet Engine cria ordem de manutenção corretiva → BPO coordena → Workshop Engine executa → Financial Engine registra custo → Fleet Engine atualiza lifecycle → eventos `fleet.maintenance.corrective.created/completed`.
3. **Abastecimento** — motorista registra abastecimento → Fleet Engine valida veículo/motorista → Financial Engine registra despesa → Fleet Engine calcula consumo e custo por km → eventos `fleet.fuel.recorded`.
4. **Licenciamento** — Fleet Engine identifica vencimento → Communication alerta responsável → usuário renova → Financial Engine registra despesa → Fleet Engine atualiza status → eventos `fleet.license.renewed`.
5. **Telemetria** — Integration Service recebe dados → Fleet Engine processa → eventos alimentam Logística (posição), Oficina (manutenção preditiva), Analytics (indicadores) → eventos `fleet.telemetry.received`.
6. **Inspeção** — Fleet Engine agenda inspeção → usuário executa checklist → Fleet Engine registra resultado → se reprovado, gera ordem de manutenção corretiva → eventos `fleet.inspection.scheduled/completed`.
7. **Escala de motorista** — Fleet Engine escala motorista para veículo/turno → valida CNH e status → vincula → eventos `fleet.driver.assigned`.

## 10. Contratos com Platform Services

- **Pricing Service** — não aplicável diretamente; Frota não calcula preço de venda.
- **Permission Service** — cadastrar/editar veículo, escalar motorista, registrar abastecimento, autorizar manutenção, renovar licenciamento, registrar sinistro, ver custo de frota, exportar relatório.
- **Search Service** — buscar veículo, motorista, manutenção, abastecimento, licenciamento, seguro, inspeção, histórico técnico.
- **Audit Service** — registra alteração de veículo, escala de motorista, abastecimento, manutenção, licenciamento, seguro, sinistro, inspeção, depreciação, exportação.
- **Reporting Service** — gera relatório de frota, custo por km, consumo, manutenção, licenciamento, seguro, inspeção, produtividade.
- **AI Service** — responde: "Qual veículo precisa de manutenção?", "Qual o custo por km deste veículo?", "Qual motorista está disponível?", "Qual veículo está com licenciamento vencido?", "Qual o consumo médio da frota?", "Quando devo trocar este veículo?"
- **Integration Service** — integra com provedores de telemetria, rastreamento, abastecimento, multas, licenciamento (Detran), seguro.
- **Communication Service** — alertas de manutenção, licenciamento, seguro, inspeção, escala de motorista, sinistro.
- **Scheduler Service** — jobs de manutenção preventiva, alertas de vencimento, cálculo de depreciação, sincronização de telemetria.

## 11. APIs conceituais

**Veículos:**
```http
GET  /fleet/vehicles
POST /fleet/vehicles
GET  /fleet/vehicles/{vehicle_id}
PATCH /fleet/vehicles/{vehicle_id}
POST /fleet/vehicles/{vehicle_id}/assign-driver
POST /fleet/vehicles/{vehicle_id}/lifecycle
```

**Motoristas:**
```http
GET  /fleet/drivers
POST /fleet/drivers
GET  /fleet/drivers/{driver_id}
PATCH /fleet/drivers/{driver_id}
POST /fleet/drivers/{driver_id}/schedule
```

**Manutenção:**
```http
GET  /fleet/maintenance/schedules
POST /fleet/maintenance/schedules
GET  /fleet/maintenance/orders
POST /fleet/maintenance/orders
GET  /fleet/maintenance/orders/{order_id}
POST /fleet/maintenance/orders/{order_id}/complete
```

**Abastecimento:**
```http
GET  /fleet/fuel-records
POST /fleet/fuel-records
GET  /fleet/fuel-records/{record_id}
```

**Licenciamento e Seguro:**
```http
GET  /fleet/licenses
POST /fleet/licenses/{license_id}/renew
GET  /fleet/insurances
POST /fleet/insurances/{insurance_id}/renew
```

**Inspeções:**
```http
GET  /fleet/inspections
POST /fleet/inspections
POST /fleet/inspections/{inspection_id}/complete
```

**Telemetria:**
```http
GET  /fleet/telemetry/{vehicle_id}
POST /fleet/telemetry/{vehicle_id}/ingest
```

**Indicadores:**
```http
GET  /fleet/metrics/cost-per-km?vehicle_id={id}
GET  /fleet/metrics/fuel-consumption?vehicle_id={id}
GET  /fleet/metrics/availability
GET  /fleet/metrics/maintenance-history?vehicle_id={id}
```

## 12. Eventos

**Publicados:** `fleet.vehicle.created/updated/activated/inactivated/decommissioned, fleet.driver.assigned/unassigned, fleet.maintenance.scheduled/started/completed/cancelled, fleet.maintenance.corrective.created, fleet.fuel.recorded, fleet.license.renewed/expired, fleet.insurance.renewed/expired/claimed, fleet.inspection.scheduled/completed/approved/reproved, fleet.telemetry.received, fleet.depreciation.calculated, fleet.incident.created`

**Consumidos:** `workshop.maintenance.completed, logistics.route.started/completed, integration.telemetry.received, stock.reservation.confirmed, financial.transaction.created, party.updated, asset.updated`

## 13. Permissões

**Recomendadas:** `fleet.vehicle.create/view/edit/decommission, fleet.driver.create/view/edit/schedule, fleet.maintenance.schedule/create/complete/cancel, fleet.fuel.record, fleet.license.renew, fleet.insurance.renew, fleet.inspection.schedule/complete, fleet.telemetry.view, fleet.depreciation.view, fleet.incident.create, fleet.cost.view, fleet.export`

**Dados sensíveis** (nem todo usuário deve ver): custo de frota completo, depreciação, sinistros, multas, produtividade individual de motorista, dados de telemetria em tempo real, apólices de seguro.

## 14. UI/UX esperada

**Lista de veículos** — tabela com placa, modelo, tipo, unidade, status, hodômetro, próxima manutenção, licenciamento, seguro. Filtros por unidade, tipo, status. Indicadores de alerta (manutenção vencida, licenciamento vencido, seguro vencido).

**Drawer do veículo** — blocos: resumo, atributos (placa, chassi, ano, modelo, capacidade, combustível), motorista atual, lifecycle, manutenções, abastecimentos, licenciamento, seguro, inspeções, telemetria, indicadores (custo por km, consumo), histórico, timeline, auditoria.

**Calendário de manutenção** — visão de calendário com manutenções preventivas agendadas, vencimentos de licenciamento e seguro, inspeções programadas.

**Escala de motoristas** — tabela/grade com motorista, veículo, turno, rota, status. Indicadores de CNH vencida, afastamento, sobrecarga.

**Indicadores** — custo por km, consumo (km/l), disponibilidade (%), produtividade por motorista, custo total de frota, custo por veículo, custo por rota, manutenções preventivas vs corretivas.

## 15. IA

**Perguntas esperadas:** "Qual veículo precisa de manutenção?", "Qual o custo por km deste veículo?", "Qual motorista está disponível para esta rota?", "Qual veículo está com licenciamento vencido?", "Qual o consumo médio da frota?", "Quando devo trocar este veículo?", "Qual veículo tem mais sinistros?", "Qual a previsão de manutenção para o próximo mês?", "Qual veículo está acima do custo médio?"

**Tools candidatas:** `fleet_get_vehicle_context, fleet_get_maintenance_schedule, fleet_get_cost_per_km, fleet_get_fuel_consumption, fleet_get_driver_availability, fleet_get_expiring_licenses, fleet_get_expiring_insurances, fleet_suggest_vehicle_replacement, fleet_explain_high_cost`

## 16. Analytics

**Indicadores:** custo por km, consumo (km/l), disponibilidade de frota (%), produtividade por motorista, custo total de frota, custo por veículo, custo por rota, relação manutenção preventiva vs corretiva, sinistros por veículo, multas por veículo/motorista, depreciação acumulada, hodômetro médio, idade média da frota.

Devem vir de read models/projections — não de consultas diretas.

## 17. Auditoria

**Auditar:** alteração de veículo, escala de motorista, abastecimento, manutenção (preventiva e corretiva), licenciamento, seguro, sinistro, inspeção, depreciação, exportação, alteração de telemetria, override de indicador.

## 18. Observabilidade

**Métricas:** `fleet_vehicle_active_count, fleet_vehicle_in_maintenance_count, fleet_maintenance_preventive_count, fleet_maintenance_corrective_count, fleet_fuel_recorded_count, fleet_license_expiring_count, fleet_insurance_expiring_count, fleet_telemetry_ingest_latency_ms, fleet_cost_per_km_avg, fleet_fuel_consumption_avg, fleet_availability_percent`

**Alertas:** veículo sem manutenção preventiva, licenciamento vencido, seguro vencido, CNH de motorista vencida, veículo com consumo acima da média, veículo com custo por km acima da média, telemetria sem receber dados, manutenção corretiva acima do padrão, sinistro recorrente no mesmo veículo.

## 19. Relação com outros domínios

- **Logística** — Frota fornece veículo e motorista para rotas; Logística executa entrega; Frota recebe hodômetro e eventos de rota para manutenção preditiva.
- **Oficina** — Frota agenda e autoriza manutenção; Oficina executa serviço técnico; Frota acompanha resultado e custo.
- **Financeiro** — Frota gera despesas (abastecimento, manutenção, licenciamento, seguro, multa, depreciação); Financeiro registra e concilia.
- **CRM** — Frota fornece contexto de veículo/motorista para oportunidades e recompra; CRM fornece contexto de cliente para frota (cliente com frota própria).
- **Patrimônio** — Veículos são Assets patrimoniais; Frota controla lifecycle operacional; Patrimônio controla depreciação contábil.
- **Compras** — Frota pode gerar requisição de peças e insumos; Compras executa cotação e pedido.

## 20. Critérios de aceite

- Veículo é tratado como Asset (ADR-012), não tabela isolada.
- Motorista é tratado como Party com Role (ADR-011), não tabela isolada.
- Manutenção preventiva tem calendário; ausência de calendário é alerta.
- Abastecimento registra hodômetro e calcula consumo.
- Licenciamento e seguro têm controle de vencimento com alertas.
- Telemetria é consumida de Platform Service, não implementada internamente.
- Custo de frota é rastreável por veículo, motorista, rota e unidade.
- Frota não faz entrega (Logística faz); Frota não executa serviço de oficina (Oficina executa).
- Eventos de frota alimentam Logística, Oficina, Financeiro, CRM e Analytics.
- Ações sensíveis são auditadas; IA responde usando contexto de frota autorizado.

## 21. Fora de escopo nesta versão

Algoritmo definitivo de otimização de frota, telemetria veicular avançada em produção, integração final com todos os provedores de telemetria, app motorista completo, TMS completo, precificação de frete completa, gestão de contratos com transportadoras, contabilidade detalhada de depreciação, integração final com Detran para licenciamento automático.

## 22. Próximos passos

1. Mapear frota atual da Premium Lub (veículos, motoristas, tipos).
2. Definir schema Prisma/PostgreSQL das tabelas de Frota.
3. Definir contrato OpenAPI de veículos, motoristas, manutenção e abastecimento.
4. Definir calendário inicial de manutenção preventiva por tipo de veículo.
5. Definir integração inicial com provedor de telemetria (quando aplicável).
6. Definir read models de frota (custo por km, consumo, disponibilidade).
7. Integrar Frota com Logística, Oficina e Financeiro.
8. Revisar ADR-012 para confirmar referência a este Spec.