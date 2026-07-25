# Spec — Domínio Pessoas+ e RH

Versão: 1.0
Status: proposta operacional
Data: 20/07/2026
Base arquitetural: ADR-002, ADR-007, ADR-017, ADR-019B, ADR-019C, ADR-020, Stack.md, Specs/platform-services/permission-security.md, Specs/domains/commercial.md, Specs/domains/financial.md

## 1. Objetivo

Definir o Domínio Pessoas+ e RH do Lub System: responsável por funcionário, perfil operacional, cargo, departamento, equipe, jornada, metas, performance, comissões apuradas, folha, eSocial, documentos funcionais, ocorrências, desenvolvimento e contexto humano da operação.

Responde: quem é esta pessoa dentro da empresa, qual cargo ocupa, qual unidade/departamento/equipe pertence, qual jornada e escala, quais metas possui, como está a performance, qual comissão foi gerada/aprovada, quais documentos funcionais existem, quais eventos de folha/eSocial precisam de atenção, quais permissões funcionais deveriam refletir a função, e qual contexto deve aparecer no perfil do funcionário.

## 2. Limite de responsabilidade

Pessoas+ não substitui Identity, Permission, Comercial, Financeiro ou Pricing.

| Responsabilidade | Dono |
|---|---|
| Perfil funcional, contrato de trabalho, cargo, departamento, equipe, folha e eSocial | Domínio Pessoas+ / People Engine |
| Login, credenciais, sessões e identidade técnica | Identity Service |
| Permissões, papéis, escopo e autorização | Permission & Security Service |
| Venda, orçamento, vendedor da venda e lifecycle comercial | Commercial Engine |
| Comissão calculada por item/venda | Pricing Service / Comercial |
| Pagamento de comissão, folha e provisões financeiras | Financial Engine quando houver efeito financeiro |
| Documentos, holerites, contratos e anexos | File Service |
| Comunicação com funcionário | Communication Service |
| Integração com eSocial, ponto externo ou folha externa | Integration Service |
| Auditoria de dados sensíveis | Audit Service |
| Relatórios e espelhos | Reporting & Print |

## 3. Problema

Em ERP tradicional, usuário, funcionário, vendedor, parceiro, folha, permissão e comissão costumam ficar espalhados em cadastros diferentes. Isso gera: usuário com login ativo mas sem contexto funcional claro, vendedor com vendas mas sem perfil de performance, comissão visível em vendas mas sem ciclo de apuração, metas soltas em dashboards, folha e eSocial isolados da operação real, departamento sem leitura de produtividade, permissão confundida com cargo, dados sensíveis expostos para usuário errado, e perfil do funcionário parecendo cadastro burocrático em vez de hub operacional.

Pessoas+ deve transformar o funcionário em uma entidade viva do ERP: identidade funcional, contexto, performance, folha e relação com a operação.

## 4. Decisão

Implementar um People Engine como motor especializado para o ciclo funcional.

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

Pessoas+ é o dono do contexto funcional. Identity e Permission continuam donos de autenticação e autorização.

## 5. Princípios

**5.1 Pessoa não é apenas usuário** — um funcionário precisa ter vínculo, cargo, unidade, departamento, equipe, liderança, jornada, status funcional, responsabilidades e dados trabalhistas quando aplicável.

**5.2 Cargo não é permissão** — cargo descreve função, permissão autoriza ações; o cargo pode sugerir papéis, mas Permission Service decide o acesso final.

**5.3 Perfil é hub operacional** — deve consolidar identidade, contatos, cargo, equipe, metas, desempenho, comissões, atividade recente, documentos permitidos, indicadores pessoais e relação com departamentos/unidades.

**5.4 Comissão precisa de ciclo** — não é apenas número em venda; precisa de origem, regra, período, status, aprovação quando necessário, pagamento/provisão quando aplicável e auditoria.

**5.5 Folha e eSocial são sensíveis** — dados de folha, salário, afastamento, eventos legais e documentos pessoais exigem permissão forte, auditoria e mínimo acesso.

