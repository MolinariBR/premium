# ADR-003 — Workflow Engine e Event Bus

> **Projeto:** Lub System
> **Versão:** 1.0
> **Status:** Aceito
> **Tipo:** Arquitetura Fundamental
> **Data:** 20/07/2026
> **Autor:** Tria Inova
> **Relacionamentos:**
> - ADR-001 — Arquitetura Orientada a Processos de Negócio — Complementa
> - ADR-002 — Arquitetura de Domain Engines e Platform Services — Complementa
> - Architecture Blueprint — Complementa

---

# 1. Objetivo

Este documento define dois componentes centrais da arquitetura do Lub System: **Workflow Engine** e **Event Bus**. O Workflow controla o fluxo documental; o Event Bus propaga fatos entre componentes desacoplados.

Essa arquitetura elimina dependências entre módulos e torna o ERP altamente escalável.

---

# 2. O problema dos ERPs tradicionais

Na maioria dos ERPs existentes acontece algo semelhante:

```
Venda → Atualiza Estoque → Estoque chama Financeiro → Financeiro chama Fiscal
  → Fiscal chama Comissão → Comissão chama CRM → CRM chama Notificações
```

Isso gera diversos problemas: alto acoplamento, difícil manutenção, dependências circulares, código difícil de testar e alto risco de regressões. Uma alteração em um módulo acaba afetando vários outros.

---

# 3. Nova Filosofia

Nenhum módulo conhece outro módulo. Processos documentais passam pelo Workflow, processos compostos são coordenados pelo BPO, decisões ficam no BRE e a comunicação entre componentes ocorre por eventos:

```
Workflow Engine → Business Process Orchestrator → Business Rules Engine
  → Platform Services / Domain Engines → Transactions → Event Bus
```

Todo o restante acontece automaticamente.

---

# 4. Arquitetura Geral

```
Frontend
  → Atendimento
  → Workflow Engine
  → Business Process Orchestrator
  → Business Rules Engine
  → Platform Services / Domain Engines
  → Transactions
  → Event Bus
      ├── Projections / Read Models
      ├── Communication Engine
      ├── Analytics / BI
      └── AI / Observability
```

Observe que nenhum componente conversa diretamente com outro domínio sem contrato, fila ou evento.

---

# 5. Workflow Engine

A Workflow Engine é responsável por controlar o fluxo documental. Ela responde apenas uma pergunta: **qual é o próximo passo do documento ou processo documental?**

Ela nunca calcula imposto, baixa estoque, gera comissão ou envia e-mail. Em processos compostos, ela solicita execução ao BPO e recebe o resultado.

**Exemplo:** cliente realiza uma venda.

```
Novo Atendimento → Venda → Pagamento → Faturamento → Entrega
```

Cada etapa gera eventos.

---

# 6. Event Bus

O Event Bus é o sistema nervoso do ERP. Ele recebe, distribui e entrega eventos aos componentes interessados.

**Exemplo:** o evento `PedidoCriado` é ouvido por Stock Domain Engine, Commercial Domain Engine e CRM Domain Engine. O Event Bus entrega automaticamente.

---

# 7. Fluxo Completo

Cliente compra um produto.

```
Novo Atendimento → Document Request → Workflow → BPO → BRE
  → Domain Engines / Platform Services → Transactions → Events → Event Bus
```

Agora diversos componentes podem reagir aos eventos publicados:

- Commercial Domain Engine → validar preço
- Stock Domain Engine → reservar estoque
- CRM Domain Engine → atualizar histórico
- Communication Engine → enviar mensagens quando aplicável

Tudo isso acontece sem que um motor conheça o outro.

---

# 8. Comunicação

Toda comunicação ocorre por Eventos, nunca por chamadas diretas.

**Exemplo errado:**
```
Venda → Financeiro → Fiscal → CRM
```

**Exemplo correto:**
```
Transaction/Event → Event Bus → Todos os interessados recebem
```

---

# 9. Eventos

Um evento representa algo que aconteceu. Exemplos: `ClienteCriado`, `PedidoCriado`, `PedidoAprovado`, `PedidoCancelado`, `NotaEmitida`, `PagamentoRecebido`, `ProdutoSeparado`, `ProdutoEntregue`, `OSCriada`, `OSFinalizada`, `ConsignacaoIniciada`, `ConsumoRegistrado`, `GarantiaAberta`.

---

# 10. Quem publica?

Qualquer Domain Engine, Platform Service, Core Engine, Transaction Processor ou BPO pode publicar eventos. Exemplos:

- Commercial Domain Engine → `PedidoAprovado`
- Tax/Fiscal Domain Engine → `NotaEmitida`
- Financial Domain Engine → `PagamentoRecebido`
- Workshop Domain Engine → `OSFinalizada`
- Communication Engine → `MensagemEntregue`

---

# 11. Quem consome?

Qualquer motor pode consumir. **Exemplo:** o evento `NotaEmitida` interessa a Financeiro, CRM, Comissão, BI e Auditoria — nenhum deles conhece o Fiscal.

---

# 12. Fluxo de Venda

```
Cliente → Novo Atendimento → Document Request → Workflow → BPO
  → BRE
  → Commercial Domain Engine → PedidoAprovado
  → Stock Domain Engine → EstoqueReservado
  → Tax/Fiscal Domain Engine → NotaEmitida
  → Financial Domain Engine → TituloGerado
  → Events → Event Bus
  → Projections / Read Models
```

Observe que nenhum motor chama outro.

---

# 13. Fluxo da Ordem de Serviço

