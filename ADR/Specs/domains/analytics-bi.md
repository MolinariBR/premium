# Spec — Dominio Analytics e BI

Versão: 1.0 · Status: proposta operacional · Data: 20/07/2026
Base: ADR-002, ADR-007, ADR-017, ADR-019B, ADR-019C, ADR-020, Stack.md, Specs/platform-services/ai-service.md, Specs/platform-services/search.md, Specs/platform-services/permission-security.md, Specs/platform-services/observability.md

## 1. Objetivo

Domínio Analytics e BI: métricas, indicadores, dashboards, widgets, projections analíticas, read models analíticos, drill-down, alertas de indicador, explicação de dados, simulações e suporte ao Copiloto contextual.

Deve responder: qual indicador está sendo exibido, qual fórmula gerou o número, qual fonte alimentou o indicador, qual período/escopo foram usados, qual unidade/vendedor/categoria/cliente está influenciando, o dado está atualizado, qual confiança existe no indicador, o usuário pode ver este indicador, como explicar a variação, qual ação pode ser tomada, o que muda em um cenário simulado.

## 2. Limite de responsabilidade

Analytics e BI não devem virar fonte de verdade dos dados de negócio.

| Responsabilidade | Dono |
|---|---|
| Métricas, dashboards, widgets, projections analíticas, read models, drill-down | **Analytics Engine** |
| Fonte da verdade de vendas | Commercial Engine / Documents / Transactions |
| Fonte da verdade financeira | Financial Engine / Transactions |
| Fonte da verdade fiscal | Fiscal Engine / Documents / Events |
| Fonte da verdade de estoque | Stock Engine / Transactions |
| Fonte da verdade de pessoas | People Engine |
| Fonte da verdade de CRM | Relationship Engine |
| Busca analítica e semântica | Search Service |
| Copiloto, contexto, prompts, tools, simulações | AI Service |
| Permissão de indicador, escopo e dado sensível | Permission & Security |
| Observabilidade de pipelines e projections | Observability |
| Auditoria de acesso/exportação | Audit Service |
| Relatórios, PDF e exports | Reporting & Print |

## 3. Problema

Dashboards em ERP tendem a crescer como telas com cálculo escondido, cards hardcoded e gráficos sem contrato. Isso gera: indicador diferente entre telas, fórmula duplicada no frontend, dashboard bonito mas sem confiança, IA respondendo genérico, usuário sem saber de onde saiu o número, drill-down inexistente, dashboard lento por consultar tabelas transacionais direto, permissão aplicada só na UI, excesso de cards e contexto visual, mistura entre dashboard fixo e configurável.

Analytics precisa ser produto de leitura confiável, não um conjunto de componentes soltos.

## 4. Decisão

Analytics Engine como domínio especializado em métricas, widgets, dashboards e projections analíticas.

**Fluxo:** domínios publicam Events/Documents/Transactions → Projection Workers atualizam read models analíticos → Analytics Engine calcula métricas versionadas → Permission filtra escopo e dados sensíveis → dashboards/widgets/relatórios/IA consomem métricas → Copiloto recebe contexto estruturado do dashboard/widget → usuário faz drill-down para fontes rastreáveis.

Analytics pode calcular e projetar leituras, mas **não substitui a fonte da verdade**.

## 5. Produtos do domínio

**Dashboard Analytics fixo** — operacional/executivo, mais estático: conjunto fixo de cards definidos pelo produto, foco em leitura consolidada, sem chat lateral permanente, pouca customização, visual premium consistente, indicadores atuais dos módulos, drill-down para telas de origem, menos controles expostos.

**Analytics Engine configurável** — produto avançado para visões personalizadas: usuário cria widgets, configura métricas, salva visões, edita layout; widgets selecionáveis; Copiloto contextual lateral; contexto por widget/dashboard/módulo/empresa; simulações controladas; persistência local mock na fase de protótipo; contrato de métricas preservado.

