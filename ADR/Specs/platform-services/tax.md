# Spec — Tax Service

Versao: 0.1  
Status: Proposta tecnica inicial  
Data: 20/07/2026  
Base arquitetural: ADR-007, ADR-019B, ADR-019C, ADR-020, Stack.md, Specs/platform-services/permission-security.md, Specs/platform-services/pricing.md

## 1. Objetivo

Definir o Tax Service do Premium Lub ERP.

O Tax Service e um Platform Service transversal responsavel por calcular, validar, simular e explicar tributacao.

Ele deve apoiar:

- Vendas.
- Orcamentos.
- Compras.
- Devolucoes.
- Transferencias.
- NF-e.
- NFS-e, quando aplicavel.
- CT-e/MDF-e, se futuramente necessario.
- E-commerce.
- Marketplace.
- Oficina.
- Importacao de documentos fiscais.
- Compliance tributario.
- Analytics fiscal.
- AI Service.

## 2. Limite de responsabilidade

O Tax Service nao e o Fiscal Engine.

Separacao oficial:

| Responsabilidade | Dono |
|---|---|
| Conhecimento fiscal, lifecycle fiscal, documentos fiscais, emissao e compliance | Fiscal Engine / Dominio Fiscal |
| Calculo, validacao e simulacao tributaria | Tax Service |
| Comunicacao tecnica com SEFAZ, prefeitura, bancos, marketplaces e provedores fiscais | Integration Service |
| Coordenacao dentro de venda, compra, devolucao ou transferencia | BPO |
| Preco, margem, desconto, comissao e Flex | Pricing Service |

## 3. Problema

Tributacao em ERP costuma ficar espalhada entre cadastro de produto, tela de venda, emissao de nota, regras fiscais, integracao com SEFAZ e ajustes manuais.

Isso gera:

- NF-e rejeitada por regra fiscal mal aplicada.
- Tributacao diferente entre PDV, e-commerce e atacado.
- Dificuldade para explicar imposto ao usuario.
- Simulacao de preco sem impacto tributario real.
- Cadastro fiscal incompleto sem alerta.
- Dependencia excessiva da tela de NF-e.
- Regra fiscal duplicada em varias partes do sistema.

O Tax Service centraliza calculo e validacao tributaria, mas nao conduz o processo fiscal completo.

## 4. Decisao

O Premium Lub ERP deve implementar um Tax Service transversal.

Ele deve receber um contexto fiscal e retornar:

- Tributos aplicaveis.
- Bases de calculo.
- Aliquotas.
- CST/CSOSN.
- CFOP sugerido.
- NCM validado.
- CEST, quando aplicavel.
- Beneficios fiscais, quando aplicavel.
- Regras de reducao.
- Retencoes.
- Alertas.
- Erros bloqueantes.
- Explicacao do calculo.
- Necessidade de revisao fiscal.

Fluxo conceitual:

```text
Processo comercial/compra/transferencia
↓
BPO solicita validacao tributaria
↓
Permission Guard valida acao
↓
Tax Service carrega contexto fiscal
↓
Calcula tributos e valida cadastros
↓
BRE valida regras configuradas
↓
Retorna calculo, alertas e explicacao
↓
Fiscal Engine usa resultado para documento fiscal
↓
Integration Service comunica com SEFAZ/prefeitura quando necessario
```

## 5. Principios

### 5.1 Tax nao emite nota

Tax Service calcula e valida.

Fiscal Engine conduz o lifecycle fiscal e a emissao.

### 5.2 Tax nao define preco

Pricing Service calcula preco, margem, desconto, comissao e Flex.

Tax Service calcula impacto tributario sobre a operacao.

### 5.3 Calculo deve ser explicavel

O sistema deve conseguir responder:

```text
Por que este imposto foi calculado assim?
```

A explicacao deve incluir:

- Operacao.
- Origem.
- Destino.
- Regime tributario.
- Produto/servico.
- NCM.
- CFOP.
- CST/CSOSN.
- Base de calculo.
- Aliquota.
- Regra aplicada.
- Fonte da regra.

### 5.4 Validacao antes da emissao

A operacao deve ser validada antes de tentar emitir documento fiscal.

Rejeicao fiscal previsivel deve ser evitada no fluxo operacional.

### 5.5 Contexto tributario e temporal

Regra fiscal depende de:

