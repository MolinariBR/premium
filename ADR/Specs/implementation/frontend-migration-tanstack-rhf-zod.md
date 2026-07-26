# Spec — Migração Frontend: TanStack Query + React Hook Form + Zod

Versão: 1.0
Status: Em execução
Data: 25/07/2026
Base: Stack.md, Specs/implementation/release-01-foundation-commercial.md, Specs/engineering/testing-ci-cd.md

---

## 1. Objetivo

Documentar o plano de migração das tecnologias decididas no Stack.md (Seções 5, 7.1, 16.1 e 17):

- **TanStack Query** — Estado servidor, cache inteligente, sincronização
- **React Hook Form** — Formulários performáticos e acessíveis
- **Zod (frontend)** — Validação type-safe compartilhada com backend

Este Spec estabelece o plano de implementação prática para transformar a decisão arquitetural em código operacional.

---

## 2. Contexto e Justificativa

### 2.1 Situação Atual

| Aspecto | Situação |
|---------|----------|
| Decisão arquitetural | ✅ Tomada (Stack.md Seções 16.1, 17) |
| Implementação prática | 🟡 Pendente |
| Documentação do plano | ❌ Inexistente (este Spec resolve) |

### 2.2 Problema a Resolver

O Stack.md indicava 🟡 "Escolhido a aplicar", criando ambiguidade entre:
- Decisão tomada vs. decisão pendente
- Implementação iniciada vs. implementação planejada

Este Spec elimina a ambiguidade documentando o plano de migração.

---

## 3. Escopo da Migração

### 3.1 Fluxos Críticos (Release 1)

Conforme definido no Stack.md Seção 7.1 e Release 1:

| Fluxo | Prioridade | Justificativa | Status |
|-------|-----------|---------------|--------|
| **Login + Autenticação** | P0 | Porta de entrada, segurança, primeira impressão | ⏳ Planejado |
| **PDV (Ponto de Venda)** | P0 | Fluxo crítico de negócio, alta frequência | ⏳ Planejado |
| **Orçamento + Cliente** | P1 | Conversão comercial, relacionamento | ⏳ Planejado |
| **NF-e + Transações** | P2 | Fiscal, obrigatório mas não frequente | ⏳ Planejado |

### 3.2 Fora do Escopo (Release 1)

- BI/Analytics avançado
- Marketplace/E-commerce
- WhatsApp Business
- App Mobile (Flutter tem stack própria: Riverpod, go_router, Dio)

---

## 4. Plano de Migração por Sprint

### Sprint 1: Login + Autenticação (Semana 1-2)

#### Objetivos
- Implementar TanStack Query para estado de autenticação
- Migrar formulário de login para React Hook Form + Zod
- Estabelecer padrões para os demais sprints

#### Entregas

| Item | Descrição | Critério de Aceite |
|------|-----------|-------------------|
| 1.1 | Setup TanStack Query Provider | Configurado com retry, staleTime, cacheTime |
| 1.2 | Hook `useAuth` | Login, logout, refresh token, estado global |
| 1.3 | Schema Zod `loginSchema` | Email válido, senha mínima 8 caracteres |
| 1.4 | Formulário Login | React Hook Form + Zod resolver |
| 1.5 | Proteção de rotas | Guard baseado em estado de autenticação |
| 1.6 | Testes E2E | Playwright: login sucesso, login falha, logout |

#### Código de Referência

```typescript
// packages/contracts/src/auth.ts
import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(8, 'Senha deve ter no mínimo 8 caracteres'),
  organizationId: z.string().uuid().optional(),
});

export type LoginInput = z.infer<typeof loginSchema>;

export const authResponseSchema = z.object({
  accessToken: z.string(),
  refreshToken: z.string(),
  user: z.object({
    id: z.string().uuid(),
    email: z.string().email(),
    name: z.string(),
    roles: z.array(z.string()),
  }),
  expiresIn: z.number(),
});

export type AuthResponse = z.infer<typeof authResponseSchema>;
```

