# Spec — Localization Service

Versao: 1.0  
Status: proposta operacional  
Data: 20/07/2026  
Base arquitetural: ADR-005, ADR-006, ADR-017, ADR-019B, ADR-019C, ADR-020, Stack.md, Specs/platform-services/permission-security.md, Specs/platform-services/cache.md, Specs/platform-services/tax.md, Specs/platform-services/reporting-print.md, Specs/domains/organization.md

## 1. Objetivo

Definir o Localization Service do Premium Lub ERP.

Este Platform Service e responsavel por localidade, idioma, fuso horario, moeda, formatos numericos, formatos de data/hora, endereco, UF/cidade, calendario comercial, feriados, unidades de medida, formatos fiscais e regionalizacao de exibicao.

Ele atende:

- web;
- mobile;
- relatorios;
- impressao;
- documentos fiscais;
- financeiro;
- analytics;
- IA;
- comunicacao;
- busca;
- unidades;
- logistica;
- cadastro de clientes, fornecedores e funcionarios.

## 2. Limite de responsabilidade

Localization Service padroniza como contexto regional e formatos sao resolvidos.

Ele nao substitui dominio fiscal, organizacional ou financeiro.

| Responsabilidade | Dono |
|---|---|
| Locale, idioma, fuso, moeda, formatos, calendario, UF/cidade e unidades de medida | Localization Service |
| Hierarquia de grupo, empresa, unidade, departamento e equipe | Dominio Organizacao |
| Regras tributarias, CFOP, CST/CSOSN, NCM e compliance fiscal | Tax Service / Fiscal Domain |
| Valor financeiro, transacao, conta e baixa | Financial Domain |
| Geracao de PDF, relatorio e impressao | Reporting & Print |
| Template e mensagem externa | Communication Service |
| Permissao por escopo | Permission & Security |
| Cache de preferencias e lookup regional | Cache Service |
| Endereco como entidade/local fisico operacional | Place / Dominio dono |

## 3. Problema

Sem Localization Service, formatos e contexto regional tendem a aparecer espalhados no frontend, backend, relatorios e integrações.

Isso gera:

- data exibida com fuso errado;
- fechamento diario diferente entre unidades;
- moeda formatada de forma inconsistente;
- CPF/CNPJ/telefone mascarados em lugares diferentes;
- enderecos incompletos;
- cidade/UF sem padrao;
- relatorios com formato divergente da tela;
- IA interpretando periodo incorreto;
- filtros por "hoje", "este mes" e "ontem" com resultados diferentes;
- documentos e mensagens com locale improvisado;
- dificuldade para expandir para novas regioes.

Localization Service deve centralizar regras regionais de exibicao e contexto.

## 4. Decisao

O Premium Lub ERP deve implementar Localization Service como Platform Service transversal.

Fluxo conceitual:

```text
Usuario / Unidade / Documento / Processo solicita exibicao ou calculo regional
↓
Localization resolve locale, fuso, moeda e calendario
↓
Servico dono calcula ou busca dado
↓
Localization formata resposta para aplicacao, relatorio, mensagem ou IA
↓
Audit/Observability registram quando houver acao sensivel ou erro relevante
```

O sistema deve separar:

```text
dado armazenado
↓
dado calculado
↓
dado exibido conforme localidade
```

## 5. Principios

### 5.1 Armazenar normalizado, exibir localizado

Banco deve guardar datas, valores, medidas e codigos de forma normalizada.

Aplicacoes exibem conforme locale, fuso, moeda e contexto organizacional.

### 5.2 Fuso horario e decisao de negocio

Fechamento de caixa, vencimento, SLA, metas, relatórios e agenda devem usar fuso definido por unidade, empresa ou grupo.

### 5.3 Locale nao deve alterar a verdade

Mudar idioma ou formato de exibicao nao altera fonte da verdade.

### 5.4 Formato fiscal deve ser consistente

CPF, CNPJ, IE, IM, CEP, telefone, chave NF-e e inscricoes devem seguir formatadores oficiais internos.

