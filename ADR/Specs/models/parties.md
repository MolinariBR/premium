# Spec — Party Model

Versao: 1.0
Status: proposta operacional
Data: 25/07/2026
Base arquitetural: ADR-011, ADR-009, ADR-017, ADR-019C, ADR-020, Stack.md, Specs/platform-services/permission-security.md

## 1. Objetivo

Definir o modelo operacional de Parties no Lub System.

Este Spec orienta a implementacao do modelo universal de Parties, que representa pessoas fisicas e organizacoes que interagem com o sistema.

## 2. Limite de responsabilidade

O Party Model define a estrutura de pessoas e organizacoes. Os dominios especializam roles e relacionamentos.

| Responsabilidade | Dono |
|---|---|
| Estrutura base de Party (pessoa/organizacao) | Party Model |
| Roles especificos (Cliente, Fornecedor, Funcionario) | Domain Engines |
| Capacidades e enderecos | Party Model |
| Relacionamentos entre Parties | Relationship Model |
| Permissao de acesso | Permission & Security |

## 3. Conceitos Fundamentais

### 3.1 Party

Um Party representa um ator que interage com o sistema:

- Pessoa fisica (Individual)
- Organizacao (Organization)
- Identidade unica herdada de Resource

### 3.2 Party Type

| Tipo | Descricao | Exemplo |
|------|-----------|---------|
| `INDIVIDUAL` | Pessoa fisica | Joao Silva |
| `ORGANIZATION` | Pessoa juridica | Empresa XYZ Ltda |

### 3.3 Party Role

Roles que um Party pode desempenhar:

| Role | Descricao |
|------|-----------|
| `CUSTOMER` | Cliente que compra produtos/servicos |
| `SUPPLIER` | Fornecedor de produtos/servicos |
| `EMPLOYEE` | Funcionario da organizacao |
| `PARTNER` | Parceiro comercial |
| `CONTACT` | Contato generico |

### 3.4 Capability

Capacidades que um Party pode ter:

| Capability | Descricao |
|------------|-----------|
| `BUYER` | Pode realizar compras |
| `SELLER` | Pode realizar vendas |
| `PAYER` | Pode efetuar pagamentos |
| `PAYEE` | Pode receber pagamentos |
| `SHIPPER` | Pode realizar entregas |
| `RECEIVER` | Pode receber entregas |

## 4. Modelo de Dados

### 4.1 Party Entity

```typescript
interface Party extends Resource {
  type: 'INDIVIDUAL' | 'ORGANIZATION';
  partyType: PartyType;
  
  // Para INDIVIDUAL
  individual?: {
    firstName: string;
    lastName: string;
    birthDate?: Date;
    gender?: 'M' | 'F' | 'OTHER';
    nationalId?: string;          // CPF
    taxId?: string;               // CPF/CNPJ
  };
  
  // Para ORGANIZATION
  organization?: {
    legalName: string;            // Razao social
    tradeName?: string;           // Nome fantasia
    taxId: string;                // CNPJ
    stateRegistration?: string;   // Inscricao estadual
    municipalRegistration?: string;
    foundationDate?: Date;
    companySize?: 'MEI' | 'ME' | 'EPP' | 'MEDIUM' | 'LARGE';
  };
  
  // Roles e Capabilities
  roles: PartyRoleAssignment[];
  capabilities: Capability[];
  
  // Enderecos
  addresses: Address[];
  primaryAddressId?: UUID;
  
  // Contatos
  contacts: Contact[];
  primaryContactId?: UUID;
}

interface PartyRoleAssignment {
  role: PartyRole;
  isActive: boolean;
  validFrom?: Date;
  validTo?: Date;
  metadata?: Record<string, any>; // Dados especificos do role
}

interface Address {
  id: UUID;
  type: 'HOME' | 'WORK' | 'BILLING' | 'SHIPPING' | 'OTHER';
  street: string;
  number: string;
  complement?: string;
  neighborhood: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isPrimary: boolean;
}

interface Contact {
  id: UUID;
  type: 'EMAIL' | 'PHONE' | 'MOBILE' | 'WHATSAPP' | 'OTHER';
  value: string;
  isPrimary: boolean;
  isVerified: boolean;
}
```

## 5. Operacoes Basicas

