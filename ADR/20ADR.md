# ADR-020 — Source of Truth, Projections e Read Models

> **Projeto:** Lub System
> **Versão:** 1.0
> **Status:** Aceito
> **Data:** 20/07/2026
> **Autor:** Tria Inova
> **Tipo:** Arquitetura Fundamental
> **Relacionamentos:**
> - ADR-003 — Workflow Engine e Event Bus — Depende de
> - ADR-008 — Modelo Universal de Documentos — Complementa
> - ADR-009 — Modelo Universal de Recursos — Complementa
> - ADR-010 — Modelo Universal de Transações — Complementa
> - ADR-014 — Modelo Universal de Relacionamentos — Complementa
> - ADR-015 — Modelo Universal de Attributes — Complementa
> - ADR-016 — Modelo Universal de Lifecycle — Complementa
> - ADR-017 — Modelo Universal de Identity — Complementa
> - ADR-019B — Business Process Orchestrator — Depende de
> - ADR-019C — Platform Services Architecture — Depende de
> - Architecture Blueprint — Complementa

---

# 1. Objetivo

Este ADR define como a plataforma distingue **fonte da verdade**, **projeções** e **read models**. O objetivo é impedir que os modelos universais da arquitetura sejam usados de forma excessivamente genérica, lenta ou ambígua — fechando a ponte entre a arquitetura conceitual e a implementação operacional.

---

# 2. Motivação

Os ADRs anteriores definiram os modelos universais: **Identity, Resource, Party, Asset, Place, Relationship, Attribute, Document, Transaction, Event, Lifecycle.** Eles criam uma base poderosa — mas, se tudo for consultado diretamente por tabelas universais, a plataforma pode sofrer com: consultas lentas, joins excessivos, telas complexas, lógica duplicada no frontend, indicadores inconsistentes, dificuldade para relatórios, dificuldade para IA interpretar contexto operacional e risco de transformar Attributes e Relationships em um banco genérico demais.

---

# 3. Decisão Arquitetural

A plataforma terá uma separação explícita entre:

```
Source of Truth → Events / Transactions → Projections → Read Models → Applications / Analytics / AI
```

O sistema não dependerá apenas de consultas diretas aos modelos universais. Modelos universais são a base; projeções e read models entregam desempenho, clareza e experiência operacional.

---

# 4. Definições

| Conceito | Definição | Exemplos |
|---|---|---|
| **Source of Truth** | Fonte autoritativa do dado. | Documents (intenção e histórico documental), Transactions (efeitos reais), Events (fatos publicados), Resources (entidades permanentes), Identity (identidade e auditoria), Lifecycle (estado de entidades), Workflow (estado de documentos e processos) |
| **Projection** | Visão derivada da fonte da verdade; pode ser reconstruída; existe para leitura rápida, telas, relatórios, busca e IA. | — |
| **Read Model** | Modelo otimizado para uma necessidade de leitura; não substitui a fonte da verdade. | carrinho do PDV, saldo atual de estoque, extrato financeiro, dashboard de vendas, fila de aprovação, timeline de documento, perfil de cliente, visão de inventário, busca global |

---

# 5. Filosofia

Write Model preserva verdade. Read Model entrega experiência.

```
Write Model (correto, auditável, transacional) → Read Model (rápido, específico, conveniente)
```

Essa separação permite que o ERP seja confiável sem sacrificar usabilidade.

---

# 6. Fonte da Verdade por Tipo de Informação

| Informação | Fonte da Verdade |
|---|---|
| Identidade | Identity |
| Estrutura organizacional | Organizational Engine (Node) |
| Pessoa/organização | Party |
| Produto/serviço/equipamento | Asset |
| Localização | Place |
| Vínculos | Relationship |
| Característica variável | Attribute |
| Intenção de negócio | Document |
| Estado documental | Workflow |
| Estado de entidade | Lifecycle |
| Efeito real | Transaction |
| Notificação de fato | Event |
| Aprovação | Approval Service |
| Comunicação | Communication Service |
| Execução composta | BPO |

---

# 7. Regra Principal

Applications, Analytics e IA devem consumir read models sempre que a necessidade for leitura operacional, visualização, busca ou análise. Elas só devem consultar fontes universais diretamente quando: estiverem em tela administrativa, estiverem auditando histórico completo, estiverem reconstruindo projeção, precisarem de investigação profunda, ou tiverem autorização explícita para leitura técnica.

