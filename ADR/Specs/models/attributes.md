# Spec — Attribute Model

Versao: 1.0
Status: proposta operacional
Data: 25/07/2026
Base arquitetural: ADR-015, ADR-009, ADR-017, ADR-019C, ADR-020, Stack.md, Specs/platform-services/permission-security.md

## 1. Objetivo

Definir o modelo operacional de Attributes no Lub System.

Este Spec orienta a implementacao do modelo universal de Attributes, que representa caracteristicas dinamicas de Resources.

## 2. Limite de responsabilidade

O Attribute Model define estrutura de atributos dinamicos. Valores especificos sao definidos pelos dominios.

| Responsabilidade | Dono |
|---|---|
| Estrutura de Attribute Definition e Value | Attribute Model |
| Definicao de atributos por tipo de Resource | Domain Engines |
| Validacao de valores | Business Rules Engine |
| Heranca e defaults | Attribute Model |

## 3. Conceitos Fundamentais

### 3.1 Attribute Definition

Define um tipo de atributo:

- Chave unica
- Tipo de dado
- Regras de validacao
- Comportamentos especiais

### 3.2 Attribute Value

Valor de um atributo para um Resource especifico:

- Referencia ao Resource
- Referencia a Definition
- Valor tipado
- Metadados

### 3.3 Attribute Type

| Tipo | Descricao | Exemplo |
|------|-----------|---------|
| `STRING` | Texto curto | Cor, tamanho |
| `TEXT` | Texto longo | Descricao detalhada |
| `NUMBER` | Numero decimal | Peso, preco |
| `INTEGER` | Numero inteiro | Quantidade, ano |
| `BOOLEAN` | Verdadeiro/falso | Ativo, disponivel |
| `DATE` | Data | Validade, fabricacao |
| `DATETIME` | Data e hora | Ultima atualizacao |
| `ENUM` | Lista de opcoes | Status, categoria |
| `REFERENCE` | Referencia a Resource | Marca, fornecedor |
| `JSON` | Objeto complexo | Configuracoes |

### 3.4 Attribute Behavior

| Comportamento | Descricao |
|---------------|-----------|
| `REQUIRED` | Obrigatorio para o tipo |
| `UNIQUE` | Valor unico por Resource |
| `SEARCHABLE` | Indexado para busca |
| `FILTERABLE` | Disponivel em filtros |
| `SORTABLE` | Disponivel em ordenacao |
| `TRANSLATABLE` | Suporta multiplos idiomas |
| `HISTORICAL` | Mantem historico de valores |
| `COMPUTED` | Calculado automaticamente |
| `INHERITED` | Herdado de Resource pai |

## 4. Modelo de Dados

### 4.1 Attribute Definition Entity

```typescript
interface AttributeDefinition {
  id: UUID;
  key: string;                    // ex: "color", "weight", "viscosity"
  name: string;                   // Nome exibivel
  description?: string;
  
  // Tipo e validacao
  attributeType: AttributeType;
  dataType: {
    // Para ENUM
    options?: { value: string; label: string }[];
    
    // Para NUMBER/INTEGER
    min?: number;
    max?: number;
    precision?: number;
    unit?: string;
    
    // Para STRING/TEXT
    maxLength?: number;
    pattern?: string;             // Regex
    
    // Para REFERENCE
    referenceType?: ResourceType;
  };
  
  // Comportamentos
  behaviors: AttributeBehavior[];
  
  // Escopo
  appliesTo: {
    resourceTypes: ResourceType[];  // Tipos de Resource que usam
    categoryIds?: UUID[];           // Categorias especificas
  };
  
  // Defaults
  defaultValue?: any;
  
  // Auditoria
  audit: {
    createdAt: Date;
    createdBy: UUID;
    updatedAt?: Date;
    updatedBy?: UUID;
    isActive: boolean;
  };
}
```

### 4.2 Attribute Value Entity

```typescript
interface AttributeValue {
  id: UUID;
  
  // Referencias
  resourceId: UUID;
  resourceType: ResourceType;
  definitionId: UUID;
  definitionKey: string;          // Denormalizado
  
  // Valor
  value: any;                     // Tipo conforme definition
  valueType: AttributeType;
  
  // Para TRANSLATABLE
  locale?: string;
  
  // Para HISTORICAL
  validFrom: Date;
  validTo?: Date;
  isCurrent: boolean;
  
  // Metadados
  metadata?: {
    source?: string;              // Origem do valor
    confidence?: number;          // Para valores inferidos
    lastVerified?: Date;
  };
  
  // Auditoria
  audit: {
    createdAt: Date;
    createdBy: UUID;
    updatedAt?: Date;
    updatedBy?: UUID;
  };
}
```

## 5. Operacoes Basicas

### 5.1 Definir Atributo

