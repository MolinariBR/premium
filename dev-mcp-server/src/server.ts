/**
 * Development MCP Server — Lub System
 * Entry point: registra resources, tools e prompts via MCP SDK.
 * Transporte: stdio (local, sem porta exposta).
 *
 * Fonte: ADR/Specs/engineering/development-mcp.md
 */

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { indexDocuments, findByPath } from "./indexer/document-indexer.js";
import type { DocType } from "./indexer/types.js";
import { search, findRelated } from "./search/search-engine.js";
import { buildResources, findResourceByUri } from "./resources/resource-registry.js";
import { validateFiles } from "./validators/file-validator.js";
import { validatePlan } from "./validators/plan-validator.js";
import { getQualityPolicyForType } from "./rules/quality-rules.js";
import { PROMPTS } from "./prompts/prompt-registry.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, "../..");

// Indexa documentos na inicialização
const snapshot = indexDocuments(ROOT_DIR);
const resources = buildResources(snapshot);

const server = new McpServer({
  name: "dev-mcp-server",
  version: "0.1.0",
});

// ============================================================
// RESOURCES
// ============================================================

server.resource(
  "docs-index",
  "premiumlub://docs/index",
  { description: "Lista todos os documentos indexados", mimeType: "application/json" },
  () => ({
    contents: [
      {
        uri: "premiumlub://docs/index",
        mimeType: "application/json",
        text: resources[0]?.content() || "[]",
      },
    ],
  }),
);

for (const resource of resources.slice(1)) {
  server.resource(
    resource.name,
    resource.uri,
    { description: resource.description, mimeType: resource.mimeType },
    () => ({
      contents: [
        {
          uri: resource.uri,
          mimeType: resource.mimeType,
          text: resource.content(),
        },
      ],
    }),
  );
}

// ============================================================
// TOOLS
// ============================================================

// 1. docs_search
server.registerTool(
  "docs_search",
  {
    description:
      "Busca trechos relevantes da documentação (ADRs, Specs, Stack, Docs) por tema ou palavra-chave.",
    inputSchema: z.object({
      query: z.string().describe("Termo ou tema de busca"),
      type: z
        .enum([
          "blueprint",
          "adr",
          "stack",
          "specs-readme",
          "platform-service-spec",
          "domain-spec",
          "model-spec",
          "engineering-spec",
          "implementation-spec",
          "external-system-spec",
          "docs",
          "plan",
          "tasks",
        ])
        .optional()
        .describe("Filtrar por tipo documental"),
      limit: z.number().optional().default(10).describe("Máximo de resultados"),
    }),
  },
  async ({ query, type, limit }) => {
    const results = search(snapshot.entries, query, {
      type: type as DocType | undefined,
      limit,
    });
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(
            results.map((r) => ({
              path: r.entry.path,
              title: r.entry.title,
              type: r.entry.type,
              score: r.score,
              section: r.section?.title || null,
              snippet: r.snippet,
            })),
            null,
            2,
          ),
        },
      ],
    };
  },
);

// 2. docs_get
server.registerTool(
  "docs_get",
  {
    description:
      "Retorna um documento ou seção específica por caminho ou URI.",
    inputSchema: z.object({
      path: z.string().describe("Caminho do documento (ex: ADR/003ADR.md)"),
      section: z.string().optional().describe("Título da seção específica (opcional)"),
    }),
  },
  async ({ path: docPath, section }) => {
    const entry = findByPath(snapshot.entries, docPath);
    if (!entry) {
      return {
        content: [{ type: "text", text: `Documento não encontrado: ${docPath}` }],
        isError: true,
      };
    }

    if (section) {
      const sec = entry.sections.find(
        (s) => s.title.toLowerCase().includes(section.toLowerCase()),
      );
      if (sec) {
        return {
          content: [
            {
              type: "text",
              text: `# ${entry.title} — ${sec.title}\n\nOrigem: ${entry.path}\nSeção: linha ${sec.startLine}-${sec.endLine}\n\n${sec.content}`,
            },
          ],
        };
      }
    }

    return {
      content: [
        {
          type: "text",
          text: `# ${entry.title}\n\nOrigem: ${entry.path}\nTipo: ${entry.type}\nVersão: ${entry.version}\nStatus: ${entry.status}\n\n${entry.rawContent}`,
        },
      ],
    };
  },
);

