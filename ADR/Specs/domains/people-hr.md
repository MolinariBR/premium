# Spec — Dominio Pessoas+ e RH

Versao: 1.0  
Status: proposta operacional  
Data: 20/07/2026  
Base arquitetural: ADR-002, ADR-007, ADR-017, ADR-019B, ADR-019C, ADR-020, Stack.md, Specs/platform-services/permission-security.md, Specs/domains/commercial.md, Specs/domains/financial.md

## 1. Objetivo

Definir o Dominio Pessoas+ e RH do Premium Lub ERP.

Este dominio e responsavel por funcionario, perfil operacional, cargo, departamento, equipe, jornada, metas, performance, comissoes apuradas, folha, eSocial, documentos funcionais, ocorrencias, desenvolvimento e contexto humano da operacao.

Ele responde:

- Quem e esta pessoa dentro da empresa?
- Qual cargo ocupa?
- Qual unidade/departamento/equipe pertence?
- Qual jornada e escala?
- Quais metas possui?
- Como esta a performance?
- Qual comissao foi gerada?
- Qual comissao foi aprovada?
- Quais documentos funcionais existem?
- Quais eventos de folha/eSocial precisam de atencao?
- Quais permissoes funcionais deveriam refletir a funcao?
- Qual contexto deve aparecer no perfil do funcionario?

## 2. Limite de responsabilidade

Pessoas+ nao deve substituir Identity, Permission, Comercial, Financeiro ou Pricing.

| Responsabilidade | Dono |
|---|---|
| Perfil funcional, contrato de trabalho, cargo, departamento, equipe, folha e eSocial | Dominio Pessoas+ / People Engine |
| Login, credenciais, sessoes e identidade tecnica | Identity Service |
| Permissoes, papeis, escopo e autorizacao | Permission & Security Service |
| Venda, orcamento, vendedor da venda e lifecycle comercial | Commercial Engine |
| Comissao calculada por item/venda | Pricing Service / Comercial |
| Pagamento de comissao, folha e provisoes financeiras | Financial Engine quando houver efeito financeiro |
| Documentos, holerites, contratos e anexos | File Service |
| Comunicacao com funcionario | Communication Service |
| Integracao com eSocial, ponto externo ou folha externa | Integration Service |
| Auditoria de dados sensiveis | Audit Service |
| Relatorios e espelhos | Reporting & Print |

## 3. Problema

Em ERP tradicional, usuario, funcionario, vendedor, parceiro, folha, permissao e comissao costumam ficar espalhados em cadastros diferentes.

Isso gera:

- usuario com login ativo, mas sem contexto funcional claro;
- vendedor com vendas, mas sem perfil de performance;
- comissao visivel em vendas, mas sem ciclo de apuracao;
- metas soltas em dashboards;
- folha e eSocial isolados da operacao real;
- departamento sem leitura de produtividade;
- permissao confundida com cargo;
- dados sensiveis expostos para usuario errado;
- perfil do funcionario parecendo cadastro burocratico, nao hub operacional.

Pessoas+ deve transformar o funcionario em uma entidade viva do ERP: identidade funcional, contexto, performance, folha e relacao com a operacao.

## 4. Decisao

O Premium Lub ERP deve implementar um People Engine como motor especializado para o ciclo funcional.

Fluxo conceitual:

```text
Pessoa entra na empresa
↓
People Engine cria vinculo funcional
↓
Identity cria ou vincula usuario tecnico
↓
Permission define papeis e escopos
↓
Departamentos, equipes, metas e jornada sao configurados
↓
Eventos operacionais alimentam performance
↓
Pricing/Comercial publicam comissoes geradas
↓
People Engine apura metas, comissoes e folha funcional
↓
Financeiro registra efeitos financeiros quando aplicavel
↓
eSocial/folha recebem eventos por Integration Service
↓
Perfil, Analytics, Search e IA recebem read models autorizados
```

Pessoas+ e o dono do contexto funcional. Identity e Permission continuam donos de autenticação e autorização.

## 5. Principios

### 5.1 Pessoa nao e apenas usuario

Um usuario pode existir para login.

Um funcionario precisa ter:

- vinculo;
- cargo;
- unidade;
- departamento;
- equipe;
- lideranca;
- jornada;
- status funcional;
- responsabilidades;
- dados trabalhistas quando aplicavel.

### 5.2 Cargo nao e permissao

Cargo descreve funcao.

Permissao autoriza acoes.

O cargo pode sugerir papeis, mas Permission Service decide o acesso final.

### 5.3 Perfil e hub operacional

O perfil deve consolidar:

- identidade;
- contatos;
- cargo;
- equipe;
- metas;
- desempenho;
- comissoes;
- atividade recente;
- documentos permitidos;
- indicadores pessoais;
- relacao com departamentos e unidades.

### 5.4 Comissao precisa de ciclo

Comissao nao deve ser apenas numero em venda.

Ela precisa ter:

- origem;
- regra;
- periodo;
- status;
- aprovacao quando necessario;
- pagamento/provisao quando aplicavel;
- auditoria.

### 5.5 Folha e eSocial sao sensiveis

Dados de folha, salario, afastamento, eventos legais e documentos pessoais exigem permissao forte, auditoria e minimo acesso.

### 5.6 Dados operacionais devem ser separados de dados sensiveis

Performance comercial pode aparecer no perfil quando permitido.

Dados trabalhistas e folha devem aparecer apenas para perfis autorizados.

## 6. Capacidades

### 6.1 Funcionarios

Deve permitir:

- cadastrar funcionario;
- vincular pessoa existente;
- vincular usuario tecnico;
- definir unidade;
- definir departamento;
- definir cargo;
- definir equipe;
- definir gestor;
- definir status;
- definir data de admissao;
- definir tipo de contrato;
- definir contatos;
- anexar documentos;
- inativar/desligar.

### 6.2 Perfil do funcionario

Deve permitir:

- visualizar capa do perfil;
- foto/avatar;
- nome;
- cargo;
- unidade;
- departamento;
- contatos permitidos;
- resumo do mes;
- metas;
- vendas/comissoes quando aplicavel;
- atividade recente;
- equipe;
- documentos autorizados;
- historico funcional;
- configuracoes pessoais.

### 6.3 Departamentos e equipes

Deve permitir:

- criar departamento;
- vincular funcionarios;
- vincular gestor;
- criar equipe;
- definir escopo de unidade;
- acompanhar metas;
- acompanhar produtividade;
- abrir detalhe do departamento;
- visualizar pessoas, atividades e indicadores.

### 6.4 Metas

Deve permitir:

- criar meta individual;
- criar meta por equipe;
- criar meta por unidade;
- definir periodo;
- definir indicador;
- definir valor alvo;
- acompanhar realizado;
- calcular progresso;
- registrar revisao;
- auditar alteracoes.

### 6.5 Comissoes

Deve permitir:

- receber comissao calculada de Comercial/Pricing;
- agrupar por periodo;
- agrupar por venda;
- agrupar por vendedor;
- exibir status;
- aprovar;
- contestar;
- bloquear;
- enviar para folha/financeiro;
- auditar.

### 6.6 Jornada, ponto e escala

Deve permitir:

- jornada padrao;
- escala;
- ausencia;
- atraso;
- banco de horas quando aplicavel;
- ocorrencia de ponto;
- integracao com sistema externo de ponto;
- relacao com produtividade operacional.

### 6.7 Folha

Deve permitir:

- cadastro de eventos de folha;
- pre-processamento;
- descontos;
- beneficios;
- comissoes;
- adicionais;
- provisoes;
- fechamento;
- holerite;
- exportacao/integracao.

O pagamento financeiro final pertence ao Financeiro.

### 6.8 eSocial

Deve permitir:

- cadastro de eventos;
- fila de eventos;
- validacao;
- envio via Integration Service;
- status;
- rejeicao;
- reprocessamento;
- comprovantes;
- auditoria.

### 6.9 Ocorrencias funcionais

Deve permitir:

- advertencia;
- elogio;
- afastamento;
- ferias;
- treinamento;
- promocao;
- transferencia de unidade;
- alteracao de cargo;
- desligamento;
- ocorrencia de ponto;
- observacao de gestor.

## 7. Entidades principais

### 7.1 Entidades do dominio

```text
person_profile
employee
employee_contract
employee_position
department
team
employee_team_membership
employee_manager_relation
work_schedule
time_record
absence
employee_goal
goal_progress
commission_statement
commission_line
payroll_period
payroll_event
payroll_statement
employee_document
employee_occurrence
employee_activity
esocial_event
esocial_batch
employee_performance_snapshot
```

### 7.2 Entidades reutilizadas

| Entidade | Origem |
|---|---|
| Usuario tecnico | Identity Service |
| Papel/permissao/escopo | Permission & Security |
| Venda/orcamento | Commercial Engine |
| Comissao calculada | Pricing Service / Comercial |
| Pagamento/provisao | Financial Engine |
| Unidade | Organizational Engine |
| Arquivos/documentos | File Service |
| Mensagens | Communication Service |
| Eventos legais externos | Integration Service |

