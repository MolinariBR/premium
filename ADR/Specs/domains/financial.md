# Spec — Domínio Financeiro

Versão: 0.1 · Status: Proposta técnica inicial · Data: 20/07/2026
Base: ADR-002, ADR-007, ADR-010, ADR-019B, ADR-019C, ADR-020, Stack.md, Specs/platform-services/permission-security.md, Specs/platform-services/integration.md

## 1. Objetivo

Domínio Financeiro: responsável pelo dinheiro da empresa.

Cobre: contas a receber, contas a pagar, baixas, PIX, boletos, cartões, depósitos, transferências, espécie, contas bancárias, caixa, conciliação, fluxo de caixa, inadimplência, limites financeiros, crédito, rateios, centro de resultado, tesouraria.

## 2. Limite de responsabilidade

Financeiro cuida do dinheiro — não de imposto, preço, estoque ou emissão fiscal.

| Responsabilidade | Dono |
|---|---|
| Contas, títulos, baixas, caixa, conciliação | **Domínio Financeiro** |
| Preço, desconto, margem, comissão, Flex | Pricing Service |
| Impostos e regras tributárias | Tax Service |
| Documento fiscal e lifecycle fiscal | Fiscal Engine |
| Comunicação com bancos/gateways | Integration Service |
| Processo composto de venda/compra/pagamento | BPO |
| Permissão de baixa/exportação | Permission & Security Service |
| Auditoria financeira | Audit Service |
| Relatórios financeiros | Reporting Service |

## 3. Problema

Financeiro em ERP tradicional costuma se misturar com venda, fiscal e documentos operacionais. Isso gera: baixa manual sem rastreabilidade, conciliação fraca, títulos duplicados, falta de idempotência em pagamento, dificuldade de ver entrada/saída por unidade, tabela financeira grande e desconfortável, campos demais expostos ao usuário errado, exportação sem controle, inadimplência vista tarde, fluxo de caixa sem origem rastreável.

O Domínio Financeiro deve tratar dinheiro como efeito real registrado por Transactions.

## 4. Decisão

Domínio Financeiro sobre o Modelo Universal de Transactions.

**Fluxo:** processo de negócio → BPO solicita efeito financeiro → Financial Engine valida contexto → Permission Guard valida ação sensível → Transaction financeira é criada → eventos financeiros são publicados → Read Models atualizam tela, relatórios, analytics e IA.

Nenhuma movimentação financeira permanente deve acontecer por update solto em tabela de saldo.

## 5. Princípios

1. **Financeiro nunca calcula imposto** — pertence ao Tax Service/Fiscal; Financeiro registra valor, vencimento, recebimento, pagamento, baixa, juros, multa, desconto e conciliação.
2. **Toda baixa é uma Transaction** — baixar, estornar, reabrir ou conciliar gera transaction rastreável.
3. **Idempotência é obrigatória** — operações financeiras externas e webhooks de pagamento devem ser idempotentes.
4. **Conciliação não é detalhe** — precisa de workflow, status, origem, evidências e auditoria.
5. **Tabela financeira não mostra tudo ao mesmo tempo** — campos essenciais na tabela; detalhes completos no drawer.
6. **Financeiro por unidade e consolidado** — usuário pode ver uma unidade, múltiplas unidades permitidas, ou grupo Premium Lub (se tiver permissão).

## 6. Entidades principais

**Do domínio:** `financial_transaction, financial_title, financial_settlement, financial_account, bank_account, cash_account, payment_method, payment_condition, bank_reconciliation, reconciliation_item, cost_center, result_center, financial_nature, cash_flow_projection, credit_limit, collection_case`

**Reutilizadas:**

| Entidade | Origem |
|---|---|
| Cliente/Fornecedor | Resource/Party |
| Empresa/Unidade | Organizational Engine |
| Venda/Compra/NF-e | Document |
| Pagamento/Baixa | Transaction |
| Comprovante/Boleto/Arquivo bancário | File Service |

## 7. Tipos de transação financeira

**Natureza:** `receivable, payable, settlement, reversal, transfer, fee, interest, discount, adjustment, chargeback`

**Tipo de pagamento/movimento** (representa o meio financeiro, não apenas entrada/saída): `boleto, pix, transferencia, deposito, especie, cartao_credito, cartao_debito, cheque, cnab, gateway`

Entrada/saída deve ser derivada de natureza, sinal ou tipo de operação — não é um campo próprio.

## 8. Lifecycle

