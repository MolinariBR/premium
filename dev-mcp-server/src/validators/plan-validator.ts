/**
 * Plan Validator — valida um plano de implementação contra ADRs, Specs e Stack.
 * Verifica divergências entre o plano e a documentação oficial.
 */

import type { DocEntry, IndexSnapshot } from "../indexer/types.js";
import { search } from "../search/search-engine.js";

export interface PlanDivergence {
  type: "missing-context" | "contradicts-adr" | "contradicts-spec" | "contradicts-stack" | "missing-quality-rule";
  severity: "error" | "warning";
  message: string;
  relatedDocs: string[];
}

export interface PlanValidationResult {
  plan: string;
  divergences: PlanDivergence[];
  referencedDocs: string[];
  summary: {
    errors: number;
    warnings: number;
    totalChecks: number;
  };
}

/**
 * Termos-chave que indicam conceitos arquiteturais que devem ter ADR correspondente.
 */
const ARCHITECTURAL_KEYWORDS: { keyword: string; adrType: string; message: string }[] = [
  { keyword: "microserv", adrType: "adr", message: "Microserviços não estão na Release 1 — Stack.md define monólito modular" },
  { keyword: "kafka", adrType: "adr", message: "Kafka não foi adotado — Stack.md usa Outbox Pattern + PostgreSQL" },
  { keyword: "kubernetes", adrType: "adr", message: "Kubernetes está fora da Release 1 — Stack.md usa VPS + PM2" },
  { keyword: "express", adrType: "adr", message: "Express não é o adaptador HTTP — Stack.md define Fastify" },
  { keyword: "mongodb", adrType: "adr", message: "MongoDB não é o banco — Stack.md define PostgreSQL como fonte da verdade" },
  { keyword: "redis.*queue", adrType: "adr", message: "Fila deve usar BullMQ, não Redis diretamente" },
];

/**
 * Termos-chave de taxonomia de componentes (ADR-019C §5).
 * Sinalizam quando um plano/código usa um componente na camada errada.
 * Fonte: ADR-019C §5 (taxonomia oficial), ADR-001 §11, ADR-002.
 */
const TAXONOMY_KEYWORDS: { keyword: string; message: string; relatedAdr: string }[] = [
  {
    keyword: "approval.*domain engine",
    message: "Approval é Core Engine + Platform Service (ADR-018, ADR-019C §5), não Domain Engine",
    relatedAdr: "ADR/18ADR.md",
  },
  {
    keyword: "communication.*domain engine",
    message: "Communication é Core Engine + Platform Service (ADR-019, ADR-019C §5), não Domain Engine",
    relatedAdr: "ADR/19ADR.md",
  },
  {
    keyword: "tax.*domain engine",
    message: "Tax é Platform Service (ADR-019C §23); Fiscal é Domain Engine. Não misturar",
    relatedAdr: "ADR/19CADR.md",
  },
  {
    keyword: "pricing.*domain engine",
    message: "Pricing é Platform Service (ADR-019C §22), não Domain Engine",
    relatedAdr: "ADR/19CADR.md",
  },
  {
    keyword: "integration.*domain engine",
    message: "Integration é Platform Service/Core Engine (ADR-023, ADR-019C §6), não Domain Engine",
    relatedAdr: "ADR/23ADR.md",
  },
  {
    keyword: "audit.*domain engine",
    message: "Audit é Platform Service (ADR-019C §6), não Domain Engine",
    relatedAdr: "ADR/19CADR.md",
  },
  {
    keyword: "search.*domain engine",
    message: "Search é Platform Service (ADR-019C §6), não Domain Engine",
    relatedAdr: "ADR/19CADR.md",
  },
  {
    keyword: "scheduler.*domain engine",
    message: "Scheduler é Platform Service/Core Engine (ADR-019C §6, ADR-019A), não Domain Engine",
    relatedAdr: "ADR/19CADR.md",
  },
];

/**
 * Termos-chave de qualidade que devem ser considerados.
 */
const QUALITY_KEYWORDS: { keyword: string; rule: string }[] = [
  { keyword: "endpoint", rule: "Endpoints devem ter OpenAPI e testes HTTP (Supertest)" },
  { keyword: "permiss", rule: "Fluxos sensíveis precisam de testes allow e deny" },
  { keyword: "migrat", rule: "Migrations devem ser testadas e reversíveis (expand/contract)" },
  { keyword: "evento", rule: "Escritas com eventos devem usar outbox" },
  { keyword: "auditor", rule: "Alterações relevantes devem gerar auditoria" },
  { keyword: "frontend.*form", rule: "Formulários novos devem usar React Hook Form + Zod" },
  { keyword: "frontend.*api", rule: "Dados de API no frontend devem usar TanStack Query" },
];

