# Spec — Dominio Marketing

Versao: 1.0  
Status: proposta operacional  
Data: 20/07/2026  
Base arquitetural: ADR-002, ADR-007, ADR-017, ADR-019B, ADR-019C, ADR-020, Stack.md, Specs/domains/crm.md, Specs/domains/commercial.md, Specs/domains/product-catalog.md, Specs/platform-services/permission-security.md

## 1. Objetivo

Definir o Dominio Marketing do Premium Lub ERP.

Este dominio e responsavel por campanhas, audiencias, origem de clientes, canais, atribuicao, custo de aquisicao, ROI, ROAS, promocao, automacoes comerciais, calendario de campanhas e leitura de impacto sobre vendas, recompra e relacionamento.

Ele responde:

- Qual campanha esta ativa?
- Para quem a campanha deve ir?
- Qual canal usar?
- Qual produto, categoria ou servico promover?
- Qual cliente foi originado por qual canal?
- Quanto custou adquirir ou reativar clientes?
- Qual campanha gerou venda?
- Qual campanha destruiu margem?
- Qual retorno financeiro existe?
- Qual audiencia esta performando?
- Qual acao deve ser pausada, reforcada ou revista?

## 2. Limite de responsabilidade

Marketing nao deve assumir CRM, venda, preco, comunicacao tecnica ou financeiro.

| Responsabilidade | Dono |
|---|---|
| Campanhas, audiencias, origem, atribuicao, ROI, ROAS e automacoes promocionais | Dominio Marketing / Marketing Engine |
| Cliente, carteira, relacionamento, RFM, LTV, churn e recompra | CRM / Relationship Engine |
| Venda, orcamento, pedido, conversao e PDV | Commercial Engine |
| Preco, desconto, margem, comissao, Flex e politica de preco | Pricing Service |
| Envio por WhatsApp, e-mail, SMS ou canal externo | Communication Service |
| Integracoes com Meta, Google, marketplace, e-commerce e pixels | Integration Service |
| Custos financeiros, pagamentos e despesas | Financial Engine |
| Produto, servico, categoria, imagem e atributos | Catalog Engine |
| Permissao, consentimento operacional e escopo | Permission & Security |
| Auditoria | Audit Service |
| Relatorios e exports | Reporting & Print |

## 3. Problema

Marketing em ERP geralmente aparece como relatorio ou campo de origem, e nao como processo conectado a cliente, venda, margem e recompra.

Isso gera:

- campanhas sem atribuicao confiavel;
- origem de cliente preenchida manualmente e esquecida;
- ROI e ROAS calculados fora do ERP;
- campanhas gerando venda sem medir margem;
- audiencia montada sem respeitar carteira, unidade e consentimento;
- vendedores sem saber qual campanha trouxe o cliente;
- CRM identificando oportunidade, mas Marketing nao acionando;
- promoções criadas sem impacto claro em estoque e pricing;
- dificuldade para pausar campanhas que trazem venda ruim.

Marketing deve ser um dominio de inteligencia comercial, nao apenas disparo de mensagem.

## 4. Decisao

O Premium Lub ERP deve implementar um Marketing Engine como motor especializado para campanhas, audiencias, atribuicao e impacto.

Fluxo conceitual:

```text
CRM identifica segmento, oportunidade ou risco
↓
Marketing Engine cria audiencia e campanha
↓
Permission valida escopo e uso de dados
↓
Pricing valida promocao, margem e limite comercial
↓
Communication/Integration executa canal
↓
Cliente interage ou compra
↓
Commercial registra conversao
↓
Financial registra custo/despesa quando aplicavel
↓
Marketing calcula atribuicao, CAC, ROI e ROAS
↓
Analytics, CRM, Comercial e IA recebem read models
```

Marketing nao deve enviar mensagem diretamente. Ele orquestra campanha e delega envio ao Communication Service ou Integration Service.

## 5. Principios

### 5.1 Campanha precisa de objetivo

Toda campanha deve ter objetivo claro:

- aquisicao;
- reativacao;
- recompra;
- upsell;
- cross-sell;
- liquidacao;
- desova de estoque;
- lancamento;
- pos-venda;
- relacionamento;
- institucional.

### 5.2 Audiencia vem de contexto autorizado

Audiencia pode usar dados de CRM, Comercial, Produto, Estoque e Financeiro, mas sempre respeitando Permission.

### 5.3 Marketing nao decide preco sozinho

Campanha pode solicitar desconto, oferta, cupom ou condicao.