**5.6 Dados operacionais devem ser separados de dados sensíveis** — performance comercial pode aparecer no perfil quando permitido; dados trabalhistas e folha aparecem apenas para perfis autorizados.

## 6. Capacidades

**6.1 Funcionários** — cadastrar, vincular pessoa existente e usuário técnico, definir unidade/departamento/cargo/equipe/gestor/status/data de admissão/tipo de contrato/contatos, anexar documentos, inativar/desligar.

**6.2 Perfil do funcionário** — capa com foto/avatar/nome/cargo/unidade/departamento, contatos permitidos, resumo do mês, metas, vendas/comissões quando aplicável, atividade recente, equipe, documentos autorizados, histórico funcional, configurações pessoais.

**6.3 Departamentos e equipes** — criar departamento, vincular funcionários e gestor, criar equipe, definir escopo de unidade, acompanhar metas e produtividade, abrir detalhe com pessoas/atividades/indicadores.

**6.4 Metas** — criar meta individual/equipe/unidade, definir período/indicador/valor alvo, acompanhar realizado, calcular progresso, registrar revisão, auditar alterações.

**6.5 Comissões** — receber comissão calculada de Comercial/Pricing, agrupar por período/venda/vendedor, exibir status, aprovar, contestar, bloquear, enviar para folha/financeiro, auditar.

**6.6 Jornada, ponto e escala** — jornada padrão, escala, ausência, atraso, banco de horas quando aplicável, ocorrência de ponto, integração com sistema externo de ponto, relação com produtividade operacional.

**6.7 Folha** — cadastro de eventos, pré-processamento, descontos, benefícios, comissões, adicionais, provisões, fechamento, holerite, exportação/integração. O pagamento financeiro final pertence ao Financeiro.

**6.8 eSocial** — cadastro de eventos, fila, validação, envio via Integration Service, status, rejeição, reprocessamento, comprovantes, auditoria.

**6.9 Ocorrências funcionais** — advertência, elogio, afastamento, férias, treinamento, promoção, transferência de unidade, alteração de cargo, desligamento, ocorrência de ponto, observação de gestor.

## 7. Entidades principais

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

Entidades reutilizadas:

| Entidade | Origem |
|---|---|
| Usuário técnico | Identity Service |
| Papel/permissão/escopo | Permission & Security |
| Venda/orçamento | Commercial Engine |
| Comissão calculada | Pricing Service / Comercial |
| Pagamento/provisão | Financial Engine |
| Unidade | Organizational Engine |
| Arquivos/documentos | File Service |
| Mensagens | Communication Service |
| Eventos legais externos | Integration Service |

## 8. Lifecycles

**Funcionário:** `candidate → pre_admission → active`
Estados alternativos: `on_leave, suspended, transferred, terminated, inactive`

**Meta:** `draft → active → measuring → closed`
Estados alternativos: `cancelled, revised, disputed`

**Comissão:** `generated → pending_review → approved → sent_to_payroll_or_finance → settled`
Estados alternativos: `blocked, contested, cancelled, adjusted`

**Folha:** `open → collecting_events → calculating → under_review → closed`
Estados alternativos: `reopened, cancelled, integration_pending`

**eSocial:** `created → validated → sent → accepted`
Estados alternativos: `rejected, pending_correction, cancelled, reprocessed`

## 9. Processos principais

**Admissão:** pessoa é cadastrada → funcionário criado com vínculo funcional → cargo/unidade/departamento/equipe definidos → Identity cria/vincula usuário técnico → Permission recebe papéis e escopos iniciais → documentos anexados → eventos de folha/eSocial preparados quando aplicável.

**Alteração de cargo ou departamento:** RH/gestor solicita → Permission valida → People Engine registra novo cargo/departamento → Permission pode sugerir ajuste de papéis → metas e equipes reavaliadas → auditoria registra antes/depois.