### 5.1 Criar Party (Individual)

```typescript
const customer = await partyService.createIndividual({
  firstName: 'Joao',
  lastName: 'Silva',
  nationalId: '123.456.789-00',
  contacts: [
    { type: 'EMAIL', value: 'joao@email.com', isPrimary: true },
    { type: 'MOBILE', value: '+5511999999999', isPrimary: true }
  ],
  addresses: [
    {
      type: 'HOME',
      street: 'Rua das Flores',
      number: '123',
      city: 'Sao Paulo',
      state: 'SP',
      postalCode: '01234-567',
      country: 'BR',
      isPrimary: true
    }
  ]
});
```

### 5.2 Criar Party (Organization)

```typescript
const supplier = await partyService.createOrganization({
  legalName: 'Fornecedor XYZ Ltda',
  tradeName: 'XYZ Distribuidora',
  taxId: '12.345.678/0001-90',
  stateRegistration: '123.456.789.012',
  roles: [
    { role: 'SUPPLIER', isActive: true }
  ],
  capabilities: ['SELLER', 'SHIPPER']
});
```

### 5.3 Adicionar Role

```typescript
await partyService.addRole(partyId, {
  role: 'CUSTOMER',
  isActive: true,
  validFrom: new Date(),
  metadata: {
    creditLimit: 10000,
    paymentTerms: 30
  }
});
```

## 6. Integracao com Outros Modelos

### 6.1 Relationship Model (ADR-014)

Parties se relacionam entre si:

```typescript
// Cliente pertence a organizacao (empresa)
await relationshipService.create({
  sourceId: personId,
  sourceType: 'INDIVIDUAL',
  targetId: companyId,
  targetType: 'ORGANIZATION',
  type: 'EMPLOYED_BY',
  metadata: { 
    position: 'Gerente',
    since: '2020-01-15'
  }
});
```

### 6.2 Transaction Model (ADR-010)

Parties participam de transacoes:

```typescript
// Venda para cliente
await transactionService.create({
  type: 'SALE',
  parties: [
    { partyId: sellerId, role: 'SELLER' },
    { partyId: buyerId, role: 'BUYER' }
  ],
  items: [...]
});
```

## 7. Regras de Negocio

### 7.1 Validacao de Documentos

- CPF: validacao de digitos verificadores
- CNPJ: validacao de digitos verificadores
- Unicidade de taxId por tipo

### 7.2 Roles e Capabilities

- Um Party pode ter multiplos roles
- Roles podem ter vigencia (validFrom/validTo)
- Capabilities definem o que o Party pode fazer
- Capabilities sao herdadas por roles (configuravel)

### 7.3 Enderecos e Contatos

- Um Party pode ter multiplos enderecos
- Apenas um endereco primario por tipo
- Contatos devem ser verificados para uso em comunicacao

## 8. Eventos de Dominio

| Evento | Quando ocorre |
|--------|---------------|
| `PARTY_CREATED` | Novo Party criado |
| `PARTY_UPDATED` | Dados alterados |
| `PARTY_ROLE_ADDED` | Novo role atribuido |
| `PARTY_ROLE_REMOVED` | Role removido |
| `PARTY_CAPABILITY_ADDED` | Nova capability |
| `PARTY_ADDRESS_ADDED` | Novo endereco |
| `PARTY_CONTACT_VERIFIED` | Contato verificado |

## 9. Papel como Fonte da Verdade

Este modelo e fonte da verdade para:

- Identidade de pessoas fisicas e organizacoes
- Roles e capabilities de Parties
- Enderecos e contatos
- Dados cadastrais basicos

Nao e fonte da verdade para:

- Dados especificos de roles (ver Specs de dominio)
- Transacoes com Parties (ver Transaction Model)
- Relacionamentos complexos (ver Relationship Model)

Consultas operacionais de alta frequencia devem usar projecoes (ver ADR-020).

## 10. Conclusao

O Party Model unifica pessoas e organizacoes em um modelo coerente. Ao separar a identidade base (Resource) dos dados especificos de Party, garantimos:

- Flexibilidade para representar qualquer ator do sistema
- Suporte a multiplos roles por Party
- Gestao completa de enderecos e contatos
- Base solida para relacionamentos comerciais