- **Título financeiro:** `draft → open → pending_approval → scheduled → due → overdue → partially_settled → settled → cancelled → reopened → written_off`
- **Conciliação:** `pending → matched → partially_matched → divergent → ignored → manual_review → reconciled`
- **Baixa:** `requested → validated → settled → failed → reversed`

## 9. Campos de transação

**Na tabela principal** (leitura rápida, evita tabela larga, detalhe completo fica no drawer):
```text
id, vencimento, natureza, tipo, empresa, conta_bancaria, valor, valor_liquido, status, origem, detalhes, acoes
```

**No drawer:**
```text
ID da transacao, Natureza, Numero da nota, Empresa, Conta bancaria, Tipo, Numero unico,
Data de vencimento, Valor da transacao, Valor liquido, Data de entrada, Tipo de operacao,
Centro resultado, Data negociacao, Valor do juros, Valor da multa, Valor do desconto,
Data de baixa, Origem, Historico, Auditoria, Comprovantes, Conciliacao
```

## 10. Cards do topo

**Recomendados:** Entradas, Saídas, Conciliação, Na conta

| Card | Definição |
|---|---|
| Entradas | Total de valores a receber/recebidos no período filtrado |
| Saídas | Total de valores a pagar/pagos no período filtrado |
| Conciliação | Valor ou quantidade pendente/divergente de conciliação |
| Na conta | Saldo financeiro disponível nas contas permitidas |

**Evitar duplicidade** — não criar cards diferentes para a mesma informação com nome diferente (ex.: "Saldo atual", "Na conta" e "Disponível" significando o mesmo). Se significarem a mesma coisa, usar apenas um.

## 11. Processos principais

1. **Gerar contas a receber por venda** — venda fechada → BPO solicita financeiro → Financial Engine cria título a receber → Transaction financeira é registrada → evento `financial.receivable.created` → read models atualizam financeiro e vendas.
2. **Baixar transação** — usuário solicita baixa → Permission valida `finance.transaction.settle` → Financial Engine valida status → Integration valida/consulta pagamento se necessário → Transaction de baixa é criada → título muda para settled/partially_settled → Audit registra → evento `financial.transaction.settled`.
3. **Conciliar banco** — extrato/importação/webhook recebido → Integration normaliza movimento bancário → Financial Engine tenta matching → itens ficam matched/divergent/manual_review → usuário resolve pendências → Audit registra → evento `financial.reconciliation.completed`.
4. **Reabrir baixa** — usuário solicita → Permission valida `finance.transaction.reopen` → Financial Engine valida se pode reabrir → Transaction de reversão é criada → título volta ao estado correto → Audit registra.

## 12. Contratos com Platform Services

- **Permission Service** — ver transações, baixar, reabrir, alterar vencimento, exportar, ver dados bancários, ver consolidado do grupo.
- **Integration Service** — PIX, boletos, cartão, CNAB, extrato, gateway, webhooks de pagamento.
- **File Service** — comprovantes, boletos PDF, CNAB, extratos, retornos, anexos financeiros.
- **Reporting Service** — relatórios financeiros, exportações, fluxo de caixa, conciliação, inadimplência.
- **AI Service** — resumir transações, explicar divergência, busca por linguagem natural, simular fluxo de caixa, priorizar cobrança.

## 13. APIs conceituais

**Transações:**
```http
GET   /financial/transactions
GET   /financial/transactions/{transaction_id}
POST  /financial/transactions
PATCH /financial/transactions/{transaction_id}
POST  /financial/transactions/{transaction_id}/settle
POST  /financial/transactions/{transaction_id}/reopen
POST  /financial/transactions/{transaction_id}/cancel
```

**Conciliação:**
```http
GET  /financial/reconciliations
POST /financial/reconciliations/import
POST /financial/reconciliations/{reconciliation_id}/match
POST /financial/reconciliations/{reconciliation_id}/resolve
```

**Fluxo de caixa:**
```http
GET  /financial/cash-flow
POST /financial/cash-flow/simulate
```

**Contas bancárias:**
```http
GET   /financial/bank-accounts
POST  /financial/bank-accounts
PATCH /financial/bank-accounts/{account_id}
```

## 14. Eventos

**Publicados:** `financial.receivable.created, financial.payable.created, financial.transaction.created/updated/settled/partially_settled/reopened/cancelled, financial.reconciliation.imported/matched/divergent/completed, financial.cash_flow.updated, financial.overdue.detected`

