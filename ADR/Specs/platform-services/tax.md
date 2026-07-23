# Spec — Tax Service

Versão: 0.1 · Status: Proposta técnica inicial · Data: 20/07/2026
Base: ADR-007, ADR-019B, ADR-019C, ADR-020, Stack.md, Specs/platform-services/permission-security.md, Specs/platform-services/pricing.md

## 1. Objetivo

Tax Service: Platform Service transversal para **calcular, validar, simular e explicar tributação**.

Apoia: vendas, orçamentos, compras, devoluções, transferências, NF-e, NFS-e (quando aplicável), CT-e/MDF-e (se futuramente necessário), e-commerce, marketplace, oficina, importação de documentos fiscais, compliance tributário, Analytics fiscal, AI Service.

## 2. Limite de responsabilidade

Tax Service **não é** o Fiscal Engine.

| Responsabilidade | Dono |
|---|---|
| Conhecimento fiscal, lifecycle, documentos fiscais, emissão, compliance | Fiscal Engine / Domínio Fiscal |
| Cálculo, validação e simulação tributária | **Tax Service** |
| Comunicação técnica com SEFAZ, prefeitura, bancos, marketplaces, provedores fiscais | Integration Service |
| Coordenação dentro de venda/compra/devolução/transferência | BPO |
| Preço, margem, desconto, comissão, Flex | Pricing Service |

## 3. Problema

Tributação espalhada entre cadastro de produto, tela de venda, emissão de nota, regras fiscais, integração SEFAZ e ajustes manuais gera: NF-e rejeitada por regra mal aplicada, tributação inconsistente entre PDV/e-commerce/atacado, imposto difícil de explicar ao usuário, simulação de preço sem impacto tributário real, cadastro fiscal incompleto sem alerta, dependência excessiva da tela de NF-e, regra fiscal duplicada.

Tax Service centraliza cálculo e validação — **sem conduzir o processo fiscal completo**.

## 4. Decisão

Tax Service recebe um contexto fiscal e retorna: tributos aplicáveis, bases de cálculo, alíquotas, CST/CSOSN, CFOP sugerido, NCM validado, CEST (quando aplicável), benefícios fiscais, regras de redução, retenções, alertas, erros bloqueantes, explicação do cálculo, necessidade de revisão fiscal.

**Fluxo:** processo comercial/compra/transferência → BPO solicita validação tributária → Permission Guard valida ação → Tax Service carrega contexto fiscal → calcula tributos e valida cadastros → BRE valida regras configuradas → retorna cálculo/alertas/explicação → Fiscal Engine usa resultado para documento fiscal → Integration Service comunica com SEFAZ/prefeitura quando necessário.

## 5. Princípios

1. **Tax não emite nota** — calcula e valida; Fiscal Engine conduz lifecycle e emissão.
2. **Tax não define preço** — Pricing calcula preço/margem/desconto/comissão/Flex; Tax calcula impacto tributário sobre a operação.
3. **Cálculo explicável** — deve responder "por que este imposto foi calculado assim?", cobrindo: operação, origem, destino, regime tributário, produto/serviço, NCM, CFOP, CST/CSOSN, base de cálculo, alíquota, regra aplicada, fonte da regra.
4. **Validação antes da emissão** — rejeição fiscal previsível deve ser evitada no fluxo operacional, não descoberta na emissão.
5. **Contexto temporal** — regra depende de data, unidade, empresa, UF origem/destino, regime tributário, tipo de cliente, tipo de operação, produto/serviço, canal. Histórico e vigência são obrigatórios.

## 6. Conceitos principais

**Tax Context:** `company_id, unit_id, operation_type, document_type, issuer, recipient, origin_place, destination_place, items, payment, date, channel`

**Operation Type:** venda, compra, devolução de venda/compra, transferência, remessa, bonificação, consignação, serviço.

**Fiscal Profile:** Simples Nacional, Lucro Presumido, Lucro Real, consumidor final, contribuinte ICMS, isento, atacado, varejo.

**Fiscal Rule** (regra configurada que define cálculo/validação/classificação): CFOP por operação e UF, CST/CSOSN por regime, ICMS interestadual, substituição tributária, benefício fiscal, retenção, regra de serviço por município.