## 8. Lifecycles

### 8.1 Funcionario

```text
candidate
↓
pre_admission
↓
active
```

Estados alternativos:

```text
on_leave
suspended
transferred
terminated
inactive
```

### 8.2 Meta

```text
draft
↓
active
↓
measuring
↓
closed
```

Estados alternativos:

```text
cancelled
revised
disputed
```

### 8.3 Comissao

```text
generated
↓
pending_review
↓
approved
↓
sent_to_payroll_or_finance
↓
settled
```

Estados alternativos:

```text
blocked
contested
cancelled
adjusted
```

### 8.4 Folha

```text
open
↓
collecting_events
↓
calculating
↓
under_review
↓
closed
```

Estados alternativos:

```text
reopened
cancelled
integration_pending
```

### 8.5 eSocial

```text
created
↓
validated
↓
sent
↓
accepted
```

Estados alternativos:

```text
rejected
pending_correction
cancelled
reprocessed
```

## 9. Processos principais

### 9.1 Admissao

1. Pessoa e cadastrada.
2. Funcionario e criado com vinculo funcional.
3. Cargo, unidade, departamento e equipe sao definidos.
4. Identity cria ou vincula usuario tecnico.
5. Permission recebe papeis e escopos iniciais.
6. Documentos sao anexados.
7. Eventos de folha/eSocial sao preparados quando aplicavel.

### 9.2 Alteracao de cargo ou departamento

1. RH ou gestor solicita alteracao.
2. Permission valida permissao.
3. People Engine registra novo cargo/departamento.
4. Permission pode receber sugestao de ajuste de papeis.
5. Metas e equipes sao reavaliadas.
6. Auditoria registra antes/depois.

### 9.3 Apuracao de comissao

1. Comercial/Pricing publica comissao gerada.
2. People Engine agrupa por funcionario e periodo.
3. Regras de elegibilidade sao aplicadas.
4. Comissao fica pendente de revisao quando necessario.
5. Gestor aprova ou bloqueia.
6. Financeiro/Folha recebe efeito quando aplicavel.

### 9.4 Fechamento de folha

1. Periodo de folha e aberto.
2. Eventos funcionais sao coletados.
3. Jornada, ausencia, beneficios e comissoes sao consolidados.
4. Folha e calculada ou integrada.
5. Revisao e aprovada.
6. Financeiro recebe provisoes/pagamentos.
7. Documentos sao gerados e armazenados.

### 9.5 Envio eSocial

1. Evento eSocial e criado.
2. People Engine valida campos obrigatorios.
3. Integration Service envia ao provedor.
4. Retorno e registrado.
5. Rejeicao abre fila de atencao.
6. Comprovante e armazenado.

### 9.6 Perfil operacional

1. Usuario abre perfil.
2. People Engine monta contexto funcional.
3. Read models agregam metas, vendas, comissoes e atividade.
4. Permission filtra dados sensiveis.
5. UI exibe abas e cards autorizados.

## 10. UI/UX operacional

### 10.1 Pagina Pessoas+

A pagina deve funcionar como hub de pessoas, nao apenas cadastro.

Deve conter:

- busca por funcionario, cargo, equipe, unidade ou departamento;
- filtros por unidade, departamento, cargo e status;
- tabela/lista de pessoas;
- visao de organograma quando util;
- cards compactos de indicadores;
- drawer ou pagina de perfil;
- fila de atencao `!`;
- leitura de pessoas `?`.

### 10.2 Perfil estilo rede social corporativa

O perfil deve parecer uma identidade operacional:

- foto/avatar;
- nome;
- cargo;
- unidade;
- departamento;
- tempo de empresa;
- contatos permitidos;
- abas;
- resumo do mes;
- metas;
- comissoes;
- atividade recente;
- equipe/conexoes internas;
- documentos quando autorizado.

Abas recomendadas:

- Sobre.
- Atividade.
- Metas.
- Comissoes.
- Equipe.
- Documentos.
- Folha.
- eSocial.

Abas sensiveis devem aparecer apenas com permissao.

### 10.3 Pagina de perfil `/perfil`

Quando o usuario abre o proprio perfil, a tela deve priorizar:

- identidade;
- preferencias;
- metas pessoais;
- desempenho permitido;
- documentos do proprio usuario;
- configuracoes;
- seguranca;
- logout.

Ela nao deve virar painel administrativo de RH.

### 10.4 Departamentos

Detalhe de departamento deve mostrar:

- nome;
- gestor;
- unidade;
- pessoas;
- equipes;
- indicadores;
- metas;
- atividades;
- pendencias;
- relacao com processos.

