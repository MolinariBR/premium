# Spec — Dominio Analytics e BI

Versao: 1.0  
Status: proposta operacional  
Data: 20/07/2026  
Base arquitetural: ADR-002, ADR-007, ADR-017, ADR-019B, ADR-019C, ADR-020, Stack.md, Specs/platform-services/ai-service.md, Specs/platform-services/search.md, Specs/platform-services/permission-security.md, Specs/platform-services/observability.md

## 1. Objetivo

Definir o Dominio Analytics e BI do Premium Lub ERP.

Este dominio e responsavel por metricas, indicadores, dashboards, widgets, projections analiticas, read models analiticos, drill-down, alertas de indicador, explicacao de dados, simulacoes e suporte ao Copiloto contextual.

Ele responde:

- Qual indicador esta sendo exibido?
- Qual formula gerou o numero?
- Qual fonte alimentou o indicador?
- Qual periodo e escopo foram usados?
- Qual unidade, vendedor, categoria ou cliente esta influenciando?
- O dado esta atualizado?
- Qual confianca existe no indicador?
- O usuario pode ver este indicador?
- Como explicar a variacao?
- Qual acao pode ser tomada?
- O que muda em um cenario simulado?

## 2. Limite de responsabilidade

Analytics e BI nao devem virar fonte de verdade dos dados de negocio.

| Responsabilidade | Dono |
|---|---|
| Metricas, dashboards, widgets, projections analiticas, read models e drill-down | Dominio Analytics / Analytics Engine |
| Fonte da verdade de vendas | Commercial Engine / Documents / Transactions |
| Fonte da verdade financeira | Financial Engine / Transactions |
| Fonte da verdade fiscal | Fiscal Engine / Documents / Events |
| Fonte da verdade de estoque | Stock Engine / Transactions |
| Fonte da verdade de pessoas | People Engine |
| Fonte da verdade de CRM | Relationship Engine |
| Busca analitica e semantica | Search Service |
| Copiloto, contexto, prompts, tools e simulacoes | AI Service |
| Permissao de indicador, escopo e dado sensivel | Permission & Security |
| Observabilidade de pipelines e projections | Observability |
| Auditoria de acesso/exportacao | Audit Service |
| Relatorios, PDF e exports | Reporting & Print |

## 3. Problema

Dashboards em ERP costumam crescer como telas com calculo escondido, cards hardcoded e graficos sem contrato.

Isso gera:

- indicador diferente entre telas;
- formula duplicada no frontend;
- dashboard bonito, mas sem confianca;
- IA respondendo generico;
- usuario sem saber de onde saiu o numero;
- drill-down inexistente;
- dashboard lento por consultar tabelas transacionais direto;
- permissao aplicada apenas na UI;
- excesso de cards e contexto visual;
- mistura entre dashboard fixo e dashboard configuravel.

Analytics precisa ser produto de leitura confiavel, nao um conjunto de componentes soltos.

## 4. Decisao

O Premium Lub ERP deve implementar um Analytics Engine como dominio especializado em metricas, widgets, dashboards e projections analiticas.

Fluxo conceitual:

```text
Dominios publicam Events, Documents e Transactions
↓
Projection Workers atualizam read models analiticos
↓
Analytics Engine calcula metricas versionadas
↓
Permission filtra escopo e dados sensiveis
↓
Dashboards, widgets, relatórios e IA consomem metricas
↓
Copiloto recebe contexto estruturado do dashboard/widget
↓
Usuario faz drill-down para fontes rastreaveis
```

Analytics pode calcular e projetar leituras, mas nao deve substituir a fonte da verdade.

## 5. Produtos do dominio

### 5.1 Dashboard Analytics fixo

Dashboard operacional/executivo mais estatico.

Caracteristicas:

- conjunto fixo de cards definidos pelo produto;
- foco em leitura consolidada;
- sem chat lateral permanente;
- pouca customizacao;
- visual premium e consistente;
- indicadores atuais dos modulos;
- drill-down para telas de origem;
- menos controles expostos.

### 5.2 Analytics Engine configuravel

Produto avancado para visoes personalizadas.

Caracteristicas:

