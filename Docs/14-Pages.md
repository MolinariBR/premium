# 14 — Pages (Web)

> **Fonte oficial:** `Frontend-erp/src/App.tsx`, `Frontend-erp/src/pages/`, `Frontend-erp/src/analytics/pages/`
> **Status:** Referência do estado atual do Frontend-erp
> **Data:** 25/07/2026

---

> **Natureza deste documento:** Este documento registra o estado atual do Frontend-erp
> como referência para implementação. A paleta de cores, UI/UX e padrões aqui descritos
> refletem o que já existe em código. Mudanças são permitidas quando justificadas
> por requisito de negócio, ADR ou Spec — mas não devem ser feitas por preferência
> estética isolada da LLM ou desenvolvedor. Ver `13-Tokens.json` para os design tokens.

---

## 1. Design System

### 1.1 Tema

- **Tema:** Dark (preto-azulado profundo `#0a0a0f`)
- **Framework:** shadcn/ui + Tailwind CSS
- **Style:** default, baseColor neutral, cssVariables true
- **Icon library:** Lucide
- **Tokens:** Ver `13-Tokens.json` para a lista completa de cores HSL, efeitos, scrollbar e layout

### 1.2 Layout

```
SidebarProvider (h-svh overflow-hidden)
├── Sidebar (floating, collapsible="icon")
└── SidebarInset
    ├── header (TopBar, shrink-0, padding responsivo)
    └── content (overflow-y-auto, padding responsivo)
```

- **Sidebar:** floating, collapsible, com seções (Gestão, Operação, Pessoas, Sistema)
- **TopBar:** header fixo, shrink-0
- **Content:** scrollável, padding `px-3 sm:px-5 lg:px-6 pb-8`
- **Efeitos de fundo:** glow primary/20 (canto superior esquerdo) + glow violet-600/15 (canto direito)

### 1.3 Padrões de UI

| Padrão | Descrição | Onde usado |
|---|---|---|
| Grid responsivo | 2→3→4→5 colunas | Home, Departments |
| MetricCard | KPIs com ícone e cor | Home |
| UnitCard / DepartmentCard | Cards de entidade | Home, Departments |
| Drawer (Sheet) | Detalhes laterais | Nfe, Estoque, Logística |
| Tabela com filtros | Listas operacionais | Nfe, Transacoes, VendasLista |
| Kanban | Colunas de status | Logística |
| Fila de atenção | Alertas e pendências | Nfe, Suporte |
| Tabs | Abas de contexto | UnitDetail, DepartmentDetail |
| Chat | Mensagens + sidebar | Chat |
| Analytics Grid | react-grid-layout com widgets | Analytics Engine |

### 1.4 Componentes UI (shadcn/ui)

`avatar`, `badge`, `button`, `card`, `chart`, `dropdown-menu`, `input`, `message-scroller`, `message`, `navigation-menu`, `popover`, `progress`, `scroll-area`, `select`, `separator`, `sheet`, `sidebar`, `skeleton`, `tabs`, `textarea`, `tooltip`

### 1.5 Componentes Customizados

| Componente | Propósito |
|---|---|
| `Layout` | Wrapper de página (Sidebar + TopBar + content) |
| `Sidebar` | Navegação lateral com seções |
| `TopBar` | Barra superior |
| `MetricCard` | Card de KPI com ícone e cor |
| `UnitCard` | Card de unidade empresarial |
| `DepartmentCard` | Card de departamento |
| `InfoField` | Campo de informação (label + valor) |
| `XmlViewer` | Visualizador de XML com syntax highlight |
| `GlobalSearch` | Busca global |
| `ChatInput` | Input de chat |
| `ChatMessages` | Lista de mensagens |
| `ChatSidebar` | Sidebar de conversas |
| `ConversationItem` | Item de conversa na sidebar |
| `MarkupExplanation` | Explicação de markup (pricing) |
| `MetricSparkline` | Sparkline de métrica (pricing) |
| `PricingSectionTitle` | Título de seção de pricing |
| `PricingStatusBadge` | Badge de status de pricing |
| `PricingToggle` | Toggle de pricing |

---

## 2. Páginas Implementadas

### 2.1 Autenticação e Dashboard

