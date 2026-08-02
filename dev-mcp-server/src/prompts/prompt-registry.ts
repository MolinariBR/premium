/**
 * Prompt Registry — 7 prompts recomendados pelo spec development-mcp.md.
 * Cada prompt orienta o LLM de desenvolvimento a usar contexto documental.
 */

export interface PromptEntry {
  name: string;
  description: string;
  template: string;
}

export const PROMPTS: PromptEntry[] = [
  {
    name: "implement_feature_with_context",
    description:
      "Implementa uma feature com contexto documental correto — busca ADRs, Specs e Stack relevantes antes de gerar código",
    template: `Você está implementando uma feature do Lub System.

Antes de escrever código, use as tools docs_search e docs_get_for_task para buscar o contexto documental correto.

Passos:
1. Busque ADRs e Specs relacionados à feature
2. Verifique o Stack.md para a stack técnica correta
3. Verifique regras de qualidade com rules_get_quality_policy
4. Implemente seguindo os contratos encontrados
5. Valide o resultado com rules_validate_file_report

Feature: {{feature_description}}

Lembre-se:
- Backend decide ações sensíveis (permissão, preço, auditoria)
- Frontend não duplica regras de negócio
- Eventos usam outbox
- Read models não substituem fonte da verdade
- Arquivos máx 250 linhas, funções máx 20 linhas, linhas máx 120 chars`,
  },
  {
    name: "review_against_adrs",
    description:
      "Revisa código existente contra ADRs e Specs — verifica aderência arquitetural",
    template: `Você está revisando código do Lub System contra a documentação oficial.

Use as tools docs_search e docs_get_related para encontrar os ADRs e Specs relevantes ao código em revisão.

Código em revisão: {{code_or_file_path}}

Verifique:
1. A arquitetura segue o Blueprint (00Blueprint.md)?
2. Os ADRs relevantes estão sendo respeitados?
3. Os contratos dos Specs estão sendo seguidos?
4. A stack técnica está alinhada com Stack.md?
5. Há violações de regras de qualidade?

Reporte divergências com referência ao documento e seção específica.`,
  },
  {
    name: "create_backend_endpoint",
    description:
      "Cria um endpoint backend seguindo Stack, ADRs e Specs — NestJS + Fastify + Zod + OpenAPI",
    template: `Você está criando um endpoint backend do Lub System.

Stack oficial: NestJS + Fastify + Prisma + Zod + OpenAPI/Swagger.

Use as tools para buscar contexto:
1. docs_search: "endpoint API NestJS" para encontrar Specs relevantes
2. docs_get_for_task: para montar contexto mínimo
3. rules_get_quality_policy: type "backend"

Endpoint: {{endpoint_description}}

Regras obrigatórias:
- Guard no handler (não só middleware por path)
- Zod para validação na borda
- OpenAPI/Swagger para contrato
- Auditoria em ações sensíveis
- Outbox para eventos
- Permission Guard em ações sensíveis
- Arquivo máx 250 linhas, função máx 20 linhas`,
  },
  {
    name: "create_frontend_screen",
    description:
      "Cria uma tela frontend seguindo Stack, ADRs e Specs — React 19 + shadcn/ui + TanStack Query",
    template: `Você está criando uma tela frontend do Lub System.

Stack oficial: React 19 + TypeScript + Vite 8 + Tailwind + shadcn/ui + Radix + TanStack Query + React Hook Form + Zod.

Use as tools para buscar contexto:
1. docs_search: "frontend tela" para encontrar Specs relevantes
2. docs_get_for_task: para montar contexto mínimo
3. rules_get_quality_policy: type "frontend"

Tela: {{screen_description}}

Regras obrigatórias:
- shadcn/ui + Radix para componentes
- TanStack Query para dados da API
- React Hook Form + Zod para formulários
- Lucide para ícones
- Sem placeholders ou mocks visuais soltos
- Dados de desenvolvimento derivados de seeds/schemas
- UI premium, densa e operacional
- Arquivo máx 250 linhas, função máx 20 linhas`,
  },
  {
    name: "debug_with_docs",
    description:
      "Debuga um problema com contexto documental — busca ADRs e Specs relacionados ao erro",
    template: `Você está debugando um problema no Lub System.

Use as tools para buscar contexto documental relacionado ao problema:
1. docs_search: busque por termos relacionados ao erro
2. docs_trace_decision: se o problema envolver uma decisão arquitetural
3. docs_get_related: para encontrar documentos conectados

Problema: {{problem_description}}

Estratégia:
1. Identifique se o problema é de arquitetura, implementação ou configuração
2. Busque a documentação que define o comportamento esperado
3. Compare o comportamento esperado com o atual
4. Proponha correção alinhada à documentação
5. Se a documentação estiver ambígua, aponte a lacuna`,
  },
  {
    name: "write_tests_for_feature",
    description:
      "Escreve testes seguindo o Spec de testing-ci-cd — Vitest, Supertest, Playwright",
    template: `Você está escrevendo testes para uma feature do Lub System.

Use as tools para buscar contexto:
1. docs_search: "testing" para encontrar o Spec de testing-ci-cd
2. docs_get_for_task: para montar contexto mínimo da feature
3. rules_get_quality_policy: type apropriado

Feature: {{feature_description}}

Stack de testes:
- Backend: Vitest (unit) + Supertest (HTTP) + Testcontainers (integration)
- Frontend: Vitest + Playwright (E2E)
- Mobile: flutter_test + integration_test + mocktail

Regras obrigatórias:
- Fluxos sensíveis precisam de testes allow e deny
- Contratos OpenAPI validados em CI
- Migrations testadas antes do deploy
- E2E focado em fluxos críticos, não cobertura total
- Jobs têm testes de retry e idempotência
- Tools de IA/MCP têm testes de permissão`,
  },
  {
    name: "update_plan_and_tasks",
    description:
      "Atualiza Plan.md e Tasks.md com base na documentação e progresso atual",
    template: `Você está atualizando o Plan.md e Tasks.md do Lub System.

Use as tools:
1. tasks_read: para ler o estado atual de Plan.md e Tasks.md
2. tasks_suggest_next: para sugerir próximas tarefas
3. docs_search: se precisar de contexto adicional

Contexto da atualização: {{update_context}}

Regras:
- Plan.md define o plano de alto nível
- Tasks.md define tarefas executáveis
- Ambos devem referenciar ADRs e Specs quando relevante
- Marque tarefas concluídas e adicione novas
- Mantenha rastreabilidade entre tarefas e documentação`,
  },
];

/**
 * Busca um prompt por nome.
 */
export function findPromptByName(name: string): PromptEntry | null {
  return PROMPTS.find((p) => p.name === name) || null;
}