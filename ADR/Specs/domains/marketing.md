# Spec — Domínio Marketing

Versão: 1.0
Status: proposta operacional
Data: 20/07/2026
Base arquitetural: ADR-002, ADR-007, ADR-017, ADR-019B, ADR-019C, ADR-020, Stack.md, Specs/domains/crm.md, Specs/domains/commercial.md, Specs/domains/product-catalog.md, Specs/platform-services/permission-security.md

## 1. Objetivo

Definir o Domínio Marketing do Lub System: responsável por campanhas, audiências, origem de clientes, canais, atribuição, custo de aquisição, ROI, ROAS, promoção, automações comerciais, calendário de campanhas e leitura de impacto sobre vendas, recompra e relacionamento.

Responde: qual campanha está ativa, para quem deve ir, qual canal usar, qual produto/categoria/serviço promover, qual cliente veio de qual canal, quanto custou adquirir ou reativar clientes, qual campanha gerou venda ou destruiu margem, qual retorno financeiro existe, qual audiência está performando e qual ação deve ser pausada, reforçada ou revista.

## 2. Limite de responsabilidade

Marketing não assume CRM, venda, preço, comunicação técnica ou financeiro.

| Responsabilidade | Dono |
|---|---|
| Campanhas, audiências, origem, atribuição, ROI, ROAS e automações promocionais | Domínio Marketing / Marketing Engine |
| Cliente, carteira, relacionamento, RFM, LTV, churn e recompra | CRM / Relationship Engine |
| Venda, orçamento, pedido, conversão e PDV | Commercial Engine |
| Preço, desconto, margem, comissão, Flex e política de preço | Pricing Service |
| Envio por WhatsApp, e-mail, SMS ou canal externo | Communication Service |
| Integrações com Meta, Google, marketplace, e-commerce e pixels | Integration Service |
| Custos financeiros, pagamentos e despesas | Financial Engine |
| Produto, serviço, categoria, imagem e atributos | Catalog Engine |
| Permissão, consentimento operacional e escopo | Permission & Security |
| Auditoria | Audit Service |
| Relatórios e exports | Reporting & Print |

## 3. Problema

Marketing em ERP geralmente aparece como relatório ou campo de origem, não como processo conectado a cliente, venda, margem e recompra. Isso gera: campanhas sem atribuição confiável, origem de cliente preenchida manualmente e esquecida, ROI/ROAS calculados fora do ERP, campanhas gerando venda sem medir margem, audiência montada sem respeitar carteira/unidade/consentimento, vendedores sem saber qual campanha trouxe o cliente, CRM identificando oportunidade sem Marketing acionar, promoções criadas sem impacto claro em estoque e pricing, e dificuldade para pausar campanhas que trazem venda ruim.

Marketing deve ser um domínio de inteligência comercial, não apenas disparo de mensagem.

## 4. Decisão

Implementar um Marketing Engine como motor especializado para campanhas, audiências, atribuição e impacto.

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

Marketing não envia mensagem diretamente — orquestra campanha e delega envio ao Communication Service ou Integration Service.

## 5. Princípios

**5.1 Campanha precisa de objetivo** — aquisição, reativação, recompra, upsell, cross-sell, liquidação, desova de estoque, lançamento, pós-venda, relacionamento ou institucional.

**5.2 Audiência vem de contexto autorizado** — pode usar dados de CRM, Comercial, Produto, Estoque e Financeiro, sempre respeitando Permission.

**5.3 Marketing não decide preço sozinho** — campanha pode solicitar desconto, oferta, cupom ou condição; o Pricing Service valida margem, limite, Flex e impacto.

**5.4 Origem precisa ser rastreável** — lead, cliente, venda e oportunidade preservam origem: campanha, canal, criativo, vendedor, unidade, landing page, cupom, UTM, referral, atendimento.

**5.5 Resultado precisa considerar margem** — campanha boa não é só a que vende; precisa considerar receita, margem, custo, ticket, recompra, inadimplência quando relevante, impacto em estoque e efeito em relacionamento.

**5.6 Consentimento e preferência importam** — respeitar canal preferido, opt-in/opt-out, frequência máxima, horário permitido, carteira, unidade e restrições legais/internas.

## 6. Capacidades

**6.1 Campanhas** — criar, definir objetivo/período/unidade/responsável/canais/audiência/produtos/oferta/verba/metas, aprovar, ativar, pausar, encerrar, medir resultado.

**6.2 Audiências** — criar manual, por regra, por CRM, por recompra, por risco de churn, por categoria comprada, por cidade/região, por unidade, por vendedor/carteira; excluir bloqueados e opt-out; simular tamanho e impacto.

**6.3 Ofertas e promoções** — associar produto/categoria/serviço/combo; solicitar desconto, preço promocional ou cupom; definir validade e limites por cliente/unidade; validar margem com Pricing; bloquear oferta quando destruir margem.

**6.4 Atribuição** — registrar origem de lead/cliente/oportunidade/venda; associar campanha a venda, reativação ou recompra; calcular atribuição direta e assistida; preservar UTM ou código de campanha.