**Rota de métrica** — `/analytics-engine/metric/:id` deve ser preservada como contrato de detalhe de métrica enquanto a arquitetura evolui; mudanças futuras devem ser compatíveis ou versionadas.

## 6. Princípios

1. **Indicador precisa de contrato** — todo indicador declara: id, nome, descrição curta, fórmula, fonte, período, escopo, granularidade, atualização, confiança, permissões, drill-down, owner.
2. **Frontend não calcula regra analítica central** — pode formatar/ordenar/alternar visualização; fórmula e agregação central vêm de read model, projection ou Analytics Engine.
3. **Dashboard não é fonte da verdade** — exibe leitura derivada; divergência investiga-se em Documents, Transactions, Events e projections.
4. **Todo indicador deve explicar o número** — de onde veio, quando atualizou, qual fórmula usou, quais filtros aplicou, quais eventos/documentos/transações sustentam o valor.
5. **IA deve ter contexto de widget** — ao selecionar um widget, o Copiloto recebe: dashboard, widget, métrica, período, filtros, série selecionada, escopo organizacional, dados do gráfico, permissão do usuário.
6. **Simulação não altera verdade** — pode alterar visualmente um gráfico ou projection temporária, nunca dado real sem processo aprovado.
7. **Menos contexto visual, mais contexto estruturado** — evitar poluir com textos repetidos, badges desnecessários, explicações permanentes; contexto completo via hover, menu, drawer ou Copiloto.

## 7. Capacidades

- **Métricas** — definir, versionar fórmula, vincular fonte/domínio/permissão, definir granularidade/consistência, calcular valor atual/histórico/comparativo/previsão, explicar variação, apontar drill-down.
- **Widgets** — criar, selecionar métrica, escolher visualização, configurar período/filtros/unidade/título/tamanho, destacar, selecionar múltiplos, abrir menu de ações/detalhe, salvar configuração. Tipos: KPI, linha, barra, área, pizza (quando fizer sentido), ranking, tabela compacta, funil, mapa, heatmap, lista operacional, gauge (com cautela).
- **Dashboards** — fixo, configurável, salvar/restaurar visão, compartilhar quando permitido, ordenar widgets, filtrar por unidade/período, esconder/mostrar grupos, exportar, tela cheia de widget.
- **Drill-down** — abrir documentos, transações, clientes, produtos, notas, vendas, estoque, pessoas, eventos que explicam indicador; preservar filtros ativos.
- **Alertas analíticos** — por limite, tendência, anomalia, atraso de projection, confiança baixa, indicador sem fonte, indicador sensível acessado.
- **Copiloto contextual** — analisar/explicar/comparar widgets, prever tendência, simular cenário, sugerir ação, gerar resumo, criar relatório, apontar fonte. Escopos: widget, múltiplos widgets, dashboard, módulo, empresa.

## 8. Entidades principais

**Do domínio:** `analytics_metric, analytics_metric_version, analytics_metric_formula, analytics_metric_source, analytics_projection, analytics_read_model, analytics_dashboard, analytics_dashboard_view, analytics_widget, analytics_widget_config, analytics_widget_selection, analytics_filter, analytics_drilldown, analytics_alert, analytics_annotation, analytics_simulation, analytics_forecast, analytics_context_snapshot, analytics_export`

**Reutilizadas:** Events (Event Store/domínios), Transactions (modelo universal), Documents (modelo universal), Read Models operacionais (domínios/Platform Services), Usuário e escopo (Identity/Permission), Vendas (Comercial), Clientes (CRM), Financeiro, Fiscal, Estoque (Inventário), Pessoas (Pessoas+), Produtos (Produto/Catálogo).

## 9. Lifecycles

| Entidade | Fluxo principal | Estados alternativos |
|---|---|---|
| Métrica | draft → validated → active | deprecated, disabled, invalid, needs_review, archived |
| Projection analítica | created → building → ready → serving | stale, failed, rebuilding, disabled |
| Dashboard view | draft → saved → active | shared, archived, reset, invalid_config |
| Simulação | created → running → applied_to_view → expired | failed, discarded, converted_to_recommendation |

