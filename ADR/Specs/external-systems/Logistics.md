# Logistics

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
> * Logistics Domain
> * Inventory Domain
> * Commercial Domain
> * Workflow
> * Business Process Orchestrator
> * Integration Platform

---

# 1. Objetivo

O Logistics representa a capacidade da plataforma responsável por integrar o Lub System com operadores logísticos, transportadoras, serviços postais e plataformas de gestão de fretes.

Seu objetivo é disponibilizar uma interface única para operações logísticas, mantendo os Domains desacoplados das APIs específicas de cada fornecedor.

Toda integração deverá ocorrer exclusivamente através da Integration Platform.

---

# 2. Motivação

Cada operador logístico possui APIs, autenticação, modelos de cálculo, formatos de etiquetas, eventos e processos próprios.

Sem uma camada de abstração, cada módulo do ERP precisaria conhecer essas diferenças.

O Logistics centraliza essas integrações e oferece uma interface padronizada para toda a plataforma.

---

# 3. Escopo

Esta Specification contempla integrações relacionadas a:

* Cotação de fretes;
* Expedição;
* Geração de etiquetas;
* Rastreamento;
* Coletas;
* Entregas;
* Ocorrências logísticas;
* Webhooks de transportadoras.

Não contempla planejamento logístico, roteirização, gestão de frotas ou controle operacional interno.

---

# 4. Princípios

O Logistics segue os princípios arquiteturais da plataforma:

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

O Logistics é responsável por:

* Solicitar cotações;
* Registrar envios;
* Gerar etiquetas;
* Consultar rastreamento;
* Receber eventos externos;
* Encapsular APIs logísticas;
* Gerenciar autenticação;
* Publicar eventos técnicos;
* Normalizar respostas.

---

# 6. Não Responsabilidades

O Logistics não:

* Calcula preços de venda;
* Reserva estoque;
* Emite documentos fiscais;
* Define transportadora por regra comercial;
* Coordena processos;
* Executa Workflow;
* Gerencia rotas próprias da empresa.

Essas responsabilidades permanecem nos Domains e Core Engines.

---

# 7. Capacidades

O Logistics disponibiliza as seguintes capacidades.

## Fretes

* Cotação;
* Simulação;
* Prazo;
* Custos.

## Expedição

* Criação de remessas;
* Geração de etiquetas;
* Manifestação de envio;
* Cancelamentos.

## Rastreamento

* Consulta de status;
* Histórico;
* Atualização automática;
* Eventos de transporte.

## Coletas

* Solicitação;
* Cancelamento;
* Acompanhamento.

## Entregas

* Confirmação;
* Ocorrências;
* Comprovantes.

## Webhooks

* Atualizações de rastreamento;
* Mudanças de status;
* Confirmações de entrega;
* Falhas operacionais.

---

# 8. Consumidores

O Logistics pode ser utilizado por:

* Logistics Domain;
* Inventory Domain;
* Commercial Domain;
* Financial Domain;
* Workflow;
* Business Process Orchestrator.

Sempre através da Integration Platform.

---

# 9. Arquitetura

```text
Logistics Domain
        │
Business Process Orchestrator
        │
Integration Platform
        │
Logistics
        │
Operador Logístico
```

Nenhum consumidor acessa diretamente APIs das transportadoras.

---

# 10. Fluxo Geral

```text
Pedido

↓

Logistics Domain

↓

Integration Platform

↓

Logistics

↓

Transportadora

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

O Logistics concentra exclusivamente as capacidades logísticas.

---

# 12. Segurança

As integrações devem suportar, quando aplicável:

* OAuth2;
* API Keys;
* JWT;
* TLS;
* Assinatura de Webhooks;
* Controle de credenciais.

As credenciais permanecem sob responsabilidade da Integration Platform.

---

# 13. Observabilidade

Toda operação deve registrar:

* organização;
* tenant;
* operador logístico;
* operação executada;
* remessa;
* código de rastreamento;
* tempo de resposta;
* resultado;
* código de erro;
* tentativas.

---

# 14. Eventos

Exemplos:

* FreightQuoted;
* ShipmentCreated;
* LabelGenerated;
* ShipmentDispatched;
* ShipmentInTransit;
* ShipmentDelivered;
* ShipmentDelayed;
* ShipmentReturned;
* TrackingUpdated;
* LogisticsProviderUnavailable.

Esses eventos representam exclusivamente operações técnicas de integração.

---

# 15. Operadores previstos

Inicialmente a plataforma prevê integração com:

## Serviços Postais

* Correios.

## Transportadoras

* Transportadoras homologadas pela organização.

## Futuramente

* Jadlog;
* Azul Cargo;
* Braspress;
* Jamef;
* Loggi;
* Intelipost;
* Melhor Envio;
* Frenet;
* Outros operadores compatíveis.

Novos operadores poderão ser adicionados sem impacto aos consumidores da plataforma.

---

# 16. Benefícios

* Interface única para operações logísticas;
* Redução de acoplamento;
* Padronização das integrações;
* Reutilização por toda a plataforma;
* Facilidade para inclusão de novos operadores;
* Alta rastreabilidade;
* Escalabilidade.

---

# 17. Roadmap

Capacidades futuras poderão incluir:

* Agregadores de frete;
* Roteirização inteligente;
* Cálculo automático de melhor transportadora;
* Monitoramento em tempo real;
* Integração com IoT e telemetria;
* Gestão de devoluções automatizada.

---

# 18. Conclusão

O Logistics estabelece a especificação oficial para integrações logísticas do Lub System.

Ele fornece uma camada única para operações de frete, expedição, rastreamento e entrega, preservando o desacoplamento arquitetural e permitindo que novos operadores logísticos sejam incorporados sem impacto aos Domains, Platform Services e Core Engines.
