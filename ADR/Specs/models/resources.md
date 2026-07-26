# Spec — Resource Model

Versao: 1.0
Status: proposta operacional
Data: 25/07/2026
Base arquitetural: ADR-009, ADR-017, ADR-019C, ADR-020, Stack.md, Specs/platform-services/permission-security.md

## 1. Objetivo

Definir o modelo operacional de Resources no Lub System.

Este Spec orienta a implementacao do modelo universal de Resources, que representa qualquer entidade do sistema que possui identidade unica e pode ser referenciada por outras entidades.

## 2. Limite de responsabilidade

O Resource Model define a estrutura base de identidade e ciclo de vida. Os dominios especializam tipos especificos.

| Responsabilidade | Dono |
|---|---|
| Estrutura base de Resource (id, type, status, timestamps) | Resource Model |
| Tipos especificos (Product, Service, Equipment, etc.) | Domain Engines |
| Relacionamentos entre Resources | Relationship Model |
| Atributos detalhados de Resources | Attribute Model |
| Permissao de acesso a Resources | Permission & Security |
| Auditoria de operacoes | Audit Service |

## 3. Conceitos Fundamentais

### 3.1 Resource

Um Resource e a entidade base do sistema:

- Identidade unica (UUID)
- Tipo de Resource
- Status de ciclo de vida
- Timestamps de criacao e atualizacao
- Metadados de auditoria

### 3.2 Resource Type

O tipo define a natureza do Resource:

| Tipo | Descricao | Exemplo |
|------|-----------|---------|
| `PRODUCT` | Produto fisico ou digital | Oleo lubrificante |
| `SERVICE` | Servico oferecido | Troca de oleo |
| `EQUIPMENT` | Equipamento ou maquina | Elevador automotivo |
| `VEHICLE` | Veiculo | Caminhao da frota |
| `PERSON` | Pessoa fisica | Cliente, funcionario |
| `ORGANIZATION` | Organizacao | Fornecedor, filial |
| `PLACE` | Local fisico ou virtual | Armazem, loja |
| `ASSET` | Ativo generico | Patrimonio |

### 3.3 Resource Status

O status representa o ciclo de vida:

| Status | Descricao |
|--------|-----------|
| `DRAFT` | Em elaboracao, nao ativo |
| `ACTIVE` | Ativo e disponivel |
| `INACTIVE` | Temporariamente indisponivel |
| `SUSPENDED` | Suspenso por decisao administrativa |
| `ARCHIVED` | Arquivado, historico apenas |
| `DELETED` | Removido logicamente |

## 4. Modelo de Dados

### 4.1 Resource Entity

```typescript
interface Resource {
  id: UUID;                       // Identidade unica
  type: ResourceType;             // Tipo do resource
  status: ResourceStatus;         // Status atual
  externalId?: string;            // ID externo (integracao)
  metadata: {
    name?: string;                // Nome descritivo
    description?: string;         // Descricao detalhada
    tags?: string[];              // Tags para busca
    category?: string;            // Categoria principal
    source?: string;              // Sistema de origem
  };
  audit: {
    createdAt: Date;
    createdBy: UUID;
    updatedAt?: Date;
    updatedBy?: UUID;
    version: number;              // Controle de concorrencia
  };
}
```

### 4.2 Resource Reference

```typescript
// Referencia leve para uso em relacionamentos
interface ResourceRef {
  id: UUID;
  type: ResourceType;
  name?: string;                  // Denormalizado para exibicao
}
```

## 5. Operacoes Basicas

### 5.1 Criar Resource

```typescript
const resource = await resourceService.create({
  type: 'PRODUCT',
  metadata: {
    name: 'Oleo 5W30 Sintetico',
    description: 'Oleo lubrificante sintetico',
    category: 'LUBRIFICANTES',
    tags: ['oleo', 'motor', 'sintetico']
  }
});
```

### 5.2 Consultar Resource