- Data.
- Unidade.
- Empresa.
- UF origem.
- UF destino.
- Regime tributario.
- Tipo de cliente.
- Tipo de operacao.
- Produto/servico.
- Canal.

Historico e vigencia sao obrigatorios.

## 6. Conceitos principais

### 6.1 Tax Context

Contexto usado para calculo tributario.

```text
company_id
unit_id
operation_type
document_type
issuer
recipient
origin_place
destination_place
items
payment
date
channel
```

### 6.2 Operation Type

Tipo de operacao fiscal.

Exemplos:

- Venda.
- Compra.
- Devolucao de venda.
- Devolucao de compra.
- Transferencia.
- Remessa.
- Bonificacao.
- Consignacao.
- Servico.

### 6.3 Fiscal Profile

Perfil fiscal de empresa, cliente, fornecedor ou produto.

Exemplos:

- Simples Nacional.
- Lucro Presumido.
- Lucro Real.
- Consumidor final.
- Contribuinte ICMS.
- Isento.
- Atacado.
- Varejo.

### 6.4 Fiscal Rule

Regra configurada que define calculo, validacao ou classificacao tributaria.

Exemplos:

- CFOP por operacao e UF.
- CST/CSOSN por regime.
- ICMS interestadual.
- Substituicao tributaria.
- Beneficio fiscal.
- Retencao.
- Regra de servico por municipio.

## 7. Entradas do calculo

### 7.1 Payload de simulacao

```json
{
  "company_id": "cmp_001",
  "unit_id": "unit_matriz",
  "operation_type": "sale",
  "document_type": "nfe",
  "channel": "pdv",
  "date": "2026-07-20",
  "issuer": {
    "id": "company_001",
    "tax_regime": "simples_nacional",
    "uf": "MA"
  },
  "recipient": {
    "id": "party_456",
    "type": "company",
    "taxpayer_type": "icms_taxpayer",
    "uf": "MA"
  },
  "items": [
    {
      "product_id": "prd_0014",
      "ncm": "27101932",
      "cfop": null,
      "quantity": 2,
      "unit_price": 154.56,
      "discount_amount": 0,
      "freight_amount": 0,
      "insurance_amount": 0,
      "other_amount": 0
    }
  ]
}
```

### 7.2 Campos obrigatorios por item

```text
product_id
quantity
unit_price
ncm
operation_type
issuer.uf
recipient.uf
issuer.tax_regime
recipient.taxpayer_type
date
```

### 7.3 Campos opcionais

```text
cfop
cest
cst
csosn
discount_amount
freight_amount
insurance_amount
other_amount
benefit_code
service_code
municipality_code
```

## 8. Saidas do calculo

### 8.1 Resultado por item

```json
{
  "product_id": "prd_0014",
  "fiscal_classification": {
    "ncm": "27101932",
    "cest": "0600700",
    "cfop": "5102",
    "cst": null,
    "csosn": "102"
  },
  "taxes": [
    {
      "tax": "ICMS",
      "base": 309.12,
      "rate": 0,
      "amount": 0,
      "rule_id": "tax_icms_sn_ma_internal"
    },
    {
      "tax": "PIS",
      "base": 309.12,
      "rate": 0,
      "amount": 0,
      "rule_id": "tax_pis_sn"
    }
  ],
  "totals": {
    "tax_base_total": 309.12,
    "tax_amount_total": 0,
    "fiscal_total": 309.12
  },
  "warnings": [],
  "errors": [],
  "explanation": [
    "Operacao interna no MA.",
    "Empresa emissora no Simples Nacional.",
    "CFOP sugerido 5102 para venda interna de mercadoria adquirida de terceiros."
  ]
}
```

### 8.2 Resultado consolidado

```json
{
  "status": "valid",
  "document_type": "nfe",
  "operation_type": "sale",
  "items_count": 1,
  "totals": {
    "products_total": 309.12,
    "discount_total": 0,
    "freight_total": 0,
    "tax_base_total": 309.12,
    "tax_amount_total": 0,
    "document_total": 309.12
  },
  "warnings": [],
  "errors": [],
  "requires_fiscal_review": false
}
```

### 8.3 Resultado com erro bloqueante

```json
{
  "status": "blocked",
  "errors": [
    {
      "code": "NCM_REQUIRED",
      "message": "Produto sem NCM cadastrado.",
      "product_id": "prd_0014",
      "severity": "blocking"
    }
  ],
  "requires_fiscal_review": true
}
```

