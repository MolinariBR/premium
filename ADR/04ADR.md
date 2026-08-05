# ADR-004 — Business Rules Engine (BRE)

> **Projeto:** Lub System
> **Versão:** 1.0
> **Status:** Aceito
> **Tipo:** Arquitetura Fundamental
> **Data:** 20/07/2026
> **Autor:** Tria Inova
> **Relacionamentos:**
> - ADR-001 — Arquitetura Orientada a Processos de Negócio — Complementa
> - ADR-002 — Arquitetura de Domain Engines e Platform Services — Complementa
> - ADR-003 — Workflow Engine e Event Bus — Depende de
> - Architecture Blueprint — Complementa

---

# 1. Objetivo

O Business Rules Engine (BRE) será responsável por todas as decisões do ERP. Sua função não é executar operações — sua função é decidir.

Ele responde perguntas como: pode continuar? Precisa de aprovação? Deve gerar comissão? Deve reservar estoque? Deve emitir NF? Deve gerar Ordem de Serviço? Deve bloquear? Deve notificar alguém?

---

# 2. Filosofia

Existe uma separação clara:

- **Workflow** define *"o que acontece depois"*.
- **Business Rules** define *"isso pode acontecer?"*.
- **BPO** coordena *"quais capacidades precisam ser acionadas?"*.
- **Platform Services / Domain Engines** executam *"como realizar a capacidade especializada?"*.

---

# 3. Arquitetura

```
Workflow → BPO → Business Rules → Platform Services / Domain Engines
  → Transactions → Events → Event Bus
```

---

# 4. Exemplo

Cliente compra. Workflow pergunta: "próxima etapa?" — resposta: `Pagamento`. Para executar a etapa, o Workflow aciona o BPO. O BPO consulta o BRE: "pode faturar?" — BRE responde `SIM`. O BPO aciona os serviços e engines necessários e devolve o resultado ao Workflow.

**Outro exemplo:** desconto de 35%. O BPO consulta o BRE: "pode vender?" — BRE responde `NÃO, necessário aprovação do gerente`. O BPO aciona o Approval Engine e mantém o Workflow aguardando o resultado.

---

# 5. O que NÃO pertence ao BRE

O BRE nunca gera NF, movimenta estoque, envia PIX, gera boleto, grava financeiro ou envia e-mail. Essas responsabilidades pertencem aos Domain Engines e Platform Services. O BPO coordena a execução autorizada, mas também não executa essas capacidades diretamente.

---

# 6. Como funciona

Sempre que um Workflow chegar a uma etapa crítica:

```
Workflow → BPO → Consultar BRE → Coordenar execução autorizada
```

---

# 7. Estrutura de uma Regra

Cada regra possui: Nome, Descrição, Prioridade, Condições, Ações, Validade, Empresa, Filial, Canal, Processo, Status.

---

# 8. Modelo

| Nome / Condição | Ação |
|---|---|
| Desconto Máximo (Desconto > 20%) | Solicitar Aprovação |
| Canal = Marketplace | Não gerar comissão |
| Venda acima de R$ 30.000 | Diretoria aprova |
| Cliente = Convênio | Gerar faturamento mensal |
| Venda de Produto + Serviço | Criar Ordem de Serviço automaticamente |

---

# 9. Estrutura de Condições

As condições devem ser compostas. Exemplos:

```
SE Canal = WhatsApp E Cliente = Premium E Valor > 5000
ENTÃO Gerente aprova
```

```
SE Produto = Óleo E Serviço = Troca
ENTÃO Criar OS
```

---

# 10. Estrutura das Ações

Uma regra pode executar diversas ações. Exemplo:

```
Solicitar Reserva de Estoque + Solicitar Comissão + Solicitar Comunicação + Criar OS
```

---

# 11. Prioridade

Regras podem entrar em conflito, por isso existe prioridade:

```
100 → Bloquear Venda
 80 → Solicitar Aprovação
 20 → Gerar Comissão
```

---

# 12. Escopo

Uma regra pode valer para: Empresa, Filial, Departamento, Canal, Processo, Grupo de Produtos, Cliente, Fornecedor, Usuário, Perfil.

---

# 13. Regras Configuráveis

O usuário poderá criar regras sem programação. Exemplos:

```
SE Valor > 10.000 ENTÃO Gerente aprova
```

```
SE Cliente é Inadimplente ENTÃO Bloquear venda
```

```
SE Produto é Lubrificante ENTÃO Oferecer serviço de troca
```

Esse último é extremamente interessante para a Premium Lub.

---

# 14. Regras Inteligentes

No futuro, o BRE poderá consultar IA:

```
Cliente → IA → Probabilidade de inadimplência → Decisão
```

---

# 15. Comunicação

```
Workflow → BPO → BRE → Platform Services / Domain Engines
  → Transactions → Events → Event Bus
```

Sempre nessa ordem. Nunca o contrário.

---

# 16. Benefícios

- Separação total entre Fluxo, Decisão e Execução.
- Regras alteradas sem recompilar.
- Menor custo de manutenção.
- Mais flexibilidade.
- Menor dependência do desenvolvedor.

---

# 17. Exemplo Completo

Cliente chega pelo Canal WhatsApp. Compra óleo e filtro, e solicita troca.

```
Workflow → Consultar BRE
  → Existe promoção? SIM
  → Cliente Premium? SIM → Desconto especial
  → Produto exige OS? SIM → Criar OS
  → Valor acima do limite? NÃO → Continuar
  → BPO coordena execução
  → Transactions são registradas
  → Events são publicados
```

---

# 21. Princípios de Integração

| Engine | Como o Business Rules Engine o utiliza |
|---|---|
| Workflow (ADR-003) | Recebe requisições de avaliação durante transições de workflow |
| Configuration (ADR-021) | Consome parâmetros e valores de configuração para regras |
| Organizational (ADR-005) | Avalia contexto organizacional para regras hierárquicas |
| Approval (ADR-018) | Fornece resultados de avaliação para decisões de aprovação |
| Communication (ADR-019) | Determina quando e como notificar baseado em regras |
| Event Bus (ADR-003) | Publica eventos de regras avaliadas e resultados |

---

# 22. Specs Relacionados

| Spec | Descrição |
|------|-----------|
| `Specs/platform-services/business-rules.md` | Guia operacional do Business Rules Service |
| `Specs/implementation/release-01-foundation-commercial.md` | Release 1 - Foundation |

---

# Conclusão

O Business Rules Engine transforma o ERP em uma plataforma configurável. Os desenvolvedores deixam de codificar políticas da empresa e passam a desenvolver apenas a plataforma. As políticas comerciais, financeiras, fiscais e operacionais passam a ser configuradas pelos administradores do sistema.
