# Marketing Platforms

> **Projeto:** Lub System
>
> **Categoria:** External Systems
>
> **Tipo:** External Integration Specification
>
> **Versão:** 1.0
>
> **Status:** Draft
>
> **Relacionamentos:**
>
> * ADR-022 — External Systems Architecture
> * ADR-023 — Integration Platform
> * ADR-024 — Integration Governance
> * Marketing Domain
> * CRM Domain
> * Communication Service
> * Integration Platform
> * Permission & Security
> * Audit Service

---

# 1. Objetivo

O Marketing Platforms representa a capacidade da plataforma responsável por integrar o Lub System com plataformas de marketing digital, redes sociais, anúncios pagos, captura de leads e rastreamento de conversão.

Seu objetivo é disponibilizar uma interface padronizada para captação de leads, sincronização de audiências, importação de métricas de campanhas, rastreamento de conversão e atribuição de origem, mantendo os módulos internos desacoplados das APIs específicas de cada plataforma.

Toda integração deverá ocorrer exclusivamente através da Integration Platform.

---

# 2. Motivação

Cada plataforma de marketing possui regras próprias para:

* autenticação (OAuth2, API Keys, tokens de acesso);
* campanhas (estrutura, segmentação, orçamento);
* audiências (custom audiences, lookalike, exclusão);
* formulários de lead (campos, consentimento, webhook);
* pixels e tags (rastreamento de conversão, eventos);
* UTMs e parâmetros de rastreamento;
* métricas (alcance, cliques, conversão, custo, ROAS);
* webhooks (lead recebido, conversão, alteração de status);
* consentimento (LGPD, opt-in, opt-out).

Sem uma camada de abstração, o Marketing Domain precisaria implementar integrações específicas para cada plataforma, gerando acoplamento, duplicação e dificuldade de evolução.

O Marketing Platforms centraliza essas integrações, reduzindo complexidade e facilitando a adição de novos canais de aquisição.

---

# 3. Escopo

Esta Specification contempla integrações relacionadas a:

* Meta Ads (Facebook Ads, Instagram Ads);
* Meta Graph API (Instagram DM, Facebook Lead Ads, Instagram Lead Forms);
* Google Ads (Search, Display, YouTube, Shopping);
* Google Analytics (GA4 events, conversions);
* Landing Pages e formulários de lead;
* Pixel tracking (client-side e server-side);
* UTM parsing e armazenamento;
* Webhooks de lead e conversão;
* Sincronização de audiências;
* Importação de métricas de campanha.

Não contempla regras de marketing, criação de campanhas internas, cálculo de ROI/ROAS/CAC, segmentação RFM/LTV ou gestão de relacionamento.

Essas responsabilidades pertencem ao Marketing Domain, CRM Domain e Analytics & BI Domain.

---

# 4. Princípios

O Marketing Platforms segue os princípios arquiteturais da plataforma:

* Desacoplamento;
* Independência de provedores;
* Configuração em vez de código;
* Observabilidade;
* Idempotência;
* Resiliência;
* Segurança;
* Multi-tenant;
* Consentimento por padrão (LGPD);
* Rastreabilidade de origem.

---

# 5. Responsabilidades

O Marketing Platforms é responsável por:

* Encapsular APIs externas (Meta, Google, etc.);
* Gerenciar autenticação OAuth2 e tokens de acesso;
* Receber webhooks de lead e conversão;
* Normalizar dados de lead (campos, UTM, consentimento);
* Sincronizar audiências entre plataforma e plataformas externas;
* Importar métricas de campanha (alcance, cliques, conversão, custo);
* Rastrear conversões (pixel server-side e client-side);
* Parsear e armazenar UTM parameters;
* Publicar eventos técnicos;
* Garantir consentimento (LGPD) na captura de leads;
* Mascarar dados sensíveis em payloads.

---

# 6. Não Responsabilidades

O Marketing Platforms não:

* Define campanhas ou audiências;
* Calcula ROI, ROAS, CAC;
* Cria ou gerencia leads (Party);
* Executa nurturing ou sequência de mensagens;
* Define regras de segmentação RFM/LTV;
* Aprova ofertas promocionais;
* Envia mensagens (WhatsApp, e-mail);
* Define estratégia de marketing.

Essas responsabilidades pertencem ao Marketing Domain, CRM Domain, Communication Service e Pricing Service.

---

# 7. Capacidades

O Marketing Platforms disponibiliza capacidades relacionadas a:

## Captação de Leads