## 7. Entradas do cálculo

**Payload de simulação:**
```json
{
  "company_id": "cmp_001",
  "unit_id": "unit_matriz",
  "operation_type": "sale",
  "document_type": "nfe",
  "channel": "pdv",
  "date": "2026-07-20",
  "issuer": { "id": "company_001", "tax_regime": "simples_nacional", "uf": "MA" },
  "recipient": { "id": "party_456", "type": "company", "taxpayer_type": "icms_taxpayer", "uf": "MA" },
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

**Obrigatórios por item:** `product_id, quantity, unit_price, ncm, operation_type, issuer.uf, recipient.uf, issuer.tax_regime, recipient.taxpayer_type, date`

**Opcionais:** `cfop, cest, cst, csosn, discount_amount, freight_amount, insurance_amount, other_amount, benefit_code, service_code, municipality_code`

## 8. Saídas do cálculo

**Por item:**
```json
{
  "product_id": "prd_0014",
  "fiscal_classification": { "ncm": "27101932", "cest": "0600700", "cfop": "5102", "cst": null, "csosn": "102" },
  "taxes": [
    { "tax": "ICMS", "base": 309.12, "rate": 0, "amount": 0, "rule_id": "tax_icms_sn_ma_internal" },
    { "tax": "PIS", "base": 309.12, "rate": 0, "amount": 0, "rule_id": "tax_pis_sn" }
  ],
  "totals": { "tax_base_total": 309.12, "tax_amount_total": 0, "fiscal_total": 309.12 },
  "warnings": [],
  "errors": [],
  "explanation": [
    "Operacao interna no MA.",
    "Empresa emissora no Simples Nacional.",
    "CFOP sugerido 5102 para venda interna de mercadoria adquirida de terceiros."
  ]
}
```

**Consolidado:**
```json
{
  "status": "valid",
  "document_type": "nfe",
  "operation_type": "sale",
  "items_count": 1,
  "totals": { "products_total": 309.12, "discount_total": 0, "freight_total": 0, "tax_base_total": 309.12, "tax_amount_total": 0, "document_total": 309.12 },
  "warnings": [],
  "errors": [],
  "requires_fiscal_review": false
}
```

**Com erro bloqueante:**
```json
{
  "status": "blocked",
  "errors": [
    { "code": "NCM_REQUIRED", "message": "Produto sem NCM cadastrado.", "product_id": "prd_0014", "severity": "blocking" }
  ],
  "requires_fiscal_review": true
}
```

## 9. Tributos e classificações

| Tributo | Escopo |
|---|---|
| ICMS | Operações com mercadorias |
| ICMS-ST | Substituição tributária quando aplicável |
| DIFAL | Operações interestaduais para consumidor final quando aplicável |
| FCP | Fundo de combate à pobreza quando aplicável |
| IPI | Produtos industrializados quando aplicável |
| PIS / COFINS | Contribuição federal |
| ISS | Serviços municipais |
| IRRF / CSLL | Retenção quando aplicável |
| INSS | Serviços específicos quando aplicável |

| Classificação | Uso |
|---|---|
| NCM | Produto |
| CEST | Substituição tributária |
| CFOP | Natureza fiscal da operação |
| CST | Tributação por regime normal |
| CSOSN | Tributação por Simples Nacional |
| CNAE | Perfil da empresa |
| Código de serviço | NFS-e |
| Código de benefício fiscal | Incentivos e reduções |

## 10. Regras fiscais

**Tipos:** `tax_rate_rule, cfop_rule, cst_rule, csosn_rule, st_rule, difal_rule, fcp_rule, benefit_rule, withholding_rule, service_tax_rule, validation_rule`

**Vigência obrigatória:** `valid_from, valid_until, source, version, status`

**Prioridade:** regra específica por contrato/cliente → por produto/NCM/CEST → por operação → por UF origem/destino → por regime tributário → padrão.

**Regra incerta:** quando não puder ser determinada com segurança, `requires_fiscal_review = true` — o sistema deve impedir automatismo cego em operações de risco.

## 11. Validações

**Cadastrais:** produto sem NCM ou com NCM inválido, produto sem CEST quando exigido, cliente sem CPF/CNPJ, cliente sem inscrição estadual quando exigida, endereço incompleto, UF origem/destino ausente, empresa sem regime tributário, CFOP incompatível com operação.

**De operação:** venda interna vs. interestadual, consumidor final vs. contribuinte, produto vs. serviço, devolução sem referência ao documento original, transferência entre empresas/unidades, item sem classificação fiscal, base de cálculo negativa, desconto maior que valor do item.

**De documento** (Tax Service valida requisitos; lifecycle pertence ao Fiscal Engine): NF-e, NFS-e, carta de correção, cancelamento, devolução.

## 12. APIs conceituais

```http
POST /platform/tax/simulate
POST /platform/tax/validate
POST /platform/tax/explain
POST /platform/tax/classification/suggest
POST /platform/tax/items/validate
GET  /platform/tax/rules?uf=MA&operation_type=sale&ncm=27101932
POST /platform/tax/impact/simulate
```

## 13. Modelo de dados

**Tabelas:** `platform.tax_rules, tax_rule_versions, tax_classifications, tax_profiles, tax_simulations, tax_decisions, tax_validation_results, tax_benefits, tax_operation_templates, tax_change_calendar`

**`tax_rules`:** `id, code, name, tax_type, operation_type, issuer_uf, recipient_uf, issuer_tax_regime, recipient_taxpayer_type, ncm, cest, cfop, cst, csosn, rate, base_reduction_percent, valid_from, valid_until, priority, status, source, created_at, updated_at`

**`tax_decisions`:** `id, context_hash, company_id, unit_id, operation_type, document_type, entity_type, entity_id, status, requires_fiscal_review, total_tax_amount, rules_applied, warnings, errors, created_at`

**`tax_classifications`:** `id, product_id, ncm, cest, default_cfop, default_cst, default_csosn, service_code, risk_level, review_status, valid_from, valid_until`

## 14. Eventos

**Publicados:** `tax.simulation.created, tax.validation.completed, tax.validation.blocked, tax.rule.created/updated/expired, tax.classification.updated, tax.review.required, tax.impact.simulated`

**Consumidos:** `product.created/updated, party.updated, sale.created/updated, purchase.received, invoice.issue_requested/cancel_requested, transfer.created, pricing.validation.completed, tax.calendar.updated`

## 15. Integração com outros serviços

- **Pricing Service** — fornece preço, desconto, acréscimo, total do item, condição comercial; Tax calcula tributos sobre esses valores.
- **Fiscal Engine** — usa Tax Service para validar documento antes de emitir, preencher campos fiscais, explicar rejeições previsíveis, exigir revisão fiscal.
- **Integration Service** — comunica com SEFAZ, prefeitura, provedores fiscais, marketplaces, bancos (quando exigência fiscal vinculada). Tax Service **não chama SEFAZ diretamente**.
- **Search Service** — indexa regras fiscais, classificações, documentos com rejeição, calendário fiscal, alertas de compliance.
- **AI Service** — usa Tax Service para explicar imposto/rejeição, simular impacto tributário, identificar cadastro fiscal incompleto, resumir mudanças fiscais.

## 16. IA

**Perguntas suportadas:** "Por que esta NF-e foi rejeitada?", "Qual CFOP devo usar nesta venda interna?", "Este produto precisa de CEST?", "Se vender para o Pará, muda o imposto?", "Quais produtos estão sem NCM?", "Essa operação exige revisão fiscal?"

**Tools candidatas:** `tax_simulate, tax_validate, tax_explain, tax_suggest_classification, tax_validate_item, tax_simulate_impact, tax_find_missing_classification`

**Qualidade de resposta** — evitar genérico ("O módulo fiscal cruza regras e sugere conformidade"); preferir específico e rastreável:
> "A rejeição ocorreu porque o produto PRD-0014 não possui CEST cadastrado, mas o NCM informado está vinculado a substituição tributária para essa operação. Corrija o cadastro fiscal do produto antes de reenviar a NF-e."

## 17. Permissões

**Recomendadas:** `tax.view, tax.simulate, tax.validate, tax.explain, tax.update_rule, tax.update_classification, tax.review, tax.view_sensitive_rules, tax.export, invoice.tax_validate, invoice.tax_override`

**Dados sensíveis** (nem todo usuário deve ver): regra fiscal interna completa, justificativas de contingência, simulações tributárias executivas, parâmetros fiscais de alto risco, overrides manuais.

## 18. Auditoria

**Auditar:** alteração de regra fiscal, alteração de NCM/CEST/CFOP padrão, override fiscal, validação bloqueante ignorada, simulação de impacto tributário, consulta de regra sensível, explicação fiscal por IA, cancelamento fiscal com impacto tributário.

**Campos:** `id, user_id, action, resource_type, resource_id, operation_type, document_type, rule_id, old_value, new_value, decision_id, created_at, metadata`

## 19. Observabilidade

**Métricas:** `tax_simulation_latency_ms, tax_validation_latency_ms, tax_blocked_count, tax_review_required_count, tax_missing_ncm_count, tax_missing_cest_count, tax_rule_not_found_count, tax_override_count, tax_rejection_prevented_count`

**Alertas:** produto sem NCM, produto sem CEST exigido, regra fiscal vencida ainda ativa, CFOP incompatível recorrente, muitas notas exigindo revisão fiscal, rejeição previsível não bloqueada, mudança fiscal futura impactando produtos relevantes.

## 20. Performance

| Fluxo | Meta (p95) |
|---|---:|
| Validar item fiscal | 150ms |
| Simular tributação da venda | 700ms |
| Explicar tributação | 1200ms |
| Simular impacto em lote | assíncrono |
| Validar documento antes de emissão | 1200ms |

**Cache permitido:** regras vigentes, classificações fiscais, perfis fiscais, templates de operação.

**Não cachear sem cuidado:** overrides recentes, regras com vigência próxima, simulações dependentes de contexto sensível, validações em processo de emissão.

## 21. Compliance e calendário fiscal

**Calendário:** mudanças fiscais futuras, vencimento de regras, obrigações acessórias relevantes, atualizações de classificação, alertas de reforma tributária (quando aplicável).

**Simulação de impacto** para mudança fiscal deve cobrir: produtos afetados, unidades afetadas, margem afetada, preço final afetado, risco de rejeição, necessidade de ajuste cadastral.

## 22. Riscos

| Risco | Mitigação |
|---|---|
| Tax virar emissor fiscal | Separar Tax Service, Fiscal Engine e Integration Service |
| Cálculo duplicado em telas | API única de simulação/validação |
| Regra vencida aplicada | Vigência obrigatória e alertas |
| NF-e rejeitada por cadastro incompleto | Validação antes da emissão |
| IA explicar imposto sem fonte | Facts estruturados e rule_id |
| Usuário sem permissão ver regra sensível | Permission Guard |
| Mudança fiscal quebrar vendas | Simulação de impacto e calendário |

## 23. Fora de escopo nesta versão

Motor fiscal completo de emissão, comunicação direta com SEFAZ, provedor fiscal definitivo, todas as regras tributárias brasileiras em detalhe, reforma tributária em profundidade, SPED completo, contabilidade fiscal completa, assinatura digital. Pertencem a Specs futuras do Fiscal Engine, Integration Service e Reporting/Compliance.

## 24. Critérios de aceite

- Tax Service simula tributação de uma venda; valida cadastro fiscal mínimo de produto e cliente.
- Sugere CFOP/CST/CSOSN quando há regra; retorna erros bloqueantes antes da emissão.
- Fiscal Engine consome Tax Service antes de emitir documento.
- Pricing Service fornece valores para base de cálculo.
- Integration Service permanece responsável pela comunicação externa.
- IA explica tributação usando facts estruturados.
- Regras fiscais têm vigência; alterações fiscais sensíveis são auditadas.
- Simulação de impacto tributário pode ser executada.

## 25. Próximos passos

1. Schema Prisma/PostgreSQL das tabelas fiscais.
2. Mapear operações fiscais iniciais da Premium Lub.
3. Contrato OpenAPI de simulação, validação e explicação.
4. Catálogo inicial de CFOP/CST/CSOSN/NCM/CEST.
5. Relacionamento com Fiscal Engine e NF-e.
6. Eventos de validação antes da emissão.
7. Spec complementar `integration.md`.