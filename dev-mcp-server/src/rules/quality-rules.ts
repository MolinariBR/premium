/**
 * Regras de qualidade do Lub System.
 * Fonte: ADR/Specs/engineering/development-mcp.md seção 10
 * e ADR/Specs/engineering/testing-ci-cd.md.
 */

export interface QualityRule {
  id: string;
  description: string;
  severity: "error" | "warning";
  category: "structure" | "style" | "architecture" | "security" | "testing";
}

export interface QualityPolicy {
  rules: QualityRule[];
  maxFileLines: number;
  maxFunctionLines: number;
  maxLineLength: number;
}

/**
 * Política padrão de qualidade para código novo.
 */
export const DEFAULT_QUALITY_POLICY: QualityPolicy = {
  maxFileLines: 250,
  maxFunctionLines: 20,
  maxLineLength: 120,
  rules: [
    {
      id: "max-file-lines",
      description: "Arquivos novos de código com no máximo 250 linhas",
      severity: "error",
      category: "structure",
    },
    {
      id: "max-function-lines",
      description: "Funções, classes e blocos com no máximo 20 linhas",
      severity: "error",
      category: "structure",
    },
    {
      id: "max-line-length",
      description: "Linhas com no máximo 120 caracteres",
      severity: "warning",
      category: "style",
    },
    {
      id: "no-any-without-justification",
      description: "Evitar `any` sem justificativa explícita",
      severity: "warning",
      category: "style",
    },
    {
      id: "imports-at-top",
      description: "Imports no início do arquivo",
      severity: "warning",
      category: "style",
    },
    {
      id: "comments-only-when-needed",
      description: "Comentários apenas quando ajudarem a entender blocos complexos",
      severity: "warning",
      category: "style",
    },
    {
      id: "todo-only-future-dependency",
      description: "TODO somente para dependência futura clara",
      severity: "warning",
      category: "style",
    },
    {
      id: "no-business-logic-in-frontend",
      description: "Regras de negócio não devem ser duplicadas no frontend",
      severity: "error",
      category: "architecture",
    },
    {
      id: "centralized-seeds-fixtures",
      description: "Seeds, fixtures e adapters de desenvolvimento devem ser centralizados",
      severity: "warning",
      category: "architecture",
    },
    {
      id: "sensitive-actions-permission-guard",
      description: "Ações sensíveis devem passar por Permission Guard",
      severity: "error",
      category: "security",
    },
    {
      id: "audit-on-relevant-changes",
      description: "Alterações relevantes devem gerar auditoria",
      severity: "error",
      category: "security",
    },
    {
      id: "outbox-for-event-writes",
      description: "Escritas com eventos devem usar outbox",
      severity: "error",
      category: "architecture",
    },
    {
      id: "read-models-not-source-of-truth",
      description: "Read models não substituem fonte da verdade",
      severity: "error",
      category: "architecture",
    },
    {
      id: "ai-respects-user-scope",
      description: "IA deve respeitar o mesmo escopo do usuário",
      severity: "error",
      category: "security",
    },
    {
      id: "taxonomy-classification-correct",
      description:
        "Componentes devem seguir a taxonomia ADR-019C §5 (Business Domain / Domain Engine / Platform Service / Core Engine)",
      severity: "error",
      category: "architecture",
    },
    {
      id: "adr-evolution-not-rewrite",
      description:
        "Refinamentos de conceitos devem gerar novos ADRs com Nota de Evolução, não reescrever ADRs anteriores",
      severity: "warning",
      category: "architecture",
    },
  ],
};

/**
 * Regras de segurança.
 */
export const SECURITY_RULES: QualityRule[] = [
  {
    id: "no-env-in-repo",
    description: "Arquivos .env não devem ser commitados no repositório",
    severity: "error",
    category: "security",
  },
  {
    id: "no-secrets-in-code",
    description: "API keys, tokens e chaves não devem estar no código",
    severity: "error",
    category: "security",
  },
  {
    id: "cors-explicit-origins",
    description: "CORS deve liberar explicitamente origens conhecidas",
    severity: "warning",
    category: "security",
  },
  {
    id: "rate-limit-on-sensitive",
    description: "Endpoints sensíveis devem ter rate limit",
    severity: "warning",
    category: "security",
  },
  {
    id: "sanitize-input",
    description: "Todo input deve ser sanitizado na borda",
    severity: "error",
    category: "security",
  },
];

/**
 * Regras de teste.
 */
export const TESTING_RULES: QualityRule[] = [
  {
    id: "permission-allow-deny-tests",
    description: "Fluxos sensíveis precisam de testes allow e deny",
    severity: "error",
    category: "testing",
  },
  {
    id: "openapi-contract-tested",
    description: "Contratos OpenAPI devem ser validados em CI",
    severity: "error",
    category: "testing",
  },
  {
    id: "migration-tested",
    description: "Migrations devem ser testadas antes do deploy",
    severity: "error",
    category: "testing",
  },
  {
    id: "e2e-critical-flows",
    description: "E2E focado em fluxos críticos: login, PDV, orçamento, venda, NF-e",
    severity: "warning",
    category: "testing",
  },
  {
    id: "tool-contract-tests",
    description: "Tools de IA/MCP têm testes de permissão e contrato",
    severity: "error",
    category: "testing",
  },
  {
    id: "job-retry-idempotency-tests",
    description: "Jobs críticos têm testes de retry e idempotência",
    severity: "warning",
    category: "testing",
  },
];

/**
 * Retorna a política de qualidade por tipo de entrega.
 */
export function getQualityPolicyForType(
  type: "backend" | "frontend" | "mobile" | "sql" | "config" | "general",
): QualityPolicy {
  const base = { ...DEFAULT_QUALITY_POLICY };
  base.rules = [...DEFAULT_QUALITY_POLICY.rules];

  if (type === "backend") {
    base.rules.push(
      {
        id: "nestjs-guard-in-handler",
        description: "NestJS: Guards no handler, não só middleware por path",
        severity: "error",
        category: "security",
      },
      {
        id: "fastify-version-check",
        description: "@nestjs/platform-fastify >= 11.1.24",
        severity: "error",
        category: "security",
      },
    );
  }

  if (type === "frontend") {
    base.rules.push(
      {
        id: "tanstack-query-for-api",
        description: "TanStack Query obrigatório para dados vindos da API",
        severity: "warning",
        category: "architecture",
      },
      {
        id: "rhf-zod-for-forms",
        description: "React Hook Form + Zod para formulários operacionais novos",
        severity: "warning",
        category: "architecture",
      },
    );
  }

  if (type === "mobile") {
    base.rules.push(
      {
        id: "flutter-secure-storage",
        description: "flutter_secure_storage obrigatório para tokens e dados sensíveis",
        severity: "error",
        category: "security",
      },
      {
        id: "freezed-for-models",
        description: "freezed + json_serializable para modelos e DTOs",
        severity: "warning",
        category: "architecture",
      },
    );
  }

  if (type === "sql") {
    base.rules.push(
      {
        id: "prisma-vector-unsupported",
        description: "pgvector: declarar como Unsupported(\"vector(N)\") no Prisma",
        severity: "error",
        category: "architecture",
      },
      {
        id: "hnsw-via-sql-native",
        description: "Índice HNSW e operações de similaridade via SQL nativo",
        severity: "error",
        category: "architecture",
      },
    );
  }

  return base;
}