```
Novo Atendimento → Documento: Ordem de Serviço → Workflow → BPO
  → Workshop Domain Engine → DiagnósticoFinalizado
  → Commercial Domain Engine → OrçamentoGerado
  → Approval Engine → ClienteAprovou
  → Stock Domain Engine → Separar peças
  → Tax/Fiscal Domain Engine → Emitir Nota
  → Financial Domain Engine → Gerar cobrança
  → Events → Event Bus
```

---

# 14. Fluxo da Consignação

```
Novo Atendimento → Documento: Contrato de Consignação → Workflow → BPO
  → Stock Domain Engine → RemessaRealizada
  → Transaction: ConsumoRegistrado
  → Tax/Fiscal Domain Engine → NotaEmitida
  → Financial Domain Engine → TituloGerado
  → Events → Event Bus
```

Observe que o financeiro só nasce após o consumo.

---

# 15. Fluxo Marketplace

```
Marketplace → API → Document Request: PedidoImportado → Workflow → BPO
  → Commercial Domain Engine
  → Stock Domain Engine
  → Tax/Fiscal Domain Engine
  → Logistics Domain Engine
  → Integration Service → MarketplaceAtualizado
  → Events → Event Bus
```

Nenhum funcionário participa.

---

# 16. Fluxo WhatsApp

```
Cliente → WhatsApp → Communication Engine → Atendimento → Workflow → BPO
  → Commercial Domain Engine
  → Stock Domain Engine
  → Workshop Domain Engine
  → Tax/Fiscal Domain Engine
  → Financial Domain Engine
  → Events → Event Bus
```

---

# 17. Capacidades Futuras

Essa arquitetura permite adicionar novas capacidades sem alterar as existentes:

- **AI Service** — recebe eventos autorizados e analisa risco.
- **Analytics Service** — recebe `VendaFinalizada` e atualiza dashboards.
- **Audit Service** — registra eventos, decisões e alterações relevantes.
- **Compliance Service** — recebe eventos como `ClienteRemovido` e executa políticas regulatórias.

---

# 18. Benefícios

- **Baixo acoplamento** — componentes independentes.
- **Escalabilidade** — novas capacidades são plugáveis.
- **Paralelismo** — vários componentes trabalham simultaneamente.
- **Reutilização** — mesmo evento pode alimentar diversos componentes.
- **Testabilidade** — cada componente pode ser testado isoladamente.
- **Observabilidade** — todo evento fica registrado.
- **Auditoria** — todo o histórico da empresa pode ser reconstruído.
- **Integrações** — integrações apenas publicam eventos, não alteram regras do ERP.

---

# 19. Event Store

Eventos relevantes para auditoria, reconstrução de projeções, integração, BI, IA, debug e rastreabilidade devem ser armazenados, por exemplo:

| Horário | Evento |
|---------|--------|
| 10:30 | PedidoCriado |
| 10:31 | PedidoAprovado |
| 10:32 | EstoqueReservado |
| 10:33 | NotaEmitida |
| 10:34 | PagamentoRecebido |

Isso permitirá: Auditoria, Replay, BI, IA, Machine Learning e Debug.

---

# 20. Arquitetura Final

```
Frontend → Novo Atendimento → Workflow Engine → BPO → BRE
  → Platform Services / Domain Engines → Transactions → Event Bus
      ├── Projections / Read Models
      ├── Communication Engine
      ├── Analytics / BI
      ├── AI Service
      ├── Audit / Observability
      └── Integration / Compliance
                                      ↓
                                Event Store
```

---

# 21. Integração com Business Rules e BPO

O Workflow não decide políticas e não executa capacidades especializadas. Quando uma etapa exige decisão ou execução composta, o fluxo é:

```
Workflow → BPO → Business Rules Engine
  → Platform Services / Domain Engines
  → Transactions → Events
```

O BRE decide condições, permissões e políticas. O BPO coordena a execução. Os Domain Engines e Platform Services executam capacidades específicas por contrato.

---

# 22. Princípios de Integração

| Engine | Como o Workflow Engine o utiliza |
|---|---|
| Business Rules (ADR-004) | Avalia condições e regras durante transições de workflow |
| Approval (ADR-018) | Aciona solicitações de aprovação em etapas específicas |
| Communication (ADR-019) | Dispara notificações sobre mudanças de estado |
| Configuration (ADR-021) | Utiliza workflows padrão e SLAs configuráveis |
| Organizational (ADR-005) | Resolve responsáveis por etapas baseado na estrutura |
| Lifecycle (ADR-016) | Sincroniza mudanças de estado de entidades |
| Event Bus (ADR-003) | Publica eventos de mudança de estado e ações executadas |

---

# 23. Specs Relacionados

| Spec | Descrição |
|------|-----------|
| `Specs/platform-services/workflow.md` | Guia operacional do Workflow Service |
| `Specs/implementation/release-01-foundation-commercial.md` | Release 1 - Foundation |

---

# Conclusão

A combinação entre **Workflow Engine**, **Business Process Orchestrator**, **Business Rules Engine**, **Platform Services**, **Domain Engines**, **Transactions** e **Event Bus** estabelece a espinha dorsal do Lub System.

Essa arquitetura separa claramente:
- **o fluxo do negócio** (Workflow),
- **a comunicação entre componentes** (Event Bus),
- **a coordenação da execução composta** (BPO),
- **a decisão de políticas e condições** (BRE),
- **a execução especializada** (Platform Services e Domain Engines),
- **a propagação de fatos** (Event Bus).

O resultado é um sistema modular, desacoplado, orientado a eventos e preparado para crescer continuamente sem reproduzir a complexidade típica dos ERPs tradicionais.