---

# 8. Transactions como Fatos

Transactions representam efeitos reais. São fonte da verdade para: estoque movimentado, financeiro gerado, comissão criada, imposto apropriado, custo calculado, recebimento baixado, reserva realizada, estorno criado. Transactions não devem ser apagadas — correções devem ocorrer por transações compensatórias.

---

# 9. Resources como Estado Projetado

Resources representam entidades permanentes. Alguns campos exibidos podem ser projeções derivadas de Transactions:

| Entidade | Campos projetados |
|---|---|
| Produto | estoque atual, custo médio, última compra, última venda |
| Cliente | saldo em aberto, limite disponível, ticket médio, última compra |
| Vendedor | comissão acumulada, ranking, meta atingida |

Esses dados são úteis para leitura, mas a origem continua nas Transactions e Events.

---

# 10. Attributes

Attributes devem ser usados para informações configuráveis e variáveis — não como substituto indiscriminado de modelagem.

**Usar Attributes para:** SAE, API, viscosidade, segmento, preferência comercial, informação complementar, configuração específica de organização, campo opcional de domínio.

**Evitar Attributes para:** saldo financeiro, estoque atual, valor de nota, imposto calculado, comissão, baixa, pagamento, dados fiscais críticos, campos consultados massivamente em relatórios centrais — esses itens devem ser Transactions, Documents, Projections ou Read Models.

---

# 11. Relationships

Relationships representam vínculos entre Resources. São excelentes para: cliente atendido por vendedor, produto fornecido por fornecedor, asset armazenado em place, funcionário pertence a departamento, veículo vinculado a cliente, compatibilidade entre produtos.

Entretanto, consultas operacionais frequentes podem exigir projeções — ex.: `Clientes ativos por vendedor` pode possuir um read model otimizado. O Relationship permanece fonte estrutural; o read model entrega velocidade.

---

# 12. Events

Events representam fatos publicados. Alimentam: projeções, notificações, analytics, integrações, IA, auditoria operacional.

Eventos devem ser: idempotentes, rastreáveis, versionados, associados a `organization_id`, associados a `source_id`, e associados a `correlation_id` quando fizerem parte de processo composto.

---

# 13. Projeções

Projeções são derivadas — podem ser reconstruídas a partir de Documents, Transactions e Events. Exemplos: `stock_current_balance`, `customer_commercial_snapshot`, `sales_daily_summary`, `financial_cash_position`, `approval_queue_view`, `document_timeline_view`, `product_search_index`.

Projeções existem para leitura. Não devem ser tratadas como verdade final quando houver divergência.

---

# 14. Read Models por Aplicação

Cada aplicação pode ter read models próprios, derivados de fontes autorizadas:

| Aplicação | Read Models |
|---|---|
| Frontend ERP | painel de vendas, PDV, inventário, analytics, transações, perfil |
| Mobile | tarefas do dia, aprovação rápida, estoque por localização, venda externa |
| Portal Cliente | documentos, boletos, pedidos, chamados |

---

# 15. Analytics

Analytics deve consumir dados derivados de Transactions, Events e Projections. Dashboards não devem depender de lógica escondida no frontend.

Indicadores devem ter: fonte, fórmula, período, escopo organizacional, data de atualização, nível de confiança, origem da projeção. Quando o indicador exigir drill-down, deve apontar para Documents, Transactions ou Events que expliquem o número.

---

# 16. IA

A IA deve consumir contexto estruturado — não deve depender apenas de texto digitado pelo usuário nem acessar tabelas sem contrato.

**Fontes recomendadas:** Read Models (visão operacional), Analytics Service (indicadores), Search Service (localização), BPO (estado de processos), Audit Service (rastreabilidade), Permission Service (escopo), Documents e Transactions (explicação profunda).

A IA deve responder com base em dados rastreáveis.

---

# 17. Busca

Search Service deve trabalhar com índices derivados: índice de Parties, Assets, Documents, Transactions, Places, mensagens, anexos. Busca não deve depender de varrer tabelas universais em tempo real.

---

# 18. Sincronização

Projeções podem ser atualizadas por: eventos, filas, jobs agendados, rebuild manual, rebuild automático, processamento incremental.

Cada projeção deve informar: última atualização, origem, status, falha (se houver), defasagem estimada.

---

# 19. Consistência