/**
 * Normaliza texto para comparação.
 */
function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

/**
 * Valida um plano contra ADRs, Specs e Stack.
 */
export function validatePlan(plan: string, snapshot: IndexSnapshot): PlanValidationResult {
  const divergences: PlanDivergence[] = [];
  const referencedDocs: string[] = [];
  const planNorm = normalize(plan);

  // 1. Verifica palavras-chave arquiteturais que contradizem ADRs/Stack
  for (const { keyword, message } of ARCHITECTURAL_KEYWORDS) {
    const regex = new RegExp(keyword, "i");
    if (regex.test(planNorm)) {
      const related = search(snapshot.entries, keyword, { limit: 3 });
      divergences.push({
        type: "contradicts-adr",
        severity: "error",
        message,
        relatedDocs: related.map((r) => r.entry.path),
      });
      for (const r of related) {
        if (!referencedDocs.includes(r.entry.path)) {
          referencedDocs.push(r.entry.path);
        }
      }
    }
  }

  // 1B. Verifica erros de taxonomia de componentes (ADR-019C §5)
  // Sinaliza quando um plano/código classifica um componente na camada errada.
  for (const { keyword, message, relatedAdr } of TAXONOMY_KEYWORDS) {
    const regex = new RegExp(keyword, "i");
    if (regex.test(planNorm)) {
      const related = search(snapshot.entries, keyword, { limit: 2 });
      const relatedPaths = related.map((r) => r.entry.path);
      if (!relatedPaths.includes(relatedAdr)) {
        relatedPaths.push(relatedAdr);
      }
      divergences.push({
        type: "contradicts-adr",
        severity: "error",
        message,
        relatedDocs: relatedPaths,
      });
      for (const p of relatedPaths) {
        if (!referencedDocs.includes(p)) {
          referencedDocs.push(p);
        }
      }
    }
  }

  // 2. Verifica termos de qualidade que devem ser considerados
  for (const { keyword, rule } of QUALITY_KEYWORDS) {
    const regex = new RegExp(keyword, "i");
    if (regex.test(planNorm)) {
      const related = search(snapshot.entries, keyword, { limit: 2 });
      const hasQualityMention = related.some(
        (r) => r.entry.path.includes("testing-ci-cd") || r.entry.path.includes("development-mcp"),
      );
      if (!hasQualityMention) {
        divergences.push({
          type: "missing-quality-rule",
          severity: "warning",
          message: rule,
          relatedDocs: ["ADR/Specs/engineering/testing-ci-cd.md"],
        });
      }
    }
  }

  // 3. Busca documentos relevantes ao plano
  const planTerms = planNorm
    .split(/[\s,;:.!?()[\]{}'"`|/\\-]+/)
    .filter((t) => t.length > 3)
    .slice(0, 10);

  for (const term of planTerms) {
    const results = search(snapshot.entries, term, { limit: 2 });
    for (const r of results) {
      if (!referencedDocs.includes(r.entry.path)) {
        referencedDocs.push(r.entry.path);
      }
    }
  }

  // 4. Verifica se o plano menciona ADRs diretamente
  const adrMentions = plan.match(/ADR[-\s]?\d{1,3}[A-C]?/gi);
  if (adrMentions) {
    for (const mention of adrMentions) {
      const id = mention.toUpperCase().replace(/ADR[-\s]?/, "");
      const padded = id.padStart(3, "0");
      const adrEntry = snapshot.entries.find(
        (e) => e.type === "adr" && e.path.includes(`${padded}ADR`),
      );
      if (adrEntry && !referencedDocs.includes(adrEntry.path)) {
        referencedDocs.push(adrEntry.path);
      }
    }
  }

  const errors = divergences.filter((d) => d.severity === "error").length;
  const warnings = divergences.filter((d) => d.severity === "warning").length;

  return {
    plan,
    divergences,
    referencedDocs,
    summary: {
      errors,
      warnings,
      totalChecks:
        ARCHITECTURAL_KEYWORDS.length + TAXONOMY_KEYWORDS.length + QUALITY_KEYWORDS.length,
    },
  };
}