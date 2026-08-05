# ADR-002 — Arquitetura de Domain Engines e Platform Services

> **Projeto:** Lub System
> **Versão:** 1.0
> **Status:** Aceito
> **Tipo:** Arquitetura Fundamental
> **Data:** 20/07/2026
> **Autor:** Tria Inova
> **Relacionamentos:**
> - ADR-001 — Arquitetura Orientada a Processos de Negócio — Complementa
> - Architecture Blueprint — Complementa
> 
> **Evolução:** Este ADR detalha os Domain Engines e Platform Services introduzidos no ADR-001.
> A classificação oficial (Business Domain / Domain Engine / Platform Service / Core Engine)
> foi formalizada no ADR-019C §5. A separação Fiscal Engine + Tax Service foi consolidada no
> ADR-019C §23. O Pricing Service foi formalizado no ADR-019C §22. A reconciliação de comissão
> entre Commercial Domain, Pricing Service e People Engine está descrita na seção 16A.

---

# 1. Objetivo

Este documento define a arquitetura de **Domain Engines** e **Platform Services** do ERP. Esses componentes executam capacidades especializadas do sistema por contrato, sem acoplamento direto entre domínios.

As regras de negócio são decididas pelo Business Rules Engine. Processos compostos são coordenados pelo Business Process Orchestrator. Domain Engines e Platform Services executam o que foi autorizado e coordenado.

Eles substituem o modelo tradicional encontrado em ERPs como Sankhya, onde uma única operação acaba misturando Fiscal, Financeiro, Estoque, Comercial, Logística, CRM, Aprovação e Comissão. Nesta arquitetura cada responsabilidade possui um componente claramente classificado.

---

# 2. Filosofia

- O **Workflow** decide: *qual é o próximo passo documental.*
- O **Business Rules Engine** decide: *isso pode acontecer e sob quais condições?*
- O **Business Process Orchestrator** coordena: *quais serviços e engines precisam ser acionados para executar o processo?*
- **Domain Engines / Platform Services** executam: *como realizar sua capacidade especializada.*

**Exemplo:**

```
Venda → Workflow → BPO → BRE → Platform Services / Domain Engines
  → Financeiro → Fiscal → Estoque → CRM → Logística
```

O Workflow nunca executa regras — ele controla o fluxo documental. O BPO coordena processos compostos.

---

# 3. Arquitetura Geral

```
Atendimento
  → Processo de Negócio
  → Workflow Engine
  → Business Process Orchestrator
  → Business Rules Engine
  → Comercial / Aprovação / Comunicação / Fiscal / Financeiro / Estoque / Logística / CRM / Integrações
  → Transactions / Events
```

Observe que nenhum Domain Engine ou Platform Service conversa diretamente com a interface. A entrada do processo passa pelo Workflow. A execução composta é coordenada pelo BPO. A comunicação entre capacidades ocorre por contratos, filas e eventos.

---

# 4. Princípios

Cada Domain Engine ou Platform Service deve possuir: única responsabilidade, baixo acoplamento, alta coesão, independência, configuração própria, APIs públicas e eventos.

---

# 5. Workflow Engine

Controla o fluxo documental. Ele nunca calcula impostos, nunca gera financeiro e nunca movimenta estoque.

**Exemplo:**

```
Venda → Workflow → BPO → BRE
  → Stock Domain Engine / Tax-Fiscal Domain Engine / Financial Domain Engine / CRM Domain Engine / Logistics Domain Engine
```

---

# 6. Commercial Domain Engine

Responsável por todas as regras comerciais.

**Responsabilidades:** orçamentos, pedidos, tabelas de preço, campanhas, promoções, descontos, flex, comissões, margem mínima, política comercial, aprovações comerciais.

**Nunca deve fazer:** emitir Nota Fiscal, gerar boleto, baixar estoque.

---

# 7. Fiscal Domain Engine e Tax Service

A arquitetura separa duas responsabilidades distintas (conforme ADR-019C §23):

