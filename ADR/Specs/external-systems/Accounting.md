# Accounting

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
> * Financial Domain
> * Fiscal Domain
> * Organization Domain
> * Reporting & Print Service
> * Workflow
> * Business Process Orchestrator
> * Integration Platform

---

# 1. Objetivo

O Accounting representa a capacidade da plataforma responsável por integrar o Lub System com sistemas contábeis, escritórios de contabilidade e plataformas de escrituração.

Seu objetivo é disponibilizar uma interface padronizada para troca de informações contábeis, financeiras e fiscais, mantendo os Domains desacoplados das implementações específicas de cada sistema externo.

Toda integração deverá ocorrer exclusivamente através da Integration Platform.

---

# 2. Motivação

Empresas frequentemente utilizam sistemas especializados para escrituração contábil, folha de pagamento, obrigações acessórias e consolidação financeira.

Cada fornecedor possui APIs, layouts, formatos de importação, autenticação e processos próprios.

O Accounting centraliza essas integrações, reduzindo a complexidade da plataforma e facilitando sua evolução.

---

# 3. Escopo

Esta Specification contempla integrações relacionadas a:

* Sistemas contábeis;
* Escritórios de contabilidade;
* Exportação de lançamentos;
* Importação de informações contábeis;
* Sincronização de cadastros;
* Compartilhamento de documentos;
* Arquivos contábeis;
* Webhooks e eventos de integração.

Não contempla cálculo contábil, cálculo tributário, fechamento contábil ou regras fiscais.

---

# 4. Princípios

O Accounting segue os princípios arquiteturais da plataforma:

* Desacoplamento;
* Independência de fornecedores;
* Configuração em vez de código;
* Observabilidade;
* Segurança;
* Idempotência;
* Resiliência;
* Multi-tenant.

---

# 5. Responsabilidades

O Accounting é responsável por:

* Encapsular integrações contábeis;
* Exportar informações autorizadas;
* Importar dados externos;
* Gerenciar autenticação;
* Receber Webhooks;
* Normalizar respostas;
* Publicar eventos técnicos;
* Disponibilizar capacidades de integração contábil.

---

# 6. Não Responsabilidades

O Accounting não:

* Executa escrituração contábil;
* Calcula tributos;
* Calcula impostos;
* Gera demonstrações financeiras;
* Aprova lançamentos;
* Coordena processos;
* Executa Workflow.

Essas responsabilidades permanecem nos Domains, Platform Services e Core Engines.

---

# 7. Capacidades

O Accounting disponibiliza capacidades relacionadas a:

## Cadastros

* Plano de contas;
* Centros de custo;
* Empresas;
* Filiais;
* Contas contábeis.

## Lançamentos

* Exportação de lançamentos;
* Importação de lançamentos;
* Conciliações;
* Ajustes autorizados.

## Documentos

* Compartilhamento de documentos;
* Arquivos fiscais;
* Demonstrativos;
* Relatórios.

## Sincronização

* Cadastros;
* Situações;
* Referências;
* Configurações compartilhadas.

## Eventos

* Atualizações;
* Confirmações;
* Erros;
* Webhooks.

---

# 8. Consumidores

O Accounting pode ser utilizado por:

* Financial Domain;
* Fiscal Domain;
* Organization Domain;
* Reporting & Print Service;
* Workflow;
* Business Process Orchestrator.

Sempre através da Integration Platform.

---

# 9. Arquitetura

```text
Financial / Fiscal Domain
          │
Business Process Orchestrator
          │
Integration Platform
          │
Accounting
          │
Sistema Contábil
```

Os consumidores nunca acessam diretamente APIs dos sistemas contábeis.

---

# 10. Fluxo Geral

```text
Evento Contábil

↓

Financial / Fiscal Domain

↓

Integration Platform

↓

Accounting

↓

Sistema Contábil

↓

Resposta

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

O Accounting concentra exclusivamente as capacidades de integração contábil.

---

# 12. Segurança

As integrações deverão suportar, quando aplicável:

* OAuth2;
* API Keys;
* JWT;
* TLS;
* Assinatura de Webhooks;
* Controle de credenciais.

As credenciais permanecem sob responsabilidade da Integration Platform.

---

# 13. Observabilidade

Toda integração deve registrar:

* organização;
* tenant;
* sistema contábil;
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

* AccountingExportStarted;
* AccountingExportCompleted;
* AccountingImportCompleted;
* AccountingSynchronizationCompleted;
* AccountingSynchronizationFailed;
* AccountingWebhookReceived;
* AccountingProviderUnavailable.

Esses eventos representam exclusivamente operações técnicas de integração.

---

# 15. Sistemas previstos

Inicialmente a plataforma prevê integração com:

## Sistemas Contábeis

* SAP;
* TOTVS.

## Escritórios Contábeis

* Plataformas homologadas pela organização.

## Futuramente

* Domínio Sistemas;
* Alterdata;
* SCI Sistemas;
* Fortes Tecnologia;
* Outros sistemas compatíveis.

A inclusão de novos sistemas não deverá impactar os consumidores da plataforma.

---

# 16. Benefícios

* Interface única para integrações contábeis;
* Redução de acoplamento;
* Padronização das integrações;
* Facilidade para inclusão de novos sistemas;
* Reutilização por toda a plataforma;
* Alta rastreabilidade;
* Evolução independente dos fornecedores.

---

# 17. Roadmap

Capacidades futuras poderão incluir:

* Sincronização bidirecional;
* Consolidação contábil entre empresas;
* Compartilhamento automático com escritórios;
* Assinatura digital de documentos;
* Auditoria automatizada;
* Exportação para múltiplos layouts.

---

# 18. Conclusão

O Accounting estabelece a especificação oficial para integrações contábeis do Lub System.

Ele fornece uma camada única para comunicação com sistemas contábeis externos, permitindo que a plataforma compartilhe informações financeiras, fiscais e contábeis de forma padronizada, segura, observável e independente dos fornecedores utilizados.
