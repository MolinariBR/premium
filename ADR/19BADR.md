# ADR-019B — Business Process Orchestrator (BPO)

> **Projeto:** Lub System
> **Versão:** 1.0
> **Status:** Aceito
> **Data:** 20/07/2026
> **Autor:** Tria Inova
> **Tipo:** Arquitetura de Referência
> **Relacionamentos:**
> - Architecture Blueprint
> - ADR-001 — Arquitetura Orientada a Processos de Negócio
> - ADR-003 — Workflow Engine e Event Bus
> - ADR-004 — Business Rules Engine
> - ADR-008 — Modelo Universal de Documentos
> - ADR-010 — Modelo Universal de Transações
> - ADR-016 — Modelo Universal de Lifecycle
> - ADR-018 — Approval Engine
> - ADR-019 — Communication Engine
> - ADR-019A — Padrão Arquitetural dos Core Engines

---

# 1. Objetivo

Este ADR define o **Business Process Orchestrator (BPO)**.

O BPO é a camada responsável por coordenar a execução completa de um processo de negócio, conectando Workflow, Business Rules, Platform Services, Engines, Transactions e Events sem acoplar os domínios entre si.

Ele não substitui o Workflow Engine, o Business Rules Engine, nem os Engines especializados. Ele coordena a execução de um processo inteiro.

---

# 2. Motivação

Os ADRs anteriores definiram componentes essenciais da plataforma: Workflow Engine, Event Bus, Business Rules Engine, Approval Engine, Communication Engine, Documents, Transactions, Resources.

Entretanto, processos reais exigem coordenação entre vários desses componentes. Exemplo:

```
Venda → Validar cliente → Validar margem → Solicitar aprovação
  → Reservar estoque → Gerar financeiro → Emitir NF-e
  → Calcular comissão → Enviar recibo → Publicar eventos
```

Nenhum módulo deve conhecer todos esses passos. Sem uma camada de orquestração, a lógica tende a ficar espalhada entre telas, módulos, serviços e integrações.

---

# 3. Decisão Arquitetural

Todo processo de negócio composto será coordenado pelo **Business Process Orchestrator**:

```
Document → Workflow Engine → Business Process Orchestrator
  → Business Rules → Platform Services → Engines → Transactions → Events
```

O BPO recebe o contexto do processo, consulta regras, aciona serviços autorizados, acompanha resultados e devolve o controle ao Workflow.

---

# 4. Filosofia

**Workflow** responde: "qual é o próximo passo?" **Business Rules** responde: "este passo pode acontecer e sob quais condições?" **Engines** executam: "como realizar uma capacidade especializada?" **BPO** coordena: "como executar o processo completo sem acoplar os participantes?"

---

# 5. O que o BPO é

O BPO é uma camada de coordenação. Ele sabe: qual processo está em andamento, qual documento originou o processo, qual etapa do Workflow está ativa, quais regras devem ser consultadas, quais serviços devem ser acionados, quais transações foram produzidas, quais eventos foram publicados e qual estado final deve ser devolvido ao Workflow.

---

# 6. O que o BPO não é

O BPO não executa regra de negócio diretamente, não calcula imposto, não calcula comissão, não baixa estoque, não envia mensagem diretamente, não aprova nada sozinho e não grava estado permanente ignorando Transactions. Ele apenas coordena componentes especializados.

---

# 7. Fluxo Conceitual

```
Process Request → Load Context → Validate Rules → Resolve Required Services
  → Execute Steps → Collect Results → Create Transactions
  → Publish Events → Return Workflow Decision
```

---

# 8. Process Context

Todo processo coordenado pelo BPO possui um contexto estruturado: `process_id`, `document_id`, `document_type`, `workflow_id`, `workflow_step`, `organization_id`, `initiator_id`, `channel`, `resources`, `attributes`, `rules_context`, `execution_metadata`.

Esse contexto evita que cada serviço precise reconstruir a realidade do processo por conta própria.

---

# 9. Process Definition

Processos serão definidos por configuração. Exemplo:

```
Processo: Venda Balcão
Documento: Pedido de Venda
Workflow: Cotado → Reservado → Faturado → Emitido → Recebido → Concluído
```

Cada etapa pode definir: regras obrigatórias, serviços necessários, transações esperadas, eventos de saída, compensações possíveis, aprovações necessárias, comunicações automáticas, integrações externas.

---

# 10. Integração com Workflow

O Workflow continua sendo dono do fluxo documental. O BPO executa a etapa solicitada pelo Workflow:

```
Workflow → Solicita execução da etapa → BPO
  → Executa coordenação → Workflow recebe resultado
```

O Workflow não precisa conhecer Approval, Communication, Fiscal, Estoque ou Financeiro em detalhes. Em processos compostos, o Workflow não chama Platform Services ou Domain Engines diretamente — ele solicita a execução da etapa ao BPO, que coordena regras, serviços, engines, transações, eventos e compensações.

Para transições documentais simples, o Workflow pode apenas registrar a mudança de estado e publicar eventos, sem acionar uma orquestração composta.

---

# 11. Integração com Business Rules

O BPO sempre consulta o Business Rules Engine antes de executar decisões relevantes. Exemplos de perguntas: "pode vender abaixo da margem?", "precisa de aprovação do gerente?", "cliente pode comprar no prazo?", "deve reservar estoque?", "deve emitir NF-e agora?"

O BRE decide. O BPO coordena a execução da decisão.

---

# 12. Integração com Platform Services

O BPO utiliza Platform Services por contratos padronizados: Approval Service, Communication Service, Integration Service, Audit Service, Scheduler Service, Search Service, AI Service, Analytics Service.

