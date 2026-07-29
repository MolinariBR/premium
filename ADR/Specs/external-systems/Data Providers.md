# Data Providers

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
> * Organization Domain
> * Commercial Domain
> * CRM Domain
> * People & HR Domain
> * Integration Platform

---

# 1. Objetivo

O Data Providers representa a capacidade da plataforma responsável por integrar o Lub System com provedores externos de consulta, validação, enriquecimento e verificação de dados.

Seu objetivo é disponibilizar uma interface única para acesso a informações públicas e privadas autorizadas, desacoplando os módulos internos dos provedores específicos.

Toda comunicação deve ocorrer exclusivamente através da Integration Platform.

---

# 2. Motivação

Diversos processos do ERP dependem da consulta de informações externas para validar ou complementar dados cadastrais.

Exemplos:

* Consulta de CNPJ;
* Consulta de CPF;
* Consulta de CEP;
* Consulta de CNAE;
* Consulta de Inscrição Estadual;
* Consulta de situação cadastral;
* Consulta de endereço;
* Consulta de dados públicos.

Cada provedor possui contratos, limites e políticas próprias.

O Data Providers centraliza essas integrações em uma única especificação.

---

# 3. Escopo

Esta Specification contempla integrações relacionadas a:

* Consulta cadastral;
* Validação documental;
* Enriquecimento cadastral;
* Consulta de empresas;
* Consulta de pessoas;
* Consulta de endereços;
* Consulta de registros públicos;
* Validação de documentos.

Não contempla decisões de negócio, regras comerciais ou processamento interno.

---

# 4. Princípios

O Data Providers segue os princípios da plataforma:

* Desacoplamento;
* Reutilização;
* Observabilidade;
* Segurança;
* Configuração em vez de código;
* Independência de fornecedores;
* Idempotência;
* Resiliência.

---

# 5. Responsabilidades

O Data Providers é responsável por:

* Consultar provedores externos;
* Normalizar respostas;
* Encapsular APIs;
* Gerenciar autenticação;
* Publicar eventos técnicos;
* Disponibilizar consultas padronizadas;
* Tratar indisponibilidades dos provedores.

---

# 6. Não Responsabilidades

O Data Providers não:

* Atualiza cadastros automaticamente;
* Define políticas cadastrais;
* Aprova registros;
* Executa Workflow;
* Coordena processos;
* Decide regras de negócio.

Essas responsabilidades pertencem aos Domains e Core Engines.

---

# 7. Capacidades

A plataforma poderá disponibilizar, entre outras:

## Empresas

* Consulta de CNPJ;
* Situação cadastral;
* CNAE;
* Quadro societário;
* Inscrição Estadual.

## Pessoas

* Consulta de CPF;
* Dados cadastrais;
* Validação documental.

## Endereços

* CEP;
* Logradouro;
* Município;
* Estado;
* Coordenadas geográficas (quando suportado).

## Registros Públicos

* Receita Federal;
* SINTEGRA;
* SUFRAMA;
* ANVISA;
* Outros registros oficiais.

---

# 8. Consumidores

O Data Providers pode ser utilizado por:

* Organization Domain;
* CRM Domain;
* Commercial Domain;
* Financial Domain;
* Fiscal Domain;
* People & HR;
* Workflow;
* Business Process Orchestrator.

Sempre através da Integration Platform.

---

# 9. Arquitetura

```text
Domain

↓

Integration Platform

↓

Data Providers

↓

Fornecedor Externo
```

Os consumidores nunca acessam diretamente APIs externas.

---

# 10. Fluxo Geral

```text
Solicitação

↓

Domain

↓

Integration Platform

↓

Data Providers

↓

Fornecedor

↓

Resposta Normalizada

↓

Eventos
```

---

# 11. Integração com a Platform

Toda comunicação utiliza a Integration Platform para:

* autenticação;
* gerenciamento de credenciais;
* retry;
* monitoramento;
* auditoria;
* cache;
* controle de disponibilidade.

---

# 12. Segurança

As integrações devem utilizar, quando aplicável:

* OAuth2;
* API Keys;
* TLS;
* Controle de credenciais;
* Auditoria de consultas.

As credenciais permanecem sob responsabilidade da Integration Platform.

---

# 13. Observabilidade

Toda consulta deve registrar:

* organização;
* usuário;
* provedor utilizado;
* operação;
* tempo de resposta;
* resultado;
* códigos de erro;
* tentativas.

---

# 14. Eventos

Exemplos:

* DataQueryRequested;
* DataQueryCompleted;
* DataQueryFailed;
* ProviderUnavailable;
* CacheHit;
* CacheMiss.

Esses eventos representam apenas operações técnicas.

---

# 15. Provedores previstos

Inicialmente a plataforma prevê integração com:

## Provedores

* Infosimples;
* BrasilAPI.

## Fontes consultadas pelos provedores

* Receita Federal;
* SINTEGRA;
* SUFRAMA;
* ANVISA;
* Dataprev;
* Outras bases públicas ou privadas autorizadas.

Novos provedores poderão ser adicionados sem impacto aos consumidores.

---

# 16. Benefícios

* Interface única para consultas externas;
* Redução de acoplamento;
* Facilidade de substituição de provedores;
* Reutilização por todos os módulos;
* Maior rastreabilidade;
* Padronização das consultas.

---

# 17. Roadmap

Capacidades futuras poderão incluir:

* Enriquecimento cadastral avançado;
* Validação biométrica por provedores autorizados;
* Score cadastral;
* Consulta de restrições;
* Novas bases governamentais e privadas.

---

# 18. Conclusão

O Data Providers estabelece a especificação oficial para consultas e validações externas do Lub System.

Ele fornece uma camada única de integração com provedores de dados, permitindo que os Domains e Platform Services utilizem informações externas de forma padronizada, segura, observável e independente dos fornecedores utilizados.
