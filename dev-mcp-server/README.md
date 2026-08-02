# Development MCP Server — Lub System

Servidor MCP (Model Context Protocol) para o Lub System. Indexa toda a documentação arquitetural (ADRs, Specs, Stack, Blueprint) e expõe via tools, resources e prompts para LLMs de desenvolvimento.

## ✅ Status

- **Build**: `tsc` compila sem erros
- **Testes**: 60/60 passando
- **Transporte**: stdio (local, sem porta exposta)
- **Recursos**: 10 tools, 7 prompts, resources dinâmicos

## 📦 Pré-requisitos

- Node.js >= 18
- npm ou pnpm

## 🔧 Instalação

```bash
cd dev-mcp-server
npm install
npm run build
```

## 🚀 Uso

```bash
node dist/server.js
```

O servidor indexa automaticamente os documentos de `ADR/` e `Docs/` na inicialização.

---

## 🔗 Configuração em ferramentas compatíveis

O servidor MCP usa transporte **stdio**. A configuração varia por ferramenta, mas o padrão é apontar para o binário `node` com o caminho `dist/server.js`.

> **Importante**: substitua `/home/mau/molinari/Lub` pelo caminho absoluto do seu projeto.

### VS Code (GitHub Copilot Chat)

Arquivo: `.vscode/mcp.json` na raiz do projeto (ou `~/.config/Code/User/settings.json` global)

```json
{
  "servers": {
    "dev-mcp-server": {
      "type": "stdio",
      "command": "node",
      "args": ["/home/mau/molinari/Lub/dev-mcp-server/dist/server.js"],
      "cwd": "/home/mau/molinari/Lub",
      "env": {}
    }
  }
}
```

> No VS Code 1.102+ com Copilot, vá em `Ctrl+Shift+P` → `MCP: List Servers` para confirmar.

### Claude Desktop (Anthropic)

Arquivo: `~/.config/Claude/claude_desktop_config.json` (Linux) ou `~/Library/Application Support/Claude/claude_desktop_config.json` (macOS)

```json
{
  "mcpServers": {
    "dev-mcp-server": {
      "command": "node",
      "args": ["/home/mau/molinari/Lub/dev-mcp-server/dist/server.js"],
      "cwd": "/home/mau/molinari/Lub"
    }
  }
}
```

### Cline (VS Code)

Arquivo: `~/.config/Code/User/globalStorage/saoudrizwan.claude-dev/settings/cline_mcp_settings.json`

```json
{
  "mcpServers": {
    "dev-mcp-server": {
      "command": "node",
      "args": ["/home/mau/molinari/Lub/dev-mcp-server/dist/server.js"],
      "cwd": "/home/mau/molinari/Lub",
      "disabled": false,
      "autoApprove": []
    }
  }
}
```

### Roo Code (VS Code)

Arquivo: `~/.config/Code/User/globalStorage/rooveterinaryinc.roo-cline/settings/roo_cline_mcp_settings.json`

```json
{
  "mcpServers": {
    "dev-mcp-server": {
      "command": "node",
      "args": ["/home/mau/molinari/Lub/dev-mcp-server/dist/server.js"],
      "cwd": "/home/mau/molinari/Lub",
      "disabled": false,
      "autoApprove": []
    }
  }
}
```

### Continue.dev (VS Code)

Arquivo: `~/.continue/config.json`

```json
{
  "experimental": {
    "modelContextProtocolServers": [
      {
        "transport": {
          "type": "stdio",
          "command": "node",
          "args": ["/home/mau/molinari/Lub/dev-mcp-server/dist/server.js"],
          "cwd": "/home/mau/molinari/Lub"
        }
      }
    ]
  }
}
```

### Cursor IDE

Arquivo: `~/.cursor/mcp.json`

```json
{
  "mcpServers": {
    "dev-mcp-server": {
      "command": "node",
      "args": ["/home/mau/molinari/Lub/dev-mcp-server/dist/server.js"],
      "cwd": "/home/mau/molinari/Lub"
    }
  }
}
```

### Windsurf (Codeium)

Arquivo: `~/.codeium/windsurf/mcp_config.json`

```json
{
  "mcpServers": {
    "dev-mcp-server": {
      "command": "node",
      "args": ["/home/mau/molinari/Lub/dev-mcp-server/dist/server.js"],
      "cwd": "/home/mau/molinari/Lub"
    }
  }
}
```

### Zed Editor

Arquivo: `~/.config/zed/settings.json`

```json
{
  "context_servers": {
    "dev-mcp-server": {
      "command": {
        "path": "node",
        "args": ["/home/mau/molinari/Lub/dev-mcp-server/dist/server.js"],
        "cwd": "/home/mau/molinari/Lub"
      },
      "settings": {}
    }
  }
}
```

### Claude Code (CLI)

Arquivo: `~/.claude.json` ou via comando:

```bash
claude mcp add dev-mcp-server node /home/mau/molinari/Lub/dev-mcp-server/dist/server.js
```

Ou manualmente em `~/.claude.json`:

```json
{
  "mcpServers": {
    "dev-mcp-server": {
      "command": "node",
      "args": ["/home/mau/molinari/Lub/dev-mcp-server/dist/server.js"],
      "cwd": "/home/mau/molinari/Lub"
    }
  }
}
```

### Genkit (Google)

