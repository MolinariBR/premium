# Spec — Place Model

Versao: 1.0
Status: proposta operacional
Data: 25/07/2026
Base arquitetural: ADR-013, ADR-009, ADR-017, ADR-019C, ADR-020, Stack.md, Specs/platform-services/permission-security.md

## 1. Objetivo

Definir o modelo operacional de Places no Lub System.

Este Spec orienta a implementacao do modelo universal de Places, que representa locais fisicos e virtuais onde operacoes ocorrem.

## 2. Limite de responsabilidade

O Place Model define a estrutura de locais e hierarquias. Os dominios especializam comportamentos por tipo.

| Responsabilidade | Dono |
|---|---|
| Estrutura base de Place (hierarquia, endereco) | Place Model |
| Comportamentos especificos por tipo | Domain Engines |
| Estoque por local | Inventory Domain |
| Capacidade e recursos | Organizational Engine |

## 3. Conceitos Fundamentais

### 3.1 Place

Um Place representa um local onde:

- Operacoes ocorrem
- Recursos estao localizados
- Pessoas trabalham
- Estoque e armazenado
- Transacoes sao realizadas

### 3.2 Place Type

| Tipo | Descricao | Exemplo |
|------|-----------|---------|
| `COMPANY` | Empresa/matriz | Matriz Premium Lub |
| `BRANCH` | Filial | Filial Sao Paulo |
| `WAREHOUSE` | Armazem | CD Guarulhos |
| `STORE` | Loja | Loja Centro |
| `WORKSHOP` | Oficina | Oficina Mecanica |
| `OFFICE` | Escritorio | Escritorio Comercial |
| `DISTRIBUTION_CENTER` | Centro de distribuicao | CD Nordeste |
| `SHELF` | Prateleira | Prateleira A-01 |
| `BIN` | Posicao de estoque | Bin A-01-03 |
| `VIRTUAL` | Local virtual | Loja Online |

### 3.3 Place Hierarchy

Places formam hierarquia:

```text
COMPANY (Matriz)
├── BRANCH (Filial SP)
│   ├── WAREHOUSE (CD SP)
│   │   ├── ZONE (Zona A)
│   │   │   ├── AISLE (Corredor 01)
│   │   │   │   ├── SHELF (Prateleira A-01)
│   │   │   │   │   ├── BIN (Posicao A-01-01)
│   │   │   │   │   └── BIN (Posicao A-01-02)
│   │   │   │   └── SHELF (Prateleira A-02)
│   ├── STORE (Loja SP)
│   └── WORKSHOP (Oficina SP)
├── BRANCH (Filial RJ)
│   ├── WAREHOUSE (CD RJ)
│   └── STORE (Loja RJ)
└── DISTRIBUTION_CENTER (CD Nordeste)
```

## 4. Modelo de Dados

### 4.1 Place Entity

```typescript
interface Place extends Resource {
  placeType: PlaceType;
  
  // Hierarquia
  parentId?: UUID;                // Place pai na hierarquia
  path: string;                   // Caminho hierarquico (ex: /matriz/sp/cd/a/01)
  level: number;                  // Nivel na hierarquia (0 = raiz)
  
  // Identificacao
  code: string;                   // Codigo unico (ex: CD-SP-001)
  name: string;
  description?: string;
  
  // Endereco
  address?: Address;
  
  // Capacidade
  capacity?: {
    maxWeight?: number;           // kg
    maxVolume?: number;           // m³
    maxItems?: number;
    currentOccupancy?: number;    // Percentual
  };
  
  // Caracteristicas
  characteristics?: {
    temperatureControlled?: boolean;
    humidityControlled?: boolean;
    securityLevel?: 'LOW' | 'MEDIUM' | 'HIGH';
    accessRestrictions?: string[];
    operatingHours?: OperatingHours;
  };
  
  // Contato
  contact?: {
    phone?: string;
    email?: string;
    responsiblePartyId?: UUID;    // Responsavel pelo local
  };
  
  // Configuracoes
  settings?: {
    allowsNegativeStock?: boolean;
    requiresCheckInOut?: boolean;
    trackInventory?: boolean;
    defaultTaxProfile?: string;
  };
}

interface OperatingHours {
  timezone: string;
  schedule: DaySchedule[];
  holidays?: Date[];
}

interface DaySchedule {
  dayOfWeek: number;              // 0 = Domingo
  isOpen: boolean;
  openTime?: string;              // HH:mm
  closeTime?: string;             // HH:mm
  breaks?: TimeRange[];
}
```

