# Spec — Asset Model

Versao: 1.0
Status: proposta operacional
Data: 25/07/2026
Base arquitetural: ADR-012, ADR-009, ADR-017, ADR-019C, ADR-020, Stack.md, Specs/platform-services/permission-security.md

## 1. Objetivo

Definir o modelo operacional de Assets no Lub System.

Este Spec orienta a implementacao do modelo universal de Assets, que representa produtos, servicos, equipamentos e patrimonio da organizacao.

## 2. Limite de responsabilidade

O Asset Model define a estrutura de itens tangiveis e intangiveis. Os dominios especializam comportamentos especificos.

| Responsabilidade | Dono |
|---|---|
| Estrutura base de Asset (tipo, classificacao) | Asset Model |
| Comportamentos especificos por tipo | Domain Engines |
| Catalogo comercial | Product Catalog Domain |
| Controle de estoque | Inventory Domain |
| Manutencao de equipamentos | Asset Domain |

## 3. Conceitos Fundamentais

### 3.1 Asset

Um Asset representa algo de valor que pode ser:

- Comprado, vendido ou alugado
- Estocado ou consumido
- Mantido ou reparado
- Depreciado ou valorizado

### 3.2 Asset Type

| Tipo | Descricao | Exemplo |
|------|-----------|---------|
| `PRODUCT` | Produto para revenda | Oleo lubrificante |
| `SERVICE` | Servico oferecido | Troca de oleo |
| `EQUIPMENT` | Equipamento de uso | Elevador automotivo |
| `FIXED_ASSET` | Patrimonio imobilizado | Predio, veiculo |
| `CONSUMABLE` | Material de consumo | Filtro de ar |
| `KIT` | Conjunto de itens | Kit revisao |

### 3.3 Asset Classification

| Classificacao | Descricao |
|---------------|-----------|
| `INVENTORY` | Controlado por estoque |
| `NON_INVENTORY` | Nao controlado por estoque |
| `SERIALIZED` | Controlado por numero de serie |
| `LOT_CONTROLLED` | Controlado por lote |

### 3.4 Fiscal Classification

| Classificacao | Descricao |
|---------------|-----------|
| `TAXABLE` | Tributavel |
| `EXEMPT` | Isento |
| `ZERO_RATED` | Aliquota zero |
| `SUBSTITUTED` | Substituicao tributaria |

## 4. Modelo de Dados

### 4.1 Asset Entity

```typescript
interface Asset extends Resource {
  assetType: AssetType;
  classification: AssetClassification;
  fiscalClassification: FiscalClassification;
  
  // Identificacao
  sku: string;                    // Codigo unico
  barcode?: string;               // Codigo de barras
  manufacturerCode?: string;      // Codigo do fabricante
  
  // Descricao
  name: string;
  description?: string;
  shortDescription?: string;      // Para listagens
  
  // Composicao
  composition?: AssetComposition; // Para kits e combos
  
  // Unidades de medida
  unitOfMeasure: UnitOfMeasure;   // UN, KG, L, M, etc.
  unitOfMeasureType: 'UNIT' | 'WEIGHT' | 'VOLUME' | 'LENGTH' | 'AREA';
  
  // Dimensões (para produtos fisicos)
  dimensions?: {
    weight?: number;              // kg
    length?: number;              // cm
    width?: number;               // cm
    height?: number;              // cm
    volume?: number;              // litros
  };
  
  // Precos e custos
  pricing?: {
    costPrice?: number;
    salePrice?: number;
    suggestedPrice?: number;
    minPrice?: number;
    currency: string;
  };
  
  // Fiscal
  fiscal?: {
    ncm?: string;                 // Nomenclatura Comum do Mercosul
    cest?: string;                // Codigo Especificador ST
    origin?: 'NATIONAL' | 'IMPORTED';
    taxGroup?: string;
  };
  
  // Catalogo
  catalog?: {
    brand?: string;
    model?: string;
    line?: string;
    category: string;
    subcategory?: string;
    tags: string[];
    images: ImageRef[];
    documents: DocumentRef[];
  };
  
  // Controle
  tracking?: {
    serialNumbers?: string[];     // Se SERIALIZED
    lotNumber?: string;           // Se LOT_CONTROLLED
    expirationDate?: Date;
    manufacturingDate?: Date;
  };
}

interface AssetComposition {
  type: 'KIT' | 'COMBO' | 'ASSEMBLY';
  items: CompositionItem[];
}

interface CompositionItem {
  assetId: UUID;
  quantity: number;
  isRequired: boolean;
  canSubstitute: boolean;
  substitutes?: UUID[];           // Assets que podem substituir
}
```

## 5. Operacoes Basicas

### 5.1 Criar Produto

