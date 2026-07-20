# ADR-004 — Business Rules Engine (BRE)

> **Projeto:** Premium Lub ERP
> **Relacionamento:** ADR-001, ADR-002, ADR-003

---

# 1. Objetivo

O Business Rules Engine (BRE) será responsável por todas as decisões do ERP. Sua função não é executar operações — sua função é decidir.

Ele responde perguntas como: pode continuar? Precisa de aprovação? Deve gerar comissão? Deve reservar estoque? Deve emitir NF? Deve gerar Ordem de Serviço? Deve bloquear? Deve notificar alguém?

---

# 2. Filosofia

Existe uma separação clara:

- **Workflow** define *"o que acontece depois"*.
- **Business Rules** define *"isso pode acontecer?"*.
- **Motores** executam *"o que foi decidido"*.

---

# 3. Arquitetura

```
Workflow → Business Rules → Event Bus → Motores
```

---

# 4. Exemplo

Cliente compra. Workflow pergunta: "próxima etapa?" — resposta: `Pagamento`. Antes do pagamento, Workflow consulta o BRE: "pode faturar?" — BRE responde `SIM`. Workflow continua.

**Outro exemplo:** desconto de 35%. Workflow pergunta ao BRE: "pode vender?" — BRE responde `NÃO, necessário aprovação do gerente`. Workflow cria automaticamente uma aprovação.

---

# 5. O que NÃO pertence ao BRE

O BRE nunca gera NF, movimenta estoque, envia PIX, gera boleto, grava financeiro ou envia e-mail. Essas responsabilidades pertencem aos Motores.

---

# 6. Como funciona

Sempre que um Workflow chegar a uma etapa crítica:

```
Workflow → Consultar BRE → Executar decisão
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
Reservar Estoque + Gerar Comissão + Enviar Email + Criar OS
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
Workflow → BRE → Event Bus → Motores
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
  → Publicar evento → Motores executam
```

---

# Conclusão

O Business Rules Engine transforma o ERP em uma plataforma configurável. Os desenvolvedores deixam de codificar políticas da empresa e passam a desenvolver apenas a plataforma. As políticas comerciais, financeiras, fiscais e operacionais passam a ser configuradas pelos administradores do sistema.