* Receber leads de Facebook Lead Ads;
* Receber leads de Instagram Lead Forms;
* Receber leads de Google Lead Forms;
* Receber leads de landing pages (webhook);
* Receber leads de formulários externos;
* Normalizar campos (nome, e-mail, telefone, CPF/CNPJ);
* Extrair e armazenar UTM parameters;
* Registrar consentimento (LGPD);
* Publicar evento `marketing_platform.lead_received`.

## Sincronização de Audiências

* Enviar audiência custom para Meta (Custom Audiences);
* Enviar audiência custom para Google (Customer Match);
* Criar lookalike audiences no Meta;
* Atualizar audiências (adicionar/remover membros);
* Excluir opt-outs e bloqueados;
* Sincronizar audiência por segmento (RFM, risco, recompra).

## Métricas de Campanha

* Importar métricas de Meta Ads (alcance, cliques, impressões, conversão, custo, ROAS);
* Importar métricas de Google Ads (alcance, cliques, impressões, conversão, custo, ROAS);
* Importar métricas de Google Analytics (GA4 events, conversions, sessions);
* Sincronizar custo de campanha (spend);
* Sincronizar atribuição (direct, assisted, view-through);
* Normalizar moeda e fuso horário;
* Publicar evento `marketing_platform.metrics_synced`.

## Pixel e Conversão

* Rastrear evento de conversão (Purchase, Lead, AddToCart, InitiateCheckout);
* Enviar conversão server-side (Meta Conversions API, Google Measurement Protocol);
* Sincronizar pixel ID e access token;
* Mapear eventos da plataforma para eventos de plataforma externa;
* Publicar evento `marketing_platform.conversion_tracked`.

## UTM e Atribuição

