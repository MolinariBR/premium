# Spec — Dominio Financeiro

Versao: 0.1  
Status: Proposta tecnica inicial  
Data: 20/07/2026  
Base arquitetural: ADR-002, ADR-007, ADR-010, ADR-019B, ADR-019C, ADR-020, Stack.md, Specs/platform-services/permission-security.md, Specs/platform-services/integration.md

## 1. Objetivo

Definir o Dominio Financeiro do Premium Lub ERP.

O Dominio Financeiro e responsavel pelo dinheiro da empresa.

Ele cobre:

- Contas a receber.
- Contas a pagar.
- Baixas.
- PIX.
- Boletos.
- Cartoes.
- Depositos.
- Transferencias.
- Especie.
- Contas bancarias.
- Caixa.
- Conciliacao.
- Fluxo de caixa.
- Inadimplencia.
- Limites financeiros.
- Credito.
- Rateios.
- Centro de resultado.
- Tesouraria.

## 2. Limite de responsabilidade

O Financeiro cuida do dinheiro.

Ele nao cuida de imposto, preco, estoque ou emissao fiscal.

| Responsabilidade | Dono |
|---|---|
| Contas, titulos, baixas, caixa e conciliacao | Dominio Financeiro |
| Preco, desconto, margem, comissao e Flex | Pricing Service |
| Impostos e regras tributarias | Tax Service |
| Documento fiscal e lifecycle fiscal | Fiscal Engine |
| Comunicacao com bancos/gateways | Integration Service |
| Processo composto de venda/compra/pagamento | BPO |
| Permissao de baixa/exportacao | Permission & Security Service |
| Auditoria financeira | Audit Service |
| Relatorios financeiros | Reporting Service |

## 3. Problema

Financeiro em ERP tradicional costuma ser misturado com venda, fiscal e documentos operacionais.

Isso gera:

- Baixa manual sem rastreabilidade.
- Conciliação fraca.
- Títulos duplicados.
- Falta de idempotência em pagamento.
- Dificuldade para ver entrada e saída por unidade.
- Tabela financeira grande e desconfortável.
- Campos demais expostos ao usuário errado.
- Exportação financeira sem controle.
- Inadimplência vista tarde.
- Fluxo de caixa sem origem rastreável.

O Dominio Financeiro deve tratar dinheiro como efeito real registrado por Transactions.

## 4. Decisao

O Premium Lub ERP deve implementar o Dominio Financeiro sobre o Modelo Universal de Transactions.

Fluxo conceitual:

```text
Processo de negocio
↓
BPO solicita efeito financeiro
↓
Financial Engine valida contexto
↓
Permission Guard valida acao sensivel
↓
Transaction financeira e criada
↓
Eventos financeiros sao publicados
↓
Read Models atualizam tela, relatorios, analytics e IA
```

Nenhuma movimentacao financeira permanente deve acontecer por update solto em uma tabela de saldo.

## 5. Principios

### 5.1 Financeiro nunca calcula imposto

Imposto pertence ao Tax Service/Fiscal.

Financeiro registra valor financeiro, vencimento, recebimento, pagamento, baixa, juros, multa, desconto e conciliacao.

### 5.2 Toda baixa e uma Transaction

Baixar, estornar, reabrir ou conciliar deve gerar transaction rastreavel.

### 5.3 Idempotencia e obrigatoria

Operacoes financeiras externas e webhooks de pagamento devem ser idempotentes.

### 5.4 Conciliação nao e detalhe

Conciliação deve ter workflow, status, origem, evidencias e auditoria.

### 5.5 Tabela financeira nao deve mostrar tudo ao mesmo tempo

Campos essenciais ficam na tabela.

Detalhes completos ficam em drawer.

### 5.6 Financeiro por unidade e consolidado

Usuario deve poder ver:

- Uma unidade.
- Multiplas unidades permitidas.
- Grupo Premium Lub, se tiver permissao.

## 6. Entidades principais

### 6.1 Entidades do dominio

```text
financial_transaction
financial_title
financial_settlement
financial_account
bank_account
cash_account
payment_method
payment_condition
bank_reconciliation
reconciliation_item
cost_center
result_center
financial_nature
cash_flow_projection
credit_limit
collection_case
```