```typescript
// frontend-erp/src/hooks/useAuth.ts
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { loginSchema, authResponseSchema, type LoginInput, type AuthResponse } from '@lub/contracts';
import { api } from '@/services/api';

export function useAuth() {
  const queryClient = useQueryClient();

  const { data: user, isLoading } = useQuery({
    queryKey: ['auth', 'me'],
    queryFn: async () => {
      const response = await api.get('/auth/me');
      return response.data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutos
    retry: false,
  });

  const loginMutation = useMutation({
    mutationFn: async (input: LoginInput) => {
      const validated = loginSchema.parse(input);
      const response = await api.post<AuthResponse>('/auth/login', validated);
      return authResponseSchema.parse(response.data);
    },
    onSuccess: (data) => {
      localStorage.setItem('accessToken', data.accessToken);
      localStorage.setItem('refreshToken', data.refreshToken);
      queryClient.setQueryData(['auth', 'me'], data.user);
    },
  });

  const logoutMutation = useMutation({
    mutationFn: async () => {
      await api.post('/auth/logout');
    },
    onSettled: () => {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      queryClient.clear();
    },
  });

  return {
    user,
    isLoading,
    isAuthenticated: !!user,
    login: loginMutation.mutateAsync,
    logout: logoutMutation.mutateAsync,
    isLoggingIn: loginMutation.isPending,
  };
}
```

```typescript
// frontend-erp/src/pages/Login.tsx
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema, type LoginInput } from '@lub/contracts';
import { useAuth } from '@/hooks/useAuth';

export function LoginPage() {
  const { login, isLoggingIn } = useAuth();
  
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginInput) => {
    await login(data);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Input
        {...register('email')}
        type="email"
        label="Email"
        error={errors.email?.message}
      />
      <Input
        {...register('password')}
        type="password"
        label="Senha"
        error={errors.password?.message}
      />
      <Button type="submit" loading={isLoggingIn}>
        Entrar
      </Button>
    </form>
  );
}
```

---

### Sprint 2: PDV — Ponto de Venda (Semana 3-4)

#### Objetivos
- Implementar TanStack Query para catálogo, carrinho e checkout
- Migrar formulários de busca e checkout para React Hook Form
- Implementar optimistic updates para itens do carrinho

#### Entregas

| Item | Descrição | Critério de Aceite |
|------|-----------|-------------------|
| 2.1 | Query `useProducts` | Busca paginada, filtros, cache por categoria |
| 2.2 | Query `useProductSearch` | Busca full-text, debounce, cache |
| 2.3 | Mutation `useAddToCart` | Optimistic update, rollback em erro |
| 2.4 | Mutation `useUpdateCartItem` | Quantidade, desconto, optimistic |
| 2.5 | Query `useCart` | Carrinho atual, sincronizado |
| 2.6 | Mutation `useCheckout` | Cria venda, invalida queries |
| 2.7 | Formulário Checkout | React Hook Form, múltiplos passos |
| 2.8 | Schema Zod `checkoutSchema` | Cliente, itens, pagamento, entrega |
| 2.9 | Testes E2E | Fluxo completo PDV |

#### Código de Referência

```typescript
// packages/contracts/src/cart.ts
import { z } from 'zod';

export const cartItemSchema = z.object({
  productId: z.string().uuid(),
  quantity: z.number().int().positive(),
  unitPrice: z.number().positive(),
  discount: z.number().min(0).max(1).optional(), // 0-100%
  notes: z.string().optional(),
});

export const cartSchema = z.object({
  customerId: z.string().uuid().optional(),
  items: z.array(cartItemSchema).min(1, 'Carrinho vazio'),
  channel: z.enum(['PDV', 'ONLINE', 'TELEMARKETING']),
  sellerId: z.string().uuid(),
});

export type CartItem = z.infer<typeof cartItemSchema>;
export type Cart = z.infer<typeof cartSchema>;
```

```typescript
// frontend-erp/src/hooks/useCart.ts
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { cartSchema, type Cart, type CartItem } from '@lub/contracts';
import { api } from '@/services/api';

export function useCart() {
  const queryClient = useQueryClient();

  const { data: cart, isLoading } = useQuery({
    queryKey: ['cart', 'current'],
    queryFn: async () => {
      const response = await api.get('/cart/current');
      return response.data;
    },
  });

  const addItemMutation = useMutation({
    mutationFn: async (item: CartItem) => {
      const response = await api.post('/cart/items', item);
      return response.data;
    },
    onMutate: async (newItem) => {
      // Optimistic update
      await queryClient.cancelQueries({ queryKey: ['cart', 'current'] });
      const previousCart = queryClient.getQueryData(['cart', 'current']);
      
      queryClient.setQueryData(['cart', 'current'], (old: Cart) => ({
        ...old,
        items: [...old.items, newItem],
      }));

      return { previousCart };
    },
    onError: (err, newItem, context) => {
      // Rollback
      queryClient.setQueryData(['cart', 'current'], context?.previousCart);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['cart', 'current'] });
    },
  });

  return {
    cart,
    isLoading,
    addItem: addItemMutation.mutateAsync,
    isAdding: addItemMutation.isPending,
  };
}
```