## 10. Modelo de métrica

**Campos mínimos:** `metric_id, name, domain, description, formula, source_read_model, source_events, period, granularity, unit, format, permission, scope, consistency_level, refresh_policy, confidence_level, owner, version`

**Exemplo:**
```json
{
  "metric_id": "sales.monthly_revenue",
  "name": "Receita Mensal",
  "domain": "commercial",
  "formula": "sum(net_revenue)",
  "source_read_model": "sales_daily_summary",
  "period": "current_month",
  "granularity": "day",
  "format": "currency",
  "scope": "organization_unit",
  "permission": "analytics.metric.sales_revenue.view",
  "consistency_level": "eventual",
  "refresh_policy": "event_driven",
  "confidence_level": "high"
}
```

## 11. Módulos de inteligência

Lista inicial: Comercial, Financeira, Fiscal, de Produto, de Inventário, de Estoque, Logística, de Compras, de Pessoas, do Cliente, de Marketing, de Suporte, de Oficina, Geográfica, Preditiva, Prescritiva, Regulatória e Tributária, Estratégica.

Cada módulo deve ter: métricas próprias, perguntas simuladas, respostas específicas, fatos rastreáveis, recomendações, drill-down, permissões, estado visual consistente.

## 12. Processos principais

1. **Atualizar projection** — domínio publica evento → Projection Worker consome → read model analítico atualiza → Analytics Engine recalcula métricas afetadas → widgets recebem novo estado → Observability registra latência/falha.
2. **Abrir dashboard fixo** — usuário acessa `/analytics` → Permission resolve escopo → Analytics Engine carrega métricas fixas → frontend renderiza cards/charts → drill-down disponível → chat lateral não compete com a leitura.
3. **Criar widget** — usuário acessa `/analytics-engine` → escolhe métrica → escolhe visualização → Analytics valida permissão e fonte → widget salvo na visão → persistência local mock no protótipo.
4. **Analisar widget com Copiloto** — usuário seleciona widget → Context Manager monta contexto estruturado → AI Service recebe facts autorizados → Copiloto explica → simulação (se houver) atualiza gráfico visualmente de forma controlada → pode ser descartada ou virar recomendação.
5. **Selecionar múltiplos widgets** — contexto agrega métricas → Copiloto compara indicadores, aponta correlação/tradeoff/limitações → drill-down preserva seleção.
6. **Exportar relatório** — Permission valida ação → Analytics monta snapshot → Reporting gera arquivo → Audit registra usuário/filtros/escopo/horário.

## 13. UI/UX esperada

**Dashboard `/analytics`** (estático/executivo): cards principais sem excesso de conteinerização, gráficos com altura coerente, grid sem buracos grandes, indicadores fixos atuais, menu de três pontos (analítico/preditivo/prescritivo), texto contextual escondido por hover/drawer/menu, sem chat lateral permanente, paleta de charts variada, responsividade desktop/tablet, drill-down por card.
*Evitar:* cards sem gráfico criando buracos, texto longo em card pequeno, badges repetidos, contexto duplicado em título/subtítulo, excesso de bordas internas, gráficos todos na mesma cor, espaço branco por layout mal balanceado.

**Analytics Engine `/analytics-engine`** (configurável): criar widget, editar layout, atualizar dados, salvar visão, tooltip em vez de texto permanente quando há pouco espaço, data/hora em card separado quando necessário, Copiloto lateral recolhível, input compacto respeitando botão de envio, ações do Copiloto centralizadas, suporte a destaque/tela cheia, seleção de múltiplos widgets.

**Copiloto:** título claro, evitar repetir nome do widget, não exibir detalhes técnicos (nomes de MCP tools) ao usuário final, responder após estado de "pensando", resposta específica por módulo, atualizar gráfico em simulação, preservar contexto sem poluir a UI.

