# ADR-022 — External Systems Architecture

> **Projeto:** Lub System
> **Versão:** 1.0
> **Status:** Aceito
> **Data:** 20/07/2026
> **Autor:** Tria Inova
> **Tipo:** Arquitetura de Referência
> **Relacionamentos:**
>
> * Architecture Blueprint
> * ADR-001 — Arquitetura Orientada a Processos de Negócio
> * ADR-003 — Workflow Engine e Event Bus
> * ADR-004 — Business Rules Engine
> * ADR-019A — Padrão Arquitetural dos Core Engines
> * ADR-019B — Business Process Orchestrator (BPO)
> * ADR-019C — Platform Services
> * ADR-023 — Integration Platform

---

# 1. Objetivo

Este ADR define a arquitetura padrão para integração com sistemas externos utilizados pelo Lub System.

Seu objetivo é estabelecer uma camada única de abstração entre a plataforma e fornecedores externos, garantindo desacoplamento, substituição de provedores, observabilidade, rastreabilidade e evolução independente da arquitetura interna.

---

# 2. Motivação

Um ERP moderno depende de dezenas de sistemas externos, incluindo:

* Bancos;
* Instituições de Pagamento;
* SEFAZ;
* Prefeituras;
* Marketplaces;
* Plataformas de comunicação;
* Serviços de consulta cadastral;
* Sistemas de IA;
* APIs governamentais;
* Operadores logísticos.

Cada fornecedor possui protocolos, autenticação, contratos, disponibilidade, limites de uso e ciclos de atualização diferentes.

Sem uma arquitetura própria de integração, os domínios passam a depender diretamente desses fornecedores, aumentando o acoplamento e dificultando manutenção, testes e substituição.

---

# 3. Decisão Arquitetural

Todo sistema externo será acessado exclusivamente através da **Integration Platform**, utilizando Connectors e Adapters padronizados.

Nenhum Domain, Platform Service, Core Engine, Workflow ou BPO poderá consumir APIs externas diretamente.

---

# 4. Filosofia

A arquitetura diferencia claramente quatro conceitos:

* **Business Capability** — capacidade de negócio oferecida ao ERP.
* **Connector** — representa uma categoria de integração.
* **Adapter** — implementa um fornecedor específico.
* **Provider** — sistema externo real.

A plataforma conhece apenas Connectors e contratos.

Os Adapters conhecem os detalhes técnicos dos Providers.

---

# 5. Modelo Conceitual

```
Business Domain
        │
Business Process Orchestrator
        │
Platform Services
        │
Integration Platform
        │
Connector
        │
Adapter
        │
Provider
```

Exemplo:

```
Financial Domain
        │
Banking Connector
        │
Banco do Brasil Adapter
        │
API Banco do Brasil
```

---

# 6. External System

Considera-se sistema externo qualquer solução que esteja fora do controle operacional do Lub System.

Exemplos:

* Bancos
* Instituições Financeiras
* APIs Governamentais
* Marketplaces
* Plataformas de Comunicação
* Serviços de IA
* Plataformas Logísticas
* Serviços de Consulta
* APIs de Terceiros

---

# 7. Provider

Provider é o fornecedor real responsável por disponibilizar um serviço.

Exemplos:

* Banco do Brasil
* Caixa Econômica Federal
* Santander
* Mercado Pago
* Infosimples
* BrasilAPI
* SEFAZ
* Resend
* Evolution API
* Firebase Cloud Messaging

O Provider nunca é utilizado diretamente pelos Domínios.

---

# 8. Connector

Connector representa uma categoria funcional de integração.

Exemplos:

* Banking Connector
* Government Connector
* Communication Connector
* Marketplace Connector
* Logistics Connector
* Identity Connector
* AI Connector
* Data Connector

Os Connectors definem contratos estáveis para toda a plataforma.

---

# 9. Adapter

Adapter é a implementação específica de um Provider.

Exemplos:

```
Banking Connector

├── Banco do Brasil Adapter
├── Caixa Adapter
├── Santander Adapter
├── Mercado Pago Adapter
└── Conta Simples Adapter
```

Todos os Adapters de um Connector devem implementar exatamente o mesmo contrato.

---

# 10. Contratos

Os Connectors expõem contratos padronizados.

Exemplo:

```
Banking

CreatePayment()

CancelPayment()

CreatePix()

CreateBoleto()

Transfer()

GetBalance()

GetStatement()

ReceiveWebhook()
```

Os consumidores nunca conhecem endpoints específicos dos Providers.

---