### 10.5 Fila de atencao

Botao compacto `!` abre drawer com:

- documentos vencendo;
- admissoes pendentes;
- eventos eSocial rejeitados;
- folha pendente;
- comissoes em revisao;
- funcionarios sem cargo/equipe;
- ausencia sem justificativa;
- meta sem responsavel;
- permissoes desalinhadas com cargo.

### 10.6 Leitura de pessoas

Botao compacto `?` abre explicacoes:

- o que significa cada status;
- por que uma comissao esta bloqueada;
- por que uma meta esta em risco;
- qual pendencia impede fechamento;
- diferenca entre cargo, papel e permissao;
- quais dados sao sensiveis.

## 11. APIs conceituais

```http
GET /people/employees
POST /people/employees
GET /people/employees/{employee_id}
PATCH /people/employees/{employee_id}
POST /people/employees/{employee_id}/activate
POST /people/employees/{employee_id}/terminate
GET /people/employees/{employee_id}/profile
GET /people/departments
POST /people/departments
GET /people/departments/{department_id}
GET /people/teams
POST /people/teams
GET /people/goals
POST /people/goals
POST /people/goals/{goal_id}/close
GET /people/commissions
POST /people/commissions/{statement_id}/approve
POST /people/commissions/{statement_id}/contest
GET /people/payroll-periods
POST /people/payroll-periods
POST /people/payroll-periods/{period_id}/close
GET /people/esocial/events
POST /people/esocial/events/{event_id}/send
POST /people/esocial/events/{event_id}/retry
```

## 12. Eventos

### 12.1 Eventos publicados

```text
people.employee_created
people.employee_activated
people.employee_updated
people.employee_transferred
people.employee_terminated
people.department_updated
people.team_updated
people.goal_created
people.goal_progress_updated
people.goal_closed
people.commission_statement_created
people.commission_approved
people.commission_contested
people.commission_blocked
people.payroll_period_opened
people.payroll_period_closed
people.esocial_event_created
people.esocial_event_sent
people.esocial_event_accepted
people.esocial_event_rejected
people.document_uploaded
people.occurrence_created
```

### 12.2 Eventos consumidos

```text
identity.user_created
permission.role_assigned
commercial.sale_closed
commercial.sale_cancelled
pricing.commission_generated
financial.payment_settled
logistics.delivery_completed
inventory.count_session_closed
file.available
integration.esocial_response_received
```

## 13. Permissoes

Permissoes minimas:

- `people.employee.view`
- `people.employee.create`
- `people.employee.update`
- `people.employee.terminate`
- `people.profile.view`
- `people.department.view`
- `people.department.manage`
- `people.team.view`
- `people.team.manage`
- `people.goal.view`
- `people.goal.manage`
- `people.commission.view`
- `people.commission.approve`
- `people.commission.contest`
- `people.payroll.view`
- `people.payroll.manage`
- `people.esocial.view`
- `people.esocial.manage`
- `people.document.view`
- `people.document.manage`
- `people.sensitive.view`
- `people.export`

Permissoes sensiveis:

- ver salario;
- alterar cargo;
- alterar gestor;
- desligar funcionario;
- aprovar comissao;
- bloquear comissao;
- fechar folha;
- enviar evento eSocial;
- ver documento pessoal;
- exportar dados de pessoas;
- ver performance de outra unidade.

## 14. Inteligencia artificial

O Copiloto de Pessoas+ deve responder respeitando o escopo do usuario e separando dados operacionais de dados sensiveis.

Perguntas esperadas:

- "Por que esta comissao esta bloqueada?"
- "Quem esta perto de bater a meta?"
- "Qual vendedor precisa de apoio hoje?"
- "Quais eventos eSocial estao rejeitados?"
- "O que falta para fechar a folha?"
- "Esse funcionario pode acessar esta unidade?"
- "Quem lidera vendas na filial?"
- "Qual departamento esta com mais pendencias?"

Tools candidatas:

```text
people_get_employee_profile
people_get_department
people_list_goals
people_get_goal_progress
people_get_commission_statement
people_explain_commission_status
people_list_payroll_pending
people_list_esocial_pending
people_get_team_performance
people_explain_access_alignment
```

Resposta ruim:

```text
O modulo de pessoas recomenda revisar indicadores internos.
```

Resposta melhor:

```text
A comissao de Carlos esta pendente porque duas vendas do periodo ainda estao com status financeiro em aberto. Assim que forem baixadas ou liberadas pelo financeiro, R$ 150,48 entram na apuracao do mes.
```

## 15. Indicadores

Indicadores minimos:

- funcionarios ativos;
- funcionarios por unidade;
- funcionarios por departamento;
- admissões no periodo;
- desligamentos no periodo;
- metas ativas;
- metas em risco;
- comissoes geradas;
- comissoes pendentes;
- comissoes aprovadas;
- folha em aberto;
- eventos eSocial pendentes;
- eventos eSocial rejeitados;
- documentos vencendo;
- ausencias;
- atrasos;
- produtividade por funcao;
- performance por equipe.

## 16. Auditoria

Auditar:

- criacao de funcionario;
- alteracao cadastral;
- alteracao de cargo;
- alteracao de unidade;
- alteracao de departamento;
- alteracao de gestor;
- admissao;
- desligamento;
- upload/download de documento;
- consulta de dado sensivel;
- criacao/alteracao de meta;
- aprovacao/bloqueio de comissao;
- fechamento de folha;
- envio eSocial;
- exportacao.

Dados obrigatorios:

- usuario executor;
- funcionario afetado;
- campo alterado;
- valor anterior;
- valor novo;
- motivo quando sensivel;
- unidade;
- horario;
- correlation id.

## 17. Observabilidade

Metricas:

```text
people_employee_profile_latency_ms
people_goal_progress_update_latency_ms
people_commission_statement_count
people_commission_blocked_count
people_payroll_close_latency_minutes
people_esocial_event_rejected_count
people_document_expiring_count
people_sensitive_access_count
people_permission_alignment_issue_count
```

Alertas:

- evento eSocial rejeitado;
- folha travada;
- comissao bloqueada acima do normal;
- documento vencendo;
- funcionario ativo sem cargo;
- funcionario ativo sem unidade;
- permissao desalinhada com cargo;
- consulta sensivel fora do padrao;
- meta em risco de nao fechamento.

## 18. Regras de consistencia

- Funcionario ativo precisa ter unidade, cargo e departamento.
- Cargo nao concede permissao automaticamente.
- Permissao precisa ser validada pelo Permission Service.
- Dados sensiveis exigem permissao e auditoria.
- Comissao deve ter origem rastreavel.
- Comissao paga nao pode ser alterada sem ajuste.
- Folha fechada nao pode receber alteracao sem reabertura auditada.
- eSocial rejeitado deve abrir pendencia.
- Desligamento deve revisar acessos.
- Documento pessoal deve ser protegido por escopo.
- Perfil publico interno nao deve exibir dados de folha sem permissao.

## 19. UI/UX esperada

Pessoas+ deve ter menos cara de cadastro e mais cara de central de identidade operacional.

Deve conter:

- pagina de pessoas com busca e filtros;
- perfil detalhado estilo rede social corporativa;
- abas por contexto;
- cards compactos e acionaveis;
- drawer para dados administrativos;
- area de performance sem poluir cadastro;
- folha/eSocial isolados por permissao;
- indicadores de pendencia claros;
- acoes sensiveis com confirmacao;
- responsividade para desktop e tablet.

O que evitar:

- misturar perfil publico com folha;
- exibir salario em cards gerais;
- repetir desempenho comercial em varias telas;
- transformar perfil em dashboard executivo;
- usar cargo como permissao;
- esconder pendencia critica dentro de abas profundas;
- mostrar dados de outra unidade sem escopo.

## 20. Criterios de aceite

Este Spec sera considerado implementado quando:

- People Engine controlar funcionario, cargo, equipe, departamento, metas, comissao apurada, folha e eSocial.
- Identity continuar dono de login e credenciais.
- Permission continuar dono de autorizacao.
- Perfil exibir dados conforme escopo.
- Dados sensiveis exigirem permissao e auditoria.
- Comissao tiver lifecycle proprio.
- Folha tiver periodo e fechamento.
- eSocial tiver fila, status, rejeicao e reprocessamento.
- Departamento tiver detalhe operacional.
- IA responder com contexto de pessoa/equipe sem violar permissao.
- Eventos alimentarem Search, Analytics e read models.

## 21. Fora de escopo nesta versao

Nao sera definido agora:

- admissao digital juridicamente completa;
- assinatura eletronica final;
- motor completo de folha brasileira;
- integracao final com provedor eSocial;
- universidade corporativa completa;
- avaliacao de desempenho 360 completa;
- recrutamento e selecao completo.

## 22. Proximos passos

1. Criar Spec do Dominio CRM/Relacionamento.
2. Criar Spec do Dominio Oficina.
3. Criar Spec do Dominio Marketing.
4. Mapear pagina atual de `/pessoas-mais` contra este spec.
5. Mapear pagina atual de `/perfil` contra este spec.