**Fiscal Engine (Domain Engine)** — dono do processo fiscal, dos documentos fiscais, do lifecycle fiscal, da emissão e do compliance.

**Responsabilidades:** NF-e, NFC-e, NFS-e, CT-e, MDF-e, eventos fiscais, carta de correção, cancelamentos, inutilizações.

**Tax Service (Platform Service)** — fornece cálculo, validação e simulação tributária por contrato.

**Responsabilidades:** CFOP, CST, NCM, CEST, IBS, CBS, Split Payment, cálculo de tributos, validação fiscal.

**Nunca devem fazer:** comissão, estoque, preço, financeiro.

---

# 8. Financial Domain Engine

Responsável pelas movimentações financeiras.

**Responsabilidades:** receber, pagar, PIX, boletos, cartões, parcelamentos, fluxo de caixa, conciliação bancária, comissões, rateios, centro de custos, tesouraria, limites, crédito, convênios, consignações.

**Nunca deve fazer:** impostos, movimentação de estoque.

---

# 9. Stock Domain Engine

Responsável pelo patrimônio da empresa.

**Responsabilidades:** entradas, saídas, reservas, inventários, transferências, lotes, validades, localização, picking, packing, WMS, separação, conferência.

**Nunca deve:** emitir nota, gerar financeiro.

---

# 10. Logistics Domain Engine

Controla toda movimentação física.

**Responsabilidades:** separação, conferência, expedição, romaneio, transportadoras, fretes, ordem de carga, rastreamento, entrega, recebimento.

---

# 11. CRM Domain Engine

Responsável pelo relacionamento.

**Responsabilidades:** clientes, leads, histórico, contato, pós-venda, funil, oportunidades, segmentação, recompra, risco de churn.

**Nota:** Campanhas, audiências, atribuição de origem, CAC, ROI e ROAS pertencem ao Marketing Domain (ver Spec `domains/marketing.md`). O CRM entrega contexto relacional; o Marketing orquestra campanhas e mede atribuição.

---

# 12. Workshop Domain Engine

Domain Engine específico para oficina.

**Responsabilidades:** ordem de serviço, diagnóstico, execução, técnicos, agenda, veículos, equipamentos, peças aplicadas, serviços, tempo, garantias.

Uma Ordem de Serviço pode acionar Commercial, Stock, Tax/Fiscal e Financial Domain Engines — mas toda regra da oficina permanece no Workshop Domain Engine.

---

# 13. Purchasing Domain Engine

Responsável pelo relacionamento com fornecedores.

**Responsabilidades:** solicitação, cotação, pedido, recebimento, fornecedor, aprovação, importação XML, entrada.

---

# 14. Approval Engine

Core Engine e Platform Service responsável por executar fluxos de aprovação. As regras que determinam se uma aprovação é necessária permanecem no BRE.

**Exemplos:**
- Desconto acima de 20% → Gerente
- Compra acima de R$ 50.000 → Diretoria
- Pagamento fora da política → Financeiro

Nenhum domínio aprova diretamente. Sempre deve gerar uma solicitação ao Approval Engine por meio do fluxo coordenado pelo Workflow/BPO.

---

# 15. Authentication, Authorization e Permission Services

Responsáveis por identidade, acesso e permissões.

**Responsabilidades:** usuários, papéis, permissões, sessões, logs, LGPD, auditoria, MFA, OTP.

---

# 16. Integration Platform

Responsável pelas integrações: marketplace, e-commerce, banco, WhatsApp, Correios, transportadoras, API, webhooks, filas, eventos.

**Nota:** A arquitetura detalhada de integração externa é definida pelos ADRs 022 (External Systems Architecture), 023 (Integration Platform) e 024 (Integration Governance).

---

# 16A. Pricing Service

Platform Service transversal responsável por preço, margem, desconto, comissão, Flex e política de preço. Usado por Comercial, E-commerce, Balcão, Atacado, Oficina, Orçamento, Contratos e Promoções (conforme ADR-019C §22).

