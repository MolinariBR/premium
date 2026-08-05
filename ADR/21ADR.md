# ADR-021 — Configuration Engine

> **Projeto:** Lub System  
> **Versão:** 1.0  
> **Status:** Aceito  
> **Tipo:** Core Engine  
> **Relacionamentos:**  
> - ADR-003 — Workflow Engine e Event Bus — Complementa  
> - ADR-004 — Business Rules Engine — Complementa  
> - ADR-005 — Organizational Engine — Complementa  
> - ADR-019C — Platform Services Architecture — Depende de
> - Architecture Blueprint — Complementa

---

# 1. Objetivo

Este documento define o **Configuration Engine**, o motor responsável por gerenciar **configurações dinâmicas da plataforma**.

O Configuration Engine permite que:

- Organizações configurem parâmetros de negócio sem alterar código
- Feature flags controlem funcionalidades por contexto
- Workflows e regras sejam parametrizáveis por organização
- Configurações sejam versionadas e auditáveis
- Mudanças de configuração não exijam deploy

Este engine é **transversal** a todos os domínios e **fundacional** para a flexibilidade da plataforma.

---

# 2. Contexto

Em ERPs empresariais, cada cliente possui necessidades específicas de:

- Parametrização fiscal e tributária
- Configuração de workflows de aprovação
- Regras de negócio customizadas
- Integrações com sistemas legados
- Preferências de interface e relatórios

Hardcodar essas variações inviabiliza a manutenção. O Configuration Engine resolve isso através de:

- **Configurações declarativas** armazenadas como dados
- **Hierarquia de configurações** (global → organização → unidade → usuário)
- **Versionamento e auditoria** de mudanças
- **Validação em tempo de aplicação**

---

# 3. Decisão Arquitetural

Toda configuração de negócio da plataforma será gerenciada exclusivamente pelo **Configuration Engine**.

Nenhum serviço, engine ou domínio poderá:

- Armazenar configurações em variáveis de ambiente para lógica de negócio
- Hardcodar parâmetros que variem por organização
- Criar mecanismos próprios de feature flags

---

# 4. Arquitetura Geral

```
┌─────────────────────────────────────────────┐
│             Applications                    │
└─────────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────┐
│              API Layer                      │
└─────────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────┐
│         Configuration Engine                │
│                                             │
│  ┌─────────────┐  ┌─────────────────────┐  │
│  │  Config     │  │  Feature Flag       │  │
│  │  Resolver   │  │  Evaluator          │  │
│  └─────────────┘  └─────────────────────┘  │
│                                             │
│  ┌─────────────┐  ┌─────────────────────┐  │
│  │  Config     │  │  Config             │  │
│  │  Validator  │  │  Auditor            │  │
│  └─────────────┘  └─────────────────────┘  │
└─────────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────┐
│         Configuration Store                 │
│         (PostgreSQL / Redis)                │
└─────────────────────────────────────────────┘
```

---

# 5. Conceitos Fundamentais

## 5.1 Configuration

Uma **Configuration** representa um parâmetro de negócio configurável:

- Identificador único (chave)
- Valor tipado (string, number, boolean, JSON)
- Escopo de aplicação
- Metadados de validação
- Histórico de versões

## 5.2 Feature Flag

Uma **Feature Flag** representa uma chave de ativação de funcionalidade:

- Identificador único
- Estado (enabled/disabled)
- Regras de ativação condicional
- Percentual de rollout
- Segmentação por contexto

## 5.3 Configuration Scope

O **Configuration Scope** define onde a configuração se aplica:

| Escopo | Descrição | Exemplo |
|--------|-----------|---------|
| `GLOBAL` | Toda a plataforma | Versão máxima de API |
| `ORGANIZATION` | Uma organização específica | Regime tributário |
| `UNIT` | Uma unidade organizacional | Centro de custo padrão |
| `USER` | Um usuário específico | Preferência de relatório |
| `TRANSACTIONAL` | Contexto da transação | Moeda da operação |

---

# 6. Hierarquia de Resolução

O Configuration Engine resolve valores seguindo hierarquia de precedência:

```
1. TRANSACTIONAL (mais específico)
2. USER
3. UNIT
4. ORGANIZATION
5. GLOBAL (padrão da plataforma)
```

**Regra:** O valor mais específico disponível prevalece.

Exemplo:

```
Config: "default_approval_workflow"

GLOBAL:       "standard_approval"
ORGANIZATION: "fiscal_approval" (Org A)
UNIT:         "express_approval" (Unidade SP)

Resultado para usuário na Unidade SP: "express_approval"
Resultado para usuário em outra unidade da Org A: "fiscal_approval"
Resultado para usuário de outra organização: "standard_approval"
```

---

# 7. Modelo de Dados

## 7.1 Configuration Entity

```typescript
interface Configuration {
  id: UUID;
  key: string;                    // ex: "fiscal.tax_rate.icms"
  value: ConfigValue;             // valor tipado
  valueType: ValueType;           // STRING | NUMBER | BOOLEAN | JSON
  scope: ConfigurationScope;
  scopeId?: UUID;                 // ID da org/unidade/usuário
  version: number;
  isActive: boolean;
  validFrom?: Date;
  validTo?: Date;
  metadata: {
    description?: string;
    category?: string;
    validationRules?: ValidationRule[];
    requiresRestart?: boolean;
    sensitive?: boolean;          // para valores criptografados
  };
  audit: {
    createdBy: UUID;
    createdAt: Date;
    updatedBy?: UUID;
    updatedAt?: Date;
    changeReason?: string;
  };
}
```

## 7.2 Feature Flag Entity

```typescript
interface FeatureFlag {
  id: UUID;
  key: string;                    // ex: "new_inventory_engine"
  description: string;
  isEnabled: boolean;
  rolloutPercentage: number;      // 0-100
  conditions: FeatureCondition[]; // regras de ativação
  segments: FeatureSegment[];     // grupos-alvo
  audit: AuditInfo;
}

interface FeatureCondition {
  type: 'ORGANIZATION' | 'UNIT' | 'USER' | 'ATTRIBUTE';
  operator: 'IN' | 'NOT_IN' | 'EQUALS' | 'MATCHES';
  value: any;
}
```

---

# 8. API de Configuração

## 8.1 Leitura de Configuração

```typescript
// Resolução automática por contexto
const config = await configurationEngine.resolve({
  key: 'fiscal.tax_rate.icms',
  context: {
    organizationId: 'org-123',
    unitId: 'unit-sp-001',
    userId: 'user-456',
    transactionType: 'SALE'
  }
});

// Verificação de feature flag
const isEnabled = await configurationEngine.isFeatureEnabled({
  key: 'new_pricing_engine',
  context: { organizationId: 'org-123' }
});
```

## 8.2 Escrita de Configuração

```typescript
// Apenas via API administrativa
await configurationEngine.set({
  key: 'fiscal.tax_rate.icms',
  value: 0.18,
  scope: 'ORGANIZATION',
  scopeId: 'org-123',
  metadata: {
    description: 'Alíquota de ICMS para SP',
    validationRules: [{ type: 'RANGE', min: 0, max: 1 }]
  },
  changeReason: 'Atualização conforme legislação 2026'
});
```

---

# 9. Integração com Outros Engines

## 9.1 Business Rules Engine (ADR-004)

O Configuration Engine fornece **parâmetros** para regras de negócio:

```yaml
# Regra de negócio usando configuração
rule: "Desconto máximo por categoria"
condition: "order.discount > config('sales.max_discount')"
action: "require_approval"
```

## 9.2 Workflow Engine (ADR-003)

O Configuration Engine define **workflows padrão** e **SLAs**:

```typescript
const workflowKey = await configurationEngine.resolve({
  key: 'procurement.approval_workflow',
  context: { organizationId: orgId }
});

await workflowEngine.start(workflowKey, document);
```

## 9.3 Organizational Engine (ADR-005)

O Configuration Engine resolve **escopo organizacional**:

```typescript
// Configuração herdada da hierarquia organizacional
const orgConfig = await configurationEngine.getForOrganization(orgId);
```

---

# 10. Auditoria e Versionamento

Toda mudança de configuração gera:

- **Evento de auditoria** no Event Bus (ADR-003)
- **Versão imutável** da configuração anterior
- **Log estruturado** com contexto da mudança

```typescript
// Evento publicado
{
  eventType: 'CONFIGURATION_CHANGED',
  payload: {
    key: 'fiscal.tax_rate.icms',
    oldValue: 0.17,
    newValue: 0.18,
    changedBy: 'user-789',
    changeReason: 'Legislação 2026',
    timestamp: '2026-07-25T19:48:00Z'
  }
}
```

---

# 11. Cache e Performance

## 11.1 Estratégia de Cache

| Tipo de Configuração | Cache | TTL |
|----------------------|-------|-----|
| Global estática | Redis | 1 hora |
| Organizacional | Redis | 15 minutos |
| Feature flags | Redis | 5 minutos |
| Transacional | Sem cache | - |