- usuario pode criar widgets;
- usuario pode configurar metricas;
- usuario pode salvar visoes;
- usuario pode editar layout;
- widgets podem ser selecionados;
- Copiloto contextual lateral;
- contexto por widget, dashboard, modulo ou empresa;
- simulacoes controladas;
- persistencia local mock na fase de prototipo;
- contrato de metricas preservado.

### 5.3 Rota de metrica

A rota existente:

```http
/analytics-engine/metric/:id
```

deve ser preservada como contrato de detalhe de metrica enquanto a arquitetura evolui.

Mudancas futuras devem ser compatíveis ou versionadas.

## 6. Principios

### 6.1 Indicador precisa de contrato

Todo indicador deve declarar:

- id;
- nome;
- descricao curta;
- formula;
- fonte;
- periodo;
- escopo;
- granularidade;
- atualizacao;
- confianca;
- permissoes;
- drill-down;
- owner.

### 6.2 Frontend nao calcula regra analitica central

Frontend pode formatar, ordenar e alternar visualizacao.

Formula e agregacao central devem vir de read model, projection ou Analytics Engine.

### 6.3 Dashboard nao e fonte da verdade

Dashboard exibe leitura derivada.

Quando houver divergencia, investigacao deve voltar para Documents, Transactions, Events e projections.

### 6.4 Todo indicador deve explicar o numero

O sistema deve conseguir responder:

- de onde veio;
- quando atualizou;
- qual formula usou;
- quais filtros aplicou;
- quais eventos/documentos/transacoes sustentam o valor.

### 6.5 IA deve ter contexto de widget

Quando o usuario seleciona um widget, o Copiloto deve receber:

- dashboard;
- widget;
- metrica;
- periodo;
- filtros;
- serie selecionada;
- escopo organizacional;
- dados do grafico;
- permissao do usuario.

### 6.6 Simulacao nao altera verdade

Simulacao pode alterar visualmente um grafico ou projection temporaria.

Ela nao deve alterar dado real sem processo aprovado.

### 6.7 Menos contexto visual, mais contexto estruturado

Tela deve evitar poluir com textos repetidos, badges desnecessarios e explicacoes permanentes.

Contexto completo deve aparecer por hover, menu, drawer ou Copiloto.

## 7. Capacidades

### 7.1 Metricas

Deve permitir:

- definir metrica;
- versionar formula;
- vincular fonte;
- vincular dominio;
- vincular permissao;
- definir granularidade;
- definir consistencia;
- calcular valor atual;
- calcular historico;
- calcular comparativo;
- calcular previsao;
- explicar variacao;
- apontar drill-down.

### 7.2 Widgets

Deve permitir:

- criar widget;
- selecionar metrica;
- escolher visualizacao;
- configurar periodo;
- configurar filtros;
- configurar unidade;
- configurar titulo;
- configurar tamanho;
- destacar widget;
- selecionar multiplos widgets;
- abrir menu de acoes;
- abrir detalhe;
- salvar configuracao.

Tipos:

- KPI;
- linha;
- barra;
- area;
- pizza quando fizer sentido;
- ranking;
- tabela compacta;
- funil;
- mapa;
- heatmap;
- lista operacional;
- gauge com cautela.

### 7.3 Dashboards

Deve permitir:

- dashboard fixo;
- dashboard configuravel;
- salvar visao;
- restaurar visao;
- compartilhar visao quando permitido;
- ordenar widgets;
- filtrar por unidade;
- filtrar por periodo;
- esconder/mostrar grupos;
- exportar;
- abrir tela cheia de widget.

### 7.4 Drill-down

Deve permitir:

- abrir documentos;
- abrir transacoes;
- abrir clientes;
- abrir produtos;
- abrir notas;
- abrir vendas;
- abrir estoque;
- abrir pessoas;
- abrir eventos que explicam indicador;
- preservar filtros ativos.

### 7.5 Alertas analiticos

Deve permitir:

- alerta por limite;
- alerta por tendencia;
- alerta por anomalia;
- alerta por atraso de projection;
- alerta por confianca baixa;
- alerta por indicador sem fonte;
- alerta por indicador sensivel acessado.

### 7.6 Copiloto contextual

Deve permitir:

- analisar widget;
- explicar widget;
- comparar widgets;
- prever tendencia;
- simular cenario;
- sugerir acao;
- gerar resumo;
- criar relatorio;
- apontar fonte.