| Página | Rota | Arquivo | Propósito | Componentes | Spec/ADR |
|---|---|---|---|---|---|
| Login | `/`, `/login` | `Login.tsx` | Autenticação | — | ADR-006 (ERP Core) |
| Home | `/unidades` | `Home.tsx` | Dashboard de unidades com KPIs | Layout, MetricCard, UnitCard | — |
| UnitDetail | `/unidades/:id` | `UnitDetail.tsx` | Detalhe de unidade | Layout, InfoField, Tabs | ADR-005 (Organization) |

### 2.2 Gestão

| Página | Rota | Arquivo | Propósito | Componentes | Spec/ADR |
|---|---|---|---|---|---|
| Departments | `/departamentos` | `Departments.tsx` | Lista de departamentos | Layout, DepartmentCard | ADR-005 |
| DepartmentDetail | `/departamentos/:id` | `DepartmentDetail.tsx` | Detalhe de departamento | Layout, Tabs | ADR-005 |
| Analytics Engine | `/analytics-engine` | `analytics/pages/AnalyticsDashboardPage.tsx` | Dashboard analítico com widgets | AnalyticsGridLayout, WidgetBuilderDrawer, CopilotPanel | Specs/domains/analytics-bi.md |
| Metric Analysis | `/analytics-engine/metric/:id` | `analytics/pages/MetricAnalysisPage.tsx` | Análise de métrica individual | — | Specs/domains/analytics-bi.md |

### 2.3 Operação — Vendas

| Página | Rota | Arquivo | Propósito | Componentes | Spec/ADR |
|---|---|---|---|---|---|
| Vendas | `/vendas` | `Vendas.tsx` | Hub de vendas | Layout | Specs/domains/commercial.md |
| VendasBalcao | `/vendas/balcao` | `VendasBalcao.tsx` | PDV balcão | Layout | Specs/domains/commercial.md |
| VendasCanal | `/vendas/:canal` | `VendasCanal.tsx` | Venda por canal | Layout | Specs/domains/commercial.md |
| VendasCotacoes | `/vendas/cotacoes` | `VendasCotacoes.tsx` | Orçamentos/cotações | Layout | Specs/domains/commercial.md |
| VendasLista | `/vendas/:canal/lista` | `VendasLista.tsx` | Lista de vendas por canal | Layout | Specs/domains/commercial.md |

### 2.4 Operação — Fiscal e Financeiro

| Página | Rota | Arquivo | Propósito | Componentes | Spec/ADR |
|---|---|---|---|---|---|
| Nfe | `/nfe` | `Nfe.tsx` | Lista de NF-e com fila de atenção | Layout, XmlViewer | Specs/domains/fiscal.md |
| NfeDetail | (drawer) | `NfeDetail.tsx` | Detalhe de NF-e | XmlViewer | Specs/domains/fiscal.md |
| Transacoes | `/transacoes` | `Transacoes.tsx` | Transações financeiras | Layout | Specs/domains/financial.md |
| Precificacao | `/precificacao` | `Precificacao.tsx` | Precificação e políticas | Layout, PricingSectionTitle, PricingStatusBadge, PricingToggle, MarkupExplanation, MetricSparkline | Specs/platform-services/pricing.md |

### 2.5 Operação — Estoque e Logística

| Página | Rota | Arquivo | Propósito | Componentes | Spec/ADR |
|---|---|---|---|---|---|
| ProdutosServicos | `/produtos-servicos` | `ProdutosServicos.tsx` | Catálogo de produtos e serviços | Layout | Specs/domains/product-catalog.md |
| Inventario | `/inventario` | `Inventario.tsx` | Inventário físico | Layout | Specs/domains/inventory.md |
| Estoque | `/estoque` | `Estoque.tsx` | Estoque e disponibilidade | Layout | Specs/domains/inventory.md |
| Logistica | `/logistica` | `Logistica.tsx` | Logística com Kanban | Layout | Specs/domains/logistics.md |

### 2.6 Pessoas

| Página | Rota | Arquivo | Propósito | Componentes | Spec/ADR |
|---|---|---|---|---|---|
| Usuarios | `/usuarios` | `Usuarios.tsx` | Gestão de usuários | Layout | Specs/platform-services/permission-security.md |
| PessoasMais | `/pessoas-mais` | `PessoasMais.tsx` | Pessoas+ (CRM/HR) | Layout | Specs/domains/crm.md, Specs/domains/people-hr.md |
| Perfil | `/perfil` | `Perfil.tsx` | Perfil do usuário | Layout | ADR-017 (Identity) |