### 5.5 Periodo relativo precisa de contexto

Termos como:

- hoje;
- ontem;
- este mes;
- semana atual;
- dia util;
- fechamento do dia;
- horario comercial;

devem ser resolvidos com base em fuso, calendario e unidade.

### 5.6 IA deve receber contexto temporal explícito

Prompt, tool e read model usados pela IA devem receber:

- data absoluta;
- fuso;
- periodo inicial;
- periodo final;
- unidade;
- calendario aplicado.

## 6. Capacidades

### 6.1 Locale e idioma

Deve permitir:

- definir locale padrao do grupo;
- definir locale por usuario;
- definir idioma por usuario;
- definir fallback;
- formatar textos padronizados;
- suportar portugues do Brasil como padrao inicial;
- preparar expansao futura para outros idiomas.

### 6.2 Fuso horario

Deve permitir:

- definir fuso do grupo;
- definir fuso por empresa;
- definir fuso por unidade;
- definir fuso por usuario;
- resolver fuso efetivo por processo;
- converter datas para exibicao;
- preservar timestamp tecnico em UTC;
- calcular periodo operacional por unidade.

### 6.3 Moeda e numeros

Deve permitir formatar:

- moeda;
- percentual;
- quantidade;
- peso;
- volume;
- distancia;
- preco unitario;
- custo;
- margem;
- comissao;
- juros;
- multa;
- desconto.

### 6.4 Endereco e territorio

Deve padronizar:

- pais;
- UF;
- municipio;
- codigo IBGE quando aplicavel;
- bairro;
- logradouro;
- numero;
- complemento;
- CEP;
- coordenadas;
- regiao comercial;
- regiao logistica;
- territorio de venda.

### 6.5 Calendario comercial

Deve permitir:

- calendario do grupo;
- calendario por unidade;
- feriados nacionais;
- feriados estaduais;
- feriados municipais;
- horario comercial;
- dias uteis;
- excecoes de funcionamento;
- escala especial;
- datas de fechamento;
- janelas de SLA.

### 6.6 Mascaras e validadores de exibicao

Deve oferecer formatacao para:

- CPF;
- CNPJ;
- CEP;
- telefone;
- placa;
- chave NF-e;
- nota fiscal;
- boleto/linha digitavel quando aplicavel;
- conta bancaria;
- agencia;
- Pix quando aplicavel.

Validacao juridica ou fiscal continua no dominio dono.

### 6.7 Unidades de medida

Deve padronizar:

- unidade;
- caixa;
- litro;
- mililitro;
- quilo;
- grama;
- metro;
- quilometro;
- hora;
- dia;
- peca;
- kit;
- pacote.

Conversao de unidade que impacta estoque, compra ou venda deve ser executada pelo dominio responsavel usando regras aprovadas.

### 6.8 Textos sistemicos

Deve centralizar termos padronizados de interface e relatorio quando houver risco de divergencia.

Exemplos:

- "NF-e";
- "NFS-e";
- "Orcamento";
- "Transacao";
- "Baixa";
- "Unidade";
- "Centro de resultado";
- "Fila de atencao";
- "Saldo Flex";

## 7. Entidades

### 7.1 locale_profile

Representa perfil de localizacao.

Campos minimos:

- `id`
- `name`
- `locale`
- `language`
- `country`
- `currency`
- `timezone`
- `date_format`
- `time_format`
- `number_format`
- `first_day_of_week`
- `status`
- `created_at`
- `updated_at`

### 7.2 organization_locale_setting

Representa configuracao regional por escopo organizacional.

Campos minimos:

- `id`
- `organization_node_id`
- `locale_profile_id`
- `timezone`
- `currency`
- `business_calendar_id`
- `address_format_id`
- `inherits_from_parent`
- `override_reason`
- `created_at`
- `updated_at`

### 7.3 user_locale_preference

Representa preferencia do usuario.

Campos minimos:

- `id`
- `user_id`
- `locale`
- `language`
- `timezone`
- `number_format`
- `date_format`
- `time_format`
- `created_at`
- `updated_at`

### 7.4 business_calendar

Representa calendario operacional.

Campos minimos:

- `id`
- `name`
- `organization_scope`
- `timezone`
- `working_days`
- `business_hours`
- `holiday_source`
- `closing_time`
- `created_at`
- `updated_at`

### 7.5 Outras entidades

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

### 8.1 Datas

Regras:

- timestamps tecnicos devem ser armazenados em UTC;
- data operacional deve preservar fuso de origem quando relevante;
- data fiscal deve respeitar regras fiscais do documento;
- vencimento deve preservar data de negocio, nao apenas timestamp;
- periodo de dashboard deve declarar `period_start`, `period_end` e `timezone`.

### 8.2 Valores financeiros

Regras:

- valores devem ser armazenados em decimal adequado;
- moeda deve ser explicita quando houver chance de expansao futura;
- formatacao de moeda acontece na borda de apresentacao;
- calculo financeiro nao deve depender de string formatada.

### 8.3 Enderecos

Regras:

- endereco deve preservar componentes separados;
- texto completo deve ser derivado;
- municipio e UF devem ser codificados quando possivel;
- coordenada deve ser armazenada separada do endereco textual;
- formatacao para exibicao nao substitui Place ou cadastro de cliente.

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

### 10.1 Eventos consumidos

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

### 10.2 Eventos publicados

```text
localization.profile_created
localization.profile_updated
localization.user_preference_updated
localization.organization_setting_updated
localization.business_calendar_updated
localization.period_resolved
localization.format_failed
```

## 11. Permissoes

Permissoes iniciais:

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

Regras:

- Usuario pode alterar suas preferencias quando permitido.
- Configuracao regional de unidade exige escopo administrativo.
- Alteracao de calendario comercial deve ser auditada.
- Mudanca de fuso de unidade deve exigir justificativa.
- IA deve receber contexto regional autorizado pelo escopo do usuario.

## 12. UI/UX esperada

### 12.1 Usuarios comuns

Usuarios comuns devem perceber localizacao por:

- datas corretas;
- moeda correta;
- horarios consistentes;
- filtros por periodo confiaveis;
- enderecos legiveis;
- documentos formatados corretamente.

Nao deve existir tela complexa de localizacao para usuario comum.

### 12.2 Administracao

Tela administrativa deve permitir:

- definir locale do grupo;
- configurar fuso por unidade;
- configurar calendario comercial;
- gerenciar feriados e excecoes;
- revisar formatos regionais;
- testar periodo relativo;
- testar renderizacao de endereco;
- visualizar onde existe sobrescrita.

Padrao visual:

- tabela compacta de unidades;
- cards de configuracao atual;
- drawer para edicao;
- indicacao de heranca;
- historico de alteracao;
- alerta para impacto em relatorios e fechamentos.

## 13. IA e MCP

### 13.1 Papel da IA

IA pode:

- explicar periodo usado em uma analise;
- converter pedido do usuario em periodo absoluto;
- interpretar "este mes" conforme unidade;
- explicar divergencia de horario;
- formatar resposta com moeda e data corretas;
- alertar quando uma pergunta mistura unidades com fusos diferentes;
- sugerir ajuste de calendario operacional.

IA nao deve:

- assumir fuso sem contexto;
- usar data relativa sem resolver periodo;
- alterar calendario sem permissao;
- alterar fuso de unidade sem aprovacao quando politica exigir;
- interpretar texto formatado como dado financeiro autoritativo.

### 13.2 Tools conceituais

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

### 13.3 Exemplo de resposta esperada

Pergunta:

```text
Como esta a venda de hoje em Sao Luis?
```

Resposta esperada:

```text
Vou considerar hoje como 20/07/2026 no fuso America/Belem,
com periodo operacional de 08:00 a 18:00 da unidade Sao Luis.
Com esse recorte, a venda acumulada e R$ 42.870,00.
```

## 14. Observabilidade

