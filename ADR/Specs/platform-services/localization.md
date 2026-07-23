# Spec — Localization Service

Versão: 1.0
Status: proposta operacional
Data: 20/07/2026
Base arquitetural: ADR-005, ADR-006, ADR-017, ADR-019B, ADR-019C, ADR-020, Stack.md, Specs/platform-services/permission-security.md, Specs/platform-services/cache.md, Specs/platform-services/tax.md, Specs/platform-services/reporting-print.md, Specs/domains/organization.md

## 1. Objetivo

Definir o Localization Service do Lub System: Platform Service responsável por locale, idioma, fuso horário, moeda, formatos numéricos, formatos de data/hora, endereço, UF/cidade, calendário comercial, feriados, unidades de medida, formatos fiscais e regionalização de exibição.

Atende: web, mobile, relatórios, impressão, documentos fiscais, financeiro, analytics, IA, comunicação, busca, unidades, logística e cadastro de clientes, fornecedores e funcionários.

## 2. Limite de responsabilidade

Localization Service padroniza como contexto regional e formatos são resolvidos — não substitui domínio fiscal, organizacional ou financeiro.

| Responsabilidade | Dono |
|---|---|
| Locale, idioma, fuso, moeda, formatos, calendário, UF/cidade e unidades de medida | Localization Service |
| Hierarquia de grupo, empresa, unidade, departamento e equipe | Domínio Organização |
| Regras tributárias, CFOP, CST/CSOSN, NCM e compliance fiscal | Tax Service / Fiscal Domain |
| Valor financeiro, transação, conta e baixa | Financial Domain |
| Geração de PDF, relatório e impressão | Reporting & Print |
| Template e mensagem externa | Communication Service |
| Permissão por escopo | Permission & Security |
| Cache de preferências e lookup regional | Cache Service |
| Endereço como entidade/local físico operacional | Place / Domínio dono |

## 3. Problema

Sem Localization Service, formatos e contexto regional tendem a aparecer espalhados no frontend, backend, relatórios e integrações, gerando: data exibida com fuso errado, fechamento diário divergente entre unidades, moeda formatada de forma inconsistente, CPF/CNPJ/telefone mascarados de formas diferentes, endereços incompletos, cidade/UF sem padrão, relatórios com formato divergente da tela, IA interpretando período incorreto, filtros por "hoje"/"este mês"/"ontem" com resultados diferentes, documentos e mensagens com locale improvisado e dificuldade para expandir para novas regiões.

Localization Service deve centralizar regras regionais de exibição e contexto.

## 4. Decisão

Implementar Localization Service como Platform Service transversal.

```text
Usuário / Unidade / Documento / Processo solicita exibição ou cálculo regional
↓
Localization resolve locale, fuso, moeda e calendário
↓
Serviço dono calcula ou busca dado
↓
Localization formata resposta para aplicação, relatório, mensagem ou IA
↓
Audit/Observability registram quando houver ação sensível ou erro relevante
```

Separação de camadas:

```text
dado armazenado → dado calculado → dado exibido conforme localidade
```

## 5. Princípios

**5.1 Armazenar normalizado, exibir localizado** — banco guarda datas, valores, medidas e códigos de forma normalizada; aplicações exibem conforme locale, fuso, moeda e contexto organizacional.

**5.2 Fuso horário é decisão de negócio** — fechamento de caixa, vencimento, SLA, metas, relatórios e agenda usam fuso definido por unidade, empresa ou grupo.

**5.3 Locale não altera a verdade** — mudar idioma ou formato de exibição não altera a fonte da verdade.

**5.4 Formato fiscal deve ser consistente** — CPF, CNPJ, IE, IM, CEP, telefone, chave NF-e e inscrições seguem formatadores oficiais internos.

**5.5 Período relativo precisa de contexto** — termos como hoje, ontem, este mês, semana atual, dia útil, fechamento do dia e horário comercial devem ser resolvidos com base em fuso, calendário e unidade.

**5.6 IA deve receber contexto temporal explícito** — prompt, tool e read model usados pela IA recebem data absoluta, fuso, período inicial, período final, unidade e calendário aplicado.

## 6. Capacidades

**6.1 Locale e idioma** — definir locale padrão do grupo, locale/idioma por usuário, fallback; formatar textos padronizados; português do Brasil como padrão inicial, com expansão futura preparada para outros idiomas.

**6.2 Fuso horário** — definir fuso por grupo, empresa, unidade e usuário; resolver fuso efetivo por processo; converter datas para exibição; preservar timestamp técnico em UTC; calcular período operacional por unidade.

**6.3 Moeda e números** — formatar moeda, percentual, quantidade, peso, volume, distância, preço unitário, custo, margem, comissão, juros, multa e desconto.

