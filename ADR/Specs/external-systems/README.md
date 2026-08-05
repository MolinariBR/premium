# External Systems

> **Projeto:** Lub System
>
> **Categoria:** Specifications
>
> **Tipo:** Architecture Overview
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
> * Integration Platform

---

# 1. Objetivo

A categoria **External Systems** reúne todas as especificações responsáveis pelas integrações entre o Lub System e plataformas externas.

Seu objetivo é estabelecer um padrão arquitetural único para comunicação com sistemas de terceiros, preservando o desacoplamento entre os módulos internos da plataforma e os fornecedores externos.

Nenhum Domain, Platform Service ou Core Engine deve depender diretamente de APIs externas.

---

# 2. Motivação

O Lub System integra diversos ecossistemas externos, como:

* Instituições Financeiras;
* Órgãos Governamentais;
* Marketplaces;
* Plataformas de Comunicação;
* Provedores de Dados;
* Sistemas Contábeis;
* Plataformas de Inteligência Artificial;
* Serviços de Logística;
* Provedores de Identidade;
* Plataformas de Marketing Digital.

Cada fornecedor possui protocolos, autenticação, contratos e ciclos de evolução próprios.

Esta categoria organiza essas integrações sob um modelo arquitetural consistente e reutilizável.

---

# 3. Filosofia

Todo sistema externo deve ser tratado como um fornecedor de capacidades para a plataforma.

A plataforma nunca depende da implementação específica de um fornecedor.

As integrações devem ser orientadas por contratos, configuráveis e substituíveis sem impacto nos consumidores.

---

# 4. Princípios

Todas as integrações devem seguir os seguintes princípios:

* Baixo acoplamento;
* Alta coesão;
* Independência de fornecedores;
* Configuração em vez de código;
* Observabilidade;
* Segurança;
* Idempotência;
* Resiliência;
* Escalabilidade;
* Multi-tenant.

---

# 5. Papel da Integration Platform

Toda comunicação com sistemas externos deve ocorrer exclusivamente através da Integration Platform.

A Integration Platform é responsável por:

* Autenticação;
* Autorização;
* Gerenciamento de credenciais;
* Roteamento;
* Retry;
* Circuit Breaker;
* Rate Limiting;
* Cache;
* Monitoramento;
* Auditoria;
* Publicação de eventos técnicos.

As especificações desta categoria definem apenas as capacidades de cada tipo de integração.

---

# 6. Organização

Cada documento desta categoria representa uma família de integrações.

Estrutura atual:

```text
external-systems/

README.md

banking.md

government.md

communication.md

marketplaces.md

logistics.md

identity.md

accounting.md

data-providers.md

artificial-intelligence.md

marketing-platforms.md
```

Cada Specification descreve responsabilidades, escopo, capacidades, limitações e relacionamento com a plataforma.

Não documenta APIs específicas nem detalhes de implementação.

---

# 7. Relação com os Domains

Os Domains representam capacidades de negócio.

Os External Systems representam capacidades de integração.

Exemplo:

```text
Commercial Domain

↓

Integration Platform

↓

Banking

↓

Banco
```

O Domain conhece apenas a capacidade disponibilizada pela plataforma.

Nunca conhece diretamente um fornecedor externo.

---

# 8. Relação com os Platform Services

Platform Services utilizam integrações externas quando necessário.

Exemplos:

* Tax Service → Government
* Communication Service → Communication
* AI Service → Artificial Intelligence
* Financial Domain → Banking

A lógica de integração permanece encapsulada.

---

# 9. Relação com os Core Engines

Core Engines podem coordenar processos envolvendo sistemas externos.

Exemplo:

Workflow

↓

Business Process Orchestrator

↓

Integration Platform

↓

External System

↓

Fornecedor

Os Engines coordenam processos.

Os External Systems executam integrações.

---

# 10. Segurança

Toda integração deve respeitar os padrões definidos pela plataforma.

Quando aplicável:

* OAuth2
* OpenID Connect
* JWT
* API Keys
* mTLS
* Certificados Digitais
* Assinatura Digital
* TLS

Credenciais nunca devem ser acessadas diretamente pelos consumidores.

---

# 11. Observabilidade

Todas as integrações devem produzir informações suficientes para auditoria e monitoramento.

No mínimo:

* Correlation ID;
* Organização;
* Tenant;
* Sistema externo;
* Operação;
* Tempo de resposta;
* Resultado;
* Código de erro;
* Tentativas de retry.

---

# 12. Eventos

Integrações podem produzir eventos técnicos, como:

* IntegrationStarted
* IntegrationCompleted
* IntegrationFailed
* WebhookReceived
* ExternalServiceUnavailable
* RetryScheduled

Esses eventos apoiam auditoria, analytics, monitoramento e rastreabilidade.

---

# 13. Governança

Toda nova integração deve:

* possuir Specification própria;
* utilizar exclusivamente a Integration Platform;
* seguir os padrões arquiteturais definidos pelos ADRs;
* preservar compatibilidade com consumidores existentes;
* evitar dependências diretas entre Domains e fornecedores externos.

---

# 14. Evolução

Novas famílias de integração poderão ser adicionadas conforme a evolução da plataforma.

A criação de novas Specifications não deve impactar as integrações existentes.

---

# 15. Benefícios

* Organização arquitetural consistente;
* Baixo acoplamento entre ERP e fornecedores;
* Evolução independente das integrações;
* Padronização técnica;
* Reutilização por todos os módulos;
* Facilidade de manutenção;
* Escalabilidade para novos provedores.

---

# 16. Specifications

Inicialmente, a categoria contempla:

* Banking
* Government
* Communication
* Marketplaces
* Logistics
* Identity
* Accounting
* Data Providers
* Artificial Intelligence
* Marketing Platforms

Outras Specifications poderão ser adicionadas conforme novas necessidades de integração surgirem.

---

# 17. Conclusão

A categoria **External Systems** estabelece o padrão arquitetural oficial para todas as integrações externas do Lub System
Ela garante que a plataforma permaneça desacoplada dos fornecedores, permitindo evolução contínua, substituição de provedores e reutilização das capacidades de integração por todos os Domains, Platform Services e Core Engines.