---

### Sprint 3: Orçamento + Cliente (Semana 5-6)

#### Objetivos
- Implementar TanStack Query para orçamentos e clientes
- Migrar formulários de orçamento e cadastro de cliente
- Implementar conversão orçamento → venda

#### Entregas

| Item | Descrição | Critério de Aceite |
|------|-----------|-------------------|
| 3.1 | Query `useQuotes` | Lista orçamentos, filtros, paginação |
| 3.2 | Query `useQuote` | Detalhe orçamento, itens, histórico |
| 3.3 | Mutation `useCreateQuote` | Cria orçamento, valida estoque |
| 3.4 | Mutation `useConvertQuote` | Converte em venda, workflow |
| 3.5 | Query `useCustomers` | Lista clientes, busca, filtros |
| 3.6 | Query `useCustomer` | Detalhe cliente, histórico |
| 3.7 | Mutation `useCreateCustomer` | Cria cliente, valida CPF/CNPJ |
| 3.8 | Formulário Orçamento | React Hook Form, itens dinâmicos |
| 3.9 | Formulário Cliente | React Hook Form, endereços múltiplos |
| 3.10 | Schemas Zod | quoteSchema, customerSchema |
| 3.11 | Testes E2E | Orçamento completo, cadastro cliente |

#### Código de Referência

```typescript
// packages/contracts/src/customer.ts
import { z } from 'zod';

export const addressSchema = z.object({
  type: z.enum(['HOME', 'WORK', 'BILLING', 'SHIPPING']),
  street: z.string().min(1, 'Rua obrigatória'),
  number: z.string().min(1, 'Número obrigatório'),
  complement: z.string().optional(),
  neighborhood: z.string().min(1, 'Bairro obrigatório'),
  city: z.string().min(1, 'Cidade obrigatória'),
  state: z.string().length(2, 'UF inválida'),
  postalCode: z.string().regex(/^\d{5}-\d{3}$/, 'CEP inválido'),
  isPrimary: z.boolean(),
});

export const customerSchema = z.object({
  type: z.enum(['INDIVIDUAL', 'ORGANIZATION']),
  name: z.string().min(1, 'Nome obrigatório'),
  taxId: z.string().regex(/^\d{3}\.\d{3}\.\d{3}-\d{2}$|^\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}$/, 'CPF/CNPJ inválido'),
  email: z.string().email('Email inválido'),
  phone: z.string().min(10, 'Telefone inválido'),
  addresses: z.array(addressSchema).min(1, 'Pelo menos um endereço'),
});

export type CustomerInput = z.infer<typeof customerSchema>;
```

---

### Sprint 4: NF-e + Transações (Semana 7-8)

#### Objetivos
- Implementar TanStack Query para NF-e e transações
- Migrar formulários de emissão fiscal
- Implementar consulta de status e cancelamento

#### Entregas

| Item | Descrição | Critério de Aceite |
|------|-----------|-------------------|
| 4.1 | Query `useInvoices` | Lista NF-e, filtros, status |
| 4.2 | Query `useInvoice` | Detalhe NF-e, XML, PDF |
| 4.3 | Mutation `useEmitInvoice` | Emite NF-e, assíncrono |
| 4.4 | Mutation `useCancelInvoice` | Cancela NF-e, justificativa |
| 4.5 | Query `useTransactions` | Lista transações, filtros |
| 4.6 | Formulário NF-e | React Hook Form, itens, impostos |
| 4.7 | Schema Zod `invoiceSchema` | Emitente, destinatário, itens |
| 4.8 | Polling status NF-e | Refetch automático enquanto processando |
| 4.9 | Testes E2E | Emissão, consulta, cancelamento |

#### Código de Referência

