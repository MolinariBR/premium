# ADR-019 — Motor Universal de Comunicação (Communication Engine)

> **Projeto:** Premium Lub ERP
> **Versão:** 1.0
> **Status:** Aceito
> **Tipo:** Core Engine
> **Relacionamentos:**
> - ADR-003 — Workflow Engine e Event Bus
> - ADR-004 — Business Rules Engine
> - ADR-017 — Modelo Universal de Identity
> - ADR-018 — Approval Engine

---

# 1. Objetivo

Este ADR define o **Communication Engine**, responsável por toda comunicação entre a plataforma e usuários, clientes, fornecedores e sistemas externos.

Seu objetivo é centralizar o envio, recebimento e gerenciamento de mensagens, notificações e interações, independentemente do canal utilizado.

---

# 2. Motivação

ERPs modernos comunicam-se através de diversos canais: E-mail, WhatsApp, SMS, Push Mobile, Push Web, Chat Interno, Telegram, Microsoft Teams, Slack, Voz (VoIP), WebSocket.

Implementar um mecanismo diferente para cada módulo gera duplicação de código e inconsistências.

---

# 3. Decisão Arquitetural

Nenhum módulo enviará mensagens diretamente. Todos utilizarão o Communication Engine:

```
Workflow → Event → Communication Engine → Canal
```

---

# 4. Filosofia

Os módulos apenas informam que uma comunicação deve ocorrer. O Communication Engine decide: canal, template, idioma, prioridade, agendamento, tentativas.

---

# 5. Fluxo Geral

```
Event → Communication Request → Template → Channel Resolver
  → Delivery → Delivery Status → Events
```

---

# 6. Canais Suportados

**Inicialmente:** Notificação Interna, E-mail, WhatsApp, SMS, Push Mobile, Push Web.

**Futuramente:** Telegram, Slack, Microsoft Teams, Discord, VoIP, Redes Sociais.

---

# 7. Comunicação Bidirecional

O motor não apenas envia mensagens — também recebe. Exemplos:

```
Cliente responde WhatsApp → Communication Engine → Event → Workflow
Cliente confirma orçamento → Workflow continua
```

---

# 8. Templates

Toda comunicação utiliza templates, como: Pedido Confirmado, Pagamento Recebido, NF Emitida, OS Finalizada, Cobrança, Boas-vindas.

Os templates suportam variáveis dinâmicas: `{{cliente}}`, `{{pedido}}`, `{{valor}}`, `{{data}}`.

---

# 9. Idiomas

Templates suportam múltiplos idiomas: Português, Inglês, Espanhol.

---

# 10. Preferências

Cada Party poderá definir preferências. Exemplo: um cliente prefere `WhatsApp → E-mail → Push`; outro prefere `Somente WhatsApp`.

---

# 11. Prioridades

Toda comunicação possui prioridade: Baixa, Normal, Alta, Crítica. Prioridades influenciam filas e tentativas.

---

# 12. Agendamento

Mensagens podem ser enviadas posteriormente. Exemplos: "hoje às 09:00" ou "3 dias após vencimento".

---

# 13. Retentativas

Falhas não encerram imediatamente o processo. Configuração: 5 tentativas, intervalo de 10 minutos.

---

# 14. Status

Toda comunicação possui ciclo de vida:

```
Criada → Na Fila → Enviada → Entregue → Visualizada → Respondida
```

Estados adicionais: Falhou, Cancelada.

---

# 15. Comunicação Interna

O Engine também atende usuários internos. Exemplos: Aprovação pendente, Produto sem estoque, Compra aprovada, Pedido separado.

---

# 16. Integração com Approval Engine

```
Approval Requested → Communication Engine → Gerente recebe Push
  → Gerente aprova → Workflow continua
```

---

# 17. Integração com Workflow

Workflows publicam Events. Communication Engine decide quando enviar, para quem e por qual canal.

---

# 18. Integração com IA

A IA poderá resumir conversas, sugerir respostas, classificar mensagens, detectar urgência, identificar sentimento e responder automaticamente quando permitido. A IA nunca envia mensagens diretamente — sempre utiliza o Communication Engine.

---

# 19. Banco de Dados (Modelo Conceitual)

Tabelas: `communication_request`, `communication_channel`, `communication_template`, `communication_delivery`, `communication_history`, `communication_preference`, `communication_attachment`.

---

# 20. Benefícios

- Comunicação centralizada.
- Templates reutilizáveis.
- Preferências por usuário.
- Multicanal.
- Bidirecional.
- Histórico completo.
- Escalabilidade.
- Preparado para IA.

---

# 21. Exemplo — Premium Lub

Cliente realiza uma compra. Workflow gera `Pedido Confirmado`. Communication Engine identifica que o cliente prefere `WhatsApp` e envia a mensagem.

Cliente responde: "Pode entregar amanhã?" A resposta retorna ao ERP. Communication Engine publica um Event, e o Workflow cria uma tarefa para o setor de logística.

Nenhum módulo implementa integração direta com WhatsApp.

---

# 22. Arquitetura Geral

```
Event Bus
  → Communication Engine
      ├── Templates
      ├── Channel Resolver
      │     ├── E-mail
      │     ├── WhatsApp
      │     ├── Push Mobile
      │     └── Chat Interno
      └── Preferences
           → Delivery Status → Event Bus
```

---

# 23. Consequências

Toda comunicação passa a utilizar uma infraestrutura única, desacoplada dos módulos de negócio.

A plataforma ganha consistência, reutilização e facilidade para incorporar novos canais sem alterar os motores existentes.

Além disso, a comunicação bidirecional permite que respostas dos usuários sejam tratadas como eventos de negócio, integrando atendimento, vendas, logística e suporte em um único fluxo.

---

# Conclusão

O Communication Engine estabelece uma camada unificada para envio e recebimento de comunicações no Premium Lub ERP.

Ao centralizar templates, canais, preferências, entregas e respostas em um único motor, a plataforma reduz duplicações, simplifica integrações e cria uma base preparada para automação, atendimento omnichannel e inteligência artificial.

Toda interação entre pessoas, sistemas e processos passa a ocorrer por meio deste motor, garantindo consistência, rastreabilidade e evolução contínua da comunicação empresarial.