Pricing Service valida margem, limite, Flex e impacto.

### 5.4 Origem precisa ser rastreavel

Lead, cliente, venda e oportunidade devem preservar origem:

- campanha;
- canal;
- criativo;
- vendedor;
- unidade;
- landing page;
- cupom;
- UTM;
- referral;
- atendimento.

### 5.5 Resultado precisa considerar margem

Campanha boa nao e apenas campanha que vende.

Ela precisa considerar:

- receita;
- margem;
- custo;
- ticket;
- recompra;
- inadimplencia quando relevante;
- impacto em estoque;
- efeito em relacionamento.

### 5.6 Consentimento e preferencia importam

Marketing deve respeitar:

- canal preferido;
- opt-in;
- opt-out;
- frequencia maxima;
- horario permitido;
- carteira;
- unidade;
- restricoes legais e internas.

## 6. Capacidades

### 6.1 Campanhas

Deve permitir:

- criar campanha;
- definir objetivo;
- definir periodo;
- definir unidade;
- definir responsavel;
- definir canais;
- definir audiencia;
- definir produtos/categorias;
- definir oferta;
- definir verba;
- definir metas;
- aprovar;
- ativar;
- pausar;
- encerrar;
- medir resultado.

### 6.2 Audiencias

Deve permitir:

- criar audiencia manual;
- criar audiencia por regra;
- criar audiencia por CRM;
- criar audiencia por recompra;
- criar audiencia por risco de churn;
- criar audiencia por categoria comprada;
- criar audiencia por cidade/regiao;
- criar audiencia por unidade;
- criar audiencia por vendedor/carteira;
- excluir clientes bloqueados;
- excluir opt-out;
- simular tamanho e impacto.

### 6.3 Ofertas e promocoes

Deve permitir:

- associar produto;
- associar categoria;
- associar servico;
- associar combo;
- solicitar desconto;
- solicitar preco promocional;
- solicitar cupom;
- definir validade;
- definir limite por cliente;
- definir limite por unidade;
- validar margem com Pricing;
- bloquear oferta quando destruir margem.

### 6.4 Atribuicao

Deve permitir:

- registrar origem do lead;
- registrar origem do cliente;
- registrar origem da oportunidade;
- registrar origem da venda;
- associar campanha a venda;
- associar campanha a reativacao;
- associar campanha a recompra;
- calcular atribuicao direta;
- calcular atribuicao assistida;
- preservar UTM ou codigo de campanha.

### 6.5 Canais

Deve permitir campanhas por:

- WhatsApp;
- e-mail;
- SMS quando aplicavel;
- telefone;
- balcão;
- e-commerce;
- marketplace;
- redes sociais;
- visita do vendedor;
- landing page;
- cupom impresso.

Envio tecnico pertence a Communication/Integration.

### 6.6 Calendario

Deve permitir:

- calendario de campanhas;
- sazonalidade;
- campanhas por unidade;
- campanhas por categoria;
- campanhas por data comercial;
- bloqueio de conflito;
- previsao de estoque necessario;
- previsao de equipe necessaria.

### 6.7 Performance

Deve permitir:

- medir alcance;
- medir abertura;
- medir clique;
- medir resposta;
- medir conversao;
- medir receita;
- medir margem;
- medir custo;
- medir CAC;
- medir ROI;
- medir ROAS;
- medir recompra;
- medir churn evitado.

## 7. Entidades principais

### 7.1 Entidades do dominio

```text
marketing_campaign
marketing_campaign_goal
marketing_audience
marketing_audience_rule
marketing_audience_member
marketing_offer
marketing_channel
marketing_touchpoint
marketing_attribution
marketing_budget
marketing_spend
marketing_creative
marketing_coupon
marketing_calendar
marketing_experiment
marketing_result_snapshot
marketing_source
marketing_opt_out
```

### 7.2 Entidades reutilizadas

| Entidade | Origem |
|---|---|
| Cliente, segmento, RFM, LTV e churn | CRM |
| Venda, orcamento e conversao | Comercial |
| Produto, categoria e imagem | Produto/Catalogo |
| Preco, desconto, margem e Flex | Pricing Service |
| Saldo e validade | Estoque |
| Despesa/custo de campanha | Financeiro |
| Mensagem e template | Communication Service |
| Canais externos | Integration Service |
| Usuario, vendedor e equipe | Pessoas+ |

## 8. Lifecycles

### 8.1 Campanha