```typescript
import { genkit } from "genkit";
import { mcp } from "genkitx-mcp";

const ai = genkit({
  plugins: [
    mcp({
      name: "dev-mcp-server",
      transport: {
        type: "stdio",
        command: "node",
        args: ["/home/mau/molinari/Lub/dev-mcp-server/dist/server.js"],
        cwd: "/home/mau/molinari/Lub",
      },
    }),
  ],
});
```

### LangChain (Python)

```python
from langchain_mcp_adapters.client import MultiServerMCPClient

client = MultiServerMCPClient({
    "dev-mcp-server": {
        "transport": "stdio",
        "command": "node",
        "args": ["/home/mau/molinari/Lub/dev-mcp-server/dist/server.js"],
        "cwd": "/home/mau/molinari/Lub",
    }
})
```

---

## 📊 Tabela de Compatibilidade

| Plataforma | Tools | Prompts | Resources | Transporte | Config |
|------------|:-----:|:-------:|:---------:|:----------:|:------:|
| **VS Code (Copilot)** | ✅ | ❌ | ✅ | stdio | `.vscode/mcp.json` |
| **Claude Desktop** | ✅ | ✅ | ✅ | stdio | `claude_desktop_config.json` |
| **Cline** | ✅ | ✅ | ⚠️ parcial | stdio | `cline_mcp_settings.json` |
| **Roo Code** | ✅ | ✅ | ⚠️ parcial | stdio | `roo_cline_mcp_settings.json` |
| **Continue.dev** | ✅ | ❌ | ❌ | stdio | `~/.continue/config.json` |
| **Cursor** | ✅ | ❌ | ❌ | stdio | `~/.cursor/mcp.json` |
| **Windsurf** | ✅ | ❌ | ❌ | stdio | `mcp_config.json` |
| **Zed** | ✅ | ❌ | ⚠️ parcial | stdio | `settings.json` |
| **Claude Code CLI** | ✅ | ✅ | ✅ | stdio | `~/.claude.json` |
| **Genkit** | ✅ | ❌ | ❌ | stdio | código TypeScript |
| **LangChain** | ✅ | ❌ | ❌ | stdio | código Python |

> ✅ = suporte completo | ⚠️ = suporte parcial | ❌ = não suportado pela plataforma

---

## 🛠️ Tools disponíveis (10)

| Tool | Descrição |
|------|-----------|
| `docs_search` | Busca textual em ADRs, Specs, Stack, Docs por tema ou palavra-chave |
| `docs_get` | Retorna documento ou seção específica por caminho |
| `docs_get_for_task` | Monta contexto mínimo para uma tarefa |
| `docs_get_related` | Lista ADRs e Specs relacionados a um documento |
| `docs_trace_decision` | Rastreia origem documental de uma decisão arquitetural |
| `rules_get_quality_policy` | Retorna regras de qualidade por tipo de entrega |
| `rules_validate_plan` | Valida um plano contra ADRs, Specs e Stack |
| `rules_validate_file_report` | Reporta aderência de arquivos de código (read-only) |
| `tasks_read` | Lê Plan.md e Tasks.md |
| `tasks_suggest_next` | Sugere próximas tarefas com base na release ativa |

## 📝 Prompts disponíveis (7)

| Prompt | Argumentos | Descrição |
|--------|------------|-----------|
| `implement_feature_with_context` | `feature_description` | Implementa feature com contexto documental |
| `review_against_adrs` | `code_or_file_path` | Revisa código contra ADRs e Specs |
| `create_backend_endpoint` | `endpoint_description` | Cria endpoint NestJS + Fastify + Zod |
| `create_frontend_screen` | `screen_description` | Cria tela React 19 + shadcn/ui + TanStack Query |
| `debug_with_docs` | `problem_description` | Debuga problema com contexto documental |
| `write_tests_for_feature` | `feature_description` | Escreve testes seguindo Spec de testing-ci-cd |
| `update_plan_and_tasks` | `update_context` | Atualiza Plan.md e Tasks.md |

## 📚 Resources disponíveis

| URI | Descrição |
|-----|-----------|
| `premiumlub://docs/index` | Índice de todos os documentos |
| `premiumlub://docs/stack` | Stack.md completo |
| `premiumlub://docs/blueprint` | Architecture Blueprint |
| `premiumlub://docs/release/current` | Release ativa |
| `premiumlub://docs/adr/{id}` | ADRs individuais |
| `premiumlub://docs/spec/{path}` | Specs individuais |
| `premiumlub://rules/quality` | Regras de qualidade |
| `premiumlub://rules/security` | Regras de segurança |
| `premiumlub://rules/testing` | Regras de teste |

## 🔒 Segurança

- **Path Guard**: bloqueia acesso a `.env`, credenciais, chaves, `node_modules`, `.git`
- **Read-only**: o servidor nunca escreve arquivos — apenas lê e valida
- **Workspace isolado**: não acessa caminhos fora do projeto

## 🧪 Testes

```bash
npm test          # roda todos os testes (60 testes, 5 arquivos)
npm run build     # compila TypeScript
npm run lint      # typecheck sem emitar arquivos
```

## 📁 Estrutura

```
dev-mcp-server/
├── src/
│   ├── server.ts              # Entry point (tools, prompts, resources)
│   ├── indexer/               # Indexação de documentos
│   ├── search/                # Engine de busca textual
│   ├── security/              # Path guard
│   ├── rules/                 # Regras de qualidade e framework
│   ├── resources/             # Resource registry
│   ├── validators/            # Validadores de plano e arquivo
│   └── prompts/               # 7 prompts com args
├── tests/                     # 60 testes
└── dist/                      # Build output