Escopos:

- widget;
- multiplos widgets;
- dashboard;
- modulo;
- empresa.

## 8. Entidades principais

### 8.1 Entidades do dominio

```text
analytics_metric
analytics_metric_version
analytics_metric_formula
analytics_metric_source
analytics_projection
analytics_read_model
analytics_dashboard
analytics_dashboard_view
analytics_widget
analytics_widget_config
analytics_widget_selection
analytics_filter
analytics_drilldown
analytics_alert
analytics_annotation
analytics_simulation
analytics_forecast
analytics_context_snapshot
analytics_export
```

### 8.2 Entidades reutilizadas

| Entidade | Origem |
|---|---|
| Events | Event Store / dominios |
| Transactions | Modelo universal de Transactions |
| Documents | Modelo universal de Documents |
| Read Models operacionais | Dominios e Platform Services |
| Usuario e escopo | Identity / Permission |
| Vendas | Comercial |
| Clientes | CRM |
| Financeiro | Financeiro |
| Fiscal | Fiscal |
| Estoque | Inventario |
| Pessoas | Pessoas+ |
| Produtos | Produto/Catalogo |

## 9. Lifecycles

### 9.1 Metrica

```text
draft
↓
validated
↓
active
```

Estados alternativos:

```text
deprecated
disabled
invalid
needs_review
archived
```

### 9.2 Projection analitica

```text
created
↓
building
↓
ready
↓
serving
```

Estados alternativos:

```text
stale
failed
rebuilding
disabled
```

### 9.3 Dashboard view

```text
draft
↓
saved
↓
active
```

Estados alternativos:

```text
shared
archived
reset
invalid_config
```

### 9.4 Simulacao

```text
created
↓
running
↓
applied_to_view
↓
expired
```

Estados alternativos:

```text
failed
discarded
converted_to_recommendation
```

## 10. Modelo de metrica

### 10.1 Campos minimos

```text
metric_id
name
domain
description
formula
source_read_model
source_events
period
granularity
unit
format
permission
scope
consistency_level
refresh_policy
confidence_level
owner
version
```

### 10.2 Exemplo conceitual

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

## 11. Modulos de inteligencia

Analytics deve suportar os modulos de inteligencia definidos pelo produto.

Lista inicial:

- Inteligencia Comercial.
- Inteligencia Financeira.
- Inteligencia Fiscal.
- Inteligencia de Produto.
- Inteligencia de Inventario.
- Inteligencia de Estoque.
- Inteligencia Logistica.
- Inteligencia de Compras.
- Inteligencia de Pessoas.
- Inteligencia do Cliente.
- Inteligencia de Marketing.
- Inteligencia de Suporte.
- Inteligencia de Oficina.
- Inteligencia Geografica.
- Inteligencia Preditiva.
- Inteligencia Prescritiva.
- Inteligencia Regulatoria e Tributaria.
- Inteligencia Estrategica.

Cada modulo deve ter:

- metricas proprias;
- perguntas simuladas;
- respostas especificas;
- fatos rastreaveis;
- recomendacoes;
- drill-down;
- permissoes;
- estado visual consistente.

## 12. Processos principais

### 12.1 Atualizar projection

1. Dominio publica evento.
2. Projection Worker consome evento.
3. Read model analitico e atualizado.
4. Analytics Engine recalcula metricas afetadas.
5. Widgets recebem novo estado.
6. Observability registra latencia e falha se houver.

### 12.2 Abrir dashboard fixo

1. Usuario acessa `/analytics`.
2. Permission resolve escopo.
3. Analytics Engine carrega metricas fixas.
4. Frontend renderiza cards e charts.
5. Usuario pode abrir detalhe/drill-down.
6. Chat lateral permanente nao deve competir com a leitura.

### 12.3 Criar widget no Analytics Engine

1. Usuario acessa `/analytics-engine`.
2. Usuario escolhe metrica.
3. Usuario escolhe visualizacao.
4. Analytics valida permissao e fonte.
5. Widget e salvo na visao.
6. Persistencia local mock pode ser usada no prototipo.

### 12.4 Analisar widget com Copiloto