**Nota de reconciliação sobre comissão:** o Pricing Service calcula comissão por item/venda; o Commercial Domain usa o resultado no contexto comercial; o People Engine apura comissão por período/funcionário.

# 16B. Tax Service

Platform Service transversal responsável por cálculo, validação e simulação tributária. Usado por Fiscal, Vendas, Compras, Devoluções, Transferências, Serviços e Relatórios (conforme ADR-019C §23).

---

# 17. Communication Engine

Toda comunicação da plataforma é responsabilidade do **ADR-019 — Communication Engine**. Comunicação é tratada como Platform Service e Core Engine transversal.

**Responsabilidades cobertas:** e-mail, SMS, WhatsApp, push, notificações internas, alertas, webhooks, preferências por Party, templates, retentativas, status de entrega.

---

# 18. Comunicação entre Componentes

Nenhum Domain Engine ou Platform Service deve acessar diretamente outro. Toda comunicação deve ocorrer por contratos, filas e eventos.

**Exemplo:**

```
Venda Finalizada → Evento → Tax/Fiscal Domain Engine → Nota Emitida
  → Evento → Financial Domain Engine → Título Criado
  → Evento → CRM Domain Engine → Atualiza Histórico
  → Evento → Communication Engine → Enviar Mensagem
```

Isso reduz acoplamento.

---

# 19. Exemplo Completo

Cliente compra óleo e filtro e solicita troca.

```
Atendimento → Processo: Venda + Ordem de Serviço → Workflow
```

O processo é coordenado pelo BPO, que aciona:

```
Commercial Domain Engine
  → Stock Domain Engine
  → Workshop Domain Engine
  → Tax/Fiscal Domain Engine
  → Financial Domain Engine
  → CRM Domain Engine
  → Communication Engine
```

Cada componente executa apenas sua responsabilidade.

---

# 20. Benefícios

- **Independência** — componentes evoluem separadamente.
- **Escalabilidade** — novas capacidades podem ser adicionadas (ex.: AI Service, Analytics Service, Signature Service, Production Engine).
- **Testabilidade** — cada componente possui testes próprios.
- **Reutilização** — o mesmo Tax/Fiscal Domain Engine atende Venda, Compras, OS, Marketplace, E-commerce e Transferência.
- **Modularidade** — falhas ficam isoladas.
- **Facilidade de manutenção** — muito superior ao modelo baseado em TOPs.

---

# 21. Capacidades Futuras

Arquitetura preparada para expansão. Exemplos: Analytics Service, AI Service, Workflow Visual, Signature Service, Production Engine, HR Engine, Accounting Engine, Patrimony Engine, Compliance Engine, Tax Intelligence Service, Audit Service, Corporate Chat Service.

Cada nova capacidade deverá ser classificada conforme ADR-019C: Business Domain, Domain Engine, Platform Service ou Core Engine.

---

# 22. Visão Final

```
Application
  → API
  → Atendimento / Process Request
  → Document
  → Workflow Engine
  → Business Process Orchestrator
  → Business Rules Engine
  → Platform Services / Domain Engines
  → Transactions
  → Events
  → Projections / Read Models
```

Este fluxo é o fluxo canônico da plataforma, conforme definido no Architecture Blueprint (seção 18).

---

# Conclusão

Nesta arquitetura, o ERP deixa de ser um conjunto de módulos isolados e passa a ser um ecossistema de Domain Engines e Platform Services especializados, com fluxo documental controlado pela Workflow Engine e processos compostos coordenados pelo Business Process Orchestrator.

Cada componente possui uma responsabilidade clara, comunica-se por contratos, filas e eventos, e pode evoluir independentemente dos demais. Essa abordagem reduz o acoplamento, simplifica a manutenção, facilita testes e torna o sistema preparado para crescer sem reproduzir a complexidade dos ERPs tradicionais.

O objetivo final é que toda a complexidade técnica permaneça dentro de Domain Engines, Platform Services e Core Engines, enquanto o usuário interage apenas com processos de negócio simples, intuitivos e alinhados à operação da Premium Lub.
