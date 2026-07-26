# Spec — Business Rules Service

Versao: 1.0
Status: proposta operacional
Data: 25/07/2026
Base arquitetural: ADR-004, ADR-003, ADR-018, ADR-021, ADR-019C, ADR-020, Stack.md, Specs/platform-services/permission-security.md

## 1. Objetivo

Definir o Business Rules Service do Lub System.

Este Platform Service e responsavel por armazenar, gerenciar e avaliar regras de negocio de forma declarativa, permitindo que politicas comerciais, financeiras e operacionais sejam configuradas sem alteracao de codigo.

## 2. Limite de responsabilidade

Business Rules Service gerencia regras. A execucao de acoes baseadas nas regras e dos outros servicos.

| Responsabilidade | Dono |
|---|---|
| Definicao e armazenamento de regras | Business Rules Service |
| Avaliacao de regras | Business Rules Service |
| Execucao de acoes baseadas em regras | Workflow, Approval, Communication |
| Parametros de configuracao | Configuration Service |
| Contexto organizacional | Organizational Engine |

## 3. Conceitos Fundamentais

### 3.1 Rule

Uma regra de negocio:

- Condicao (quando aplicar)
- Acao (o que fazer)
- Prioridade
- Contexto de aplicacao

### 3.2 Rule Set

Conjunto de regras relacionadas:

- Agrupamento logico
- Ordem de avaliacao
- Politica de conflito

### 3.3 Rule Condition

Expressao que determina se a regra se aplica:

```javascript
// Exemplos
"order.total > 1000"
"customer.category == 'VIP'"
"product.margin < 0.10"
"date.dayOfWeek in ['SATURDAY', 'SUNDAY']"
```

### 3.4 Rule Action

Acao a executar quando a condicao e verdadeira:

| Tipo | Descricao | Exemplo |
|------|-----------|---------|
| `SET_VALUE` | Definir valor | `discount = 0.10` |
| `REQUIRE_APPROVAL` | Requer aprovacao | `requireApproval('manager')` |
| `BLOCK` | Bloquear operacao | `block('Insufficient credit')` |
| `NOTIFY` | Notificar | `notify('admin@company.com')` |
| `EXECUTE` | Executar funcao | `execute('applyPromotion')` |
| `ROUTE` | Rotear workflow | `route('high_value_approval')` |

## 4. Modelo de Dados

### 4.1 Rule Entity

```typescript
interface Rule {
  id: UUID;
  key: string;                    // Identificador unico
  name: string;
  description?: string;
  
  // Definicao
  condition: string;              // Expressao
  actions: RuleAction[];
  
  // Classificacao
  category: string;               // Ex: "pricing", "approval", "fiscal"
  tags?: string[];
  
  // Configuracao
  priority: number;               // Ordem de avaliacao (menor = primeiro)
  isActive: boolean;
  
  // Contexto de aplicacao
  appliesTo: {
    domains?: string[];           // Dominios especificos
    documentTypes?: string[];     // Tipos de documento
    organizationIds?: UUID[];     // Organizacoes especificas
    validFrom?: Date;
    validTo?: Date;
  };
  
  // Metadata
  metadata?: {
    author?: string;
    businessReason?: string;
    relatedRules?: UUID[];
  };
  
  // Auditoria
  audit: {
    createdAt: Date;
    createdBy: UUID;
    updatedAt?: Date;
    updatedBy?: UUID;
    version: number;
  };
}

interface RuleAction {
  type: 'SET_VALUE' | 'REQUIRE_APPROVAL' | 'BLOCK' | 'NOTIFY' | 'EXECUTE' | 'ROUTE';
  parameters: Record<string, any>;
  
  // Condicao adicional para a acao
  condition?: string;
}
```

### 4.2 Rule Set Entity

```typescript
interface RuleSet {
  id: UUID;
  key: string;
  name: string;
  description?: string;
  
  // Regras
  rules: RuleSetRule[];
  
  // Configuracao
  evaluationMode: 'ALL' | 'FIRST_MATCH' | 'PRIORITY';
  conflictResolution: 'PRIORITY' | 'MOST_SPECIFIC' | 'MANUAL';
  
  // Contexto
  appliesTo: {
    domains?: string[];
    documentTypes?: string[];
  };
  
  isActive: boolean;
  audit: AuditInfo;
}

interface RuleSetRule {
  ruleId: UUID;
  priority: number;
  isActive: boolean;
}
```

## 5. Operacoes Basicas

### 5.1 Criar Regra

```typescript
const discountRule = await businessRulesService.create({
  key: 'vip-customer-discount',
  name: 'Desconto Cliente VIP',
  description: 'Aplica 10% de desconto para clientes VIP',
  condition: "customer.category == 'VIP' && order.total > 500",
  actions: [
    {
      type: 'SET_VALUE',
      parameters: {
        field: 'discount.percentage',
        value: 0.10
      }
    }
  ],
  category: 'pricing',
  priority: 100,
  appliesTo: {
    domains: ['sales'],
    documentTypes: ['ORDER']
  }
});
```

