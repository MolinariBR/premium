# Spec — Configuration Service

Versao: 1.0
Status: proposta operacional
Data: 25/07/2026
Base arquitetural: ADR-021, ADR-005, ADR-006, ADR-017, ADR-019C, ADR-020, Stack.md, Specs/platform-services/permission-security.md, Specs/platform-services/cache.md, Specs/platform-services/audit.md

## 1. Objetivo

Definir o Configuration Service do Lub System.

Este Platform Service e responsavel por gerenciar configuracoes dinamicas da plataforma, incluindo parametros de negocio, feature flags, configuracoes organizacionais hierarquicas e versionamento de configuracoes.

Ele atende: parametros de negocio configuraveis, feature flags, configuracoes por escopo (global, organizacao, unidade, usuario), versionamento e auditoria de mudancas, resolucao hierarquica de valores.

## 2. Limite de responsabilidade

Configuration Service decide configuracoes de negocio e sua resolucao hierarquica. Outros servicos consomem valores resolvidos.

| Responsabilidade | Dono |
|---|---|
| Definicao, armazenamento e resolucao de configuracoes | Configuration Service |
| Resolucao de hierarquia organizacional | Organizational Engine |
| Validacao de permissoes para leitura/escrita | Permission & Security |
| Auditoria de mudancas de configuracao | Audit Service |
| Cache de configuracoes frequentes | Cache Service |
| Publicacao de eventos de mudanca | Event Bus |
| Consumo de valores de configuracao | Todos os servicos e dominios |

## 3. Problema

Sem um servico centralizado de configuracao, cada modulo tende a:

- Hardcodar parametros que variam por organizacao
- Criar mecanismos proprios de feature flags
- Armazenar configuracoes em variaveis de ambiente para logica de negocio
- Falta de versionamento e auditoria de mudancas
- Dificuldade para alterar comportamento sem deploy

Isso gera: configuracoes espalhadas, impossibilidade de rastrear mudancas, falta de governanca, deploys desnecessarios para ajustes de negocio, impossibilidade de A/B testing, configuracoes inconsistentes entre ambientes.

Configuration Service deve centralizar toda configuracao de negocio da plataforma.

## 4. Decisao

O Lub System deve implementar Configuration Service como Platform Service transversal.

Fluxo conceitual:

```text
Servico/Dominio solicita configuracao
↓
Configuration resolve hierarquia de escopo
↓
Valida permissao de leitura
↓
Retorna valor tipado e validado
↓
Cache armazena para proximas consultas
```

Fluxo de escrita:

```text
Administrador solicita alteracao
↓
Configuration valida permissao de escrita
↓
Valida valor contra regras de validacao
↓
Armazena nova versao com auditoria
↓
Publica evento de mudanca
↓
Invalida cache relacionado
```

## 5. Conceitos Fundamentais

### 5.1 Configuration

Uma Configuration representa um parametro de negocio configuravel:

- Identificador unico (chave)
- Valor tipado (string, number, boolean, JSON)
- Escopo de aplicacao
- Metadados de validacao
- Historico de versoes

### 5.2 Feature Flag

Uma Feature Flag representa uma chave de ativacao de funcionalidade:

- Identificador unico
- Estado (enabled/disabled)
- Regras de ativacao condicional
- Percentual de rollout
- Segmentacao por contexto

### 5.3 Configuration Scope

O Configuration Scope define onde a configuracao se aplica:

| Escopo | Descricao | Exemplo |
|--------|-----------|---------|
| `GLOBAL` | Toda a plataforma | Versao maxima de API |
| `ORGANIZATION` | Uma organizacao especifica | Regime tributario |
| `UNIT` | Uma unidade organizacional | Centro de custo padrao |
| `USER` | Um usuario especifico | Preferencia de relatorio |
| `TRANSACTIONAL` | Contexto da transacao | Moeda da operacao |

## 6. Hierarquia de Resolucao

O Configuration Service resolve valores seguindo hierarquia de precedencia:

```text
1. TRANSACTIONAL (mais especifico)
2. USER
3. UNIT
4. ORGANIZATION
5. GLOBAL (padrao da plataforma)
```

Regra: O valor mais especifico disponivel prevalece.

Exemplo:

```text
Config: "default_approval_workflow"

GLOBAL:       "standard_approval"
ORGANIZATION: "fiscal_approval" (Org A)
UNIT:         "express_approval" (Unidade SP)

Resultado para usuario na Unidade SP: "express_approval"
Resultado para usuario em outra unidade da Org A: "fiscal_approval"
Resultado para usuario de outra organizacao: "standard_approval"
```

## 7. Modelo de Dados

### 7.1 Configuration Entity

```typescript
interface Configuration {
  id: UUID;
  key: string;                    // ex: "fiscal.tax_rate.icms"
  value: ConfigValue;             // valor tipado
  valueType: ValueType;           // STRING | NUMBER | BOOLEAN | JSON
  scope: ConfigurationScope;
  scopeId?: UUID;                 // ID da org/unidade/usuario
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

### 7.2 Feature Flag Entity

```typescript
interface FeatureFlag {
  id: UUID;
  key: string;                    // ex: "new_inventory_engine"
  description: string;
  isEnabled: boolean;
  rolloutPercentage: number;      // 0-100
  conditions: FeatureCondition[]; // regras de ativacao
  segments: FeatureSegment[];     // grupos-alvo
  audit: AuditInfo;
}

