# Spec — Workflow Service

Versao: 1.0
Status: proposta operacional
Data: 25/07/2026
Base arquitetural: ADR-003, ADR-004, ADR-018, ADR-019B, ADR-019C, ADR-020, Stack.md, Specs/platform-services/permission-security.md

## 1. Objetivo

Definir o Workflow Service do Lub System.

Este Platform Service e responsavel por orquestrar processos de negocio, gerenciar estados de workflow e coordenar a execucao de atividades entre diferentes componentes da plataforma.

## 2. Limite de responsabilidade

Workflow Service gerencia o fluxo de processos. A execucao de logica de negocio e dos Domain Engines.

| Responsabilidade | Dono |
|---|---|
| Definicao e execucao de workflows | Workflow Service |
| Avaliacao de regras de negocio | Business Rules Engine |
| Decisoes de aprovacao | Approval Service |
| Notificacoes | Communication Service |
| Execucao de logica de dominio | Domain Engines |
| Persistencia de documentos | Document Service |

## 3. Conceitos Fundamentais

### 3.1 Workflow Definition

Define um processo de negocio:

- Nome e descricao
- Estados (states)
- Transicoes (transitions)
- Condicoes de transicao
- Acoes de entrada/saida

### 3.2 Workflow Instance

Instancia em execucao de um workflow:

- Estado atual
- Dados de contexto
- Historico de transicoes
- Tarefas pendentes

### 3.3 State

Estado de um workflow:

| Tipo | Descricao |
|------|-----------|
| `START` | Estado inicial |
| `INTERMEDIATE` | Estado intermediario |
| `END` | Estado final |
| `ERROR` | Estado de erro |

### 3.4 Transition

Transicao entre estados:

- Estado origem
- Estado destino
- Condicao (opcional)
- Acao (opcional)
- Responsavel (opcional)

## 4. Modelo de Dados

### 4.1 Workflow Definition Entity

```typescript
interface WorkflowDefinition {
  id: UUID;
  key: string;                    // Identificador unico
  name: string;
  description?: string;
  version: number;
  isActive: boolean;
  
  // Definicao
  states: StateDefinition[];
  transitions: TransitionDefinition[];
  initialState: string;
  
  // Configuracoes
  settings: {
    timeout?: number;             // Timeout total (ms)
    retryPolicy?: RetryPolicy;
    notificationSettings?: NotificationSettings;
  };
  
  // Auditoria
  audit: {
    createdAt: Date;
    createdBy: UUID;
    updatedAt?: Date;
    updatedBy?: UUID;
  };
}

interface StateDefinition {
  key: string;
  name: string;
  type: 'START' | 'INTERMEDIATE' | 'END' | 'ERROR';
  
  // Acoes
  onEntry?: Action[];             // Acoes ao entrar no estado
  onExit?: Action[];              // Acoes ao sair do estado
  
  // Configuracoes
  settings?: {
    timeout?: number;             // Timeout no estado
    assignee?: AssigneeDefinition;
    form?: FormDefinition;        // Formulario para input
  };
}

interface TransitionDefinition {
  key: string;
  name: string;
  from: string;                   // State key
  to: string;                     // State key
  
  // Condicao
  condition?: string;             // Expressao (ex: "amount > 1000")
  
  // Acoes
  actions?: Action[];             // Acoes na transicao
  
  // Configuracoes
  settings?: {
    automatic?: boolean;          // Transicao automatica
    requiresApproval?: boolean;
    notification?: NotificationSettings;
  };
}
```

### 4.2 Workflow Instance Entity

```typescript
interface WorkflowInstance {
  id: UUID;
  definitionId: UUID;
  definitionKey: string;
  definitionVersion: number;
  
  // Estado
  currentState: string;
  status: 'RUNNING' | 'COMPLETED' | 'ERROR' | 'CANCELLED' | 'SUSPENDED';
  
  // Contexto
  context: Record<string, any>;   // Dados do workflow
  documentId?: UUID;              // Documento associado
  
  // Historico
  history: StateHistory[];
  
  // Tarefas
  tasks: Task[];
  
  // Timing
  startedAt: Date;
  completedAt?: Date;
  dueDate?: Date;
  
  // Auditoria
  audit: {
    createdBy: UUID;
    updatedAt?: Date;
  };
}

interface StateHistory {
  state: string;
  enteredAt: Date;
  exitedAt?: Date;
  duration?: number;              // ms
  transition?: string;
  actor?: UUID;
  notes?: string;
}

interface Task {
  id: UUID;
  type: 'USER' | 'SERVICE' | 'APPROVAL';
  name: string;
  description?: string;
  
  // Atribuicao
  assignee?: UUID;
  candidateGroups?: string[];
  
  // Estado
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
  dueDate?: Date;
  
  // Resultado
  result?: any;
  completedAt?: Date;
  completedBy?: UUID;
}
```