**Apuração de comissão:** Comercial/Pricing publica comissão gerada → People Engine agrupa por funcionário e período → regras de elegibilidade aplicadas → comissão pendente de revisão quando necessário → gestor aprova ou bloqueia → Financeiro/Folha recebe efeito quando aplicável.

**Fechamento de folha:** período aberto → eventos funcionais coletados → jornada/ausência/benefícios/comissões consolidados → folha calculada ou integrada → revisão aprovada → Financeiro recebe provisões/pagamentos → documentos gerados e armazenados.

**Envio eSocial:** evento criado → People Engine valida campos obrigatórios → Integration Service envia ao provedor → retorno registrado → rejeição abre fila de atenção → comprovante armazenado.

**Perfil operacional:** usuário abre perfil → People Engine monta contexto funcional → read models agregam metas/vendas/comissões/atividade → Permission filtra dados sensíveis → UI exibe abas e cards autorizados.

## 10. UI/UX operacional

**Página Pessoas+** funciona como hub de pessoas, não apenas cadastro: busca por funcionário/cargo/equipe/unidade/departamento, filtros por unidade/departamento/cargo/status, tabela/lista de pessoas, visão de organograma quando útil, cards compactos de indicadores, drawer ou página de perfil, fila de atenção `!`, leitura de pessoas `?`.

**Perfil estilo rede social corporativa** — foto/avatar, nome, cargo, unidade, departamento, tempo de empresa, contatos permitidos, abas, resumo do mês, metas, comissões, atividade recente, equipe/conexões internas, documentos quando autorizado.

Abas recomendadas: Sobre, Atividade, Metas, Comissões, Equipe, Documentos, Folha, eSocial. Abas sensíveis aparecem apenas com permissão.

**Página `/perfil`** (próprio usuário) prioriza: identidade, preferências, metas pessoais, desempenho permitido, documentos próprios, configurações, segurança, logout — não deve virar painel administrativo de RH.

**Departamentos** — detalhe mostra: nome, gestor, unidade, pessoas, equipes, indicadores, metas, atividades, pendências, relação com processos.

**Fila de atenção `!`** — documentos vencendo, admissões pendentes, eventos eSocial rejeitados, folha pendente, comissões em revisão, funcionários sem cargo/equipe, ausência sem justificativa, meta sem responsável, permissões desalinhadas com cargo.

**Leitura de pessoas `?`** — o que significa cada status, por que uma comissão está bloqueada, por que uma meta está em risco, qual pendência impede fechamento, diferença entre cargo/papel/permissão, quais dados são sensíveis.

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

**Publicados:**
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

**Consumidos:**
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

## 13. Permissões

Mínimas: `people.employee.view, people.employee.create, people.employee.update, people.employee.terminate, people.profile.view, people.department.view, people.department.manage, people.team.view, people.team.manage, people.goal.view, people.goal.manage, people.commission.view, people.commission.approve, people.commission.contest, people.payroll.view, people.payroll.manage, people.esocial.view, people.esocial.manage, people.document.view, people.document.manage, people.sensitive.view, people.export`.

Sensíveis: ver salário, alterar cargo, alterar gestor, desligar funcionário, aprovar comissão, bloquear comissão, fechar folha, enviar evento eSocial, ver documento pessoal, exportar dados de pessoas, ver performance de outra unidade.

## 14. Inteligência artificial

O Copiloto de Pessoas+ responde respeitando o escopo do usuário e separando dados operacionais de dados sensíveis.

Perguntas esperadas: "Por que esta comissão está bloqueada?", "Quem está perto de bater a meta?", "Qual vendedor precisa de apoio hoje?", "Quais eventos eSocial estão rejeitados?", "O que falta para fechar a folha?", "Esse funcionário pode acessar esta unidade?", "Quem lidera vendas na filial?", "Qual departamento está com mais pendências?"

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

Resposta ruim: "O módulo de pessoas recomenda revisar indicadores internos."
Resposta melhor: "A comissão de Carlos está pendente porque duas vendas do período ainda estão com status financeiro em aberto. Assim que forem baixadas ou liberadas pelo financeiro, R$ 150,48 entram na apuração do mês."

