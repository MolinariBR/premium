# Marketplaces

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
> * Commercial Domain
> * Product Catalog Domain
> * Inventory Domain
> * Pricing Service
> * Workflow
> * Business Process Orchestrator
> * Integration Platform

---

# 1. Objetivo

O Marketplaces representa a capacidade da plataforma responsável por integrar o Lub System com marketplaces, plataformas de e-commerce e canais digitais de venda.

Seu objetivo é disponibilizar uma interface padronizada para publicação, atualização e sincronização de informações comerciais, mantendo os módulos internos desacoplados das APIs específicas de cada plataforma.

Toda integração deverá ocorrer exclusivamente através da Integration Platform.

---

# 2. Motivação

Cada marketplace possui regras próprias para:

* autenticação;
* catálogo;
* anúncios;
* pedidos;
* estoque;
* preços;
* logística;
* faturamento;
* Webhooks.

Sem uma camada de abstração, cada módulo precisaria implementar integrações específicas para cada plataforma.

O Marketplaces centraliza essas integrações, reduzindo complexidade e facilitando a evolução da plataforma.

---

# 3. Escopo

Esta Specification contempla integrações relacionadas a:

* Marketplaces;
* Plataformas de e-commerce;
* Catálogos online;
* Publicação de produtos;
* Atualização de preços;
* Sincronização de estoque;
* Recebimento de pedidos;
* Webhooks de marketplace.

Não contempla regras comerciais, cálculo de preços, políticas fiscais ou gestão logística.

---

# 4. Princípios

O Marketplaces segue os princípios arquiteturais da plataforma:

* Desacoplamento;
* Independência de provedores;
* Configuração em vez de código;
* Observabilidade;
* Idempotência;
* Resiliência;
* Segurança;
* Multi-tenant.

---

# 5. Responsabilidades

O Marketplaces é responsável por:

* Publicar produtos;
* Atualizar anúncios;
* Sincronizar preços;
* Sincronizar estoque;
* Receber pedidos;
* Encapsular APIs externas;
* Gerenciar autenticação;
* Receber Webhooks;
* Normalizar respostas;
* Publicar eventos técnicos.

---

# 6. Não Responsabilidades

O Marketplaces não:

* Define preços;
* Calcula impostos;
* Reserva estoque;
* Aprova pedidos;
* Executa Workflow;
* Coordena processos;
* Define campanhas comerciais.

Essas responsabilidades pertencem aos Domains, Platform Services e Core Engines.

---

# 7. Capacidades

O Marketplaces disponibiliza capacidades relacionadas a:

## Catálogo

* Publicação de produtos;
* Atualização de informações;
* Gestão de imagens;
* Categorias;
* Atributos.

## Preços

* Atualização de preços;
* Promoções;
* Preços por canal.

## Estoque

* Disponibilidade;
* Quantidades;
* Sincronização entre canais.

## Pedidos

* Importação de pedidos;
* Atualização de status;
* Cancelamentos;
* Confirmações.

## Webhooks

* Novos pedidos;
* Alterações de anúncios;
* Atualizações de status;
* Eventos do marketplace.

---

# 8. Consumidores

O Marketplaces pode ser utilizado por:

* Commercial Domain;
* Product Catalog Domain;
* Inventory Domain;
* Financial Domain;
* Logistics Domain;
* Pricing Service;
* Workflow;
* Business Process Orchestrator.

Sempre através da Integration Platform.

---

# 9. Arquitetura

```text
Commercial Domain
        │
Business Process Orchestrator
        │
Integration Platform
        │
Marketplaces
        │
Marketplace / Loja Virtual
```

Os consumidores nunca acessam diretamente APIs dos marketplaces.

---

# 10. Fluxo Geral

```text
Produto

↓

Commercial Domain

↓

Integration Platform

↓

Marketplaces

↓

Marketplace

↓

Webhook

↓

Eventos

↓

Workflow
```

---

# 11. Integração com a Platform

A Integration Platform é responsável por:

* autenticação;
* gerenciamento de credenciais;
* roteamento;
* retry;
* monitoramento;
* auditoria;
* gerenciamento de Webhooks;
* controle de disponibilidade.

O Marketplaces concentra exclusivamente as capacidades relacionadas aos canais de venda.

---

# 12. Segurança

As integrações devem suportar, quando aplicável:

* OAuth2;
* API Keys;
* JWT;
* TLS;
* Assinatura de Webhooks;
* Controle de credenciais.

Credenciais permanecem sob responsabilidade da Integration Platform.

---

# 13. Observabilidade

Toda integração deve registrar:

* organização;
* tenant;
* marketplace;
* operação;
* recurso sincronizado;
* tempo de resposta;
* resultado;
* código de retorno;
* tentativas;
* falhas.

---

# 14. Eventos

Exemplos:

* ProductPublished;
* ProductUpdated;
* ProductRemoved;
* InventorySynchronized;
* PriceUpdated;
* MarketplaceOrderReceived;
* MarketplaceOrderCancelled;
* MarketplaceWebhookReceived;
* MarketplaceProviderUnavailable.

Esses eventos representam apenas operações técnicas de integração.

---

# 15. Plataformas previstas

Inicialmente a plataforma prevê integração com:

## Marketplaces

* Mercado Livre;
* Amazon.

## Plataformas de E-commerce

* Shopify;
* WooCommerce.

## Futuramente

* Magalu Marketplace;
* Shopee;
* Nuvemshop;
* VTEX;
* Tray;
* Outros canais compatíveis.

Novas plataformas poderão ser adicionadas sem impacto aos consumidores.

---

# 16. Benefícios

* Interface única para canais de venda;
* Redução de acoplamento;
* Reutilização por todos os módulos;
* Facilidade para inclusão de novos marketplaces;
* Padronização das integrações;
* Alta observabilidade;
* Escalabilidade para múltiplos canais.

---

# 17. Roadmap

Capacidades futuras poderão incluir:

* Sincronização bidirecional completa;
* Publicação em massa;
* Gestão de múltiplos catálogos;
* Regras por canal;
* Campanhas específicas por marketplace;
* Inteligência de precificação por canal;
* Consolidação de pedidos multicanal.

---

# 18. Conclusão

O Marketplaces estabelece a especificação oficial para integrações com canais de venda digitais do Lub System.

Ele fornece uma camada única para publicação de produtos, sincronização de estoques, atualização de preços e recebimento de pedidos, preservando o desacoplamento arquitetural e permitindo que novos marketplaces sejam incorporados sem impacto aos Domains, Platform Services e Core Engines.