Metricas minimas:

- resolucoes de locale por minuto;
- erros de formatacao;
- erros de periodo relativo;
- cache hit de localizacao;
- alteracoes de calendario;
- alteracoes de fuso;
- chamadas de IA com periodo resolvido;
- chamadas com fallback aplicado;
- inconsistencias de endereco detectadas.

Logs minimos:

- locale resolvido;
- fallback aplicado;
- periodo resolvido;
- fuso ausente;
- calendario ausente;
- endereco invalido;
- formatacao falhou;
- alteracao de configuracao regional.

## 15. Auditoria

Deve auditar:

- alteracao de locale do grupo;
- alteracao de fuso de unidade;
- alteracao de calendario comercial;
- alteracao de feriado;
- alteracao de formato fiscal;
- alteracao administrativa de unidade de medida;
- uso de periodo resolvido em relatorio sensivel;
- alteracao que impacte fechamento financeiro, fiscal ou SLA.

Nao precisa auditar cada formatacao simples de data ou moeda.

## 16. Relacao com dominios

### 16.1 Financeiro

Financeiro usa Localization para:

- moeda;
- data de vencimento;
- data de baixa;
- periodo de caixa;
- relatorios;
- exibicao de juros, multa e desconto.

### 16.2 Fiscal

Fiscal usa Localization para:

- municipio;
- UF;
- codigo regional;
- fuso de emissao;
- formatos de documento;
- endereco fiscal.

### 16.3 Comercial

Comercial usa Localization para:

- data de venda;
- horario de atendimento;
- moeda;
- formato de desconto;
- territorio comercial;
- endereco de cliente.

### 16.4 Logistica

Logistica usa Localization para:

- endereco;
- rota;
- regiao;
- horario de entrega;
- janela operacional;
- distancia.

### 16.5 Analytics e IA

Analytics e IA usam Localization para:

- periodo absoluto;
- fuso;
- unidade;
- moeda;
- comparacao entre regioes;
- textos de resposta.

## 17. Criterios de aceite

1. Todo periodo relativo e resolvido com fuso e unidade.
2. Timestamps tecnicos sao armazenados em UTC.
3. Datas de negocio preservam contexto operacional quando necessario.
4. Moeda e numero sao formatados por Localization, nao manualmente por tela.
5. Endereco completo e derivado de componentes estruturados.
6. Calendario comercial permite feriados e excecoes por unidade.
7. Relatorios e telas usam o mesmo contexto de formato.
8. IA recebe periodo absoluto e fuso ao analisar dados.
9. Alteracao de fuso, calendario e formato critico e auditada.
10. Localization nao substitui Tax, Financial, Organization ou Place.

## 18. Fora do escopo

Nao pertence ao Localization Service:

- calcular imposto;
- validar regra fiscal;
- controlar estrutura organizacional;
- controlar permissao;
- manter fonte da verdade de endereco operacional;
- calcular rota logistica;
- executar financeiro;
- traduzir conteudo livre de usuario;
- substituir templates do Communication Service;
- substituir Reporting & Print.

## 19. Riscos

| Risco | Mitigacao |
|---|---|
| Fuso errado em fechamento | Resolver periodo por unidade e auditar alteracoes |
| Formatos duplicados no frontend | SDK/helper unico consumindo Localization |
| IA responder com periodo ambiguo | Exigir periodo absoluto em contexto |
| Endereco virar string livre | Componentes estruturados e formatacao derivada |
| Calendario comercial divergente | Fonte unica e heranca organizacional |
| Locale usado como regra fiscal | Separar Localization de Tax/Fiscal |
| Mudanca regional quebrar relatorio | Versionamento e testes de renderizacao |

## 20. Resultado esperado

Localization Service deve reduzir divergencia visual, erro de periodo, ambiguidade regional e inconsistencias de exibicao.

O resultado esperado e uma camada unica para localidade, tempo, moeda, endereco, calendario e formatos regionais, reutilizavel por web, mobile, relatorios, IA e dominios do ERP.