* Parsear UTM parameters (`utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `utm_term`);
* Armazenar UTM na entidade `marketing_attribution`;
* Vincular UTM a campanha, canal e touchpoint;
* Preservar first-touch e last-touch attribution;
* Suportar atribuição multi-touch;
* Publicar evento `marketing_platform.attribution_recorded`.

## Webhooks

* Receber webhook de lead do Facebook/Instagram;
* Receber webhook de conversão do Google;
* Receber webhook de formulário de landing page;
* Validar assinatura do webhook;
* Garantir idempotência (dedup de lead);
* Publicar evento `marketing_platform.webhook_received`.

---

# 8. Consumidores

O Marketing Platforms pode ser utilizado por:

* Marketing Domain;
* CRM Domain;
* Analytics & BI Domain;
* Communication Service;
* Integration Platform;
* Workflow;
* Business Process Orchestrator.

Sempre através da Integration Platform.

---

# 9. Arquitetura

```text
Instagram / Facebook / Google / Landing Page
        │
        ▼
Webhook / API
        │
        ▼
Integration Platform
        │
        ▼
Marketing Platforms (adapter)
        │
        ├── Lead → CRM Domain (cria Party, lifecycle: lead → prospect)
        ├── UTM → Marketing Domain (atribuição, origem, canal)
        ├── Métricas → Analytics & BI (projections, indicadores)
        └── Audiência → Marketing Domain (sincronização)
```

Os consumidores nunca acessam diretamente APIs das plataformas de marketing.

---

# 10. Fluxo Geral

## 10.1 Fluxo de captação de lead

```text
Lead preenche formulário (Instagram, Facebook, Google, Landing Page)
        │
        ▼
Webhook recebido pela Integration Platform
        │
        ▼
Marketing Platforms normaliza dados (nome, e-mail, telefone, UTM, consentimento)
        │
        ▼
Evento: marketing_platform.lead_received
        │
        ├── CRM Domain cria Party (lifecycle: lead)
        ├── Marketing Domain registra origem, canal, UTM, touchpoint
        └── Analytics & BI atualiza projection de aquisição
```

## 10.2 Fluxo de sincronização de audiência

```text
Marketing Domain define audiência (ex: clientes em risco de churn)
        │
        ▼
Integration Platform envia audiência para Meta / Google
        │
        ▼
Marketing Platforms recebe confirmação de sincronização
        │
        ▼
Evento: marketing_platform.audience_synced
        │
        ▼
Marketing Domain atualiza status da audiência
```

## 10.3 Fluxo de importação de métricas

```text
Scheduler dispara sincronização periódica (ex: diária)
        │
        ▼
Integration Platform consulta API de Meta Ads / Google Ads
        │
        ▼
Marketing Platforms normaliza métricas (alcance, cliques, custo, ROAS)
        │
        ▼
Evento: marketing_platform.metrics_synced
        │
        ▼
Marketing Domain atualiza performance de campanha
Analytics & BI atualiza projections de CAC, ROI, ROAS
```

## 10.4 Fluxo de rastreamento de conversão

```text
Venda fechada no Commercial Domain
        │
        ▼
Evento: commercial.sale_closed
        │
        ▼
Marketing Domain identifica venda atribuída a campanha
        │
        ▼
Integration Platform envia conversão server-side
        │
        ├── Meta Conversions API (Purchase event)
        └── Google Measurement Protocol (Purchase event)
        │
        ▼
Evento: marketing_platform.conversion_tracked
```

---

# 11. Integração com a Platform

A Integration Platform é responsável por:

* autenticação OAuth2 (Meta, Google);
* gerenciamento de tokens de acesso (refresh, expiração);
* roteamento;
* retry (rate limit, timeout);
* monitoramento;
* auditoria;
* gerenciamento de Webhooks;
* controle de disponibilidade;
* mascaramento de payload sensível;
* idempotência (dedup de lead).

O Marketing Platforms concentra exclusivamente as capacidades relacionadas a marketing digital.

---

# 12. Segurança

As integrações devem suportar, quando aplicável:

* OAuth2 (Meta, Google);
* API Keys;
* Access Tokens (com refresh automático);
* TLS;
* Assinatura de Webhooks (Meta Webhook Signature, Google Webhook Verification);
* Controle de credenciais (Vault, secrets);
* LGPD (consentimento, opt-out, direito ao esquecimento).

Credenciais permanecem sob responsabilidade da Integration Platform.

Dados de leads devem respeitar:
* Consentimento explícito no momento da captura;
* Opt-out respeitado em sincronizações futuras;
* Mascaramento de dados sensíveis em payloads;
* Auditoria de acesso a dados de lead;
* Direito ao esquecimento (exclusão de dados em plataformas externas quando solicitado).

---

# 13. Observabilidade

Toda integração deve registrar:

* organização;
* tenant;
* plataforma (Meta, Google, Landing Page);
* operação (lead, audience, metrics, conversion);
* recurso (campaign_id, lead_id, audience_id);
* tempo de resposta;
* resultado;
* código de retorno;
* tentativas;
* falhas;
* correlation_id;
* UTM parameters (quando aplicável).

Métricas técnicas:
* `marketing_platform_lead_received_count`;
* `marketing_platform_lead_dedup_count`;
* `marketing_platform_audience_sync_latency_ms`;
* `marketing_platform_metrics_sync_latency_ms`;
* `marketing_platform_conversion_track_latency_ms`;
* `marketing_platform_webhook_received_count`;
* `marketing_platform_api_error_count`;
* `marketing_platform_token_refresh_count`;
* `marketing_platform_opt_out_respected_count`.

---

# 14. Eventos

Exemplos de eventos técnicos publicados:

* `marketing_platform.lead_received`;
* `marketing_platform.lead_normalized`;
* `marketing_platform.lead_deduplicated`;
* `marketing_platform.audience_synced`;
* `marketing_platform.audience_sync_failed`;
* `marketing_platform.metrics_synced`;
* `marketing_platform.metrics_sync_failed`;
* `marketing_platform.conversion_tracked`;
* `marketing_platform.conversion_track_failed`;
* `marketing_platform.attribution_recorded`;
* `marketing_platform.webhook_received`;
* `marketing_platform.webhook_signature_invalid`;
* `marketing_platform.token_refreshed`;
* `marketing_platform.token_expired`;
* `marketing_platform.provider_unavailable`;
* `marketing_platform.opt_out_processed`.

Esses eventos representam apenas operações técnicas de integração.

Eventos de negócio (lead criado, campanha atualizada, audiência sincronizada) são publicados pelos domínios consumidores (Marketing Domain, CRM Domain).

---

# 15. Plataformas previstas

Inicialmente a plataforma prevê integração com:

## Meta (Facebook + Instagram)

* Meta Ads API (Facebook Ads, Instagram Ads);
* Meta Graph API (Instagram DM, Facebook Lead Ads, Instagram Lead Forms);
* Meta Conversions API (server-side tracking);
* Meta Pixel (client-side tracking);
* Meta Custom Audiences (sincronização de audiência);
* Meta Lookalike Audiences.

## Google

* Google Ads API (Search, Display, YouTube, Shopping);
* Google Analytics GA4 (events, conversions);
* Google Measurement Protocol (server-side tracking);
* Google Tag (client-side tracking);
* Google Customer Match (sincronização de audiência).

## Landing Pages e Formulários

* Webhooks de formulários de landing page;
* Webhooks de formulários externos (Typeform, Tally, Google Forms);
* Parsing de UTM parameters da URL de origem.

## Futuramente

* TikTok Ads API;
* LinkedIn Ads API;
* Pinterest Ads API;
* WhatsApp Business API (lead capture via WhatsApp);
* Evolution API (Instagram DM, Telegram — já suportado pelo Stack.md);
* Outros canais compatíveis.

Novas plataformas poderão ser adicionadas sem impacto aos consumidores.

---

# 16. Mapeamento de eventos de conversão

A plataforma mapeia eventos internos para eventos de plataforma externa:

| Evento interno | Meta Event | Google Event |
|---|---|---|
| `commercial.sale_closed` | Purchase | purchase |
| `commercial.quote_created` | Lead | generate_lead |
| `commercial.cart_item_added` | AddToCart | add_to_cart |
| `commercial.checkout_started` | InitiateCheckout | begin_checkout |
| `crm.customer_created` | CompleteRegistration | sign_up |
| `marketing.campaign_activated` | CampaignActivated | campaign_started |

O mapeamento é configurável e pode variar por campanha.

---

# 17. UTM e Atribuição

## 17.1 UTM parameters suportados

| Parâmetro | Campo na plataforma | Descrição |
|---|---|---|
| `utm_source` | `marketing_attribution.source` | Origem do tráfego (facebook, google, instagram) |
| `utm_medium` | `marketing_attribution.medium` | Meio (cpc, organic, social, email) |
| `utm_campaign` | `marketing_attribution.campaign` | Nome da campanha |
| `utm_content` | `marketing_attribution.content` | Variante do criativo |
| `utm_term` | `marketing_attribution.term` | Termo de busca (para Search Ads) |

## 17.2 Atribuição

A plataforma suporta:

* **First-touch attribution** — primeira origem que trouxe o lead;
* **Last-touch attribution** — última origem antes da conversão;
* **Multi-touch attribution** — todos os touchpoints que contribuíram;
* **Direct attribution** — conversão direta de uma campanha;
* **Assisted attribution** — campanha assistiu mas não foi a última;
* **View-through attribution** — cliente viu o anúncio mas não clicou.

A atribuição é armazenada na entidade `marketing_attribution` e vinculada a `marketing_touchpoint`.

---

# 18. Consentimento e LGPD

## 18.1 Captura de leads

Todo lead capturado deve registrar:

* Consentimento explícito no momento da captura;
* Texto de consentimento exibido;
* Data e hora do consentimento;
* Canal de captura (Instagram, Facebook, Google, Landing Page);
* Versão da política de privacidade aceita.

## 18.2 Opt-out

* Opt-out deve ser respeitado em sincronizações de audiência;
* Cliente que solicita exclusão deve ser removido de audiências externas;
* Exclusão em plataformas externas (Meta, Google) deve ser executada via API;
* Auditoria deve registrar exclusão.

## 18.3 Direito ao esquecimento

* Solicitação de exclusão de dados deve propagar para plataformas externas;
* Remoção de lead de Meta Custom Audiences;
* Remoção de lead de Google Customer Match;
* Auditoria deve registrar solicitação e execução.

---

# 19. Benefícios

* Interface única para plataformas de marketing digital;
* Redução de acoplamento entre Marketing Domain e APIs externas;
* Reutilização por todos os módulos;
* Facilidade para inclusão de novas plataformas;
* Padronização de captação de leads e rastreamento de conversão;
* Alta observabilidade de campanhas;
* Conformidade com LGPD desde a captura;
* Rastreabilidade de origem e atribuição;
* Escalabilidade para múltiplos canais de aquisição.

---

# 20. Roadmap

Capacidades futuras poderão incluir:

* Sincronização bidirecional completa de campanhas;
* Criação de campanhas diretamente da plataforma;
* Gestão de criativos (upload de imagens, vídeos);
* A/B testing entre plataformas;
* Inteligência de orçamento (alocação automática entre canais);
* Attribution modeling avançado (data-driven, Markov chain);
* CDP (Customer Data Platform) integrado;
* Lead scoring automático;
* Enriquecimento de lead (dados demográficos, firmográficos).

---

# 21. Conclusão

O Marketing Platforms estabelece a especificação oficial para integrações com plataformas de marketing digital do Lub System.

Ele fornece uma camada única para captação de leads, sincronização de audiências, importação de métricas, rastreamento de conversão e atribuição de origem, preservando o desacoplamento arquitetural e permitindo que novas plataformas de marketing sejam incorporadas sem impacto aos Domains, Platform Services e Core Engines.

Esta especificação complementa o Marketing Domain (`domains/marketing.md`) e o CRM Domain (`domains/crm.md`), garantindo que o fluxo de captação de leads — desde a origem (Instagram, Facebook, Google, WhatsApp, Landing Page) até a criação de Party e atribuição de campanha — seja totalmente rastreável, auditável e conforme com a LGPD.