```typescript
const product = await assetService.create({
  assetType: 'PRODUCT',
  classification: 'INVENTORY',
  sku: 'OLEO-5W30-1L',
  name: 'Oleo Lubrificante 5W30 Sintetico 1L',
  description: 'Oleo lubrificante sintetico para motores',
  unitOfMeasure: 'UN',
  catalog: {
    brand: 'LubMax',
    category: 'LUBRIFICANTES',
    subcategory: 'OLEOS_MOTOR',
    tags: ['oleo', 'motor', 'sintetico', '5w30']
  },
  pricing: {
    costPrice: 25.00,
    salePrice: 45.00,
    suggestedPrice: 49.90,
    currency: 'BRL'
  },
  fiscal: {
    ncm: '27101932',
    origin: 'NATIONAL'
  }
});
```

### 5.2 Criar Servico

```typescript
const service = await assetService.create({
  assetType: 'SERVICE',
  classification: 'NON_INVENTORY',
  sku: 'SERV-TROCA-OLEO',
  name: 'Troca de Oleo e Filtro',
  description: 'Servico de troca de oleo lubrificante',
  unitOfMeasure: 'UN',
  pricing: {
    salePrice: 80.00,
    currency: 'BRL'
  },
  composition: {
    type: 'ASSEMBLY',
    items: [
      { assetId: oilProductId, quantity: 4, isRequired: true },
      { assetId: filterId, quantity: 1, isRequired: true }
    ]
  }
});
```

### 5.3 Criar Kit

```typescript
const kit = await assetService.create({
  assetType: 'KIT',
  classification: 'INVENTORY',
  sku: 'KIT-REVISAO-10K',
  name: 'Kit Revisao 10.000 km',
  composition: {
    type: 'KIT',
    items: [
      { assetId: oilId, quantity: 4, isRequired: true },
      { assetId: oilFilterId, quantity: 1, isRequired: true },
      { assetId: airFilterId, quantity: 1, isRequired: true },
      { assetId: cabinFilterId, quantity: 1, isRequired: false }
    ]
  }
});
```

## 6. Integracao com Outros Modelos

### 6.1 Inventory Domain

Assets INVENTORY sao controlados por estoque:

```typescript
// Verificar disponibilidade
const available = await inventoryService.checkAvailability({
  assetId: productId,
  placeId: warehouseId,
  quantity: 10
});
```

### 6.2 Transaction Model

Assets participam de transacoes:

```typescript
// Venda de produto
await transactionService.create({
  type: 'SALE',
  items: [
    {
      assetId: productId,
      quantity: 2,
      unitPrice: 45.00,
      totalPrice: 90.00
    }
  ]
});
```

### 6.3 Relationship Model

Assets se relacionam:

```typescript
// Produto compativel com veiculo
await relationshipService.create({
  sourceId: productId,
  targetId: vehicleModelId,
  type: 'COMPATIBLE_WITH',
  metadata: { year: '2020-2024' }
});
```

## 7. Regras de Negocio

### 7.1 SKU

- SKU deve ser unico globalmente
- Formato sugerido: `CATEGORIA-SUBCATEGORIA-SEQUENCIAL`
- Nao pode ser alterado apos criacao (criar novo)

### 7.2 Composicao

- Kit: preco definido no kit, nao na soma dos itens
- Combo: preco promocional, itens podem ser comprados separados
- Assembly: itens consumidos na producao

### 7.3 Precificacao

- salePrice deve ser maior que costPrice
- minPrice define limite de desconto
- Alteracao de preco gera historico

## 8. Eventos de Dominio

| Evento | Quando ocorre |
|--------|---------------|
| `ASSET_CREATED` | Novo Asset criado |
| `ASSET_UPDATED` | Dados alterados |
| `ASSET_PRICE_CHANGED` | Preco alterado |
| `ASSET_COMPOSITION_CHANGED` | Composicao alterada |
| `ASSET_CATALOG_UPDATED` | Dados de catalogo alterados |

## 9. Papel como Fonte da Verdade

Este modelo e fonte da verdade para:

- Identidade e classificacao de produtos, servicos, equipamentos
- Composicao de kits e combos
- Catalogo comercial basico
- Classificacao fiscal e tributaria

Nao e fonte da verdade para:

- Estoque atual (ver Inventory Domain)
- Precos promocionais (ver Pricing Service)
- Transacoes (ver Transaction Model)
- Imagens e documentos (ver File Storage Service)

Consultas operacionais de alta frequencia devem usar projecoes (ver ADR-020).

## 10. Conclusao

O Asset Model unifica todos os itens de valor da organizacao. Ao suportar produtos, servicos, equipamentos e patrimonio em um modelo coerente, garantimos:

- Catalogo unificado de itens comercializaveis
- Suporte a kits e composicoes
- Integracao com fiscal e tributario
- Base para controle de estoque e patrimonio
