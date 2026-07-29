# Government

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
> * Fiscal Domain
> * Tax Service
> * Workflow
> * Business Process Orchestrator
> * Integration Platform

---

# 1. Objetivo

O Government representa a capacidade da plataforma responsável por integrar o Lub System com órgãos governamentais, serviços públicos e sistemas regulatórios.

Seu objetivo é disponibilizar uma interface padronizada para comunicação com serviços governamentais, mantendo o desacoplamento entre os módulos internos da plataforma e os diferentes órgãos públicos.

Toda comunicação deverá ocorrer exclusivamente através da Integration Platform.

---

# 2. Motivação

Os órgãos governamentais utilizam diferentes protocolos, requisitos legais, certificados digitais, autenticações e formatos de comunicação.

Além disso, legislações e layouts oficiais evoluem continuamente.

O Government centraliza essas integrações, reduzindo o impacto das mudanças regulatórias sobre os Domains e Platform Services.

---

# 3. Escopo

O Government contempla integrações relacionadas a:

* Documentos fiscais eletrônicos;
* Obrigações acessórias;
* Cadastros públicos;
* Consultas governamentais;
* Assinaturas digitais;
* Certificados digitais;
* Protocolos oficiais;
* Web Services governamentais.

Não contempla regras fiscais, cálculo tributário ou decisões de negócio.

---

# 4. Princípios

O Government segue os princípios arquiteturais da plataforma:

* Desacoplamento;
* Independência de fornecedores públicos;
* Configuração em vez de código;
* Segurança;
* Observabilidade;
* Idempotência;
* Resiliência;
* Multi-tenant;
* Evolução contínua.

---

# 5. Responsabilidades

O Government é responsável por:

* Encapsular integrações governamentais;
* Gerenciar comunicação com órgãos públicos;
* Normalizar respostas;
* Gerenciar certificados digitais utilizados pelas integrações;
* Controlar protocolos de comunicação;
* Receber retornos oficiais;
* Publicar eventos técnicos;
* Disponibilizar capacidades regulatórias para a plataforma.

---

# 6. Não Responsabilidades

O Government não:

* Calcula tributos;
* Define regras fiscais;
* Decide obrigações tributárias;
* Coordena processos;
* Executa Workflow;
* Aprova documentos;
* Interpreta legislação de negócio.

Essas responsabilidades pertencem ao Fiscal Domain, Tax Service e Business Rules Engine.

---

# 7. Capacidades

O Government disponibiliza capacidades relacionadas a:

## Documentos Fiscais

* NF-e
* NFC-e
* NFS-e
* CT-e
* MDF-e

## Obrigações Acessórias

* SPED
* eSocial
* Demais obrigações legais

## Consultas Oficiais

* Receita Federal
* Cadastros públicos
* Situação cadastral
* Validações oficiais

## Certificados

* Certificados digitais
* Assinaturas digitais
* Gestão de identidade criptográfica

## Protocolos

* Autorizações
* Cancelamentos
* Cartas de correção
* Inutilizações
* Consultas de protocolo
* Eventos fiscais

---

# 8. Consumidores

O Government pode ser utilizado por:

* Fiscal Domain;
* Financial Domain;
* Commercial Domain;
* Logistics Domain;
* People & HR;
* Business Process Orchestrator;
* Workflow.

Sempre através da Integration Platform.

---

# 9. Arquitetura

```text
Fiscal Domain
        │
Business Process Orchestrator
        │
Integration Platform
        │
Government
        │
Órgão Público
```

Os consumidores nunca acessam diretamente serviços governamentais.

---

# 10. Fluxo Geral

```text
Processo

↓

Fiscal Domain

↓

Tax Service

↓

Integration Platform

↓

Government

↓

Órgão Governamental

↓

Resposta

↓

Eventos

↓

Workflow
```

---

# 11. Integração com a Platform

O Government utiliza a Integration Platform para:

* autenticação;
* gerenciamento de certificados;
* comunicação segura;
* retry;
* monitoramento;
* auditoria;
* roteamento.

---

# 12. Segurança

Toda integração governamental deve suportar, quando aplicável:

* Certificados ICP-Brasil;
* TLS;
* mTLS;
* Assinaturas digitais;
* Criptografia;
* Controle de credenciais;
* Auditoria completa.

Os certificados utilizados pertencem à organização e são administrados pela plataforma.

---

# 13. Observabilidade

Toda integração deve registrar:

* organização;
* ambiente utilizado;
* serviço governamental;
* operação realizada;
* protocolo oficial;
* tempo de resposta;
* resultado;
* código de retorno;
* tentativas;
* falhas.

---

# 14. Eventos

Exemplos:

* FiscalDocumentSubmitted
* FiscalDocumentAuthorized
* FiscalDocumentRejected
* FiscalDocumentCancelled
* FiscalEventRegistered
* GovernmentServiceUnavailable
* CertificateExpired
* CertificateRenewed

Os eventos representam exclusivamente integrações técnicas.

Eventos de negócio permanecem sob responsabilidade dos Domains.

---

# 15. Sistemas previstos

Inicialmente a plataforma prevê integração com:

## Documentos Fiscais

* SEFAZ
* NFS-e

## Transporte

* CT-e
* MDF-e

## Obrigações

* SPED
* eSocial

## Cadastros Públicos

* Receita Federal
* SINTEGRA
* SUFRAMA

Novos serviços poderão ser incorporados sem impacto sobre os consumidores.

---

# 16. Benefícios

* Padronização das integrações governamentais;
* Redução do acoplamento;
* Facilidade de evolução diante de mudanças legais;
* Reutilização por toda a plataforma;
* Alta rastreabilidade;
* Maior segurança;
* Facilidade de manutenção.

---

# 17. Roadmap

Capacidades futuras poderão incluir:

* IBS;
* CBS;
* Split Payment;
* Novos documentos eletrônicos;
* Novas obrigações acessórias;
* Integrações regulatórias estaduais e municipais;
* Novos serviços disponibilizados pelo governo.

---

# 18. Conclusão

O Government estabelece a especificação oficial para integrações governamentais do Lub System.

Ele fornece um modelo único para comunicação com órgãos públicos, preservando a independência dos Domains, Platform Services e Core Engines em relação às implementações específicas dos serviços governamentais.
