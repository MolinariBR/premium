# Identity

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
> * Permission & Security Service
> * Organization Domain
> * Workflow
> * Business Process Orchestrator
> * Integration Platform

---

# 1. Objetivo

O Identity representa a capacidade da plataforma responsável por integrar o Lub System com provedores externos de identidade, autenticação e federação de usuários.

Seu objetivo é permitir autenticação centralizada, federação de identidade, Single Sign-On (SSO) e gerenciamento seguro de credenciais, mantendo os Domains desacoplados das implementações específicas de cada provedor.

Toda integração deverá ocorrer exclusivamente através da Integration Platform.

---

# 2. Motivação

Empresas frequentemente utilizam provedores corporativos de identidade para autenticação de usuários, controle de acesso e federação entre aplicações.

Cada provedor possui protocolos, APIs e mecanismos próprios.

O Identity fornece uma interface única para que a plataforma utilize esses serviços sem depender de implementações específicas.

---

# 3. Escopo

Esta Specification contempla integrações relacionadas a:

* Autenticação;
* Federação de identidade;
* Single Sign-On (SSO);
* Diretórios corporativos;
* Sincronização de usuários;
* Sincronização de grupos;
* Validação de tokens;
* Webhooks de identidade.

Não contempla autorização de negócio, permissões funcionais ou regras de acesso da aplicação.

---

# 4. Princípios

O Identity segue os princípios arquiteturais da plataforma:

* Desacoplamento;
* Segurança;
* Configuração em vez de código;
* Observabilidade;
* Idempotência;
* Resiliência;
* Independência de fornecedores;
* Multi-tenant.

---

# 5. Responsabilidades

O Identity é responsável por:

* Encapsular provedores de identidade;
* Realizar autenticação federada;
* Validar tokens;
* Sincronizar usuários autorizados;
* Sincronizar grupos;
* Receber Webhooks;
* Gerenciar autenticação externa;
* Publicar eventos técnicos.

---

# 6. Não Responsabilidades

O Identity não:

* Define permissões de negócio;
* Controla perfis funcionais;
* Executa Workflow;
* Coordena processos;
* Gerencia papéis da aplicação;
* Define políticas comerciais.

Essas responsabilidades permanecem sob o Permission & Security Service e os Domains.

---

# 7. Capacidades

O Identity disponibiliza capacidades relacionadas a:

## Autenticação

* Login federado;
* Single Sign-On;
* Validação de identidade;
* Renovação de tokens.

## Diretórios

* Usuários;
* Grupos;
* Unidades organizacionais.

## Federação

* OAuth2;
* OpenID Connect;
* SAML 2.0.

## Provisionamento

* Criação;
* Atualização;
* Desativação;
* Sincronização.

## Eventos

* Login;
* Logout;
* Alterações cadastrais;
* Mudanças de grupos.

---

# 8. Consumidores

O Identity pode ser utilizado por:

* Organization Domain;
* Permission & Security Service;
* Workflow;
* Business Process Orchestrator.

Sempre através da Integration Platform.

---

# 9. Arquitetura

```text
Usuário

↓

Lub System

↓

Integration Platform

↓

Identity

↓

Identity Provider
```

---

# 10. Fluxo Geral

```text
Solicitação de Login

↓

Integration Platform

↓

Identity

↓

Identity Provider

↓

Token

↓

Permission & Security

↓

Aplicação
```

---

# 11. Integração com a Platform

A Integration Platform é responsável por:

* gerenciamento de credenciais;
* monitoramento;
* auditoria;
* roteamento;
* retry;
* gerenciamento de Webhooks.

O Identity concentra exclusivamente as capacidades relacionadas à identidade federada.

---

# 12. Segurança

As integrações deverão suportar, quando aplicável:

* OAuth2;
* OpenID Connect;
* SAML 2.0;
* JWT;
* TLS;
* mTLS;
* MFA quando suportado pelo provedor.

---

# 13. Observabilidade

Toda integração deve registrar:

* organização;
* tenant;
* provedor;
* operação;
* usuário;
* tempo de resposta;
* resultado;
* falhas;
* tentativas.

---

# 14. Eventos

Exemplos:

* UserAuthenticated;
* UserLoggedOut;
* TokenValidated;
* TokenExpired;
* IdentityProviderUnavailable;
* UserProvisioned;
* UserDeprovisioned;
* IdentityWebhookReceived.

Esses eventos representam operações técnicas de integração.

---

# 15. Provedores previstos

Inicialmente a plataforma prevê integração com:

## Identity Providers

* Microsoft Entra ID (Azure AD);
* Google Identity;
* Keycloak.

## Diretórios

* LDAP;
* Active Directory.

## Futuramente

* Okta;
* Auth0;
* Amazon Cognito;
* Outros provedores compatíveis.

---

# 16. Benefícios

* Autenticação centralizada;
* Baixo acoplamento;
* Suporte a múltiplos provedores;
* Segurança reforçada;
* Facilidade de expansão;
* Reutilização por toda a plataforma.

---

# 17. Roadmap

Capacidades futuras poderão incluir:

* SCIM;
* Passkeys (FIDO2/WebAuthn);
* Autenticação sem senha;
* Identity Federation entre organizações;
* Gestão avançada de dispositivos.

---

# 18. Conclusão

O Identity estabelece a especificação oficial para integrações com provedores de identidade do Lub System.

Ele fornece uma camada única para autenticação federada, sincronização de identidades e federação entre aplicações, preservando o desacoplamento arquitetural e permitindo a evolução independente dos provedores suportados.