# 11. Categorias Oficiais

As integrações do Lub System são organizadas nas seguintes categorias:

* Banking
* Government
* Communication
* Marketplace
* Logistics
* Identity & Trust
* Artificial Intelligence
* External Data
* Accounting
* Payment
* Monitoring (quando aplicável)

Novas categorias podem ser adicionadas sem alterar a arquitetura existente.

---

# 12. Ownership

Cada integração possui um único Owner arquitetural.

Exemplo:

| Categoria     | Owner                  |
| ------------- | ---------------------- |
| Banking       | Financial Platform     |
| Government    | Fiscal Platform        |
| Communication | Communication Platform |
| Marketplace   | Commercial Platform    |
| AI            | AI Service             |
| External Data | Data Platform          |

O Owner responde pela evolução do contrato, nunca pelo Provider.

---

# 13. Protocolos

Os Connectors podem utilizar diferentes protocolos.

Exemplos:

* REST
* SOAP
* GraphQL
* WebSocket
* gRPC
* Webhooks
* SFTP
* CNAB
* MQTT

Os protocolos são responsabilidade exclusiva dos Adapters.

---

# 14. Autenticação

Cada Adapter implementa seu mecanismo de autenticação sem expor detalhes ao restante da plataforma.

Exemplos:

* OAuth2
* OpenID Connect
* API Key
* JWT
* mTLS
* Certificado Digital
* ICP-Brasil
* Basic Authentication

---

# 15. Resiliência

Todos os Connectors devem implementar mecanismos padronizados de resiliência.

Obrigatórios:

* Retry
* Timeout
* Circuit Breaker
* Backoff Exponencial
* Dead Letter Queue (quando assíncrono)
* Idempotência
* Rate Limiting
* Fallback quando aplicável

---

# 16. Observabilidade

Toda integração deve registrar:

* Tempo de resposta
* Quantidade de chamadas
* Erros
* Retries
* Timeouts
* Rate Limit
* Disponibilidade
* Volume de dados
* Latência
* Identificador do Provider

Esses dados alimentam Analytics, Auditoria e IA.

---

# 17. Eventos

Integrações podem publicar eventos padronizados.

Exemplos:

```
IntegrationRequested

IntegrationSucceeded

IntegrationFailed

RetryScheduled

ProviderUnavailable

WebhookReceived
```

Esses eventos nunca substituem eventos de negócio.

---

# 18. Sandbox e Produção

Cada Adapter deve oferecer suporte explícito para ambientes distintos.

* Sandbox
* Homologação
* Produção

A troca entre ambientes deve ocorrer apenas por configuração.

---

# 19. Versionamento

Mudanças incompatíveis em Connectors devem gerar nova versão contratual.

Adapters podem evoluir internamente sem impactar consumidores.

Versionamento deve preservar compatibilidade sempre que possível.

---

# 20. Segurança

Toda integração deve atender aos requisitos mínimos de segurança definidos pela plataforma.

Incluindo:

* Criptografia em trânsito
* Proteção de credenciais
* Rotação de segredos
* Auditoria
* Mascaramento de dados sensíveis
* LGPD
* Controle de permissões

---

# 21. Relação com IA

A IA pode consultar métricas e estados das integrações para responder perguntas como:

* Qual integração falhou?
* Quantas chamadas foram realizadas?
* Qual Provider apresentou maior latência?
* Existe degradação operacional?
* Há retries em andamento?

A IA nunca acessa diretamente Providers externos.

---

# 22. Benefícios

* Desacoplamento entre Domínios e fornecedores.
* Facilidade para substituir Providers.
* Contratos estáveis.
* Padronização de autenticação.
* Observabilidade centralizada.
* Resiliência uniforme.
* Redução de duplicação de código.
* Melhor suporte a testes.
* Maior governança arquitetural.

---

# 23. Consequências

A plataforma passa a possuir uma arquitetura explícita para integração com sistemas externos.

Os componentes internos permanecem independentes da tecnologia utilizada por cada fornecedor.

Novos Providers podem ser adicionados apenas implementando novos Adapters, sem alterar Domain Engines, Platform Services, Workflow ou Business Process Orchestrator.

---

# 24. Conclusão

A arquitetura de External Systems estabelece uma camada única e padronizada para consumo de serviços externos.

Essa decisão protege o núcleo do Lub System contra mudanças tecnológicas, facilita a evolução da plataforma e garante que integrações permaneçam desacopladas, observáveis, resilientes e governáveis ao longo de todo o ciclo de vida do ERP.
