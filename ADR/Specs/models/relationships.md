# Spec — Relationship Model

Versao: 1.0
Status: proposta operacional
Data: 25/07/2026
Base arquitetural: ADR-014, ADR-009, ADR-017, ADR-019C, ADR-020, Stack.md, Specs/platform-services/permission-security.md

## 1. Objetivo

Definir o modelo operacional de Relationships no Lub System.

Este Spec orienta a implementacao do modelo universal de Relationships, que representa conexoes entre Resources.

## 2. Limite de responsabilidade

O Relationship Model define conexoes genericas. Regras especificas de relacionamento sao dos dominios.

| Responsabilidade | Dono |
|---|---|
| Estrutura base de Relationship | Relationship Model |
| Tipos especificos de relacionamento | Domain Engines |
| Validacao de regras de negocio | Business Rules Engine |
| Consultas otimizadas | Query Service / Projections |

## 3. Conceitos Fundamentais

### 3.1 Relationship

Um Relationship conecta dois Resources:

- Direcional (source → target)
- Tipado (tipo de relacionamento)
- Temporal (validade opcional)
- Metadados (atributos do relacionamento)

### 3.2 Relationship Type

| Tipo | Descricao | Exemplo |
|------|-----------|---------|
| `BELONGS_TO` | Pertencimento | Produto → Categoria |
| `COMPATIBLE_WITH` | Compatibilidade | Produto → Veiculo |
| `SUBSTITUTES` | Substituicao | Produto A → Produto B |
| `REQUIRES` | Requerimento | Servico → Ferramenta |
| `EMPLOYED_BY` | Emprego | Pessoa → Empresa |
| `LOCATED_AT` | Localizacao | Equipamento → Place |
| `PART_OF` | Composicao | Item → Kit |
| `RELATED_TO` | Relacao generica | Cliente → Cliente |
| `PARENT_OF` | Hierarquia | Categoria → Subcategoria |
| `MANUFACTURED_BY` | Fabricacao | Produto → Fabricante |

### 3.3 Relationship Direction

```text
Source (origem) ──[TIPO]──→ Target (destino)

Exemplos:
Produto ──[BELONGS_TO]──→ Categoria
Pessoa ──[EMPLOYED_BY]──→ Empresa
Produto A ──[SUBSTITUTES]──→ Produto B
```

## 4. Modelo de Dados

### 4.1 Relationship Entity

```typescript
interface Relationship {
  id: UUID;
  
  // Conexao
  sourceId: UUID;
  sourceType: ResourceType;
  targetId: UUID;
  targetType: ResourceType;
  
  // Tipo
  relationshipType: RelationshipType;
  
  // Temporalidade
  validFrom?: Date;
  validTo?: Date;
  isActive: boolean;
  
  // Metadados
  metadata?: {
    strength?: number;            // Forca do relacionamento (0-1)
    confidence?: number;          // Confianca (para inferidos)
    source?: string;              // Origem da informacao
    notes?: string;
    [key: string]: any;           // Atributos especificos
  };
  
  // Auditoria
  audit: {
    createdAt: Date;
    createdBy: UUID;
    updatedAt?: Date;
    updatedBy?: UUID;
  };
}

// Referencia denormalizada para consultas
interface RelationshipRef {
  relationshipId: UUID;
  relationshipType: RelationshipType;
  direction: 'OUTGOING' | 'INCOMING';
  relatedResourceId: UUID;
  relatedResourceType: ResourceType;
  relatedResourceName?: string;   // Denormalizado
  metadata?: Record<string, any>;
}
```

## 5. Operacoes Basicas

### 5.1 Criar Relacionamento

```typescript
// Produto pertence a categoria
await relationshipService.create({
  sourceId: productId,
  sourceType: 'PRODUCT',
  targetId: categoryId,
  targetType: 'CATEGORY',
  relationshipType: 'BELONGS_TO',
  metadata: {
    isPrimary: true,
    displayOrder: 1
  }
});

// Produto compativel com veiculo
await relationshipService.create({
  sourceId: productId,
  sourceType: 'PRODUCT',
  targetId: vehicleModelId,
  targetType: 'VEHICLE_MODEL',
  relationshipType: 'COMPATIBLE_WITH',
  validFrom: new Date('2020-01-01'),
  validTo: new Date('2024-12-31'),
  metadata: {
    yearRange: '2020-2024',
    engineTypes: ['1.0', '1.4', '1.6']
  }
});
```