**6.5 Canais** — WhatsApp, e-mail, SMS quando aplicável, telefone, balcão, e-commerce, marketplace, redes sociais, visita do vendedor, landing page, cupom impresso. O envio técnico pertence a Communication/Integration.

**6.6 Calendário** — calendário de campanhas, sazonalidade, campanhas por unidade/categoria/data comercial, bloqueio de conflito, previsão de estoque e equipe necessária.

**6.7 Performance** — medir alcance, abertura, clique, resposta, conversão, receita, margem, custo, CAC, ROI, ROAS, recompra, churn evitado.

## 7. Entidades principais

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

Entidades reutilizadas:

| Entidade | Origem |
|---|---|
| Cliente, segmento, RFM, LTV e churn | CRM |
| Venda, orçamento e conversão | Comercial |
| Produto, categoria e imagem | Produto/Catálogo |
| Preço, desconto, margem e Flex | Pricing Service |
| Saldo e validade | Estoque |
| Despesa/custo de campanha | Financeiro |
| Mensagem e template | Communication Service |
| Canais externos | Integration Service |
| Usuário, vendedor e equipe | Pessoas+ |

## 8. Lifecycles

**Campanha:** `draft → planning → pending_approval → approved → active → closed`
Estados alternativos: `paused, rejected, cancelled, expired, archived`

**Audiência:** `draft → building → ready → used`
Estados alternativos: `invalid, expired, restricted, archived`

**Oferta:** `draft → pricing_validation → approved → active → expired`
Estados alternativos: `rejected_by_margin, paused, cancelled, exhausted`

**Experimento:** `draft → running → measuring → completed`
Estados alternativos: `stopped, inconclusive, winner_selected`

## 9. Métricas

**CAC** considera: custo total da campanha, clientes novos atribuídos, período, unidade, canal, segmento.

**ROI** considera: receita atribuída, margem atribuída quando permitida, custo de campanha, custo operacional quando disponível.

**ROAS** considera: receita atribuída, gasto de mídia, canal, campanha, período.

**Conversão** pode ser medida por: lead para cliente, cliente impactado para compra, oportunidade para venda, clique para orçamento, cupom para venda, cliente em risco para reativado.

## 10. Processos principais

**Campanha de recompra:** CRM identifica clientes em janela de recompra → Marketing cria audiência → Permission valida escopo/dados → Catálogo define itens elegíveis → Pricing valida oferta → Communication agenda envio → Comercial recebe oportunidades qualificadas → Marketing acompanha conversão e recompra.

**Campanha de desova de estoque:** Estoque identifica produto parado ou vencendo → Marketing cria campanha de liquidação → Pricing simula desconto e margem → CRM define audiência mais aderente → campanha é aprovada → resultados alimentam estoque, pricing e analytics.

**Registrar origem de cliente:** cliente entra por canal → Marketing registra origem → CRM cria/atualiza perfil → Comercial acompanha conversão → atribuição é calculada quando houver venda.

**Pausar campanha ruim:** Analytics detecta ROAS baixo ou margem negativa → Marketing Engine abre alerta → usuário revisa campanha → campanha é pausada ou ajustada → auditoria registra decisão.

**Experimento A/B:** usuário cria duas variantes → audiência é dividida → Communication/Integration executa envios → resultados são medidos → variante vencedora é marcada → campanha pode continuar com melhor criativo/oferta.

## 11. UI/UX operacional

**Página Marketing** contém: campanhas ativas e planejadas, audiências, calendário, performance por canal, origem de clientes, ROI/ROAS/CAC, oportunidades vindas de CRM, fila de atenção `!` e leitura de marketing `?`.

**Tabela de campanhas** — colunas: campanha, objetivo, audiência, canal, período, verba, retorno, status, detalhes, ações. Drawer: regras de audiência, criativos, ofertas, produtos, validação de pricing, origem, atribuição, custo, vendas atribuídas, margem, timeline, auditoria.

**Drawer de campanha** — blocos: resumo, objetivo, audiência, canais, oferta, calendário, verba, performance, atribuição, impacto em vendas/margem/estoque, recomendações, auditoria.

**Fila de atenção `!`** — campanha com margem negativa, ROAS baixo, audiência com opt-out alto, campanha vencendo, campanha sem atribuição, verba acima do planejado, campanha aprovada sem estoque suficiente, origem de cliente indefinida, oportunidade CRM sem campanha.

**Leitura de marketing `?`** — explica por que uma campanha performou, por que ROAS caiu, qual audiência respondeu melhor, qual canal trouxe clientes, qual campanha gerou recompra, qual oferta afetou margem, e o que pausar ou reforçar.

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

**Publicados:**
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

**Consumidos:**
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

## 14. Permissões

Mínimas: `marketing.campaign.view, marketing.campaign.create, marketing.campaign.update, marketing.campaign.approve, marketing.campaign.activate, marketing.campaign.pause, marketing.campaign.close, marketing.audience.view, marketing.audience.create, marketing.audience.refresh, marketing.offer.view, marketing.offer.create, marketing.offer.validate, marketing.attribution.view, marketing.performance.view, marketing.spend.view, marketing.export`.