### 6.2 Entidades reutilizadas

| Entidade | Origem |
|---|---|
| Cliente/Fornecedor | Resource/Party |
| Empresa/Unidade | Organizational Engine |
| Venda/Compra/NF-e | Document |
| Pagamento/Baixa | Transaction |
| Comprovante/Boleto/Arquivo bancario | File Service |

## 7. Tipos de transacao financeira

### 7.1 Natureza

```text
receivable
payable
settlement
reversal
transfer
fee
interest
discount
adjustment
chargeback
```

### 7.2 Tipo de pagamento/movimento

O tipo exibido ao usuario deve representar o meio ou forma financeira, nao apenas entrada/saida.

Exemplos:

```text
boleto
pix
transferencia
deposito
especie
cartao_credito
cartao_debito
cheque
cnab
gateway
```

Entrada/saida deve ser derivada de natureza, sinal ou tipo de operacao.

## 8. Lifecycle

### 8.1 Titulo financeiro

```text
draft
open
pending_approval
scheduled
due
overdue
partially_settled
settled
cancelled
reopened
written_off
```

### 8.2 Conciliação

```text
pending
matched
partially_matched
divergent
ignored
manual_review
reconciled
```

### 8.3 Baixa

```text
requested
validated
settled
failed
reversed
```

## 9. Campos de transacao

### 9.1 Campos da tabela principal

Campos recomendados para a visão de tabela:

```text
id
vencimento
natureza
tipo
empresa
conta_bancaria
valor
valor_liquido
status
origem
detalhes
acoes
```

Motivo:

- Permite leitura rápida.
- Evita tabela exageradamente larga.
- Preserva dados importantes.
- Mantém detalhe completo no drawer.

### 9.2 Campos no drawer

Drawer deve exibir:

```text
ID da transacao
Natureza
Numero da nota
Empresa
Conta bancaria
Tipo
Numero unico
Data de vencimento
Valor da transacao
Valor liquido
Data de entrada
Tipo de operacao
Centro resultado
Data negociacao
Valor do juros
Valor da multa
Valor do desconto
Data de baixa
Origem
Historico
Auditoria
Comprovantes
Conciliacao
```

## 10. Cards do topo

Cards recomendados:

```text
Entradas
Saidas
Conciliação
Na conta
```

### 10.1 Definição

| Card | Definicao |
|---|---|
| Entradas | Total de valores a receber/recebidos no periodo filtrado |
| Saidas | Total de valores a pagar/pagos no periodo filtrado |
| Conciliação | Valor ou quantidade pendente/divergente de conciliação |
| Na conta | Saldo financeiro disponível nas contas permitidas |

### 10.2 Evitar duplicidade

Nao criar cards diferentes para a mesma informacao com nome diferente.

Exemplo ruim:

```text
Saldo atual
Na conta
Disponível
```

Se significarem a mesma coisa, usar apenas um.

## 11. Processos principais

### 11.1 Gerar contas a receber por venda

```text
Venda fechada
↓
BPO solicita financeiro
↓
Financial Engine cria titulo a receber
↓
Transaction financeira e registrada
↓
Eventos financial.receivable.created
↓
Read models atualizam financeiro e vendas
```

### 11.2 Baixar transacao

```text
Usuario solicita baixa
↓
Permission valida finance.transaction.settle
↓
Financial Engine valida status
↓
Integration valida/consulta pagamento se necessario
↓
Transaction de baixa e criada
↓
Titulo muda para settled/partially_settled
↓
Audit registra baixa
↓
Evento financial.transaction.settled
```

### 11.3 Conciliar banco

```text
Extrato/importacao/webhook recebido
↓
Integration normaliza movimento bancario
↓
Financial Engine tenta matching
↓
Itens podem ficar matched/divergent/manual_review
↓
Usuario resolve pendencias
↓
Audit registra conciliacao
↓
Eventos financial.reconciliation.completed
```

### 11.4 Reabrir baixa