1. Usuario seleciona widget.
2. Context Manager monta contexto estruturado.
3. AI Service recebe facts autorizados.
4. Copiloto responde com explicacao humana.
5. Se houver simulacao, grafico atualiza visualmente com estado controlado.
6. Simulacao pode ser descartada ou convertida em recomendacao.

### 12.5 Selecionar multiplos widgets

1. Usuario seleciona dois ou mais widgets.
2. Contexto agrega metricas.
3. Copiloto compara relacao entre indicadores.
4. Resposta aponta correlacao, tradeoff e limitacoes.
5. Drill-down preserva selecao.

### 12.6 Exportar relatorio

1. Usuario solicita exportacao.
2. Permission valida acao.
3. Analytics monta snapshot.
4. Reporting gera arquivo.
5. Audit registra usuario, filtros, escopo e horario.

## 13. UI/UX esperada

### 13.1 Dashboard `/analytics`

Deve ser mais estatico e executivo.

Deve conter:

- cards principais sem excesso de conteinerizacao;
- graficos com altura coerente;
- grid sem buracos grandes entre cards;
- indicadores fixos atuais;
- menu de tres pontos para analitico, preditivo e prescritivo;
- texto contextual escondido por hover, drawer ou menu;
- sem chat lateral permanente;
- paleta de charts variada e consistente;
- responsividade desktop/tablet;
- drill-down por card.

O que evitar:

- cards sem grafico criando buracos;
- texto longo dentro de card pequeno;
- badges repetidos;
- contexto duplicado em titulo/subtitulo;
- excesso de bordas internas;
- graficos todos na mesma cor;
- espaco branco grande por layout de colunas mal balanceado.

### 13.2 Analytics Engine `/analytics-engine`

Deve ser configuravel.

Deve conter:

- criar widget;
- editar layout;
- atualizar dados;
- salvar visao;
- botoes com tooltip em vez de texto permanente quando houver pouco espaco;
- data/hora em card separado quando necessario;
- Copiloto lateral recolhivel;
- input compacto respeitando o botao de envio;
- acoes do Copiloto centralizadas;
- suporte a destaque/tela cheia de widget;
- selecao de multiplos widgets.

### 13.3 Copiloto

O Copiloto deve:

- mostrar titulo claro;
- evitar repetir nome do widget;
- nao exibir detalhes tecnicos como nomes de MCP tools para usuario final;
- responder depois de estado visual de pensando;
- responder de forma especifica por modulo;
- atualizar grafico quando a pergunta for simulacao;
- preservar contexto sem poluir a UI.

### 13.4 Widget em destaque

Ao destacar widget:

- grafico fica em area principal;
- painel lateral mostra indice, preditivo e prescritivo;
- usuario pode alternar painel e chat;
- contexto do widget fica ativo;
- simulacoes aparecem no grafico, nao em card extra poluido;
- usuario pode sair do destaque com acao discreta.

## 14. APIs conceituais

```http
GET /analytics/dashboards
GET /analytics/dashboards/{dashboard_id}
GET /analytics/dashboards/{dashboard_id}/widgets
GET /analytics/metrics
GET /analytics/metrics/{metric_id}
GET /analytics/metrics/{metric_id}/series
GET /analytics/metrics/{metric_id}/drilldown
POST /analytics/widgets
PATCH /analytics/widgets/{widget_id}
POST /analytics/views
PATCH /analytics/views/{view_id}
POST /analytics/views/{view_id}/restore
POST /analytics/simulations
GET /analytics/projections
POST /analytics/projections/{projection_id}/rebuild
GET /analytics/alerts
POST /analytics/exports
GET /analytics-engine/metric/:id
```

## 15. Eventos

### 15.1 Eventos publicados

```text
analytics.metric_created
analytics.metric_updated
analytics.metric_deprecated
analytics.projection_updated
analytics.projection_failed
analytics.dashboard_view_saved
analytics.widget_created
analytics.widget_updated
analytics.widget_selected
analytics.simulation_created
analytics.simulation_applied
analytics.alert_created
analytics.export_requested
analytics.export_completed
analytics.drilldown_opened
```

### 15.2 Eventos consumidos