### 2.7 Sistema

| Página | Rota | Arquivo | Propósito | Componentes | Spec/ADR |
|---|---|---|---|---|---|
| Notificacoes | `/notificacoes` | `Notificacoes.tsx` | Notificações internas | Layout | Specs/platform-services/notification.md |
| Suporte | `/suporte` | `Suporte.tsx` | Tickets e atendimento | Layout | Specs/domains/support.md |
| CadastrosAuxiliares | `/cadastros-auxiliares` | `CadastrosAuxiliares.tsx` | Cadastros auxiliares | Layout | — |
| Chat | `/chat`, `/chat/:id` | `Chat.tsx` | Chat interno | Layout, ChatSidebar, ChatMessages, ChatInput, ConversationItem | — |
| LubAI | `/lub-ai` | `LubAI.tsx` | Copiloto Lub AI | Layout | Specs/platform-services/ai-service.md |

---

## 3. Páginas Referenciadas na Sidebar mas Não Implementadas

| Página | Rota na Sidebar | Status | Observação |
|---|---|---|---|
| Relatórios | `/relatorios` | ❌ Não implementada | Referenciada na sidebar mas sem rota no App.tsx |
| Configurações | `/configuracoes` | ❌ Não implementada | Referenciada na sidebar mas sem rota no App.tsx |

---

## 4. Páginas Futuras (não implementadas, previstas em Specs)

| Página | Spec | Prioridade | Observação |
|---|---|---|---|
| Oficina / OS | `Specs/domains/workshop.md` | Release 1+ | Ordem de serviço, diagnóstico, checklist |
| Frota | `Specs/domains/vehicle-fleet.md` | ⏳ Adiado | Decisão Premium Lub — ver 01-Project.md §3.3 |
| Compras | `Specs/domains/purchasing.md` | Release 1+ | Requisição, cotação, pedido de compra |
| Marketing | `Specs/domains/marketing.md` | Release 2+ | Campanhas, audiências, atribuição |
| Organization | `Specs/domains/organization.md` | Release 1+ | Grupo, empresas, unidades, hierarquia |

---

## 5. Quando Mudar a UI

### Permitido mudar quando:

1. **Um ADR ou Spec exigir** — ex.: Specs/domains/fiscal.md define que a página fiscal deve ter fila de atenção e drawer
2. **Um requisito de negócio justificar** — ex.: novo canal de venda exige nova página
3. **Uma correção de UX for necessária** — ex.: usabilidade, acessibilidade, consistência
4. **Uma migração de stack for registrada** — ex.: `frontend-migration-tanstack-rhf-zod.md`

### Não permitido mudar quando:

1. **Por preferência estética isolada** — a LLM ou desenvolvedor não deve alterar paleta, espaçamento ou layout sem justificativa
2. **Introduzir nova stack de UI** sem justificativa registrada — ex.: trocar shadcn/ui por outra biblioteca
3. **Duplicar tokens em componentes individuais** — usar sempre os tokens de `13-Tokens.json`

### Como registrar uma mudança:

1. Identificar o ADR ou Spec que justifica a mudança
2. Atualizar `13-Tokens.json` se a paleta mudar
3. Atualizar `14-Pages.md` se uma página for adicionada, removida ou alterada significativamente
4. Registrar a justificativa no PR/commit

---

## 6. Padrões por Tipo de Página

### Dashboard (Home)
- MetricCards no topo (grid 2→4 colunas)
- Botão de ação centralizado
- Grid de cards de entidade (2→5 colunas)

### Lista Operacional (Nfe, Transacoes, VendasLista)
- Tabela com colunas relevantes
- Filtros compactos
- Fila de atenção (quando aplicável)
- Drawer para detalhes

### Detalhe (UnitDetail, DepartmentDetail)
- Tabs para organizar informações
- InfoField para campos
- Histórico/timeline

### Kanban (Logística)
- Colunas por status
- Cards compactos
- Filtros por unidade/responsável

### Chat (Chat)
- Sidebar de conversas
- Área de mensagens
- Input na base

### Analytics (Analytics Engine)
- Grid layout com widgets
- Widget builder drawer
- Copilot panel
- Métricas com ECharts