**Widget em destaque:** gráfico em área principal; painel lateral com índice, preditivo e prescritivo; alternância painel/chat; contexto do widget ativo; simulações no gráfico (não em card extra); saída do destaque com ação discreta.

## 14. APIs conceituais

```http
GET  /analytics/dashboards
GET  /analytics/dashboards/{dashboard_id}
GET  /analytics/dashboards/{dashboard_id}/widgets
GET  /analytics/metrics
GET  /analytics/metrics/{metric_id}
GET  /analytics/metrics/{metric_id}/series
GET  /analytics/metrics/{metric_id}/drilldown
POST /analytics/widgets
PATCH /analytics/widgets/{widget_id}
POST /analytics/views
PATCH /analytics/views/{view_id}
POST /analytics/views/{view_id}/restore
POST /analytics/simulations
GET  /analytics/projections
POST /analytics/projections/{projection_id}/rebuild
GET  /analytics/alerts
POST /analytics/exports
GET  /analytics-engine/metric/:id
```

## 15. Eventos

**Publicados:** `analytics.metric_created/updated/deprecated, analytics.projection_updated/failed, analytics.dashboard_view_saved, analytics.widget_created/updated/selected, analytics.simulation_created/applied, analytics.alert_created, analytics.export_requested/completed, analytics.drilldown_opened`

**Consumidos:** `commercial.sale_closed, commercial.quote_converted, crm.customer_risk_updated, financial.transaction_created, fiscal.document_authorized, inventory.stock_adjusted, inventory.rupture_predicted, logistics.delivery_completed, purchasing.cost_snapshot_updated, people.goal_progress_updated, marketing.performance_snapshot_updated, support.ticket_resolved, workshop.order_completed, pricing.policy_updated, tax.validation_failed`

## 16. Permissões

**Mínimas:** `analytics.dashboard.view/manage, analytics.widget.view/create/update/delete, analytics.metric.view/manage/sensitive.view, analytics.drilldown.view, analytics.projection.view/rebuild, analytics.simulation.create, analytics.export, analytics.ai.ask/simulate`

**Sensíveis:** ver margem, ver custo, ver salário/folha, ver inadimplência, ver dados fiscais sensíveis, exportar dashboard, reconstruir projection, criar métrica global, compartilhar visão, usar IA sobre escopo empresa inteira.

## 17. Inteligência artificial

Copiloto de Analytics deve responder com fatos rastreáveis, contexto do widget e linguagem humana.

**Perguntas esperadas:** "Por que a receita caiu?", "Compare margem e ticket médio.", "O que acontece se mover estoque da unidade X para Y?", "Qual vendedor está puxando a meta?", "Por que o churn subiu?", "Qual campanha destruiu margem?", "Qual produto está em risco de ruptura?", "Explique esse gráfico."

**Tools candidatas:** `analytics_get_dashboard_context, analytics_get_widget_context, analytics_get_metric, analytics_get_metric_series, analytics_get_metric_drilldown, analytics_explain_variation, analytics_compare_metrics, analytics_predict_metric, analytics_simulate_scenario, analytics_get_projection_status, analytics_list_alerts`

**Qualidade de resposta** — evitar genérico ("O módulo preditivo cruza variáveis e recomenda revisar o indicador"); preferir específico e rastreável:
> "A receita caiu 8,4% porque a unidade Ananindeua vendeu menos lubrificantes no atacado e dois clientes recorrentes passaram da janela normal de recompra. O ticket médio ficou estável, então o problema principal foi volume, não preço."

## 18. Indicadores base por domínio