```text
Usuario solicita reabertura
↓
Permission valida finance.transaction.reopen
↓
Financial Engine valida se pode reabrir
↓
Transaction de reversao e criada
↓
Titulo volta ao estado correto
↓
Audit registra
```

## 12. Contratos com Platform Services

### 12.1 Permission Service

Usado para:

- Ver transacoes.
- Baixar.
- Reabrir.
- Alterar vencimento.
- Exportar.
- Ver dados bancarios.
- Ver consolidado do grupo.

### 12.2 Integration Service

Usado para:

- PIX.
- Boletos.
- Cartao.
- CNAB.
- Extrato.
- Gateway.
- Webhooks de pagamento.

### 12.3 File Service

Usado para:

- Comprovantes.
- Boletos PDF.
- CNAB.
- Extratos.
- Retornos.
- Anexos financeiros.

### 12.4 Reporting Service

Usado para:

- Relatorios financeiros.
- Exportacoes.
- Fluxo de caixa.
- Conciliacao.
- Inadimplencia.

### 12.5 AI Service

Usado para:

- Resumir transacoes.
- Explicar divergencia.
- Buscar por linguagem natural.
- Simular fluxo de caixa.
- Priorizar cobranca.

## 13. APIs conceituais

### 13.1 Transacoes

```http
GET /financial/transactions
GET /financial/transactions/{transaction_id}
POST /financial/transactions
PATCH /financial/transactions/{transaction_id}
POST /financial/transactions/{transaction_id}/settle
POST /financial/transactions/{transaction_id}/reopen
POST /financial/transactions/{transaction_id}/cancel
```

### 13.2 Conciliação

```http
GET /financial/reconciliations
POST /financial/reconciliations/import
POST /financial/reconciliations/{reconciliation_id}/match
POST /financial/reconciliations/{reconciliation_id}/resolve
```

### 13.3 Fluxo de caixa

```http
GET /financial/cash-flow
POST /financial/cash-flow/simulate
```

### 13.4 Contas bancarias

```http
GET /financial/bank-accounts
POST /financial/bank-accounts
PATCH /financial/bank-accounts/{account_id}
```

## 14. Eventos

### 14.1 Eventos publicados

```text
financial.receivable.created
financial.payable.created
financial.transaction.created
financial.transaction.updated
financial.transaction.settled
financial.transaction.partially_settled
financial.transaction.reopened
financial.transaction.cancelled
financial.reconciliation.imported
financial.reconciliation.matched
financial.reconciliation.divergent
financial.reconciliation.completed
financial.cash_flow.updated
financial.overdue.detected
```

### 14.2 Eventos consumidos

```text
commercial.sale.closed
commercial.sale.cancelled
invoice.issued
invoice.cancelled
payment.webhook_received
integration.webhook.normalized
pricing.commission.calculated
report.job.completed
```

## 15. Permissoes

### 15.1 Permissoes recomendadas

```text
finance.transaction.view
finance.transaction.create
finance.transaction.update
finance.transaction.settle
finance.transaction.reopen
finance.transaction.cancel
finance.transaction.export
finance.transaction.view_sensitive
finance.bank_account.view
finance.bank_account.manage
finance.reconciliation.view
finance.reconciliation.resolve
finance.cash_flow.view
finance.cash_flow.simulate
finance.credit_limit.view
finance.credit_limit.update
```

### 15.2 Dados sensiveis

Nem todo usuario deve ver:

- Dados bancarios completos.
- Valor consolidado do grupo.
- Fluxo de caixa consolidado.
- Limite de credito.
- Inadimplencia completa.
- Comprovantes.
- Payload de banco/gateway.

## 16. Busca e filtro natural

### 16.1 Busca natural

A busca financeira deve suportar linguagem natural.

Exemplos:

```text
despesas de fornecedor acima de 5 mil esse mes
boletos vencidos da matriz
pix recebidos hoje
transacoes sem conciliacao
entradas de atacado em julho
saidas por centro de resultado oficina
```

### 16.2 Filtros obrigatorios

```text
unidade
data_inicio
data_fim
natureza
tipo
status
empresa
conta_bancaria
origem
```

## 17. UI/UX esperada