```typescript
// Por ID
const resource = await resourceService.getById(resourceId);

// Por tipo e filtros
const products = await resourceService.find({
  type: 'PRODUCT',
  filter: {
    category: 'LUBRIFICANTES',
    status: 'ACTIVE'
  },
  pagination: { page: 1, limit: 20 }
});
```

### 5.3 Atualizar Status

```typescript
await resourceService.updateStatus(resourceId, {
  status: 'INACTIVE',
  reason: 'Manutencao programada',
  effectiveDate: '2026-08-01'
});
```

## 6. Integracao com Outros Modelos

### 6.1 Relationship Model (ADR-014)

Resources se conectam atraves de Relationships:

```typescript
// Produto pertence a categoria
await relationshipService.create({
  sourceId: productId,
  sourceType: 'PRODUCT',
  targetId: categoryId,
  targetType: 'CATEGORY',
  type: 'BELONGS_TO',
  metadata: { since: '2026-01-01' }
});
```

### 6.2 Attribute Model (ADR-015)

Resources possuem Attributes detalhados:

```typescript
await attributeService.set({
  resourceId: productId,
  resourceType: 'PRODUCT',
  key: 'viscosity',
  value: '5W30',
  type: 'STRING'
});
```

### 6.3 Identity Model (ADR-017)

Todo Resource possui Identity unica:

```typescript
// Identity e automaticamente gerenciada
// UUID e gerado na criacao
// Timestamps sao automaticos
// Version e incrementado a cada update
```

## 7. Regras de Negocio

### 7.1 Unicidade

- UUID e globalmente unico
- ExternalId deve ser unico por tipo e sistema de origem
- Combinacao type + name nao e unica (permitir homonimos)

### 7.2 Ciclo de Vida

- DRAFT → ACTIVE: requer validacao de dados obrigatorios
- ACTIVE → INACTIVE: permitido a qualquer momento
- INACTIVE → ACTIVE: requer validacao de regras de negocio
- Qualquer → ARCHIVED: requer permissao administrativa
- ARCHIVED → DELETED: apenas apos periodo de retencao

### 7.3 Exclusao

- Exclusao e sempre logica (soft delete)
- DELETED resources sao mantidos por periodo de retencao
- Exclusao fisica apenas por job de limpeza programado

## 8. Eventos de Dominio

| Evento | Quando ocorre |
|--------|---------------|
| `RESOURCE_CREATED` | Novo Resource criado |
| `RESOURCE_UPDATED` | Metadata alterada |
| `RESOURCE_STATUS_CHANGED` | Status alterado |
| `RESOURCE_ARCHIVED` | Resource arquivado |
| `RESOURCE_DELETED` | Resource removido logicamente |

## 9. Performance e Escalabilidade

### 9.1 Indices Recomendados

- Primary key: `id`
- Index composto: `(type, status)`
- Index composto: `(type, metadata.category)`
- Index: `externalId` (onde usado)
- Index: `audit.createdAt` (para queries temporais)

### 9.2 Particionamento

- Particionar por `type` em tabelas dedicadas (opcional)
- Particionar por faixa de `createdAt` para historicos

## 10. Papel como Fonte da Verdade

Este modelo e fonte da verdade para:

- Identidade unica de todas as entidades do sistema
- Estado de ciclo de vida de cada entidade
- Metadados basicos de identificacao

Nao e fonte da verdade para:

- Dados especificos de dominio (ver Specs de dominio)
- Relacionamentos complexos (ver Relationship Model)
- Atributos detalhados (ver Attribute Model)
- Transacoes envolvendo Resources (ver Transaction Model)

Consultas operacionais de alta frequencia devem usar projecoes (ver ADR-020).

## 11. Conclusao

O Resource Model estabelece a base identitaria do Lub System. Ao unificar todos os tipos de entidades sob um modelo comum, garantimos:

- Consistencia de identidade em toda a plataforma
- Reutilizacao de operacoes basicas (CRUD, ciclo de vida)
- Integracao simplificada entre dominios
- Base solida para relacionamentos e atributos