## 11.2 Invalidação

- **Push:** Publicação de evento de mudança invalida cache
- **Pull:** TTL expiração natural
- **Manual:** Endpoint administrativo de purge

---

# 12. Segurança

## 12.1 Configurações Sensíveis

Valores marcados como `sensitive: true` são:

- Criptografados em repouso (AES-256)
- Mascarados em logs (`***`)
- Acessíveis apenas por serviços autorizados

## 12.2 Controle de Acesso

| Operação | Permissão Necessária |
|----------|---------------------|
| Leitura | `config:read` (ampla) |
| Escrita em GLOBAL | `config:admin:global` |
| Escrita em ORGANIZATION | `config:admin:org` |
| Escrita em USER | `config:admin:self` |

---

# 13. Princípio Arquitetural

> **"Nenhuma regra de negócio variável deve estar em código. Toda variabilidade deve ser configurável, versionada e auditável."**

---

# 14. Diagrama de Integração

```
┌─────────────────────────────────────────┐
│         Business Rules Engine           │
│              (ADR-004)                  │
│  Usa: config('rule.parameter')          │
└─────────────────────────────────────────┘
                   ▲
                   │
┌─────────────────────────────────────────┐
│         Configuration Engine            │
│              (ADR-021)                  │
│                                         │
│  Resolve: hierarquia de escopos         │
│  Fornece: valores tipados               │
│  Garante: validação e auditoria         │
└─────────────────────────────────────────┘
                   ▲
                   │
┌─────────────────────────────────────────┐
│         Workflow Engine                 │
│              (ADR-003)                  │
│  Usa: config('workflow.default')        │
└─────────────────────────────────────────┘
```

---

# 15. Relação com Outros ADRs

| ADR | Relação |
|-----|---------|
| ADR-003 | Workflow Engine — Usa configurações para workflows padrão e SLAs |
| ADR-004 | Business Rules Engine — Usa configurações como parâmetros de regras |
| ADR-005 | Organizational Engine — Fornece contexto organizacional para resolução |
| ADR-019C | Platform Services — Classificação oficial de serviços de plataforma |

---

# 16. Consequências Arquiteturais

## Positivas

- **Flexibilidade:** Mudanças de negócio sem deploy
- **Governança:** Auditoria completa de configurações
- **Consistência:** Única fonte de verdade para parâmetros
- **Testabilidade:** Configurações mockáveis em testes

## Trade-offs

- **Complexidade:** Resolução hierárquica adiciona latência
- **Acoplamento:** Serviços dependem do Configuration Engine
- **Operação:** Requer monitoramento de configurações críticas

---

# 17. Princípios de Integração

| Engine | Como o Configuration Engine o utiliza |
|---|---|
| Workflow (ADR-003) | Fornece workflows padrão e SLAs configuráveis |
| Business Rules (ADR-004) | Fornece parâmetros para avaliação de regras |
| Organizational (ADR-005) | Resolve contexto organizacional para escopo de configuração |
| Approval (ADR-018) | Configura fluxos de aprovação e políticas |
| Communication (ADR-019) | Fornece templates e configurações de canal |
| Lifecycle (ADR-016) | Configura estágios e regras de transição |
| Event Bus (ADR-003) | Publica eventos de mudança de configuração |

---

# 18. Papel como Fonte da Verdade

Este engine é **fonte da verdade** para:

- Parâmetros de negócio configuráveis
- Feature flags e rollout de funcionalidades
- Configurações organizacionais hierárquicas

**Não é fonte da verdade para:**

- Dados transacionais (ver ADR-010)
- Documentos de negócio (ver ADR-008)
- Estruturas organizacionais (ver ADR-005)

Consultas operacionais de alta frequência devem usar **projeções** (ver ADR-020).

---

# 19. Specs Relacionados

| Spec | Descrição |
|------|-----------|
| `Specs/platform-services/configuration.md` | Guia operacional do Configuration Service |

---

# 20. Conclusão

O Configuration Engine estabelece a base para a **adaptabilidade** da plataforma. Ao centralizar o gerenciamento de configurações, garantimos que:

- Regras de negócio possam evoluir sem alteração de código
- Organizações mantenham autonomia sobre seus parâmetros
- Mudanças sejam rastreáveis e reversíveis
- A plataforma suporte múltiplos contextos regulatórios

Sem este engine, a plataforma seria rígida e incapaz de atender às variações exigidas por clientes enterprise.