**6.4 Endereço e território** — padronizar país, UF, município, código IBGE quando aplicável, bairro, logradouro, número, complemento, CEP, coordenadas, região comercial, região logística e território de venda.

**6.5 Calendário comercial** — calendário do grupo e por unidade; feriados nacionais, estaduais e municipais; horário comercial; dias úteis; exceções de funcionamento; escala especial; datas de fechamento; janelas de SLA.

**6.6 Máscaras e validadores de exibição** — formatação de CPF, CNPJ, CEP, telefone, placa, chave NF-e, nota fiscal, boleto/linha digitável quando aplicável, conta bancária, agência e Pix quando aplicável. Validação jurídica ou fiscal continua no domínio dono.

**6.7 Unidades de medida** — padronizar unidade, caixa, litro, mililitro, quilo, grama, metro, quilômetro, hora, dia, peça, kit, pacote. Conversão que impacta estoque, compra ou venda é executada pelo domínio responsável usando regras aprovadas.

**6.8 Textos sistêmicos** — centralizar termos padronizados de interface e relatório quando houver risco de divergência (ex.: "NF-e", "NFS-e", "Orçamento", "Transação", "Baixa", "Unidade", "Centro de resultado", "Fila de atenção", "Saldo Flex").

## 7. Entidades

**`locale_profile`** — perfil de localização. Campos: `id, name, locale, language, country, currency, timezone, date_format, time_format, number_format, first_day_of_week, status, created_at, updated_at`

**`organization_locale_setting`** — configuração regional por escopo organizacional. Campos: `id, organization_node_id, locale_profile_id, timezone, currency, business_calendar_id, address_format_id, inherits_from_parent, override_reason, created_at, updated_at`

**`user_locale_preference`** — preferência do usuário. Campos: `id, user_id, locale, language, timezone, number_format, date_format, time_format, created_at, updated_at`

**`business_calendar`** — calendário operacional. Campos: `id, name, organization_scope, timezone, working_days, business_hours, holiday_source, closing_time, created_at, updated_at`

Outras entidades:
```text
holiday
regional_code
city_registry
state_registry
address_format
measurement_unit
measurement_conversion_rule
localized_label
timezone_rule
```

## 8. Regras de armazenamento

**Datas** — timestamps técnicos em UTC; data operacional preserva fuso de origem quando relevante; data fiscal respeita regras fiscais do documento; vencimento preserva data de negócio, não apenas timestamp; período de dashboard declara `period_start`, `period_end` e `timezone`.

**Valores financeiros** — valores armazenados em decimal adequado; moeda explícita quando houver chance de expansão futura; formatação de moeda acontece na borda de apresentação; cálculo financeiro não depende de string formatada.

**Endereços** — componentes separados preservados; texto completo é derivado; município e UF codificados quando possível; coordenada armazenada separada do endereço textual; formatação para exibição não substitui Place ou cadastro de cliente.

## 9. APIs conceituais

```text
GET /localization/profile
GET /localization/effective-context
GET /localization/timezones
GET /localization/countries
GET /localization/states
GET /localization/cities
GET /localization/business-calendar
POST /localization/format/date
POST /localization/format/number
POST /localization/format/currency
POST /localization/format/document
POST /localization/resolve-period
POST /localization/validate-address-format
PATCH /localization/user-preferences
PATCH /localization/organization-settings/{organization_node_id}
```

## 10. Eventos

**Consumidos:**
```text
organization.node_created
organization.node_updated
organization.unit_timezone_changed
organization.settings_changed
identity.user_created
identity.user_updated
permission.scope_changed
report.template_render_requested
communication.template_render_requested
analytics.dashboard_period_requested
ai.context_requested
```

**Publicados:**
```text
localization.profile_created
localization.profile_updated
localization.user_preference_updated
localization.organization_setting_updated
localization.business_calendar_updated
localization.period_resolved
localization.format_failed
```

## 11. Permissões

```text
localization.profile.view
localization.profile.manage
localization.organization_setting.view
localization.organization_setting.manage
localization.user_preference.view
localization.user_preference.manage
localization.calendar.view
localization.calendar.manage
localization.registry.view
localization.registry.manage
```

Regras: usuário altera suas próprias preferências quando permitido; configuração regional de unidade exige escopo administrativo; alteração de calendário comercial é auditada; mudança de fuso de unidade exige justificativa; IA recebe contexto regional autorizado pelo escopo do usuário.

## 12. UI/UX esperada

**Usuários comuns** percebem localização por datas corretas, moeda correta, horários consistentes, filtros por período confiáveis, endereços legíveis e documentos formatados corretamente — não deve existir tela complexa de localização para usuário comum.