### 5.2 Consultar Relacionamentos

```typescript
// Relacionamentos de um Resource
const relationships = await relationshipService.getByResource(resourceId, {
  direction: 'OUTGOING',          // ou 'INCOMING' ou 'BOTH'
  relationshipType: 'COMPATIBLE_WITH',
  isActive: true
});

// Produtos compativeis com veiculo
const compatible = await relationshipService.findRelated(vehicleModelId, {
  relationshipType: 'COMPATIBLE_WITH',
  direction: 'INCOMING',
  targetType: 'PRODUCT'
});

// Categorias de um produto
const categories = await relationshipService.findRelated(productId, {
  relationshipType: 'BELONGS_TO',
  direction: 'OUTGOING',
  targetType: 'CATEGORY'
});
```

### 5.3 Verificar Existencia

```typescript
const exists = await relationshipService.exists({
  sourceId: productA,
  targetId: productB,
  relationshipType: 'SUBSTITUTES'
});
```

## 6. Padroes de Uso

### 6.1 Hierarquia

```typescript
// Categoria pai
await relationshipService.create({
  sourceId: subcategoryId,
  targetId: categoryId,
  relationshipType: 'PARENT_OF',
  metadata: { level: 1 }
});

// Navegar hierarquia
const children = await relationshipService.findRelated(categoryId, {
  relationshipType: 'PARENT_OF',
  direction: 'INCOMING'
});
```

### 6.2 Composicao

```typescript
// Itens de um kit
await relationshipService.create({
  sourceId: itemId,
  targetId: kitId,
  relationshipType: 'PART_OF',
  metadata: {
    quantity: 4,
    isRequired: true,
    canSubstitute: false
  }
});
```

### 6.3 Grafo Social

```typescript
// Cliente indica cliente
await relationshipService.create({
  sourceId: customerA,
  targetId: customerB,
  relationshipType: 'REFERRED',
  metadata: {
    referralDate: new Date(),
    rewardApplied: false
  }
});
```

## 7. Regras de Negocio

### 7.1 Unicidade

- Relacionamento unico por (source, target, type)
- Multiplos relacionamentos do mesmo tipo exigem metadata diferenciadora

### 7.2 Temporalidade

- validFrom < validTo (quando ambos presentes)
- Relacionamentos expirados tem isActive = false
- Historico mantido para auditoria

### 7.3 Integridade

- Source e Target devem existir
- Tipos de Resource devem ser compativeis com o RelationshipType
- Delecao de Resource desativa relacionamentos (soft delete)

## 8. Eventos de Dominio

| Evento | Quando ocorre |
|--------|---------------|
| `RELATIONSHIP_CREATED` | Novo relacionamento criado |
| `RELATIONSHIP_UPDATED` | Metadados alterados |
| `RELATIONSHIP_DEACTIVATED` | Relacionamento desativado |
| `RELATIONSHIP_EXPIRED` | Validade expirada |

## 9. Performance e Escalabilidade

### 9.1 Indices Recomendados

- Primary key: `id`
- Index composto: `(sourceId, relationshipType, isActive)`
- Index composto: `(targetId, relationshipType, isActive)`
- Index composto: `(sourceId, targetId, relationshipType)`

### 9.2 Consultas Otimizadas

- Usar projecoes (ADR-020) para consultas frequentes
- Denormalizar dados de Resource para exibicao
- Cachear hierarquias e grafos frequentes

## 10. Papel como Fonte da Verdade

Este modelo e fonte da verdade para:

- Existencia e tipo de conexoes entre Resources
- Metadados especificos de relacionamentos
- Historico de criacao e alteracao

Nao e fonte da verdade para:

- Dados dos Resources conectados (ver Resource Model)
- Regras de negocio sobre relacionamentos (ver Business Rules)
- Consultas analiticas (ver Projections)

Consultas operacionais de alta frequencia devem usar projecoes (ver ADR-020).

## 11. Conclusao

O Relationship Model transforma o Lub System em um grafo conectado. Ao modelar conexoes de forma generica e flexivel, garantimos:

- Navegacao eficiente entre entidades
- Suporte a hierarquias e composicoes
- Base para recomendacoes e inferencias
- Flexibilidade para novos tipos de relacionamento