## 9. Tributos e classificacoes

### 9.1 Tributos iniciais

| Tributo | Escopo |
|---|---|
| ICMS | Operacoes com mercadorias |
| ICMS-ST | Substituicao tributaria quando aplicavel |
| DIFAL | Operacoes interestaduais para consumidor final quando aplicavel |
| FCP | Fundo de combate a pobreza quando aplicavel |
| IPI | Produtos industrializados quando aplicavel |
| PIS | Contribuicao federal |
| COFINS | Contribuicao federal |
| ISS | Servicos municipais |
| IRRF | Retencao quando aplicavel |
| CSLL | Retencao quando aplicavel |
| INSS | Servicos especificos quando aplicavel |

### 9.2 Classificacoes

| Classificacao | Uso |
|---|---|
| NCM | Produto |
| CEST | Substituicao tributaria |
| CFOP | Natureza fiscal da operacao |
| CST | Tributacao por regime normal |
| CSOSN | Tributacao por Simples Nacional |
| CNAE | Perfil da empresa |
| Codigo de servico | NFS-e |
| Codigo de beneficio fiscal | Incentivos e reducoes |

## 10. Regras fiscais

### 10.1 Tipos de regra

```text
tax_rate_rule
cfop_rule
cst_rule
csosn_rule
st_rule
difal_rule
fcp_rule
benefit_rule
withholding_rule
service_tax_rule
validation_rule
```

### 10.2 Vigencia

Toda regra fiscal deve ter:

```text
valid_from
valid_until
source
version
status
```

### 10.3 Prioridade

Prioridade recomendada:

```text
Regra especifica por contrato/cliente
↓
Regra por produto/NCM/CEST
↓
Regra por operacao
↓
Regra por UF origem/destino
↓
Regra por regime tributario
↓
Regra padrao
```

### 10.4 Regra incerta

Quando a regra nao puder ser determinada com seguranca:

```text
requires_fiscal_review = true
```

O sistema deve impedir automatismo cego em operacoes de risco.

## 11. Validacoes

### 11.1 Validacoes cadastrais

Validar:

- Produto sem NCM.
- Produto com NCM invalido.
- Produto sem CEST quando exigido.
- Cliente sem CPF/CNPJ.
- Cliente sem inscricao estadual quando exigida.
- Endereco incompleto.
- UF origem/destino ausente.
- Empresa sem regime tributario.
- CFOP incompatível com operacao.

### 11.2 Validacoes de operacao

Validar:

- Venda interna vs interestadual.
- Consumidor final vs contribuinte.
- Produto vs servico.
- Devolucao referenciando documento original.
- Transferencia entre empresas/unidades.
- Operacao com item sem classificacao fiscal.
- Base de calculo negativa.
- Desconto maior que valor do item.

### 11.3 Validacoes de documento

Tax Service pode validar requisitos fiscais para documento, mas o lifecycle do documento pertence ao Fiscal Engine.

Validar:

- NF-e.
- NFS-e.
- Carta de correcao, quando aplicavel.
- Cancelamento, quando aplicavel.
- Devolucao, quando aplicavel.

## 12. APIs conceituais

### 12.1 Simular tributacao

```http
POST /platform/tax/simulate
```

### 12.2 Validar tributacao

```http
POST /platform/tax/validate
```

### 12.3 Explicar tributacao

```http
POST /platform/tax/explain
```

### 12.4 Sugerir classificacao fiscal

```http
POST /platform/tax/classification/suggest
```

### 12.5 Validar item fiscal

```http
POST /platform/tax/items/validate
```

### 12.6 Consultar regras vigentes

```http
GET /platform/tax/rules?uf=MA&operation_type=sale&ncm=27101932
```

### 12.7 Simular impacto tributario

```http
POST /platform/tax/impact/simulate
```

## 13. Modelo de dados sugerido

### 13.1 Tabelas principais

```text
platform.tax_rules
platform.tax_rule_versions
platform.tax_classifications
platform.tax_profiles
platform.tax_simulations
platform.tax_decisions
platform.tax_validation_results
platform.tax_benefits
platform.tax_operation_templates
platform.tax_change_calendar
```

### 13.2 `platform.tax_rules`