```typescript
// frontend-erp/src/hooks/useInvoice.ts
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/services/api';

export function useInvoice(invoiceId: string) {
  const queryClient = useQueryClient();

  const { data: invoice, isLoading } = useQuery({
    queryKey: ['invoice', invoiceId],
    queryFn: async () => {
      const response = await api.get(`/invoices/${invoiceId}`);
      return response.data;
    },
    // Polling enquanto processando
    refetchInterval: (data) => 
      data?.status === 'PROCESSING' ? 2000 : false,
  });

  const emitMutation = useMutation({
    mutationFn: async (data: EmitInvoiceInput) => {
      const response = await api.post(`/invoices/${invoiceId}/emit`, data);
      return response.data;
    },
    onSuccess: () => {
      // Invalida e refetch para pegar status atualizado
      queryClient.invalidateQueries({ queryKey: ['invoice', invoiceId] });
    },
  });

  return {
    invoice,
    isLoading,
    emit: emitMutation.mutateAsync,
    isEmitting: emitMutation.isPending,
    isProcessing: invoice?.status === 'PROCESSING',
  };
}
```

---

## 5. Padrões Estabelecidos

### 5.1 Estrutura de Arquivos

```text
frontend-erp/src/
├── hooks/
│   ├── useAuth.ts           # Sprint 1
│   ├── useCart.ts           # Sprint 2
│   ├── useQuotes.ts         # Sprint 3
│   ├── useCustomers.ts      # Sprint 3
│   ├── useInvoices.ts       # Sprint 4
│   └── useTransactions.ts   # Sprint 4
├── pages/
│   ├── Login.tsx            # Sprint 1
│   ├── PDV/
│   │   ├── index.tsx        # Sprint 2
│   │   ├── Cart.tsx
│   │   └── Checkout.tsx
│   ├── Quotes/
│   │   ├── index.tsx        # Sprint 3
│   │   ├── New.tsx
│   │   └── [id].tsx
│   ├── Customers/
│   │   ├── index.tsx        # Sprint 3
│   │   ├── New.tsx
│   │   └── [id].tsx
│   └── Invoices/
│       ├── index.tsx        # Sprint 4
│       └── [id].tsx
├── components/
│   ├── forms/
│   │   ├── FormInput.tsx    # Wrapper React Hook Form
│   │   ├── FormSelect.tsx
│   │   ├── FormAddress.tsx  # Sprint 3
│   │   └── FormItems.tsx    # Sprint 2, 3
│   └── ui/                  # shadcn/ui components
├── services/
│   └── api.ts               # Axios instance
└── types/                   # Tipos compartilhados (re-export contracts)
```

### 5.2 Convenções de Query Keys

```typescript
// Padrão: [entidade, identificador, ...filtros]
['auth', 'me']
['products', 'list', { category, page }]
['product', productId]
['cart', 'current']
['quotes', 'list', { status, customerId }]
['quote', quoteId]
['customers', 'list', { search }]
['customer', customerId]
['invoices', 'list', { status, dateRange }]
['invoice', invoiceId]
['transactions', 'list', { type, dateRange }]
```

### 5.3 Configuração TanStack Query

```typescript
// frontend-erp/src/lib/queryClient.ts
import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000,        // 1 minuto
      cacheTime: 5 * 60 * 1000,    // 5 minutos
      retry: 3,
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
      refetchOnWindowFocus: false,
      refetchOnReconnect: true,
    },
    mutations: {
      retry: 1,
    },
  },
});
```

### 5.4 Tratamento de Erros

```typescript
// Padrão de erro para mutations
const mutation = useMutation({
  mutationFn: async (data) => {
    try {
      const response = await api.post('/endpoint', data);
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        // Erro de validação do backend (Zod)
        if (error.response?.status === 400) {
          throw new ValidationError(error.response.data.errors);
        }
        // Erro de permissão
        if (error.response?.status === 403) {
          throw new PermissionError(error.response.data.message);
        }
        // Erro de negócio
        if (error.response?.status === 422) {
          throw new BusinessError(error.response.data.message);
        }
      }
      throw new NetworkError('Erro de conexão');
    }
  },
});
```

---

## 6. Integração com Backend

### 6.1 Schemas Compartilhados

```text
packages/contracts/src/
├── auth.ts          # Sprint 1
├── cart.ts          # Sprint 2
├── products.ts      # Sprint 2
├── quotes.ts        # Sprint 3
├── customers.ts     # Sprint 3
├── invoices.ts      # Sprint 4
├── transactions.ts  # Sprint 4
└── common.ts        # Schemas compartilhados
```