```typescript
const colorAttr = await attributeService.define({
  key: 'color',
  name: 'Cor',
  attributeType: 'ENUM',
  dataType: {
    options: [
      { value: 'red', label: 'Vermelho' },
      { value: 'blue', label: 'Azul' },
      { value: 'black', label: 'Preto' }
    ]
  },
  behaviors: ['REQUIRED', 'SEARCHABLE', 'FILTERABLE'],
  appliesTo: {
    resourceTypes: ['PRODUCT'],
    categoryIds: [clothingCategoryId]
  }
});

const weightAttr = await attributeService.define({
  key: 'weight',
  name: 'Peso',
  attributeType: 'NUMBER',
  dataType: {
    min: 0,
    unit: 'kg',
    precision: 3
  },
  behaviors: ['SEARCHABLE', 'SORTABLE'],
  appliesTo: {
    resourceTypes: ['PRODUCT', 'EQUIPMENT']
  }
});
```

### 5.2 Atribuir Valor

```typescript
// Atribuir cor a produto
await attributeService.setValue({
  resourceId: productId,
  resourceType: 'PRODUCT',
  definitionKey: 'color',
  value: 'red'
});

// Atribuir peso
await attributeService.setValue({
  resourceId: productId,
  resourceType: 'PRODUCT',
  definitionKey: 'weight',
  value: 1.5
});

// Atributo traduzivel
await attributeService.setValue({
  resourceId: productId,
  definitionKey: 'description',
  value: 'Oleo lubrificante sintetico',
  locale: 'pt-BR'
});
```

### 5.3 Consultar Atributos

```typescript
// Todos os atributos de um Resource
const attributes = await attributeService.getByResource(resourceId);

// Atributos especificos
const color = await attributeService.getValue(resourceId, 'color');
const weight = await attributeService.getValue(resourceId, 'weight');

// Buscar por atributo
const redProducts = await attributeService.findByValue({
  definitionKey: 'color',
  value: 'red',
  resourceType: 'PRODUCT'
});
```

## 6. Padroes de Uso

### 6.1 Heranca

```typescript
// Atributo definido na categoria
await attributeService.setValue({
  resourceId: categoryId,
  resourceType: 'CATEGORY',
  definitionKey: 'requires_refrigeration',
  value: true
});

// Produtos herdam da categoria
const inherited = await attributeService.getInheritedValue(
  productId,
  'requires_refrigeration'
);
```

### 6.2 Historico

```typescript
// Alterar preco com historico
await attributeService.setValue({
  resourceId: productId,
  definitionKey: 'sale_price',
  value: 49.90,
  metadata: {
    reason: 'Promocao de verao',
    validFrom: new Date('2026-06-01'),
    validTo: new Date('2026-08-31')
  }
});

// Consultar historico
const history = await attributeService.getHistory(resourceId, 'sale_price');
```

### 6.3 Computed

```typescript
// Atributo calculado
await attributeService.define({
  key: 'profit_margin',
  name: 'Margem de Lucro',
  attributeType: 'NUMBER',
  behaviors: ['COMPUTED'],
  computation: {
    formula: '(sale_price - cost_price) / cost_price * 100',
    dependencies: ['sale_price', 'cost_price']
  }
});
```

## 7. Regras de Negocio

### 7.1 Validacao

- Valores devem corresponder ao tipo definido
- ENUM: valor deve estar nas opcoes
- NUMBER: respeitar min, max, precision
- REFERENCE: Resource referenciado deve existir

### 7.2 Unicidade

- UNIQUE: apenas um valor por Resource
- RESOURCE + DEFINITION: unico quando nao HISTORICAL

### 7.3 Heranca

- Heranca pode ser sobrescrita
- Sobrescrita mantem referencia a origem
- Multiplos niveis de heranca suportados

## 8. Eventos de Dominio

| Evento | Quando ocorre |
|--------|---------------|
| `ATTRIBUTE_DEFINED` | Nova definicao criada |
| `ATTRIBUTE_VALUE_SET` | Valor atribuido |
| `ATTRIBUTE_VALUE_UPDATED` | Valor alterado |
| `ATTRIBUTE_VALUE_REMOVED` | Valor removido |

## 9. Performance e Escalabilidade

### 9.1 Indices Recomendados

- Primary key: `id`
- Index composto: `(resourceId, definitionKey, isCurrent)`
- Index composto: `(definitionKey, value)` para SEARCHABLE
- Index: `(resourceType, definitionKey)`

### 9.2 Consultas Otimizadas

- Denormalizar valores frequentes em projecoes
- Usar cache para atributos de leitura frequente
- Materializar hierarquias de heranca

## 10. Papel como Fonte da Verdade

Este modelo e fonte da verdade para:

- Definicoes de atributos disponiveis
- Valores de atributos por Resource
- Historico de alteracoes de valores

Nao e fonte da verdade para:

- Dados fixos de Resources (ver Resource Model)
- Regras de negocio sobre atributos (ver Business Rules)
- Consultas analiticas (ver Projections)

Consultas operacionais de alta frequencia devem usar projecoes (ver ADR-020).

## 11. Conclusao

O Attribute Model adiciona flexibilidade ao Lub System. Ao permitir atributos dinamicos sem alteracao de schema, garantimos:

- Extensibilidade sem migrations
- Suporte a variacoes por dominio
- Historico e auditoria de alteracoes
- Base para busca e filtragem avancadas