```text
id
code
name
tax_type
operation_type
issuer_uf
recipient_uf
issuer_tax_regime
recipient_taxpayer_type
ncm
cest
cfop
cst
csosn
rate
base_reduction_percent
valid_from
valid_until
priority
status
source
created_at
updated_at
```

### 13.3 `platform.tax_decisions`

```text
id
context_hash
company_id
unit_id
operation_type
document_type
entity_type
entity_id
status
requires_fiscal_review
total_tax_amount
rules_applied
warnings
errors
created_at
```

### 13.4 `platform.tax_classifications`

```text
id
product_id
ncm
cest
default_cfop
default_cst
default_csosn
service_code
risk_level
review_status
valid_from
valid_until
```

## 14. Eventos

### 14.1 Eventos publicados

```text
tax.simulation.created
tax.validation.completed
tax.validation.blocked
tax.rule.created
tax.rule.updated
tax.rule.expired
tax.classification.updated
tax.review.required
tax.impact.simulated
```

### 14.2 Eventos consumidos

```text
product.created
product.updated
party.updated
sale.created
sale.updated
purchase.received
invoice.issue_requested
invoice.cancel_requested
transfer.created
pricing.validation.completed
tax.calendar.updated
```

## 15. Integracao com outros servicos

### 15.1 Pricing Service

Pricing fornece:

- Preco.
- Desconto.
- Acrescimo.
- Total do item.
- Condicao comercial.

Tax calcula tributos sobre esses valores.

### 15.2 Fiscal Engine

Fiscal Engine usa Tax Service para:

- Validar documento antes de emitir.
- Preencher campos fiscais.
- Explicar rejeicoes previsiveis.
- Exigir revisao fiscal.

### 15.3 Integration Service

Integration Service comunica com:

- SEFAZ.
- Prefeitura.
- Provedores fiscais.
- Marketplaces.
- Bancos, quando houver exigencia fiscal vinculada.

Tax Service nao chama SEFAZ diretamente.

### 15.4 Search Service

Search indexa:

- Regras fiscais.
- Classificacoes.
- Documentos com rejeicao.
- Calendario fiscal.
- Alertas de compliance.

### 15.5 AI Service

AI usa Tax Service para:

- Explicar imposto.
- Explicar rejeicao.
- Simular impacto tributario.
- Identificar cadastro fiscal incompleto.
- Resumir mudancas fiscais.

## 16. IA

### 16.1 Perguntas suportadas

Exemplos:

```text
Por que esta NF-e foi rejeitada?
Qual CFOP devo usar nesta venda interna?
Este produto precisa de CEST?
Se vender para o Para, muda o imposto?
Quais produtos estao sem NCM?
Essa operacao exige revisao fiscal?
```

### 16.2 Tools candidatas

```text
tax_simulate
tax_validate
tax_explain
tax_suggest_classification
tax_validate_item
tax_simulate_impact
tax_find_missing_classification
```

### 16.3 Resposta da IA

Resposta ruim:

```text
O modulo fiscal cruza regras tributarias e sugere conformidade.
```

Resposta melhor:

```text
A rejeicao ocorreu porque o produto PRD-0014 nao possui CEST cadastrado, mas o NCM informado esta vinculado a substituicao tributaria para essa operacao. Corrija o cadastro fiscal do produto antes de reenviar a NF-e.
```

## 17. Permissoes

### 17.1 Permissoes recomendadas

```text
tax.view
tax.simulate
tax.validate
tax.explain
tax.update_rule
tax.update_classification
tax.review
tax.view_sensitive_rules
tax.export
invoice.tax_validate
invoice.tax_override
```

### 17.2 Dados sensiveis

Nem todo usuario deve ver:

- Regra fiscal interna completa.
- Justificativas de contingencia.
- Simulacoes tributarias executivas.
- Parametros fiscais de alto risco.
- Overrides manuais.

## 18. Auditoria

### 18.1 Auditar

- Alteracao de regra fiscal.
- Alteracao de NCM/CEST/CFOP padrao.
- Override fiscal.
- Validacao bloqueante ignorada.
- Simulacao de impacto tributario.
- Consulta de regra sensivel.
- Explicacao fiscal por IA.
- Cancelamento fiscal com impacto tributario.

### 18.2 Campos

```text
id
user_id
action
resource_type
resource_id
operation_type
document_type
rule_id
old_value
new_value
decision_id
created_at
metadata
```