```text
commercial.sale_closed
commercial.quote_converted
crm.customer_risk_updated
financial.transaction_created
fiscal.document_authorized
inventory.stock_adjusted
inventory.rupture_predicted
logistics.delivery_completed
purchasing.cost_snapshot_updated
people.goal_progress_updated
marketing.performance_snapshot_updated
support.ticket_resolved
workshop.order_completed
pricing.policy_updated
tax.validation_failed
```

## 16. Permissoes

Permissoes minimas:

- `analytics.dashboard.view`
- `analytics.dashboard.manage`
- `analytics.widget.view`
- `analytics.widget.create`
- `analytics.widget.update`
- `analytics.widget.delete`
- `analytics.metric.view`
- `analytics.metric.manage`
- `analytics.metric.sensitive.view`
- `analytics.drilldown.view`
- `analytics.projection.view`
- `analytics.projection.rebuild`
- `analytics.simulation.create`
- `analytics.export`
- `analytics.ai.ask`
- `analytics.ai.simulate`

Permissoes sensiveis:

- ver margem;
- ver custo;
- ver salario/folha;
- ver inadimplencia;
- ver dados fiscais sensiveis;
- exportar dashboard;
- reconstruir projection;
- criar metrica global;
- compartilhar visao;
- usar IA sobre escopo empresa inteira.

## 17. Inteligencia artificial

O Copiloto de Analytics deve responder com fatos rastreaveis, contexto do widget e linguagem humana.

Perguntas esperadas:

- "Por que a receita caiu?"
- "Compare margem e ticket medio."
- "O que acontece se mover estoque da unidade X para Y?"
- "Qual vendedor esta puxando a meta?"
- "Por que o churn subiu?"
- "Qual campanha destruiu margem?"
- "Qual produto esta em risco de ruptura?"
- "Explique esse grafico."

Tools candidatas:

```text
analytics_get_dashboard_context
analytics_get_widget_context
analytics_get_metric
analytics_get_metric_series
analytics_get_metric_drilldown
analytics_explain_variation
analytics_compare_metrics
analytics_predict_metric
analytics_simulate_scenario
analytics_get_projection_status
analytics_list_alerts
```

Resposta ruim:

```text
O modulo preditivo cruza variaveis e recomenda revisar o indicador.
```

Resposta melhor:

```text
A receita caiu 8,4% porque a unidade Ananindeua vendeu menos lubrificantes no atacado e dois clientes recorrentes passaram da janela normal de recompra. O ticket medio ficou estavel, entao o problema principal foi volume, nao preco.
```

## 18. Indicadores base por dominio

### 18.1 Comercial

- receita;
- margem;
- ticket medio;
- conversao de orcamento;
- vendas por canal;
- ranking de vendedor;
- Flex gerado/usado;
- comissao.

### 18.2 CRM

- clientes em risco;
- LTV;
- RFM;
- recompra prevista;
- churn;
- reativacao;
- clientes VIP;
- carteira sem contato.

### 18.3 Financeiro

- entradas;
- saidas;
- saldo em conta;
- conciliacao;
- fluxo de caixa;
- inadimplencia;
- EBITDA quando disponivel;
- juros, multa e desconto.

### 18.4 Fiscal

- notas autorizadas;
- rejeicoes;
- pendencias;
- tempo de autorizacao;
- compliance score;
- eventos fiscais.

### 18.5 Estoque/Inventario

- valor em estoque;
- cobertura;
- giro;
- ruptura;
- validade;
- divergencia;
- capital parado.

### 18.6 Logistica

- entregas atrasadas;
- SLA;
- separacao;
- expedicao;
- custo por entrega;
- ocorrencias.

### 18.7 Pessoas+

- metas;
- performance;
- comissoes;
- absenteismo;
- folha pendente;
- eSocial pendente.

### 18.8 Marketing

- CAC;
- ROI;
- ROAS;
- origem de clientes;
- campanhas;
- conversao.

### 18.9 Suporte

- tickets abertos;
- SLA;
- satisfacao;
- reabertura;
- incidentes.

### 18.10 Oficina

- OS abertas;
- produtividade;
- retrabalho;
- tempo medio;
- manutencao prevista.

## 19. Auditoria

Auditar:

- acesso a indicador sensivel;
- exportacao;
- drill-down;
- criacao de metrica;
- alteracao de formula;
- rebuild de projection;
- compartilhamento de dashboard;
- simulacao sensivel;
- pergunta de IA sobre indicador sensivel;
- alteracao de widget global;
- acesso a escopo de outra unidade.

Dados obrigatorios:

- usuario;
- dashboard;
- widget/metrica;
- acao;
- filtros;
- escopo;
- periodo;
- resultado;
- horario;
- correlation id.

## 20. Observabilidade

Metricas:

```text
analytics_metric_query_latency_ms
analytics_dashboard_load_latency_ms
analytics_projection_lag_seconds
analytics_projection_failure_count
analytics_widget_render_error_count
analytics_drilldown_latency_ms
analytics_export_latency_seconds
analytics_ai_context_build_latency_ms
analytics_simulation_latency_ms
analytics_metric_cache_hit_rate
```

Alertas:

- projection atrasada;
- projection falhando;
- dashboard lento;
- indicador sem fonte;
- formula invalida;
- drill-down quebrado;
- exportacao falhando;
- IA sem contexto suficiente;
- acesso sensivel fora do padrao;
- divergencia entre read model e fonte.

## 21. Regras de consistencia

- Indicador precisa ter fonte, formula e permissao.
- Read model analitico deve ser reconstruivel.
- Dashboard nao deve consultar fonte universal diretamente sem motivo tecnico.
- Metrica sensivel deve aplicar Permission no backend.
- Exportacao deve ser auditada.
- Simulacao nao altera dado real.
- Widget nao deve conter regra de negocio hardcoded.
- Grafico deve receber dados estruturados.
- Drill-down deve apontar para fonte rastreavel.
- Projection deve informar ultima atualizacao.
- IA nao pode receber dados fora do escopo do usuario.

## 22. UI/UX esperada

Analytics deve equilibrar densidade e clareza.

Deve conter:

- grid responsivo sem lacunas grandes;
- cards com altura coerente;
- cards principais sem conteinerizacao excessiva;
- charts com paleta variada;
- titulos curtos;
- subtitulos apenas quando agregarem decisao;
- tooltips para explicacoes;
- menu de tres pontos para analitico/preditivo/prescritivo;
- drawer ou destaque para detalhes;
- estados vazios e carregamento;
- data/hora bem posicionada;
- ações por icone com tooltip.

O que evitar:

- repetir contexto em titulo, badge e subtitulo;
- cards pequenos com texto demais;
- fila de inteligencia compactada a ponto de esconder conteudo;
- graficos sem atualizar em simulacao;
- resposta de IA generica igual para todos os cards;
- botao redundante de sair de modo maximizado;
- nomes duplicados no Copiloto;
- mostrar nomes tecnicos de MCP tools ao usuario final.

## 23. Criterios de aceite

Este Spec sera considerado implementado quando:

- Analytics Engine controlar metricas, widgets, dashboards e projections analiticas.
- Dashboard fixo e Analytics Engine configuravel tiverem responsabilidades separadas.
- `/analytics-engine/metric/:id` continuar funcionando.
- Indicadores tiverem fonte, formula, periodo, escopo e permissao.
- Frontend nao tiver calculo hardcoded de metricas centrais.
- Read models forem usados para leitura.
- Drill-down levar para documentos, transacoes ou eventos.
- Copiloto receber contexto de widget/dashboard.
- Simulacoes atualizarem graficos de forma controlada.
- IA responder de forma especifica por modulo.
- Exportacoes e acessos sensiveis forem auditados.
- Observability medir projection lag, dashboard latency e falhas.

## 24. Fora de escopo nesta versao

Nao sera definido agora:

- data warehouse externo dedicado;
- lakehouse;
- Power BI embedded;
- motor OLAP separado;
- Kafka obrigatorio;
- OpenSearch obrigatorio;
- feature store de ML completa;
- governanca corporativa completa de BI self-service.

## 25. Proximos passos

1. Criar Spec do Dominio Administrativo/Organizacional.
2. Criar Spec do Platform Service Communication, se for detalhado.
3. Criar Spec do Platform Service Approval, se for detalhado.
4. Mapear paginas `/analytics` e `/analytics-engine` contra este spec.
5. Definir catalogo inicial de metricas e projections.