```text
draft
↓
planning
↓
pending_approval
↓
approved
↓
active
↓
closed
```

Estados alternativos:

```text
paused
rejected
cancelled
expired
archived
```

### 8.2 Audiencia

```text
draft
↓
building
↓
ready
↓
used
```

Estados alternativos:

```text
invalid
expired
restricted
archived
```

### 8.3 Oferta

```text
draft
↓
pricing_validation
↓
approved
↓
active
↓
expired
```

Estados alternativos:

```text
rejected_by_margin
paused
cancelled
exhausted
```

### 8.4 Experimento

```text
draft
↓
running
↓
measuring
↓
completed
```

Estados alternativos:

```text
stopped
inconclusive
winner_selected
```

## 9. Metricas

### 9.1 CAC

CAC deve considerar:

- custo total da campanha;
- clientes novos atribuídos;
- periodo;
- unidade;
- canal;
- segmento.

### 9.2 ROI

ROI deve considerar:

- receita atribuida;
- margem atribuida quando permitida;
- custo de campanha;
- custo operacional quando disponivel.

### 9.3 ROAS

ROAS deve considerar:

- receita atribuida;
- gasto de midia;
- canal;
- campanha;
- periodo.

### 9.4 Conversao

Conversao deve poder ser medida por:

- lead para cliente;
- cliente impactado para compra;
- oportunidade para venda;
- clique para orcamento;
- cupom para venda;
- cliente em risco para reativado.

## 10. Processos principais

### 10.1 Criar campanha de recompra

1. CRM identifica clientes em janela de recompra.
2. Marketing cria audiencia.
3. Permission valida escopo e dados.
4. Produto/Catalogo define itens elegiveis.
5. Pricing valida oferta.
6. Communication agenda envio.
7. Comercial recebe oportunidades qualificadas.
8. Marketing acompanha conversao e recompra.

### 10.2 Campanha de desova de estoque

1. Estoque identifica produto parado ou vencendo.
2. Marketing cria campanha de liquidacao.
3. Pricing simula desconto e margem.
4. CRM define audiencia mais aderente.
5. Campanha e aprovada.
6. Resultados alimentam estoque, pricing e analytics.

### 10.3 Registrar origem de cliente

1. Cliente entra por canal.
2. Marketing registra origem.
3. CRM cria ou atualiza perfil.
4. Comercial acompanha conversao.
5. Atribuicao e calculada quando houver venda.

### 10.4 Pausar campanha ruim

1. Analytics detecta ROAS baixo ou margem negativa.
2. Marketing Engine abre alerta.
3. Usuario revisa campanha.
4. Campanha e pausada ou ajustada.
5. Auditoria registra decisao.

### 10.5 Experimento A/B

1. Usuario cria duas variantes.
2. Audiencia e dividida.
3. Communication/Integration executa envios.
4. Resultados sao medidos.
5. Variante vencedora e marcada.
6. Campanha pode continuar com melhor criativo/oferta.

## 11. UI/UX operacional

### 11.1 Pagina Marketing

Deve conter:

- campanhas ativas;
- campanhas planejadas;
- audiencias;
- calendario;
- performance por canal;
- origem de clientes;
- ROI/ROAS/CAC;
- oportunidades vindas de CRM;
- fila de atencao `!`;
- leitura de marketing `?`.

### 11.2 Tabela de campanhas

Colunas recomendadas:

- campanha;
- objetivo;
- audiencia;
- canal;
- periodo;
- verba;
- retorno;
- status;
- detalhes;
- acoes.

Campos para drawer:

- regras de audiencia;
- criativos;
- ofertas;
- produtos;
- validacao de pricing;
- origem;
- atribuicao;
- custo;
- vendas atribuídas;
- margem;
- timeline;
- auditoria.

### 11.3 Drawer de campanha

Blocos:

- resumo;
- objetivo;
- audiencia;
- canais;
- oferta;
- calendario;
- verba;
- performance;
- atribuicao;
- impacto em vendas;
- impacto em margem;
- impacto em estoque;
- recomendacoes;
- auditoria.

### 11.4 Fila de atencao

Botao compacto `!` abre drawer com:

- campanha com margem negativa;
- campanha com ROAS baixo;
- audiencia com opt-out alto;
- campanha vencendo;
- campanha sem atribuicao;
- verba acima do planejado;
- campanha aprovada sem estoque suficiente;
- origem de cliente indefinida;
- oportunidade CRM sem campanha.