### 6.2 Validação Dupla

| Camada | Tecnologia | Papel |
|--------|-----------|-------|
| Frontend | Zod + React Hook Form | UX, feedback imediato |
| Backend | Zod + class-validator | Segurança, integridade |
| Banco | Constraints + triggers | Última linha de defesa |

### 6.3 Fluxo de Validação

```text
Frontend (React Hook Form + Zod)
    ↓ (valida UX)
API Request
    ↓
Backend (class-validator + Zod)
    ↓ (valida segurança)
Domain Service
    ↓ (valida regras de negócio)
Database
```

---

## 7. Métricas de Sucesso

| Métrica | Baseline | Meta Sprint 4 |
|---------|----------|---------------|
| Tempo de carregamento PDV | 3s | <1s |
| Tempo de resposta mutações | 500ms | <200ms |
| Erros de validação backend | 5% | <1% |
| Cobertura de testes E2E | 0% | 80% fluxos críticos |
| Bundle size (gzipped) | 500KB | <300KB |

---

## 8. Riscos e Mitigações

| Risco | Probabilidade | Impacto | Mitigação |
|-------|---------------|---------|-----------|
| Curva de aprendizado TanStack Query | Média | Médio | Pair programming, documentação interna |
| Conflitos de merge em schemas compartilhados | Alta | Baixo | Code review obrigatório, contratos versionados |
| Performance de optimistic updates | Baixa | Alto | Testes de carga, rollback robusto |
| Complexidade de formulários dinâmicos | Média | Médio | Componentes reutilizáveis, Storybook |

---

## 9. Checklist de Implementação

### Sprint 1: Login + Autenticação
- [ ] Setup TanStack Query Provider
- [ ] Criar `useAuth` hook
- [ ] Criar schema Zod `loginSchema`
- [ ] Migrar página Login
- [ ] Implementar proteção de rotas
- [ ] Testes E2E Playwright
- [ ] Code review e merge

### Sprint 2: PDV
- [ ] Criar queries de produtos
- [ ] Criar mutations de carrinho
- [ ] Implementar optimistic updates
- [ ] Migrar página PDV
- [ ] Criar formulário Checkout
- [ ] Testes E2E Playwright
- [ ] Code review e merge

### Sprint 3: Orçamento + Cliente
- [ ] Criar queries de orçamentos
- [ ] Criar queries de clientes
- [ ] Migrar páginas Orçamento e Cliente
- [ ] Criar formulários complexos
- [ ] Testes E2E Playwright
- [ ] Code review e merge

### Sprint 4: NF-e + Transações
- [ ] Criar queries de NF-e
- [ ] Criar queries de transações
- [ ] Migrar páginas NF-e e Transações
- [ ] Implementar polling de status
- [ ] Testes E2E Playwright
- [ ] Code review e merge

---

## 10. Critérios de Aceite para "Migrado"

Um fluxo é considerado migrado quando:

- [ ] TanStack Query implementado para todas as chamadas API
- [ ] React Hook Form implementado para todos os formulários
- [ ] Zod schemas compartilhados com backend (`packages/contracts`)
- [ ] Testes E2E passando (Playwright)
- [ ] Código legado removido ou depreciado
- [ ] Documentação atualizada (README do módulo)

---

## 11. Referências

| Documento | Relação |
|-----------|---------|
| `ADR/Stack.md` | Stack definida, status das tecnologias (Seções 5, 7.1, 16.1, 17) |
| `ADR/Specs/implementation/release-01-foundation-commercial.md` | Escopo Release 1, módulos obrigatórios |
| `ADR/Specs/engineering/testing-ci-cd.md` | Padrões de teste, quality gates |
| `ADR/Specs/domains/commercial.md` | Fluxos comerciais, PDV |
| `ADR/Specs/platform-services/permission-security.md` | Autenticação, autorização |
| `ADR/Specs/models/resources.md` | Modelos de dados |

---

## 12. Aprovações

| Papel | Nome | Data | Assinatura |
|-------|------|------|------------|
| Arquiteto | | | |
| Tech Lead Frontend | | | |
| Tech Lead Backend | | | |
| Product Owner | | | |