| Domínio | Indicadores |
|---|---|
| Comercial | receita, margem, ticket médio, conversão de orçamento, vendas por canal, ranking de vendedor, Flex gerado/usado, comissão |
| CRM | clientes em risco, LTV, RFM, recompra prevista, churn, reativação, clientes VIP, carteira sem contato |
| Financeiro | entradas, saídas, saldo em conta, conciliação, fluxo de caixa, inadimplência, EBITDA (quando disponível), juros/multa/desconto |
| Fiscal | notas autorizadas, rejeições, pendências, tempo de autorização, compliance score, eventos fiscais |
| Estoque/Inventário | valor em estoque, cobertura, giro, ruptura, validade, divergência, capital parado |
| Logística | entregas atrasadas, SLA, separação, expedição, custo por entrega, ocorrências |
| Pessoas+ | metas, performance, comissões, absenteísmo, folha pendente, eSocial pendente |
| Marketing | CAC, ROI, ROAS, origem de clientes, campanhas, conversão |
| Suporte | tickets abertos, SLA, satisfação, reabertura, incidentes |
| Oficina | OS abertas, produtividade, retrabalho, tempo médio, manutenção prevista |

## 19. Auditoria

**Auditar:** acesso a indicador sensível, exportação, drill-down, criação de métrica, alteração de fórmula, rebuild de projection, compartilhamento de dashboard, simulação sensível, pergunta de IA sobre indicador sensível, alteração de widget global, acesso a escopo de outra unidade.

**Dados obrigatórios:** `usuário, dashboard, widget/métrica, ação, filtros, escopo, período, resultado, horário, correlation_id`

## 20. Observabilidade

**Métricas:** `analytics_metric_query_latency_ms, analytics_dashboard_load_latency_ms, analytics_projection_lag_seconds, analytics_projection_failure_count, analytics_widget_render_error_count, analytics_drilldown_latency_ms, analytics_export_latency_seconds, analytics_ai_context_build_latency_ms, analytics_simulation_latency_ms, analytics_metric_cache_hit_rate`

**Alertas:** projection atrasada/falhando, dashboard lento, indicador sem fonte, fórmula inválida, drill-down quebrado, exportação falhando, IA sem contexto suficiente, acesso sensível fora do padrão, divergência entre read model e fonte.

## 21. Regras de consistência

Indicador precisa ter fonte, fórmula e permissão. Read model analítico deve ser reconstruível. Dashboard não deve consultar fonte universal diretamente sem motivo técnico. Métrica sensível aplica Permission no backend. Exportação é auditada. Simulação não altera dado real. Widget não contém regra de negócio hardcoded. Gráfico recebe dados estruturados. Drill-down aponta para fonte rastreável. Projection informa última atualização. IA não recebe dados fora do escopo do usuário.

## 22. Riscos de UI a evitar

Repetir contexto em título/badge/subtítulo; cards pequenos com texto demais; fila de inteligência compactada escondendo conteúdo; gráficos sem atualizar em simulação; resposta de IA genérica igual para todos os cards; botão redundante de sair de modo maximizado; nomes duplicados no Copiloto; mostrar nomes técnicos de MCP tools ao usuário final.

## 23. Critérios de aceite

- Analytics Engine controla métricas, widgets, dashboards e projections analíticas.
- Dashboard fixo e Analytics Engine configurável têm responsabilidades separadas; `/analytics-engine/metric/:id` continua funcionando.
- Indicadores têm fonte, fórmula, período, escopo e permissão; frontend sem cálculo hardcoded de métricas centrais.
- Read models são usados para leitura; drill-down leva a documentos/transações/eventos.
- Copiloto recebe contexto de widget/dashboard; simulações atualizam gráficos de forma controlada; IA responde de forma específica por módulo.
- Exportações e acessos sensíveis são auditados; Observability mede projection lag, dashboard latency e falhas.

## 24. Fora de escopo nesta versão

Data warehouse externo dedicado, lakehouse, Power BI embedded, motor OLAP separado, Kafka obrigatório, OpenSearch obrigatório, feature store de ML completa, governança corporativa completa de BI self-service.

## 25. Próximos passos

1. Criar Spec do Domínio Administrativo/Organizacional.
2. Criar Spec do Platform Service Communication, se detalhado.
3. Criar Spec do Platform Service Approval, se detalhado.
4. Mapear páginas `/analytics` e `/analytics-engine` contra este spec.
5. Definir catálogo inicial de métricas e projections.