**Administração** — tela deve permitir definir locale do grupo, configurar fuso por unidade, configurar calendário comercial, gerenciar feriados e exceções, revisar formatos regionais, testar período relativo, testar renderização de endereço e visualizar onde existe sobrescrita.

Padrão visual: tabela compacta de unidades, cards de configuração atual, drawer para edição, indicação de herança, histórico de alteração, alerta para impacto em relatórios e fechamentos.

## 13. IA e MCP

IA pode: explicar período usado em uma análise, converter pedido do usuário em período absoluto, interpretar "este mês" conforme unidade, explicar divergência de horário, formatar resposta com moeda e data corretas, alertar quando uma pergunta mistura unidades com fusos diferentes, sugerir ajuste de calendário operacional.

IA não deve: assumir fuso sem contexto, usar data relativa sem resolver período, alterar calendário sem permissão, alterar fuso de unidade sem aprovação quando política exigir, interpretar texto formatado como dado financeiro autoritativo.

Tools conceituais:
```text
localization_get_effective_context
localization_resolve_period
localization_format_currency
localization_format_date
localization_get_business_calendar
localization_list_holidays
localization_explain_period
localization_validate_address
```

Exemplo de resposta esperada — pergunta: `Como está a venda de hoje em São Luís?`

```text
Vou considerar hoje como 20/07/2026 no fuso America/Belem,
com periodo operacional de 08:00 a 18:00 da unidade Sao Luis.
Com esse recorte, a venda acumulada e R$ 42.870,00.
```

## 14. Observabilidade

Métricas: resoluções de locale por minuto, erros de formatação, erros de período relativo, cache hit de localização, alterações de calendário, alterações de fuso, chamadas de IA com período resolvido, chamadas com fallback aplicado, inconsistências de endereço detectadas.

Logs: locale resolvido, fallback aplicado, período resolvido, fuso ausente, calendário ausente, endereço inválido, formatação falhou, alteração de configuração regional.

## 15. Auditoria

Auditar: alteração de locale do grupo, alteração de fuso de unidade, alteração de calendário comercial, alteração de feriado, alteração de formato fiscal, alteração administrativa de unidade de medida, uso de período resolvido em relatório sensível, alteração que impacte fechamento financeiro, fiscal ou SLA.

Não precisa auditar cada formatação simples de data ou moeda.

## 16. Relação com domínios

- **Financeiro**: moeda, data de vencimento, data de baixa, período de caixa, relatórios, exibição de juros/multa/desconto.
- **Fiscal**: município, UF, código regional, fuso de emissão, formatos de documento, endereço fiscal.
- **Comercial**: data de venda, horário de atendimento, moeda, formato de desconto, território comercial, endereço de cliente.
- **Logística**: endereço, rota, região, horário de entrega, janela operacional, distância.
- **Analytics e IA**: período absoluto, fuso, unidade, moeda, comparação entre regiões, textos de resposta.

## 17. Critérios de aceite

1. Todo período relativo é resolvido com fuso e unidade.
2. Timestamps técnicos são armazenados em UTC.
3. Datas de negócio preservam contexto operacional quando necessário.
4. Moeda e número são formatados por Localization, não manualmente por tela.
5. Endereço completo é derivado de componentes estruturados.
6. Calendário comercial permite feriados e exceções por unidade.
7. Relatórios e telas usam o mesmo contexto de formato.
8. IA recebe período absoluto e fuso ao analisar dados.
9. Alteração de fuso, calendário e formato crítico é auditada.
10. Localization não substitui Tax, Financial, Organization ou Place.

## 18. Fora do escopo

Não pertence ao Localization Service: calcular imposto, validar regra fiscal, controlar estrutura organizacional, controlar permissão, manter fonte da verdade de endereço operacional, calcular rota logística, executar financeiro, traduzir conteúdo livre de usuário, substituir templates do Communication Service, substituir Reporting & Print.

## 19. Riscos

| Risco | Mitigação |
|---|---|
| Fuso errado em fechamento | Resolver período por unidade e auditar alterações |
| Formatos duplicados no frontend | SDK/helper único consumindo Localization |
| IA responder com período ambíguo | Exigir período absoluto em contexto |
| Endereço virar string livre | Componentes estruturados e formatação derivada |
| Calendário comercial divergente | Fonte única e herança organizacional |
| Locale usado como regra fiscal | Separar Localization de Tax/Fiscal |
| Mudança regional quebrar relatório | Versionamento e testes de renderização |

## 20. Resultado esperado

Localization Service deve reduzir divergência visual, erro de período, ambiguidade regional e inconsistências de exibição — uma camada única para localidade, tempo, moeda, endereço, calendário e formatos regionais, reutilizável por web, mobile, relatórios, IA e domínios do ERP.