interface FeatureCondition {
  type: 'ORGANIZATION' | 'UNIT' | 'USER' | 'ATTRIBUTE';
  operator: 'IN' | 'NOT_IN' | 'EQUALS' | 'MATCHES';
  value: any;
}
```

## 8. API de Configuracao

### 8.1 Leitura de Configuracao

```typescript
// Resolucao automatica por contexto
const config = await configurationService.resolve({
  key: 'fiscal.tax_rate.icms',
  context: {
    organizationId: 'org-123',
    unitId: 'unit-sp-001',
    userId: 'user-456',
    transactionType: 'SALE'
  }
});

// Verificacao de feature flag
const isEnabled = await configurationService.isFeatureEnabled({
  key: 'new_pricing_engine',
  context: { organizationId: 'org-123' }
});
```

### 8.2 Escrita de Configuracao

```typescript
// Apenas via API administrativa
await configurationService.set({
  key: 'fiscal.tax_rate.icms',
  value: 0.18,
  scope: 'ORGANIZATION',
  scopeId: 'org-123',
  metadata: {
    description: 'Aliquota de ICMS para SP',
    validationRules: [{ type: 'RANGE', min: 0, max: 1 }]
  },
  changeReason: 'Atualizacao conforme legislacao 2026'
});
```

## 9. Integracao com Outros Servicos

### 9.1 Business Rules Engine (ADR-004)

O Configuration Service fornece parametros para regras de negocio:

```yaml
# Regra de negocio usando configuracao
rule: "Desconto maximo por categoria"
condition: "order.discount > config('sales.max_discount')"
action: "require_approval"
```

### 9.2 Workflow Engine (ADR-003)

O Configuration Service define workflows padrao e SLAs:

```typescript
const workflowKey = await configurationService.resolve({
  key: 'procurement.approval_workflow',
  context: { organizationId: orgId }
});

await workflowEngine.start(workflowKey, document);
```

### 9.3 Organizational Engine (ADR-005)

O Configuration Service resolve escopo organizacional:

```typescript
// Configuracao herdada da hierarquia organizacional
const orgConfig = await configurationService.getForOrganization(orgId);
```

## 10. Auditoria e Versionamento

Toda mudanca de configuracao gera:

- Evento de auditoria no Event Bus (ADR-003)
- Versao imutavel da configuracao anterior
- Log estruturado com contexto da mudanca

```typescript
// Evento publicado
{
  eventType: 'CONFIGURATION_CHANGED',
  payload: {
    key: 'fiscal.tax_rate.icms',
    oldValue: 0.17,
    newValue: 0.18,
    changedBy: 'user-789',
    changeReason: 'Legislacao 2026',
    timestamp: '2026-07-25T19:48:00Z'
  }
}
```

## 11. Cache e Performance

### 11.1 Estrategia de Cache

| Tipo de Configuracao | Cache | TTL |
|----------------------|-------|-----|
| Global estatica | Redis | 1 hora |
| Organizacional | Redis | 15 minutos |
| Feature flags | Redis | 5 minutos |
| Transacional | Sem cache | - |

### 11.2 Invalidacao

- Push: Publicacao de evento de mudanca invalida cache
- Pull: TTL expiracao natural
- Manual: Endpoint administrativo de purge

## 12. Seguranca

### 12.1 Configuracoes Sensiveis

Valores marcados como `sensitive: true` sao:

- Criptografados em repouso (AES-256)
- Mascarados em logs (`***`)
- Acessiveis apenas por servicos autorizados

### 12.2 Controle de Acesso

| Operacao | Permissao Necessaria |
|----------|---------------------|
| Leitura | `config:read` (ampla) |
| Escrita em GLOBAL | `config:admin:global` |
| Escrita em ORGANIZATION | `config:admin:org` |
| Escrita em USER | `config:admin:self` |

## 13. Princípios de Integracao

| Engine/Servico | Como o Configuration Service o utiliza |
|---|---|
| Workflow (ADR-003) | Fornece workflows padrao e SLAs configuraveis |
| Business Rules (ADR-004) | Fornece parametros para avaliacao de regras |
| Organizational (ADR-005) | Resolve contexto organizacional para escopo |
| Approval (ADR-018) | Configura fluxos de aprovacao e politicas |
| Communication (ADR-019) | Fornece templates e configuracoes de canal |
| Lifecycle (ADR-016) | Configura estagios e regras de transicao |
| Event Bus (ADR-003) | Publica eventos de mudanca de configuracao |

## 14. Papel como Fonte da Verdade

Este servico e fonte da verdade para:

- Parametros de negocio configuraveis
- Feature flags e rollout de funcionalidades
- Configuracoes organizacionais hierarquicas

Nao e fonte da verdade para:

- Dados transacionais (ver ADR-010)
- Documentos de negocio (ver ADR-008)
- Estruturas organizacionais (ver ADR-005)

Consultas operacionais de alta frequencia devem usar projecoes (ver ADR-020).

## 15. Conclusao

O Configuration Service estabelece a base para a adaptabilidade da plataforma. Ao centralizar o gerenciamento de configuracoes, garantimos que:

- Regras de negocio possam evoluir sem alteracao de codigo
- Organizacoes mantenham autonomia sobre seus parametros
- Mudancas sejam rastreaveis e reversiveis
- A plataforma suporte multiplos contextos regulatorios

Sem este servico, a plataforma seria rigida e incapaz de atender as variacoes exigidas por clientes enterprise.