### 17.1 Tabela e cards

A tela deve oferecer:

- Visao tabela.
- Visao cards.
- Mesmos filtros em ambas.
- Paginacao em ambas.
- Drawer de detalhes.
- Botao de baixa.
- Coluna dedicada de detalhes.
- Filtro por periodo com inicio e fim.

### 17.2 Drawer de fila de atencao

Fila de atencao deve ser drawer, nao sidebar fixa.

Topo do drawer:

- Valor total pendente.
- Valor total atrasado.

### 17.3 Leitura de tabela

Leitura de tabela deve ser acionada por botao de ajuda, nao ocupar espaco fixo.

### 17.4 Responsividade

Tabela deve:

- Ter colunas essenciais fixas.
- Usar scroll horizontal quando necessario.
- Manter acoes acessiveis.
- Evitar quebra ruim de valores.
- Priorizar drawer para detalhes extensos.

## 18. IA

### 18.1 Copiloto Financeiro

Perguntas esperadas:

```text
Quais transacoes vencem esta semana?
Por que a conciliacao esta divergente?
Quanto temos na conta por unidade?
Quais despesas de fornecedor passaram de 5 mil esse mes?
Qual cliente esta mais critico para cobranca?
O que acontece no fluxo de caixa se atrasar esses boletos?
```

### 18.2 Tools candidatas

```text
financial_search_transactions
financial_get_transaction_detail
financial_explain_reconciliation
financial_simulate_cash_flow
financial_get_overdue_summary
financial_prioritize_collection
```

## 19. Analytics

Indicadores financeiros:

- Entradas.
- Saidas.
- Saldo em conta.
- Conciliacao pendente.
- Atrasados.
- Inadimplencia.
- Fluxo de caixa projetado.
- Juros.
- Multa.
- Descontos financeiros.
- Recebimento por canal.
- Prazo medio de recebimento.
- Despesas por centro de resultado.

Devem vir de read models/projections.

## 20. Auditoria

Auditar:

- Baixa.
- Reabertura.
- Cancelamento.
- Alteracao de vencimento.
- Alteracao de valor.
- Exportacao.
- Consulta de dados sensiveis.
- Resolucao de conciliacao.
- Alteracao de conta bancaria.
- Alteracao de limite de credito.

## 21. Observabilidade

Metricas:

```text
financial_transaction_created_count
financial_transaction_settled_count
financial_overdue_amount
financial_reconciliation_pending_count
financial_reconciliation_divergent_count
financial_cash_flow_projection_latency_ms
financial_settlement_latency_ms
financial_export_count
```

Alertas:

- Conciliacao divergente acima do normal.
- Atrasados crescendo.
- Falha de webhook de pagamento.
- Baixa duplicada bloqueada.
- Exportacao financeira fora do padrao.
- Conta bancaria sem integracao.

## 22. Criterios de aceite

Este Spec sera considerado implementado quando:

- Transacoes financeiras forem tratadas como Transactions.
- Baixa, estorno e reabertura forem rastreaveis.
- Tabela financeira exibir apenas colunas essenciais.
- Drawer exibir detalhe completo.
- Entrada/saida nao substituir tipo financeiro como boleto, pix, transferencia ou especie.
- Filtro de data tiver inicio e fim.
- Busca natural funcionar com filtros estruturados.
- Conciliacao tiver lifecycle proprio.
- Operacoes externas passarem pelo Integration Service.
- Acoes sensiveis forem auditadas.
- Read models alimentarem analytics financeiro.

## 23. Fora de escopo nesta versao

Nao sera definido agora:

- Contabilidade completa.
- Plano de contas contabil final.
- CNAB completo por banco especifico.
- Gateway de pagamento definitivo.
- Politica final de credito.
- Modelo de cobranca juridica.
- DRE completa.

## 24. Proximos passos

1. Criar Spec do Dominio Fiscal.
2. Mapear transacoes financeiras para ADR-010.
3. Definir contrato OpenAPI financeiro.
4. Definir read models financeiros iniciais.
5. Definir eventos financeiros com schema.
6. Revisar pagina de Transacoes para aderencia a este Spec.