### 5.2 Avaliar Regras

```typescript
// Avaliar todas as regras aplicaveis
const results = await businessRulesService.evaluate({
  context: {
    order: {
      total: 1500.00,
      items: [...]
    },
    customer: {
      id: 'cust-123',
      category: 'VIP'
    },
    organization: {
      id: 'org-456'
    }
  },
  domain: 'sales',
  documentType: 'ORDER'
});

// Resultado
// [
//   { ruleId: '...', matched: true, actions: [...] },
//   { ruleId: '...', matched: false, reason: '...' }
// ]
```

### 5.3 Verificar Condicao Especifica

```typescript
const canApprove = await businessRulesService.checkCondition({
  condition: "user.role in ['manager', 'director'] && order.total <= user.approvalLimit",
  context: {
    user: currentUser,
    order: order
  }
});
```

## 6. Linguagem de Regras

### 6.1 Sintaxe

A linguagem de regras usa uma sintaxe baseada em JavaScript:

```javascript
// Operadores logicos
&&  // E
||  // OU
!   // NAO

// Comparacoes
==  !=  >  <  >=  <=

// Operadores de string
contains('text')
startsWith('prefix')
endsWith('suffix')
matches('regex')

// Operadores de lista
in ['a', 'b', 'c']
notIn ['a', 'b', 'c']

// Funcoes de data
date.today()
date.addDays(date, days)
date.dayOfWeek()
date.isWeekend()

// Funcoes matematicas
math.round(value, precision)
math.min(a, b)
math.max(a, b)
math.sum(list)

// Funcoes de configuracao
config('key')                   // Busca do Configuration Service
config('key', defaultValue)

// Funcoes organizacionais
org.getParent()
org.getChildren()
org.hasCapability('capability')
```

### 6.2 Exemplos

```javascript
// Desconto progressivo
"order.total >= 1000 ? 0.10 : (order.total >= 500 ? 0.05 : 0)"

// Aprovacao multipla
"order.total > 10000 && !user.hasRole('director')"

// Validacao de estoque
"inventory.available(product.id, warehouse.id) >= order.quantity"

// Regra fiscal
"fiscal.ncm in ['27101932', '27101933'] && customer.state == 'SP'"
```

## 7. Integracao com Outros Servicos

### 7.1 Workflow Engine

```typescript
// Workflow avalia regras para transicoes
const canTransition = await businessRulesService.checkCondition({
  condition: transition.condition,
  context: workflowContext
});
```

### 7.2 Approval Service

```typescript
// Determinar aprovadores baseado em regras
const approvers = await businessRulesService.evaluate({
  ruleSet: 'approval-matrix',
  context: {
    documentType: 'PURCHASE_ORDER',
    total: order.total,
    department: order.department
  }
});
```

### 7.3 Configuration Service

```typescript
// Regra usa configuracao
"order.discount > config('sales.max_discount', 0.15)"
```

## 8. Regras de Negocio

### 8.1 Avaliacao

- Regras avaliadas em ordem de prioridade
- FIRST_MATCH: para na primeira regra que match
- ALL: avalia todas e combina resultados

### 8.2 Conflitos

- PRIORITY: regra com menor numero de prioridade vence
- MOST_SPECIFIC: regra com mais condicoes especificas vence
- MANUAL: requer resolucao manual

### 8.3 Performance

- Regras sao compiladas e cacheadas
- Contexto avaliado lazy (sob demanda)
- Limite de tempo para avaliacao (timeout)

## 9. Eventos de Dominio

| Evento | Quando ocorre |
|--------|---------------|
| `RULE_CREATED` | Nova regra criada |
| `RULE_UPDATED` | Regra alterada |
| `RULE_EVALUATED` | Regra avaliada |
| `RULE_CONFLICT` | Conflito detectado |

## 10. Papel como Fonte da Verdade

Este servico e fonte da verdade para:

- Definicoes de regras de negocio
- Resultados de avaliacao de regras
- Historico de alteracoes de regras

Nao e fonte da verdade para:

- Dados de negocio (ver Domain Models)
- Configuracoes (ver Configuration Service)
- Execucao de acoes (ver Workflow, Approval)

Consultas operacionais de alta frequencia devem usar projecoes (ver ADR-020).

## 11. Conclusao

O Business Rules Service transforma politicas de negocio em configuracao. Ao externalizar regras de codigo, garantimos:

- Agilidade na alteracao de politicas
- Governanca sobre regras de negocio
- Auditoria completa de decisoes
- Reducao de deploys para ajustes de negocio