O BPO não conhece implementação interna desses serviços — ele conhece apenas contratos.

---

# 13. Integração com Engines de Domínio

Engines de domínio continuam responsáveis por capacidades especializadas. Exemplos:

- **Commercial Engine** — calcular política comercial, aplicar campanha, calcular comissão.
- **Stock Engine** — reservar estoque, liberar reserva, confirmar saída.
- **Fiscal Engine** — preparar emissão fiscal, validar dados fiscais, conduzir lifecycle fiscal, solicitar cálculo ao Tax Service, solicitar comunicação externa ao Integration Service.
- **Financial Engine** — gerar recebíveis, baixar títulos, conciliar pagamentos.

O BPO apenas coordena a chamada e consolida o resultado.

---

# 14. Transactions

Nenhuma alteração permanente ocorre diretamente pelo BPO. Alterações permanentes continuam ocorrendo por Transactions:

```
BPO → Engine → Transaction → Resource Projection
```

O BPO pode solicitar a criação de transações, mas não substitui o Transaction Model.

---

# 15. Events

Cada execução coordenada pelo BPO deve gerar eventos, como: `ProcessStarted`, `ProcessStepCompleted`, `ProcessStepFailed`, `ProcessWaitingApproval`, `ProcessCompleted`, `ProcessCompensated`.

Esses eventos alimentam auditoria, analytics, comunicação, integrações e IA.

---

# 16. Compensação

Processos compostos podem falhar parcialmente. Por isso, cada etapa crítica deve declarar uma estratégia de compensação. Exemplos:

```
Reservar estoque → Falha ao emitir NF-e → Liberar reserva
Gerar conta a receber → Venda cancelada → Criar transação de estorno
```

Compensação nunca apaga histórico — ela cria novos eventos e transações compensatórias.

---

# 17. Idempotência

Toda execução do BPO deve ser idempotente. Se uma etapa for solicitada duas vezes por falha de rede, retry ou duplicidade externa, o resultado não poderá duplicar estoque, financeiro, comissão ou comunicação.

Cada execução deve possuir: `process_id`, `step_id`, `idempotency_key`, `status`, `resultado`, `timestamps`.

---

# 18. Estados de Execução

Uma execução coordenada pode estar em estados como: Created, Running, WaitingRules, WaitingApproval, WaitingExternalService, PartiallyCompleted, Completed, Failed, Compensating, Compensated, Canceled.

Esses estados pertencem à execução do processo, não substituem o Lifecycle dos Resources nem o Workflow dos Documents.

---

# 19. Observabilidade

O BPO deve registrar: tempo total do processo, tempo por etapa, serviços acionados, decisões do BRE, aprovações solicitadas, transações geradas, eventos publicados, falhas, retries, compensações.

Esses dados alimentam Analytics e permitem identificar gargalos operacionais.

---

# 20. Exemplo — Venda Balcão

**Documento:** Pedido de Venda. **Etapa:** Receber.

**BPO:**
1. Carrega contexto do pedido.
2. Consulta regras comerciais.
3. Valida cliente.
4. Confirma estoque.
5. Solicita financeiro.
6. Solicita fiscal.
7. Calcula comissão.
8. Gera transações.
9. Publica eventos.
10. Aciona comunicação.
11. Devolve resultado ao Workflow.

**Resultado:** Venda recebida, NF-e emitida, Recibo enviado, Comissão registrada, Estoque baixado, Financeiro atualizado.

---

# 21. Exemplo — Aprovação de Desconto

**Documento:** Pedido de Venda. **Etapa:** Aplicar Desconto.

**BPO:**
1. Consulta BRE.
2. Detecta desconto acima da regra.
3. Aciona Approval Service.
4. Aguarda decisão.
5. Recebe aprovação ou rejeição.
6. Atualiza etapa do Workflow.
7. Publica eventos.

O Approval Service processa a aprovação. O BPO coordena a continuidade do processo.

---

# 22. Relação com IA

A IA pode consultar o BPO para explicar processos. Exemplos: "por que esta venda está parada?", "qual etapa atrasou este pedido?", "o que falta para faturar?", "qual serviço falhou?"

A IA não executa etapas diretamente. Ela solicita ações autorizadas ao BPO, que valida regras, permissões e contexto.

---

# 23. Benefícios

- **Menos acoplamento** — domínios não precisam chamar uns aos outros.
- **Processo rastreável** — cada etapa possui histórico, eventos e métricas.
- **Reutilização** — o mesmo padrão coordena vendas, compras, fiscal, RH, estoque e oficina.
- **Menos lógica na interface** — aplicações apenas iniciam processos e exibem estados.
- **IA contextual** — a IA passa a ter uma trilha clara para explicar decisões, gargalos e próximos passos.

---

# 24. Consequências

A plataforma passa a possuir uma camada explícita de coordenação de processos.

Essa decisão reduz lógica espalhada entre módulos, telas e integrações, mantendo a separação entre intenção, decisão, execução, transação e evento.

O BPO aumenta a previsibilidade da execução operacional, mas exige contratos bem definidos entre Workflow, BRE, Platform Services, Engines e Transactions.

---

# Conclusão

O Business Process Orchestrator fecha a lacuna entre Workflow, regras, Platform Services, Domain Engines e Transactions.

Ele permite que processos empresariais complexos sejam executados de forma coordenada, rastreável, idempotente e desacoplada.

A partir deste ADR, nenhum domínio deve concentrar sozinho a orquestração completa de um processo transversal.