### 11.5 Leitura de marketing

Botao compacto `?` explica:

- por que uma campanha performou;
- por que ROAS caiu;
- qual audiencia respondeu melhor;
- qual canal trouxe clientes;
- qual campanha gerou recompra;
- qual oferta afetou margem;
- o que pausar ou reforcar.

## 12. APIs conceituais

```http
GET /marketing/campaigns
POST /marketing/campaigns
GET /marketing/campaigns/{campaign_id}
PATCH /marketing/campaigns/{campaign_id}
POST /marketing/campaigns/{campaign_id}/submit
POST /marketing/campaigns/{campaign_id}/approve
POST /marketing/campaigns/{campaign_id}/activate
POST /marketing/campaigns/{campaign_id}/pause
POST /marketing/campaigns/{campaign_id}/close
GET /marketing/audiences
POST /marketing/audiences
POST /marketing/audiences/{audience_id}/refresh
GET /marketing/offers
POST /marketing/offers
POST /marketing/offers/{offer_id}/validate-pricing
GET /marketing/attribution
POST /marketing/touchpoints
GET /marketing/calendar
GET /marketing/performance
```

## 13. Eventos

### 13.1 Eventos publicados

```text
marketing.campaign_created
marketing.campaign_submitted
marketing.campaign_approved
marketing.campaign_activated
marketing.campaign_paused
marketing.campaign_closed
marketing.audience_created
marketing.audience_refreshed
marketing.offer_created
marketing.offer_pricing_validated
marketing.touchpoint_recorded
marketing.source_captured
marketing.attribution_updated
marketing.performance_snapshot_updated
marketing.campaign_alert_created
```

### 13.2 Eventos consumidos

```text
crm.customer_segment_updated
crm.customer_repurchase_signal_created
crm.customer_opportunity_created
crm.customer_risk_updated
commercial.sale_closed
commercial.quote_created
pricing.policy_validated
pricing.policy_rejected
inventory.lot_expiring
inventory.rupture_predicted
financial.expense_recorded
communication.message_delivered
communication.message_failed
integration.ad_platform_metric_received
```

## 14. Permissoes

Permissoes minimas:

- `marketing.campaign.view`
- `marketing.campaign.create`
- `marketing.campaign.update`
- `marketing.campaign.approve`
- `marketing.campaign.activate`
- `marketing.campaign.pause`
- `marketing.campaign.close`
- `marketing.audience.view`
- `marketing.audience.create`
- `marketing.audience.refresh`
- `marketing.offer.view`
- `marketing.offer.create`
- `marketing.offer.validate`
- `marketing.attribution.view`
- `marketing.performance.view`
- `marketing.spend.view`
- `marketing.export`

Permissoes sensiveis:

- ver custo de campanha;
- ver margem atribuida;
- criar audiencia com dados sensiveis;
- exportar audiencia;
- enviar campanha em massa;
- aprovar oferta promocional;
- pausar campanha ativa;
- ver clientes fora da carteira/unidade;
- integrar plataforma externa.

## 15. Inteligencia artificial

O Copiloto de Marketing deve responder com campanha, audiencia, canal, origem, conversao, custo e impacto comercial.

Perguntas esperadas:

- "Qual campanha devo pausar?"
- "Por que o ROAS caiu?"
- "Qual audiencia converteu melhor?"
- "Quais clientes devo impactar para recompra?"
- "Essa promocao vai destruir margem?"
- "Qual canal trouxe mais clientes novos?"
- "Quanto custou reativar esses clientes?"
- "Qual campanha ajudou a vender produtos parados?"

Tools candidatas:

```text
marketing_get_campaign
marketing_get_campaign_performance
marketing_get_audience
marketing_build_audience_preview
marketing_get_attribution
marketing_explain_roas
marketing_simulate_offer_impact
marketing_list_campaign_alerts
marketing_suggest_reactivation_campaign
marketing_compare_channels
```

Resposta ruim:

```text
A campanha apresenta variacoes de performance entre canais.
```

Resposta melhor:

```text
Eu pausaria a campanha de filtros no Instagram. Ela gerou R$ 8.400 em receita, mas a margem atribuida ficou em 12% depois do desconto. A campanha de WhatsApp para clientes em recompra gerou menos alcance, mas converteu 3,1x melhor e manteve margem de 28%.
```

## 16. Indicadores

Indicadores minimos:

- campanhas ativas;
- campanhas planejadas;
- campanhas pausadas;
- audiencia total;
- clientes impactados;
- taxa de entrega;
- taxa de abertura;
- taxa de resposta;
- taxa de clique;
- taxa de conversao;
- receita atribuida;
- margem atribuida;
- custo de campanha;
- CAC;
- ROI;
- ROAS;
- clientes novos por origem;
- clientes reativados;
- oportunidades geradas;
- recompra gerada;
- campanhas com alerta.

## 17. Auditoria

Auditar:

- campanha criada;
- campanha aprovada;
- campanha ativada;
- campanha pausada;
- campanha encerrada;
- audiencia criada;
- audiencia exportada;
- oferta criada;
- oferta validada;
- custo alterado;
- verba alterada;
- canal alterado;
- acesso a margem/custo;
- origem alterada manualmente;
- integracao externa alterada.

Dados obrigatorios:

- usuario;
- campanha;
- audiencia;
- campo alterado;
- valor anterior;
- valor novo;
- motivo quando sensivel;
- unidade/escopo;
- horario;
- correlation id.

## 18. Observabilidade

Metricas:

```text
marketing_campaign_create_latency_ms
marketing_audience_build_latency_ms
marketing_audience_size
marketing_message_delivery_rate
marketing_conversion_rate
marketing_roas
marketing_roi
marketing_cac
marketing_attribution_update_latency_ms
marketing_external_metric_sync_failure_count
```

Alertas:

- ROAS abaixo do limite;
- ROI negativo;
- campanha ativa sem estoque suficiente;
- campanha ativa sem atribuicao;
- custo acima da verba;
- opt-out acima do normal;
- falha de sincronizacao de canal externo;
- oferta rejeitada por margem;
- audiencia vazia;
- campanha disparada para escopo errado.

## 19. Regras de consistencia

- Campanha ativa precisa ter objetivo, periodo, audiencia e canal.
- Audiencia precisa respeitar Permission e opt-out.
- Envio em massa deve usar Communication Service.
- Integracao com canal externo deve usar Integration Service.
- Oferta promocional precisa passar pelo Pricing quando impactar preco/margem.
- Campanha nao deve alterar preco diretamente.
- Campanha nao deve criar venda diretamente.
- Atribuicao manual deve ser auditada.
- Custo de campanha deve ser rastreavel.
- Campanha sem estoque suficiente deve gerar alerta.
- Exportacao de audiencia deve ser auditada.

## 20. UI/UX esperada

Marketing deve ser uma tela de decisao e operacao, nao uma vitrine de graficos.

Deve conter:

- cards compactos de performance;
- tabela de campanhas;
- calendario;
- drawer de campanha;
- comparativo por canal;
- leitura clara de ROI, ROAS e CAC;
- origem de clientes;
- alertas acionaveis;
- fila `!`;
- leitura `?`;
- filtros por unidade, canal, periodo, objetivo e status.

O que evitar:

- confundir alcance com resultado;
- esconder margem em relatorio secundario;
- mostrar audiencia sem explicar origem;
- duplicar dados que pertencem ao CRM;
- misturar disparo tecnico com campanha;
- usar graficos sem acao clara;
- exibir dados sensiveis sem permissao.

## 21. Criterios de aceite

Este Spec sera considerado implementado quando:

- Marketing Engine controlar campanha, audiencia, oferta, origem e atribuicao.
- CRM fornecer segmentacao e oportunidades sem Marketing assumir cadastro de cliente.
- Pricing validar ofertas promocionais.
- Communication/Integration executarem canais.
- Comercial publicar conversoes.
- Financeiro fornecer custo/despesa quando aplicavel.
- ROI, ROAS e CAC forem calculados por read models.
- Campanhas tiverem lifecycle claro.
- IA responder com contexto de campanha e impacto.
- Eventos alimentarem CRM, Analytics, Search e Auditoria.

## 22. Fora de escopo nesta versao

Nao sera definido agora:

- CDP completo.
- Plataforma propria de e-mail marketing.
- Editor visual avancado de landing pages.
- Compra automatica de midia.
- Modelagem final de consentimento LGPD.
- Integracao final com Meta/Google.
- Motor de recomendacao publicitaria completo.

## 23. Proximos passos

1. Criar Spec do Dominio Suporte/Atendimento.
2. Criar Spec do Dominio Oficina.
3. Criar Spec do Dominio BI/Analytics.
4. Mapear futura pagina de Marketing contra este spec.
5. Definir mocks de campanhas, audiencias, canais, origem e atribuicao.