## 19. Observabilidade

### 19.1 Metricas

```text
tax_simulation_latency_ms
tax_validation_latency_ms
tax_blocked_count
tax_review_required_count
tax_missing_ncm_count
tax_missing_cest_count
tax_rule_not_found_count
tax_override_count
tax_rejection_prevented_count
```

### 19.2 Alertas

Alertar quando:

- Produto sem NCM.
- Produto sem CEST exigido.
- Regra fiscal vencida continua ativa.
- CFOP incompatível aparece com frequencia.
- Muitas notas exigem revisao fiscal.
- Rejeicao previsivel nao foi bloqueada.
- Mudanca fiscal futura impacta produtos relevantes.

## 20. Performance

### 20.1 Metas iniciais

| Fluxo | Meta |
|---|---:|
| Validar item fiscal | ate 150ms p95 |
| Simular tributacao da venda | ate 700ms p95 |
| Explicar tributacao | ate 1200ms p95 |
| Simular impacto em lote | assincrono |
| Validar documento antes de emissao | ate 1200ms p95 |

### 20.2 Cache

Pode cachear:

- Regras vigentes.
- Classificacoes fiscais.
- Perfis fiscais.
- Templates de operacao.

Nao cachear sem cuidado:

- Overrides recentes.
- Regras com vigencia proxima.
- Simulacoes dependentes de contexto sensivel.
- Validacoes em processo de emissao.

## 21. Compliance e calendario fiscal

### 21.1 Calendario

Tax Service deve manter calendario de:

- Mudancas fiscais futuras.
- Vencimento de regras.
- Obrigacoes acessorias relevantes.
- Atualizacoes de classificacao.
- Alertas de reforma tributaria, quando aplicavel.

### 21.2 Impacto

Mudanca fiscal deve poder gerar simulacao de impacto:

- Produtos afetados.
- Unidades afetadas.
- Margem afetada.
- Preco final afetado.
- Risco de rejeicao.
- Necessidade de ajuste cadastral.

## 22. Riscos

| Risco | Mitigacao |
|---|---|
| Tax virar emissor fiscal | Separar Tax Service, Fiscal Engine e Integration Service |
| Calculo duplicado em telas | API unica de simulacao/validacao |
| Regra vencida aplicada | Vigencia obrigatoria e alertas |
| NF-e rejeitada por cadastro incompleto | Validacao antes da emissao |
| IA explicar imposto sem fonte | Facts estruturados e rule_id |
| Usuario sem permissao ver regra sensivel | Permission Guard |
| Mudanca fiscal quebrar vendas | Simulacao de impacto e calendario |

## 23. Fora de escopo nesta versao

Nao sera definido agora:

- Motor fiscal completo de emissao.
- Comunicacao direta com SEFAZ.
- Provedor fiscal definitivo.
- Todas as regras tributarias brasileiras em detalhe.
- Reforma tributaria em profundidade.
- SPED completo.
- Contabilidade fiscal completa.
- Assinatura digital.

Esses temas pertencem a Specs futuras do Fiscal Engine, Integration Service e Reporting/Compliance.

## 24. Criterios de aceite

Este Spec sera considerado implementado quando:

- Tax Service simular tributacao de uma venda.
- Tax Service validar cadastro fiscal minimo de produto e cliente.
- Tax Service sugerir CFOP/CST/CSOSN quando houver regra.
- Tax Service retornar erros bloqueantes antes da emissao.
- Fiscal Engine consumir Tax Service antes de emitir documento.
- Pricing Service fornecer valores para base de calculo.
- Integration Service continuar responsavel por comunicacao externa.
- IA conseguir explicar tributacao usando facts estruturados.
- Regras fiscais tiverem vigencia.
- Alteracoes fiscais sensiveis forem auditadas.
- Simulacao de impacto tributario puder ser executada.

## 25. Proximos passos

1. Definir schema Prisma/PostgreSQL das tabelas fiscais.
2. Mapear operacoes fiscais iniciais da Premium Lub.
3. Criar contrato OpenAPI de simulacao, validacao e explicacao.
4. Definir catalogo inicial de CFOP/CST/CSOSN/NCM/CEST.
5. Definir relacionamento com Fiscal Engine e NF-e.
6. Definir eventos de validacao antes da emissao.
7. Criar Spec complementar de `integration.md`.
