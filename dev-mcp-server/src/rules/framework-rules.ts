/**
 * Regras específicas por framework/biblioteca.
 * Fonte: ADR/Stack.md — stack técnica do Lub System.
 */

export interface FrameworkRule {
  framework: string;
  package: string;
  rules: string[];
}

/**
 * Regras do Backend (NestJS + Fastify + Prisma + Zod).
 */
export const BACKEND_RULES: FrameworkRule = {
  framework: "NestJS",
  package: "Backend",
  rules: [
    "Modularidade por Business Domains e Platform Services",
    "Dependency Injection para separar serviços, gateways, adapters e motores",
    "Guards e interceptors para autenticação, autorização, auditoria e logs",
    "OpenAPI/Swagger para contratos claros",
    "Fastify como adaptador HTTP — manter, não trocar por Express",
    "NestJS >= 11.1.24 (fixar versão mínima por CVE de path-normalization)",
    "Guards no handler (defesa em profundidade), não só MiddlewareConsumer.forRoutes()",
    "Zod para validação de contratos na borda",
    "Outbox Pattern + PostgreSQL para eventos internos",
    "BullMQ para jobs assíncronos e retentativas",
    "Pino para logs estruturados",
    "Nomenclatura oficial (ADR-019C §5): Domain (área de negócio) / Domain Engine (execução especializada) / Platform Service (transversal) / Core Engine (Platform Service com processamento próprio, fila, estado, eventos, métricas e histórico)",
    "Approval, Communication, Integration, Scheduler, AI são Core Engine + Platform Service — nunca Domain Engine",
    "Tax e Pricing são Platform Service — Fiscal e Commercial são Domain Engine",
    "Comunicação entre Domain Engines e Platform Services apenas por contratos, filas e eventos — nunca chamada direta",
  ],
};

/**
 * Regras do Prisma + PostgreSQL.
 */
export const PRISMA_RULES: FrameworkRule = {
  framework: "Prisma",
  package: "Backend",
  rules: [
    "PostgreSQL como fonte de verdade operacional e analítica",
    "pgvector declarado como Unsupported(\"vector(N)\") no schema Prisma",
    "Índice HNSW e operações de similaridade via SQL nativo ou TypedSQL",
    "SQL nativo quando Prisma não for suficiente (índices parciais, materialized views, FTS)",
    "Schemas: identity, resource, document, transaction, event, projection, audit, ai, platform, integration, analytics",
    "Extensões: vector, pg_trgm, unaccent, uuid-ossp",
  ],
};

/**
 * Regras do Frontend Web (React 19 + Vite 8 + shadcn/ui).
 */
export const FRONTEND_WEB_RULES: FrameworkRule = {
  framework: "React 19 + Vite 8",
  package: "Frontend-erp/Admin/Store",
  rules: [
    "React 19 + TypeScript 5.9 + Vite 8 como base unificada",
    "shadcn/ui + Radix como padrão de componentes",
    "Lucide para ícones",
    "Recharts para gráficos operacionais simples e médios",
    "ECharts para visualizações analíticas densas (Analytics Engine)",
    "Zustand para estado local; Context API apenas em fluxos simples e isolados",
    "TanStack Query obrigatório para dados vindos da API",
    "React Hook Form + Zod para formulários operacionais novos",
    "Framer Motion para animações",
    "React Router para roteamento",
    "Zod para validação de contratos e payloads no frontend",
    "Sem placeholders ou mocks visuais soltos em componentes",
    "Dados de desenvolvimento derivados de migrations, schemas, seeds oficiais",
  ],
};

/**
 * Regras do Frontend-landing (React 18 + Vite 5).
 */
export const FRONTEND_LANDING_RULES: FrameworkRule = {
  framework: "React 18 + Vite 5",
  package: "Frontend-landing",
  rules: [
    "React 18 + TypeScript 5.5 + Vite 5 + @vitejs/plugin-react-swc",
    "Tailwind custom (não shadcn/ui) — composição visual própria da marca",
    "Framer Motion para animações institucionais",
    "React Router para navegação",
    "@unhead/react + vite-prerender-plugin para SEO e meta tags",
  ],
};

/**
 * Regras do Frontend-app (Flutter + Dart).
 */
export const FLUTTER_RULES: FrameworkRule = {
  framework: "Flutter + Dart",
  package: "Frontend-app",
  rules: [
    "Flutter + Dart como base oficial do mobile",
    "Material Design 3 com tokens próprios da Premium Lub",
    "Riverpod como padrão de estado",
    "go_router para navegação, deep links e guards",
    "Dio como cliente HTTP com interceptors",
    "OpenAPI client gerado para contratos alinhados com a API",
    "freezed + json_serializable para modelos, DTOs e serialização",
    "SQLite + Drift para cache local, fila offline e migrations",
    "flutter_secure_storage obrigatório para tokens e dados sensíveis",
    "connectivity_plus para detecção de rede e estratégia de sync",
    "SSE para atualizações gerais; web_socket_channel para fluxos bidirecionais",
    "Firebase Cloud Messaging + flutter_local_notifications para push",
    "Sentry Flutter para erros, performance e rastreio de releases",
  ],
};

/**
 * Regras do Docker.
 */
export const DOCKER_RULES: FrameworkRule = {
  framework: "Docker",
  package: "Docker",
  rules: [
    "Um Docker Compose por stack, nunca um compose único para tudo",
    "Cada stack tem pasta, rede e ciclo de vida próprios",
    "Evolution API, LiteLLM e observabilidade em stacks separadas",
    "Backend (NestJS), workers e frontends buildados fora do Docker (PM2)",
    "Comunicação entre stacks via HTTP/REST, nunca via rede Docker compartilhada",
  ],
};

/**
 * Regras de teste.
 */
export const TESTING_FRAMEWORK_RULES: FrameworkRule = {
  framework: "Testing",
  package: "Todos",
  rules: [
    "Vitest para testes unitários (backend)",
    "Supertest para testes de API (HTTP)",
    "Testcontainers para integração realista (PostgreSQL, Redis, OpenSearch)",
    "Playwright para E2E web (fluxos críticos)",
    "flutter_test + integration_test + mocktail + golden tests para mobile",
    "Pirâmide de testes — E2E focado, não cobertura total",
  ],
};

/**
 * Retorna todas as regras de framework.
 */
export function getAllFrameworkRules(): FrameworkRule[] {
  return [
    BACKEND_RULES,
    PRISMA_RULES,
    FRONTEND_WEB_RULES,
    FRONTEND_LANDING_RULES,
    FLUTTER_RULES,
    DOCKER_RULES,
    TESTING_FRAMEWORK_RULES,
  ];
}

/**
 * Retorna regras de framework por package.
 */
export function getFrameworkRulesByPackage(pkg: string): FrameworkRule[] {
  const all = getAllFrameworkRules();
  return all.filter((r) => r.package.toLowerCase().includes(pkg.toLowerCase()));
}