# Especificação Técnica/Funcional — Página de Analytics (Decision Intelligence ERP)
**Projeto:** Premium Lub ERP
**Escopo deste documento:** Conceito de negócio (módulos de inteligência) + Arquitetura de IA + Especificação de UI/UX da página de Analytics para implementação/refatoração via Codex.
**Stack alvo:** React (Next.js ou equivalente).
**Status:** Especificação para implementação direta.

---

## Índice

1. [Visão geral do conceito](#1-visão-geral-do-conceito)
2. [Módulos de Inteligência (domínio de negócio)](#2-módulos-de-inteligência-domínio-de-negócio)
3. [Arquitetura de IA — 5 camadas](#3-arquitetura-de-ia--5-camadas)
4. [Especificação de UI/UX — Página de Analytics](#4-especificação-de-uiux--página-de-analytics)
5. [Componentes técnicos e contratos de dados](#5-componentes-técnicos-e-contratos-de-dados)
6. [Critérios de aceite](#6-critérios-de-aceite)
7. [Fora de escopo / decisões futuras](#7-fora-de-escopo--decisões-futuras)

---

## 1. Visão geral do conceito

O ERP da Premium Lub não deve ser tratado como um sistema puramente **operacional** (registra o que aconteceu). O objetivo é evoluir para um **Decision Intelligence ERP**, que responde quatro níveis de pergunta:

| Nível       | Pergunta                        |
|-------------|----------------------------------|
| Operacional | O que aconteceu?                |
| Analítico   | Por que aconteceu?              |
| Preditivo   | O que provavelmente acontecerá? |
| Prescritivo | O que devemos fazer?            |

Cada card/componente analítico da UI deve, na medida do possível, expor esses quatro níveis — não apenas um gráfico estático. Exemplo de padrão de card completo:

- **O que aconteceu?** → "As vendas da Loja 3 caíram 12% nesta semana."
- **Por que aconteceu?** → "Houve ruptura de estoque em 3 dos 5 produtos mais vendidos."
- **O que vai acontecer?** → "Mantido o ritmo atual, a meta mensal não será atingida."
- **O que fazer?** → "Transferir 85 unidades da Loja 1 para a Loja 3 e antecipar reposição."

Este documento cobre **o quê** deve ser exibido (módulos, seção 2), **como a IA deve ser arquitetada** por trás disso (seção 3), e **como a interface deve se comportar** (seção 4 — esta é a parte que o Codex deve priorizar para a refatoração imediata da página de Analytics).

---

## 2. Módulos de Inteligência (domínio de negócio)

Estes módulos representam o catálogo de "cards/widgets" possíveis que podem ser adicionados ao dashboard customizável (ver seção 4.3). Servem como referência de domínio, não como lista fechada.

1. **Inteligência Comercial** — ranking de faturamento/lucro por loja, ticket médio, meta atingida, conversão orçamento→venda, cancelamentos, receita por m² e por funcionário.
2. **Inteligência de Estoque** — giro, cobertura, produtos parados/vencendo, curva ABC/XYZ, previsão de ruptura ("produto acaba em X dias"), lead time.
3. **Inteligência de Produtos** — sazonalidade, margem, devolução, comportamento por região.
4. **Inteligência de Serviços** (oficina) — serviços mais vendidos, tempo médio de execução, produtividade por mecânico, retrabalho.
5. **Inteligência do Cliente** — modelo **RFM** (Recência, Frequência, Valor Monetário), LTV, segmentação (VIP, em risco, perdido, fiel).
6. **Inteligência de Frota do Cliente** — histórico de troca de óleo por veículo, **manutenção preditiva** (previsão de próxima troca por km/dias).
7. **Inteligência Financeira** — fluxo de caixa, EBITDA, margem por produto/vendedor/filial, inadimplência.
8. **Inteligência de Compras** — score de fornecedor (prazo, qualidade, atraso, custo — não só preço).
9. **Inteligência de Funcionários** — produtividade, absenteísmo, metas.
10. **Inteligência Logística** — atrasos, rotas, custo por entrega.
11. **Inteligência Geográfica** — mapas de calor de vendas/clientes por região.
12. **Inteligência de Marketing** — CAC, ROI, ROAS, origem de clientes.
13. **Inteligência Preditiva** — previsões cross-módulo (ruptura, recompra, meta, atraso de fornecedor, churn).
14. **Inteligência Prescritiva** — recomendação de ação, não só previsão (ex: "comprar 430 unidades").
15. **Inteligência Regulatória e Tributária** — radar de mudanças legais/fiscais (Receita Federal, CONFAZ, SEFAZ, ANP, Diários Oficiais, STF/STJ), motor de impacto sobre produtos/CFOP/NCM da empresa, calendário legal, compliance score, inteligência econômica (câmbio, SELIC, inflação).
16. **Inteligência Estratégica** — camada superior que cruza todos os módulos anteriores para responder perguntas de diretoria (expansão, capital de giro, rentabilidade projetada).

> Cada um destes módulos é candidato a se tornar **um ou mais cards** no catálogo de widgets do dashboard (seção 4.3).

---

## 3. Arquitetura de IA — 5 camadas

Princípio central: **a LLM não é o núcleo do sistema.** Ela é a camada de interpretação/comunicação final. Toda lógica crítica (cálculo fiscal, impacto regulatório, previsão determinística) deve rodar em regras e modelos estruturados — auditáveis e reprodutíveis, sem depender de LLM para funcionar.

| Camada | Função | Usa LLM? |
|--------|--------|----------|
| 1. Coleta | Monitora fontes oficiais (Receita Federal, CONFAZ, SEFAZ, ANP, Diários Oficiais, BC, STF/STJ) | Não |
| 2. Classificação | Identifica tipo de mudança, órgão, vigência, área/produto afetado | Pouca/nenhuma (NLP tradicional) |
| 3. Motor de Impacto | Cruza a mudança com dados reais da empresa (produtos, CFOP, CST, NCM, estados, clientes, fornecedores) e calcula o impacto concreto | Não — 100% regras |
| 4. LLM (comunicação) | Transforma o output estruturado das camadas 1-3 em linguagem natural explicativa | Sim |
| 5. Agente | Age sobre o que foi identificado: abre tarefas, cria checklists, notifica setores, agenda prazos | Sim (orquestração) |

**Regra crítica de design:** se a LLM ficar indisponível, o ERP deve continuar funcionando — identificando mudanças, calculando impactos e gerando alertas. A LLM é conveniência de comunicação, não dependência funcional.

Usos corretos de LLM: resumir documentos regulatórios longos, comparar versões de leis, traduzir linguagem jurídica, gerar planos de ação, responder perguntas contextuais sobre os dados do ERP (isso é exatamente o papel do **chat lateral**, seção 4.4).

Usos proibidos de LLM: calcular impostos, validar XML de NF-e, gerar SPED, decidir CFOP, calcular ICMS/IBS/CBS, validar CST/NCM. Essas tarefas exigem motores fiscais determinísticos.

---

## 4. Especificação de UI/UX — Página de Analytics

Esta é a seção que o Codex deve implementar. Cobre três frentes: (4.1) modos de visualização, (4.2) layout geral, (4.3) grid customizável de cards, (4.4) chat lateral de IA.

### 4.1 Modos de visualização (3 estados, controlados por botões no topbar)

A página deve ter um seletor de modo com **três botões mutuamente exclusivos**, sempre visíveis no topbar da página de Analytics:

| Modo | Ícone sugerido | Sidebar | Topbar | Conteúdo dos cards |
|------|-----------------|---------|--------|---------------------|
| **Padrão** | layout/grid | Visível | Visível | Visível |
| **Minimizar** | layout-collapse | Visível (colapsada para modo ícone, se já suportado pelo design system) | Visível | Visível |
| **Maximizar** | expand/fullscreen | Oculta | Oculta | Ocupa 100% da viewport |

**Comportamento:**
- O estado do modo deve persistir por sessão do usuário (ex: `localStorage` ou preferência de usuário no backend — a decidir pela equipe, ver seção 7).
- Transição entre modos deve ser animada (transição de layout suave, não troca abrupta), sugestão: 200-250ms ease-in-out.
- No modo **Maximizar**, deve existir um botão flutuante ou atalho de teclado (ex: `Esc`) para retornar ao modo anterior — o usuário não pode ficar "preso" sem sidebar/topbar.
- O modo **Minimizar** é o meio-termo: reduz ruído visual da navegação lateral (ex: sidebar em modo ícone, sem labels) mas mantém acesso rápido à navegação e ao topbar (notificações, perfil, etc).
- Estes 3 modos são **independentes** do chat lateral de IA (seção 4.4) — ex: é possível estar em modo Maximizar com o chat lateral aberto.

### 4.2 Layout geral da página

```
┌─────────────────────────────────────────────────────────────┐
│ Topbar (modo padrão/minimizado)                              │
├────────┬──────────────────────────────────────┬──────────────┤
│        │                                      │              │
│Sidebar │   Grid customizável de cards          │  Chat IA     │
│  (nav) │   (seção 4.3)                         │  lateral     │
│        │                                      │  (seção 4.4) │
│        │                                      │              │
└────────┴──────────────────────────────────────┴──────────────┘
```

- Sidebar: navegação principal existente do ERP (lado esquerdo) — não alterada por esta spec, exceto pelo comportamento de colapso no modo Minimizar.
- Grid de cards: área central, ocupa o espaço remanescente entre sidebar e chat.
- Chat lateral: lado **direito**, oposto à sidebar. Especificado em detalhe na seção 4.4.
- No modo Maximizar, sidebar e topbar somem; o chat lateral pode continuar visível se o usuário optou por deixá-lo aberto (estado independente).

### 4.3 Grid customizável de cards

**Permissão de acesso:** esta funcionalidade é restrita a perfis com cargo elevado — **gerente, diretor e afins**. Usuários sem essa permissão veem um layout fixo/padrão (definido por template de cargo) e não têm acesso aos controles de edição de layout.

**Controle de acesso (RBAC):**
- Deve existir uma flag de permissão explícita (ex: `can_customize_dashboard`) associada a papéis/cargos, não hardcoded por nome de usuário.
- Usuários sem a permissão: grid renderiza normalmente, mas sem handles de drag, sem botão "Editar layout", sem redimensionamento.

**Capacidades de customização (para quem tem permissão):**
1. **Reordenar** cards — drag and drop dentro do grid.
2. **Redimensionar** cards — o usuário pode alterar a largura/altura de um card (ex: de 1 coluna para 2, de altura padrão para altura dupla), respeitando um sistema de grid (sugestão: 12 colunas, unidades discretas de altura, similar a `react-grid-layout`).

**Fora do escopo desta fase (mas mencionar para "esconder/adicionar cards de uma biblioteca"):** não faz parte do requisito atual — usuário reorganiza e redimensiona os cards já existentes na tela, não adiciona/remove de um catálogo. Se isso mudar no futuro, ver seção 7.

**Persistência:**
- O layout customizado deve ser salvo **por usuário individual** (não por cargo) — ou seja, dois gerentes podem ter arranjos diferentes.
- Deve haver um botão/ação de "Restaurar layout padrão" para reverter à disposição original.
- Estado de edição deve ter um modo explícito: ex. botão "Editar layout" que ativa os handles de drag/resize, e "Concluir edição" que salva e desativa os handles — evitar que arraste acidental aconteça durante uso normal (fora do modo de edição).

**Feedback visual durante edição:**
- Placeholder visual mostrando onde o card será posicionado ao arrastar.
- Indicação clara de qual card está sendo movido/redimensionado (ex: sombra, borda destacada).

### 4.4 Chat lateral de IA

**Princípio de design (decisão explícita do usuário):** a IA **não deve ter um campo de input dentro de cada card individual**. Toda a interação conversacional acontece em **um único chat lateral**, permitindo que o usuário converse com a IA enquanto continua vendo e analisando os dados na tela — não uma sobreposição modal que bloqueia a visão dos dados.

**Posicionamento e estrutura:**
- Localizado no lado **direito** da tela — lado oposto à sidebar de navegação (que fica à esquerda).
- Implementado como **split pane** (painel dividido, redimensionável): o usuário pode arrastar a borda entre a área de conteúdo (grid de cards) e o chat para ajustar a largura de cada um.
- Deve ter um **botão de recolher/colapsar** que oculta o painel do chat, expandindo a área do grid de cards para ocupar o espaço liberado. Um botão/ícone permanece visível (ex: fixado na borda direita da tela) para reabrir o chat.
- Largura mínima e máxima do painel devem ser definidas para evitar estados quebrados (ex: mínimo ~320px quando expandido, máximo ~50% da viewport).

**Acesso a dados (contexto da IA):**
- O chat tem **acesso livre a todos os módulos do ERP** — não está restrito ao card ou tela que o usuário está vendo no momento. Isso permite perguntas cross-módulo (ex: "compare o desempenho da Loja 3 com o estoque de óleo X").
- Ainda assim, é uma boa prática de UX que a IA **saiba em qual tela/contexto o usuário está** no momento (para respostas mais relevantes por padrão), mesmo tendo acesso ao todo — isso é um enriquecimento de contexto, não uma restrição de acesso.

**Comportamento esperado do chat:**
- Histórico de conversa persiste durante a sessão (e idealmente entre sessões, ver seção 7).
- Deve suportar respostas que referenciam dados ao vivo do ERP (integração com a camada de dados/backend — não apenas texto genérico).
- Segue a arquitetura de 5 camadas da seção 3: o chat é a **Camada 4/5** (comunicação e ação), não deve ele mesmo calcular métricas fiscais/financeiras críticas — essas vêm prontas das camadas 1-3 e o chat apenas explica/orquestra.
- Estado aberto/fechado e largura do painel devem persistir por usuário (mesma lógica de persistência do modo de visualização, seção 4.1).

**Independência dos outros controles:**
- O chat lateral funciona nos três modos de visualização (Padrão, Minimizar, Maximizar) — é um painel independente que pode estar aberto ou fechado em qualquer um dos três.

---

## 5. Componentes técnicos e contratos de dados

> Esta seção é um ponto de partida para o Codex — ajustar nomes conforme convenções do projeto existente.

### 5.1 Estado global sugerido

```typescript
type ViewMode = 'default' | 'minimized' | 'maximized';

interface AnalyticsLayoutState {
  viewMode: ViewMode;
  chatPanel: {
    isOpen: boolean;
    widthPx: number; // respeitar min/max definidos em 4.4
  };
  dashboardLayout: {
    canEdit: boolean; // derivado da permissão de cargo (RBAC)
    isEditing: boolean; // modo de edição ativo/inativo
    cards: CardLayoutItem[];
  };
}

interface CardLayoutItem {
  cardId: string;
  x: number; // posição na grid (coluna)
  y: number; // posição na grid (linha)
  w: number; // largura em unidades de grid
  h: number; // altura em unidades de grid
}
```

### 5.2 Permissão de customização

```typescript
// Exemplo de verificação — adaptar ao sistema de auth/RBAC existente
const canCustomizeDashboard = (user: User): boolean =>
  ['gerente', 'diretor'].includes(user.role) || user.permissions.includes('can_customize_dashboard');
```

### 5.3 Persistência

- Layout de dashboard: por `userId`, não por `role`.
- Preferências de UI (viewMode, chat aberto/fechado, largura do chat): por `userId`.
- Sugestão de endpoint: `GET/PUT /api/users/{userId}/analytics-preferences`.

---

## 6. Critérios de aceite

- [ ] Os três modos de visualização (Padrão, Minimizar, Maximizar) existem como botões no topbar e alteram visibilidade de sidebar/topbar conforme tabela da seção 4.1.
- [ ] Transição entre modos é animada, sem "pulo" abrupto de layout.
- [ ] Existe forma de saída do modo Maximizar sem depender de re-clicar em um botão que desapareceu (atalho de teclado ou botão flutuante).
- [ ] Grid de cards suporta reordenação via drag-and-drop.
- [ ] Grid de cards suporta redimensionamento de largura/altura.
- [ ] Edição de layout (drag/resize) só está disponível para usuários com permissão de cargo elevado (gerente/diretor); demais usuários veem grid fixo.
- [ ] Existe modo de edição explícito (entrar/sair) para evitar arrasto acidental.
- [ ] Existe botão "Restaurar layout padrão".
- [ ] Layout customizado persiste por usuário individual após reload/nova sessão.
- [ ] Chat de IA é um painel único lateral (split pane), não inputs dentro de cada card.
- [ ] Chat lateral está posicionado à direita, lado oposto à sidebar.
- [ ] Chat lateral é redimensionável (arrastar borda) dentro de limites min/max definidos.
- [ ] Chat lateral tem botão de colapsar/recolher, com forma de reabrir.
- [ ] Chat tem acesso de dados a todos os módulos do ERP (não restrito ao card/tela atual).
- [ ] Chat lateral funciona de forma independente nos 3 modos de visualização.

---

## 7. Fora de escopo / decisões futuras

Itens mencionados na conversa original mas que não fazem parte da implementação imediata desta spec — registrados para não se perderem:

- Biblioteca de cards para adicionar/remover widgets dinamicamente (hoje: só reordenar/redimensionar os existentes).
- Templates de dashboard por cargo como ponto de partida (hoje: customização é individual; não foi definido se haverá um "template inicial" por cargo antes da customização pessoal — avaliar com produto).
- Persistência de preferências entre dispositivos vs. apenas `localStorage` local — decisão de backend vs. client-side storage precisa ser tomada pela equipe técnica.
- Implementação completa da Camada 1-3 da arquitetura de IA (coleta regulatória, motor de impacto) — este documento especifica a UI/UX que vai *consumir* essas camadas, não a construção delas.
- Módulos de inteligência (seção 2) como catálogo fechado de cards a construir — priorização e ordem de implementação de cada módulo não foi definida aqui.