## 5. Operacoes Basicas

### 5.1 Criar Hierarquia

```typescript
// Criar matriz
const company = await placeService.create({
  placeType: 'COMPANY',
  code: 'MATRIZ',
  name: 'Premium Lub Matriz',
  address: { ... }
});

// Criar filial
const branch = await placeService.create({
  placeType: 'BRANCH',
  parentId: company.id,
  code: 'SP-001',
  name: 'Filial Sao Paulo',
  address: { ... }
});

// Criar CD
const warehouse = await placeService.create({
  placeType: 'WAREHOUSE',
  parentId: branch.id,
  code: 'CD-SP-001',
  name: 'Centro de Distribuicao SP',
  characteristics: {
    temperatureControlled: true,
    securityLevel: 'HIGH'
  }
});
```

### 5.2 Consultar Hierarquia

```typescript
// Obter arvore completa
const tree = await placeService.getHierarchy(companyId);

// Obter path de um local
const path = await placeService.getPath(placeId);
// Retorna: [Matriz, Filial SP, CD SP, Zona A, Corredor 01, Prateleira A-01]

// Obter filhos diretos
const children = await placeService.getChildren(warehouseId);

// Obter todos os descendentes
const descendants = await placeService.getDescendants(branchId);
```

### 5.3 Verificar Capacidade

```typescript
const canStore = await placeService.checkCapacity(placeId, {
  weight: 1000,                   // kg
  volume: 5,                      // m³
  itemCount: 100
});
```

## 6. Integracao com Outros Modelos

### 6.1 Inventory Domain

Places armazenam estoque:

```typescript
// Consultar estoque por local
const stock = await inventoryService.getStockByPlace({
  placeId: warehouseId,
  assetId: productId
});

// Transferencia entre locais
await inventoryService.transfer({
  fromPlaceId: warehouseId,
  toPlaceId: storeId,
  assetId: productId,
  quantity: 50
});
```

### 6.2 Transaction Model

Places sao origem/destino de transacoes:

```typescript
// Venda na loja
await transactionService.create({
  type: 'SALE',
  placeId: storeId,               // Local da venda
  items: [...]
});

// Transferencia entre locais
await transactionService.create({
  type: 'TRANSFER',
  fromPlaceId: warehouseId,
  toPlaceId: storeId,
  items: [...]
});
```

### 6.3 Organizational Engine

Places vinculam-se a estrutura organizacional:

```typescript
// Associar Place a Organizational Node
await organizationalService.assignPlace({
  nodeId: branchNodeId,
  placeId: branchPlaceId
});
```

## 7. Regras de Negocio

### 7.1 Hierarquia

- Um Place pode ter apenas um pai
- Ciclos nao sao permitidos
- Path e calculado automaticamente
- Level e derivado do path

### 7.2 Codigo

- Code deve ser unico globalmente
- Formato sugerido: `TIPO-LOCAL-SEQUENCIAL`
- Ex: `CD-SP-001`, `LJ-RJ-002`

### 7.3 Capacidade

- Alertas quando occupancy > 80%
- Bloqueio quando occupancy > 95%
- Reserva de capacidade para itens especificos

## 8. Eventos de Dominio

| Evento | Quando ocorre |
|--------|---------------|
| `PLACE_CREATED` | Novo Place criado |
| `PLACE_UPDATED` | Dados alterados |
| `PLACE_MOVED` | Movido na hierarquia |
| `PLACE_CAPACITY_ALERT` | Capacidade atingiu limite |
| `PLACE_CLOSED` | Local fechado/inativo |

## 9. Papel como Fonte da Verdade

Este modelo e fonte da verdade para:

- Identidade e hierarquia de locais
- Enderecos e caracteristicas fisicas
- Capacidade e configuracoes de locais

Nao e fonte da verdade para:

- Estoque atual (ver Inventory Domain)
- Transacoes em locais (ver Transaction Model)
- Estrutura organizacional (ver Organizational Engine)

Consultas operacionais de alta frequencia devem usar projecoes (ver ADR-020).

## 10. Conclusao

O Place Model fornece a infraestrutura espacial do Lub System. Ao modelar hierarquias de locais de forma flexivel, garantimos:

- Representacao precisa de estruturas fisicas
- Suporte a multiplos niveis de estoque
- Rastreabilidade de localizacao de recursos
- Base para otimizacao logistica