// 3. docs_get_for_task
server.registerTool(
  "docs_get_for_task",
  {
    description:
      "Monta contexto mínimo para uma tarefa — busca documentos relevantes e retorna trechos selecionados.",
    inputSchema: z.object({
      task: z.string().describe("Descrição da tarefa (ex: 'criar endpoint de venda')"),
      maxDocs: z.number().optional().default(5).describe("Máximo de documentos no contexto"),
    }),
  },
  async ({ task, maxDocs }) => {
    const results = search(snapshot.entries, task, { limit: maxDocs });
    const context = results.map((r) => ({
      path: r.entry.path,
      title: r.entry.title,
      type: r.entry.type,
      relevance: r.score,
      section: r.section?.title || null,
      snippet: r.snippet,
    }));
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify({ task, contextDocs: context, totalDocs: results.length }, null, 2),
        },
      ],
    };
  },
);

// 4. docs_get_related
server.registerTool(
  "docs_get_related",
  {
    description: "Lista ADRs e Specs relacionados a um documento de referência.",
    inputSchema: z.object({
      path: z.string().describe("Caminho do documento de referência (ex: ADR/003ADR.md)"),
      limit: z.number().optional().default(10).describe("Máximo de relacionados"),
    }),
  },
  async ({ path: docPath, limit }) => {
    const entry = findByPath(snapshot.entries, docPath);
    if (!entry) {
      return {
        content: [{ type: "text", text: `Documento não encontrado: ${docPath}` }],
        isError: true,
      };
    }

    const related = findRelated(snapshot.entries, entry, limit);
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(
            related.map((r) => ({
              path: r.entry.path,
              title: r.entry.title,
              type: r.entry.type,
              relationScore: r.score,
            })),
            null,
            2,
          ),
        },
      ],
    };
  },
);

// 5. docs_trace_decision
server.registerTool(
  "docs_trace_decision",
  {
    description: "Explica a origem documental de uma decisão arquitetural — rastreia ADRs e Specs.",
    inputSchema: z.object({
      decision: z.string().describe("Decisão a rastrear (ex: 'usar outbox para eventos')"),
    }),
  },
  async ({ decision }) => {
    const results = search(snapshot.entries, decision, { limit: 5 });
    const trace = results.map((r) => ({
      path: r.entry.path,
      title: r.entry.title,
      type: r.entry.type,
      section: r.section?.title || null,
      snippet: r.snippet,
      confidence: r.score,
    }));

    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(
            { decision, trace, note: "Cada item mostra a origem documental com caminho, seção e trecho relevante." },
            null,
            2,
          ),
        },
      ],
    };
  },
);

// 6. rules_get_quality_policy
server.registerTool(
  "rules_get_quality_policy",
  {
    description: "Retorna regras de qualidade por tipo de entrega (backend, frontend, mobile, sql, config, general).",
    inputSchema: z.object({
      type: z.enum(["backend", "frontend", "mobile", "sql", "config", "general"]).describe("Tipo de entrega"),
    }),
  },
  async ({ type }) => {
    const policy = getQualityPolicyForType(type);
    return { content: [{ type: "text", text: JSON.stringify(policy, null, 2) }] };
  },
);

// 7. rules_validate_plan
server.registerTool(
  "rules_validate_plan",
  {
    description: "Valida um plano contra ADRs, Specs e Stack — retorna divergências e documentos referenciados.",
    inputSchema: z.object({
      plan: z.string().describe("Texto do plano a validar"),
    }),
  },
  async ({ plan }) => {
    const result = validatePlan(plan, snapshot);
    return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
  },
);