## 15. Indicadores

Funcionários ativos, funcionários por unidade/departamento, admissões e desligamentos no período, metas ativas e em risco, comissões geradas/pendentes/aprovadas, folha em aberto, eventos eSocial pendentes/rejeitados, documentos vencendo, ausências, atrasos, produtividade por função, performance por equipe.

## 16. Auditoria

Auditar: criação de funcionário, alteração cadastral, alteração de cargo/unidade/departamento/gestor, admissão, desligamento, upload/download de documento, consulta de dado sensível, criação/alteração de meta, aprovação/bloqueio de comissão, fechamento de folha, envio eSocial, exportação.

Dados obrigatórios: usuário executor, funcionário afetado, campo alterado, valor anterior, valor novo, motivo quando sensível, unidade, horário, correlation id.

## 17. Observabilidade

Métricas: `people_employee_profile_latency_ms, people_goal_progress_update_latency_ms, people_commission_statement_count, people_commission_blocked_count, people_payroll_close_latency_minutes, people_esocial_event_rejected_count, people_document_expiring_count, people_sensitive_access_count, people_permission_alignment_issue_count`.

Alertas: evento eSocial rejeitado, folha travada, comissão bloqueada acima do normal, documento vencendo, funcionário ativo sem cargo/unidade, permissão desalinhada com cargo, consulta sensível fora do padrão, meta em risco de não fechamento.

## 18. Regras de consistência

Funcionário ativo precisa ter unidade, cargo e departamento. Cargo não concede permissão automaticamente — a permissão precisa ser validada pelo Permission Service. Dados sensíveis exigem permissão e auditoria. Comissão deve ter origem rastreável e, uma vez paga, não pode ser alterada sem ajuste. Folha fechada não pode receber alteração sem reabertura auditada. eSocial rejeitado abre pendência. Desligamento deve revisar acessos. Documento pessoal deve ser protegido por escopo. Perfil público interno não deve exibir dados de folha sem permissão.

## 19. UI/UX esperada

Pessoas+ deve ter menos cara de cadastro e mais cara de central de identidade operacional. Deve conter: página de pessoas com busca e filtros, perfil detalhado estilo rede social corporativa, abas por contexto, cards compactos e acionáveis, drawer para dados administrativos, área de performance sem poluir cadastro, folha/eSocial isolados por permissão, indicadores de pendência claros, ações sensíveis com confirmação, responsividade para desktop e tablet.

Evitar: misturar perfil público com folha, exibir salário em cards gerais, repetir desempenho comercial em várias telas, transformar perfil em dashboard executivo, usar cargo como permissão, esconder pendência crítica dentro de abas profundas, mostrar dados de outra unidade sem escopo.

## 20. Critérios de aceite

- People Engine controla funcionário, cargo, equipe, departamento, metas, comissão apurada, folha e eSocial.
- Identity continua dono de login e credenciais.
- Permission continua dono de autorização.
- Perfil exibe dados conforme escopo.
- Dados sensíveis exigem permissão e auditoria.
- Comissão tem lifecycle próprio.
- Folha tem período e fechamento.
- eSocial tem fila, status, rejeição e reprocessamento.
- Departamento tem detalhe operacional.
- IA responde com contexto de pessoa/equipe sem violar permissão.
- Eventos alimentam Search, Analytics e read models.

## 21. Fora de escopo nesta versão

Admissão digital juridicamente completa, assinatura eletrônica final, motor completo de folha brasileira, integração final com provedor eSocial, universidade corporativa completa, avaliação de desempenho 360 completa, recrutamento e seleção completo.

## 22. Próximos passos

1. Criar Spec do Domínio CRM/Relacionamento.
2. Criar Spec do Domínio Oficina.
3. Criar Spec do Domínio Marketing.
4. Mapear página atual de `/pessoas-mais` contra este spec.
5. Mapear página atual de `/perfil` contra este spec.