## 5. Operacoes Basicas

### 5.1 Definir Workflow

```typescript
const orderWorkflow = await workflowService.define({
  key: 'sales-order',
  name: 'Processo de Venda',
  states: [
    {
      key: 'draft',
      name: 'Rascunho',
      type: 'START'
    },
    {
      key: 'pending_approval',
      name: 'Aguardando Aprovacao',
      type: 'INTERMEDIATE',
      settings: {
        assignee: { type: 'ROLE', value: 'sales_manager' }
      }
    },
    {
      key: 'approved',
      name: 'Aprovado',
      type: 'INTERMEDIATE'
    },
    {
      key: 'completed',
      name: 'Concluido',
      type: 'END'
    }
  ],
  transitions: [
    {
      key: 'submit',
      from: 'draft',
      to: 'pending_approval',
      condition: 'total > 0'
    },
    {
      key: 'approve',
      from: 'pending_approval',
      to: 'approved',
      settings: { requiresApproval: true }
    },
    {
      key: 'complete',
      from: 'approved',
      to: 'completed',
      settings: { automatic: true }
    }
  ],
  initialState: 'draft'
});
```

### 5.2 Iniciar Workflow

```typescript
const instance = await workflowService.start({
  definitionKey: 'sales-order',
  context: {
    orderId: 'order-123',
    total: 1500.00,
    customerId: 'customer-456'
  },
  documentId: documentId
});
```

### 5.3 Executar Transicao

```typescript
await workflowService.transition(instanceId, {
  transitionKey: 'submit',
  actor: userId,
  notes: 'Pedido enviado para aprovacao'
});
```

### 5.4 Completar Tarefa

```typescript
await workflowService.completeTask(taskId, {
  result: { approved: true, comments: 'Aprovado conforme politica' },
  completedBy: managerId
});
```

## 6. Integracao com Outros Servicos

### 6.1 Business Rules Engine

```typescript
// Avaliar condicao de transicao
const canTransition = await businessRulesService.evaluate({
  rule: transition.condition,
  context: instance.context
});
```

### 6.2 Approval Service

```typescript
// Solicitar aprovacao
await approvalService.request({
  workflowInstanceId: instanceId,
  taskId: taskId,
  approvers: ['manager-1', 'manager-2'],
  approvalType: 'ANY',            // ou 'ALL'
  dueDate: taskDueDate
});
```

### 6.3 Communication Service

```typescript
// Notificar responsavel
await communicationService.notify({
  type: 'TASK_ASSIGNED',
  recipient: task.assignee,
  data: {
    taskName: task.name,
    workflowName: workflow.name,
    dueDate: task.dueDate
  }
});
```

## 7. Regras de Negocio

### 7.1 Estados

- START: apenas um por workflow
- END: workflow nao pode sair
- ERROR: requer intervencao manual

### 7.2 Transicoes

- Condicao deve ser verdadeira
- Actor deve ter permissao
- Acoes devem executar com sucesso

### 7.3 Timeout

- Workflow pode ter timeout global
- Estados podem ter timeout individual
- Timeout dispara acao configurada

## 8. Eventos de Dominio

| Evento | Quando ocorre |
|--------|---------------|
| `WORKFLOW_STARTED` | Workflow iniciado |
| `WORKFLOW_STATE_CHANGED` | Estado alterado |
| `WORKFLOW_COMPLETED` | Workflow concluido |
| `WORKFLOW_ERROR` | Erro no workflow |
| `TASK_CREATED` | Tarefa criada |
| `TASK_COMPLETED` | Tarefa completada |

## 9. Papel como Fonte da Verdade

Este servico e fonte da verdade para:

- Estado atual de workflows em execucao
- Historico de transicoes
- Tarefas pendentes e atribuicoes

Nao e fonte da verdade para:

- Regras de negocio (ver Business Rules)
- Decisoes de aprovacao (ver Approval)
- Dados de documentos (ver Document Model)

Consultas operacionais de alta frequencia devem usar projecoes (ver ADR-020).

## 10. Conclusao

O Workflow Service e o orquestrador central do Lub System. Ao gerenciar o fluxo de processos de negocio, garantimos:

- Processos padronizados e auditaveis
- Visibilidade completa do estado operacional
- Integracao coordenada entre servicos
- Base para automacao de processos