Sensíveis: ver custo de campanha, ver margem atribuída, criar audiência com dados sensíveis, exportar audiência, enviar campanha em massa, aprovar oferta promocional, pausar campanha ativa, ver clientes fora da carteira/unidade, integrar plataforma externa.

## 15. Inteligência artificial

O Copiloto de Marketing responde com campanha, audiência, canal, origem, conversão, custo e impacto comercial.

Perguntas esperadas: "Qual campanha devo pausar?", "Por que o ROAS caiu?", "Qual audiência converteu melhor?", "Quais clientes devo impactar para recompra?", "Essa promoção vai destruir margem?", "Qual canal trouxe mais clientes novos?", "Quanto custou reativar esses clientes?", "Qual campanha ajudou a vender produtos parados?"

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

Resposta ruim: "A campanha apresenta variações de performance entre canais."
Resposta melhor: "Eu pausaria a campanha de filtros no Instagram. Ela gerou R$ 8.400 em receita, mas a margem atribuída ficou em 12% depois do desconto. A campanha de WhatsApp para clientes em recompra gerou menos alcance, mas converteu 3,1x melhor e manteve margem de 28%."

## 16. Indicadores

Campanhas ativas/planejadas/pausadas, audiência total, clientes impactados, taxa de entrega/abertura/resposta/clique/conversão, receita atribuída, margem atribuída, custo de campanha, CAC, ROI, ROAS, clientes novos por origem, clientes reativados, oportunidades geradas, recompra gerada, campanhas com alerta.

## 17. Auditoria

Auditar: campanha criada/aprovada/ativada/pausada/encerrada, audiência criada/exportada, oferta criada/validada, custo alterado, verba alterada, canal alterado, acesso a margem/custo, origem alterada manualmente, integração externa alterada.

Dados obrigatórios: usuário, campanha, audiência, campo alterado, valor anterior, valor novo, motivo quando sensível, unidade/escopo, horário, correlation id.

## 18. Observabilidade

Métricas: `marketing_campaign_create_latency_ms, marketing_audience_build_latency_ms, marketing_audience_size, marketing_message_delivery_rate, marketing_conversion_rate, marketing_roas, marketing_roi, marketing_cac, marketing_attribution_update_latency_ms, marketing_external_metric_sync_failure_count`.

Alertas: ROAS abaixo do limite, ROI negativo, campanha ativa sem estoque suficiente, campanha ativa sem atribuição, custo acima da verba, opt-out acima do normal, falha de sincronização de canal externo, oferta rejeitada por margem, audiência vazia, campanha disparada para escopo errado.

## 19. Regras de consistência

Campanha ativa precisa ter objetivo, período, audiência e canal. Audiência precisa respeitar Permission e opt-out. Envio em massa usa Communication Service; integração com canal externo usa Integration Service. Oferta promocional passa pelo Pricing quando impactar preço/margem. Campanha não altera preço nem cria venda diretamente. Atribuição manual é auditada. Custo de campanha é rastreável. Campanha sem estoque suficiente gera alerta. Exportação de audiência é auditada.

## 20. UI/UX esperada

Marketing deve ser uma tela de decisão e operação, não uma vitrine de gráficos. Deve conter: cards compactos de performance, tabela de campanhas, calendário, drawer de campanha, comparativo por canal, leitura clara de ROI/ROAS/CAC, origem de clientes, alertas acionáveis, fila `!`, leitura `?`, filtros por unidade/canal/período/objetivo/status.

Evitar: confundir alcance com resultado, esconder margem em relatório secundário, mostrar audiência sem explicar origem, duplicar dados que pertencem ao CRM, misturar disparo técnico com campanha, usar gráficos sem ação clara, exibir dados sensíveis sem permissão.

## 21. Critérios de aceite

- Marketing Engine controla campanha, audiência, oferta, origem e atribuição.
- CRM fornece segmentação e oportunidades sem Marketing assumir cadastro de cliente.
- Pricing valida ofertas promocionais.
- Communication/Integration executam canais.
- Comercial publica conversões.
- Financeiro fornece custo/despesa quando aplicável.
- ROI, ROAS e CAC são calculados por read models.
- Campanhas têm lifecycle claro.
- IA responde com contexto de campanha e impacto.
- Eventos alimentam CRM, Analytics, Search e Auditoria.

## 22. Fora de escopo nesta versão

CDP completo, plataforma própria de e-mail marketing, editor visual avançado de landing pages, compra automática de mídia, modelagem final de consentimento LGPD, integração final com Meta/Google, motor de recomendação publicitária completo.

## 23. Próximos passos

1. Criar Spec do Domínio Suporte/Atendimento.
2. Criar Spec do Domínio Oficina.
3. Criar Spec do Domínio BI/Analytics.
4. Mapear futura página de Marketing contra este spec.
5. Definir mocks de campanhas, audiências, canais, origem e atribuição.