A plataforma aceita consistência eventual para leituras operacionais quando isso melhorar desempenho e desacoplamento — ex.: um dashboard pode ter alguns segundos de atraso. PDV, financeiro, fiscal e estoque crítico podem exigir consistência forte ou confirmação transacional.

Cada read model deve declarar seu nível de consistência: `Strong` · `Eventual` · `Scheduled` · `Manual`.

---

# 20. Reconstrução

Todo read model crítico deve ser reconstruível. Se uma projeção corromper, atrasar ou ficar inconsistente, a plataforma deve permitir rebuild a partir das fontes da verdade. Isso exige: eventos versionados, transactions preservadas, documents auditáveis, ids estáveis, timestamps confiáveis, correlation_id em processos compostos.

---

# 21. Exemplo — Estoque

| Camada | Itens |
|---|---|
| Fonte da verdade | Transactions de estoque |
| Projeções | saldo atual por produto/unidade/local, lotes por validade, produtos em ruptura, cobertura de estoque |
| Read Models | tela de estoque, warehouse map, busca de produto no estoque, alertas de validade |

---

# 22. Exemplo — Vendas

| Camada | Itens |
|---|---|
| Fonte da verdade | Documents de venda, Transactions comerciais, Transactions financeiras, Transactions fiscais, Events do processo |
| Projeções | venda atual do PDV, pipeline de vendas, comissão do vendedor, saldo flex, ranking |
| Read Models | PDV, orçamento, perfil do cliente, perfil do vendedor, histórico comercial |

---

# 23. Exemplo — Financeiro

| Camada | Itens |
|---|---|
| Fonte da verdade | Transactions financeiras, Documents de cobrança, baixas, estornos |
| Projeções | contas a pagar, contas a receber, posição de caixa, conciliação, inadimplência |
| Read Models | tabela de transações, drawer de transação, cards de entrada/saída, fila de atenção, relatórios financeiros |

---

# 24. Quando criar projeção

Criar projeção quando: a consulta for frequente; a tela precisar ser rápida; houver muitos joins; houver cálculo agregado; Analytics depender do dado; IA precisar de contexto pronto; busca exigir relevância; mobile precisar de payload pequeno.

---

# 25. Quando não criar projeção

Não criar projeção quando: o dado for raramente consultado; a consulta direta for simples; o custo de manter sincronização for maior que o benefício; a informação ainda estiver instável conceitualmente; o dado não tiver dono claro; a fonte da verdade ainda não estiver definida.

---

# 26. Responsabilidade dos Domínios

Cada domínio deve declarar: suas fontes da verdade, suas transações, seus eventos, suas projeções, seus read models, seus indicadores, suas regras de consistência. Isso evita que telas e relatórios inventem interpretações próprias.

---

# 27. Benefícios

- **Clareza** — cada informação possui origem definida.
- **Desempenho** — telas e relatórios usam modelos otimizados.
- **Auditoria** — números podem ser explicados por documentos, transações e eventos.
- **IA confiável** — a IA trabalha com contexto estruturado e rastreável.
- **Menos acoplamento** — aplicações não precisam conhecer a complexidade interna dos modelos universais.

---

# 28. Consequências

A plataforma passa a exigir disciplina explícita na modelagem de leitura e escrita. Nem todo dado pode ser Attribute. Nem todo vínculo precisa ser consultado diretamente por Relationship. Nem toda tela deve montar seus dados consultando modelos universais brutos. O custo dessa decisão é manter pipelines, eventos e projeções; o benefício é desempenho, clareza, rastreabilidade e capacidade real de escala.

---

# 29. Specs Relacionados

| Spec | Descrição |
|------|-----------|
| `Specs/platform-services/analytics.md` | Analytics e projeções |
| `Specs/platform-services/search.md` | Busca baseada em read models |
| `Specs/platform-services/reporting-print.md` | Relatórios derivados de projeções |
| `Specs/engineering/testing-ci-cd.md` | Testes de projeções e pipelines |

---

# Conclusão

Este ADR estabelece a separação entre fonte da verdade, projeções e read models. Ele impede que a arquitetura universal se torne genérica demais na implementação e cria a base prática para telas rápidas, analytics confiável, IA contextual e auditoria completa.

A partir deste ADR, cada novo domínio ou serviço deve declarar claramente onde está sua verdade, quais projeções produz e quais read models entrega para aplicações, analytics e inteligência artificial.