// 8. rules_validate_file_report
server.registerTool(
  "rules_validate_file_report",
  {
    description: "Reporta aderência de arquivos de código em modo read-only — valida linhas, funções, chars, any, etc.",
    inputSchema: z.object({
      files: z.array(z.string()).describe("Lista de caminhos de arquivos para validar (ex: Backend/src/user.ts)"),
    }),
  },
  async ({ files }) => {
    const reports = validateFiles(files, ROOT_DIR);
    const summary = {
      totalFiles: reports.length,
      allowed: reports.filter((r) => r.allowed).length,
      blocked: reports.filter((r) => !r.allowed).length,
      totalErrors: reports.reduce((sum, r) => sum + r.summary.errors, 0),
      totalWarnings: reports.reduce((sum, r) => sum + r.summary.warnings, 0),
    };
    return { content: [{ type: "text", text: JSON.stringify({ summary, reports }, null, 2) }] };
  },
);

// 9. tasks_read
server.registerTool(
  "tasks_read",
  {
    description: "Lê Plan.md e Tasks.md quando existirem — retorna conteúdo e status.",
    inputSchema: z.object({}),
  },
  async () => {
    const plan = findByPath(snapshot.entries, "Plan.md");
    const tasks = findByPath(snapshot.entries, "Tasks.md");
    const docs = findByPath(snapshot.entries, "Docs/Plan.md");
    const docsTasks = findByPath(snapshot.entries, "Docs/Tasks.md");

    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(
            {
              plan: plan ? { path: plan.path, content: plan.rawContent, status: "found" } : { status: "not found" },
              tasks: tasks ? { path: tasks.path, content: tasks.rawContent, status: "found" } : { status: "not found" },
              docsPlan: docs ? { path: docs.path, content: docs.rawContent, status: "found" } : { status: "not found" },
              docsTasks: docsTasks ? { path: docsTasks.path, content: docsTasks.rawContent, status: "found" } : { status: "not found" },
            },
            null,
            2,
          ),
        },
      ],
    };
  },
);

// 10. tasks_suggest_next
server.registerTool(
  "tasks_suggest_next",
  {
    description: "Sugere próximas tarefas com base na documentação e release ativa.",
    inputSchema: z.object({
      context: z.string().optional().describe("Contexto adicional para refinar sugestões"),
    }),
  },
  async ({ context }) => {
    const release = snapshot.entries.find(
      (e) => e.type === "implementation-spec" && e.path.includes("release-01"),
    );
    const releaseContext = release?.rawContent.slice(0, 500) || "";

    const searchQuery = context
      ? `${context} próxima tarefa implementação`
      : "próxima tarefa implementação release";
    const results = search(snapshot.entries, searchQuery, { limit: 5 });

    const suggestions = results.map((r) => ({
      path: r.entry.path,
      title: r.entry.title,
      type: r.entry.type,
      relevance: r.score,
      snippet: r.snippet,
    }));

    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(
            {
              release: release ? { path: release.path, title: release.title } : null,
              releaseContextPreview: releaseContext,
              suggestedTasks: suggestions,
              note: "Sugestões baseadas na release ativa e documentação indexada.",
            },
            null,
            2,
          ),
        },
      ],
    };
  },
);

// ============================================================
// PROMPTS (com argsSchema declarados)
// ============================================================

const PROMPT_ARGS: Record<string, Record<string, z.ZodString>> = {
  implement_feature_with_context: { feature_description: z.string() },
  review_against_adrs: { code_or_file_path: z.string() },
  create_backend_endpoint: { endpoint_description: z.string() },
  create_frontend_screen: { screen_description: z.string() },
  debug_with_docs: { problem_description: z.string() },
  write_tests_for_feature: { feature_description: z.string() },
  update_plan_and_tasks: { update_context: z.string() },
};

for (const prompt of PROMPTS) {
  const argsShape = PROMPT_ARGS[prompt.name] || {};
  server.registerPrompt(
    prompt.name,
    {
      description: prompt.description,
      argsSchema: argsShape,
    },
    (args) => {
      let text = prompt.template;
      for (const [key, value] of Object.entries(args)) {
        text = text.replace(new RegExp(`\\{\\{${key}\\}\\}`, "g"), String(value));
      }
      return {
        messages: [
          {
            role: "user",
            content: { type: "text", text },
          },
        ],
      };
    },
  );
}

// ============================================================
// MAIN
// ============================================================

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error(
    `[dev-mcp-server] Rodando... ${snapshot.totalDocs} documentos indexados, ${resources.length} resources registrados.`,
  );
}

main().catch(console.error);