**Consumidos:** `commercial.sale.closed/cancelled, invoice.issued/cancelled, payment.webhook_received, integration.webhook.normalized, pricing.commission.calculated, report.job.completed`

## 15. Permissões

**Recomendadas:** `finance.transaction.view/create/update/settle/reopen/cancel/export/view_sensitive, finance.bank_account.view/manage, finance.reconciliation.view/resolve, finance.cash_flow.view/simulate, finance.credit_limit.view/update`

**Dados sensíveis** (nem todo usuário deve ver): dados bancários completos, valor consolidado do grupo, fluxo de caixa consolidado, limite de crédito, inadimplência completa, comprovantes, payload de banco/gateway.

## 16. Busca e filtro natural

**Exemplos de busca natural:** "despesas de fornecedor acima de 5 mil esse mês", "boletos vencidos da matriz", "pix recebidos hoje", "transações sem conciliação", "entradas de atacado em julho", "saídas por centro de resultado oficina".

**Filtros obrigatórios:** `unidade, data_inicio, data_fim, natureza, tipo, status, empresa, conta_bancaria, origem`

## 17. UI/UX esperada

**Tabela e cards:** visão tabela e visão cards, mesmos filtros em ambas, paginação em ambas, drawer de detalhes, botão de baixa, coluna dedicada de detalhes, filtro por período com início e fim.

**Drawer de fila de atenção** — deve ser drawer, não sidebar fixa; topo mostra valor total pendente e valor total atrasado.

**Leitura de tabela** — acionada por botão de ajuda, não ocupa espaço fixo.

**Responsividade** — colunas essenciais fixas, scroll horizontal quando necessário, ações acessíveis, evitar quebra ruim de valores, priorizar drawer para detalhes extensos.

## 18. IA

**Perguntas esperadas:** "Quais transações vencem esta semana?", "Por que a conciliação está divergente?", "Quanto temos na conta por unidade?", "Quais despesas de fornecedor passaram de 5 mil esse mês?", "Qual cliente está mais crítico para cobrança?", "O que acontece no fluxo de caixa se atrasar esses boletos?"

**Tools candidatas:** `financial_search_transactions, financial_get_transaction_detail, financial_explain_reconciliation, financial_simulate_cash_flow, financial_get_overdue_summary, financial_prioritize_collection`

## 19. Analytics

**Indicadores:** entradas, saídas, saldo em conta, conciliação pendente, atrasados, inadimplência, fluxo de caixa projetado, juros, multa, descontos financeiros, recebimento por canal, prazo médio de recebimento, despesas por centro de resultado.

Devem vir de read models/projections.

## 20. Auditoria

**Auditar:** baixa, reabertura, cancelamento, alteração de vencimento, alteração de valor, exportação, consulta de dados sensíveis, resolução de conciliação, alteração de conta bancária, alteração de limite de crédito.

## 21. Observabilidade

**Métricas:** `financial_transaction_created_count, financial_transaction_settled_count, financial_overdue_amount, financial_reconciliation_pending_count, financial_reconciliation_divergent_count, financial_cash_flow_projection_latency_ms, financial_settlement_latency_ms, financial_export_count`

**Alertas:** conciliação divergente acima do normal, atrasados crescendo, falha de webhook de pagamento, baixa duplicada bloqueada, exportação financeira fora do padrão, conta bancária sem integração.

## 22. Critérios de aceite

- Transações financeiras são tratadas como Transactions; baixa, estorno e reabertura são rastreáveis.
- Tabela financeira exibe apenas colunas essenciais; drawer exibe detalhe completo.
- Entrada/saída não substitui tipo financeiro como boleto, pix, transferência ou espécie.
- Filtro de data tem início e fim; busca natural funciona com filtros estruturados.
- Conciliação tem lifecycle próprio; operações externas passam pelo Integration Service.
- Ações sensíveis são auditadas; read models alimentam analytics financeiro.

## 23. Fora de escopo nesta versão

Contabilidade completa, plano de contas contábil final, CNAB completo por banco específico, gateway de pagamento definitivo, política final de crédito, modelo de cobrança jurídica, DRE completa.

## 24. Próximos passos

1. Criar Spec do Domínio Fiscal.
2. Mapear transações financeiras para ADR-010.
3. Definir contrato OpenAPI financeiro.
4. Definir read models financeiros iniciais.
5. Definir eventos financeiros com schema.
6. Revisar página de Transações para aderência a este Spec.