/**
 * Resource Registry — expõe documentos e índices como resources MCP.
 * URIs no formato premiumlub://docs/* e premiumlub://rules/*
 */

import type { DocEntry, IndexSnapshot } from "../indexer/types.js";
import { findByPath, findAdrById, filterByType } from "../indexer/document-indexer.js";
import {
  DEFAULT_QUALITY_POLICY,
  SECURITY_RULES,
  TESTING_RULES,
} from "../rules/quality-rules.js";

export interface ResourceEntry {
  uri: string;
  name: string;
  description: string;
  mimeType: string;
  content: () => string;
}

/**
 * Constrói a lista de resources disponíveis a partir do índice.
 */
export function buildResources(snapshot: IndexSnapshot): ResourceEntry[] {
  const resources: ResourceEntry[] = [];

  // Índice mestre
  resources.push({
    uri: "premiumlub://docs/index",
    name: "Índice de Documentos",
    description: "Lista todos os documentos indexados com tipo, título e caminho",
    mimeType: "application/json",
    content: () => JSON.stringify(
      snapshot.entries.map((e) => ({
        path: e.path,
        title: e.title,
        type: e.type,
        version: e.version,
        status: e.status,
      })),
      null,
      2,
    ),
  });

  // Stack
  const stack = findByPath(snapshot.entries, "ADR/Stack.md");
  if (stack) {
    resources.push({
      uri: "premiumlub://docs/stack",
      name: "Stack Técnica",
      description: "Stack.md completo — tecnologias e versões oficiais",
      mimeType: "text/markdown",
      content: () => stack.rawContent,
    });
  }

  // Blueprint
  const blueprint = findByPath(snapshot.entries, "ADR/00Blueprint.md");
  if (blueprint) {
    resources.push({
      uri: "premiumlub://docs/blueprint",
      name: "Architecture Blueprint",
      description: "Documento mestre da arquitetura",
      mimeType: "text/markdown",
      content: () => blueprint.rawContent,
    });
  }

  // Release atual
  const release = snapshot.entries.find(
    (e) => e.type === "implementation-spec" && e.path.includes("release-01"),
  );
  if (release) {
    resources.push({
      uri: "premiumlub://docs/release/current",
      name: "Release Atual",
      description: "Release 1 — Fundação Operacional Comercial",
      mimeType: "text/markdown",
      content: () => release.rawContent,
    });
  }

  // ADRs individuais
  const adrs = filterByType(snapshot.entries, "adr");
  for (const adr of adrs) {
    const match = adr.path.match(/(\d+\w*)ADR/i);
    const id = match ? match[1].toUpperCase() : adr.path;
    resources.push({
      uri: `premiumlub://docs/adr/${id}`,
      name: adr.title,
      description: `ADR ${id} — ${adr.title}`,
      mimeType: "text/markdown",
      content: () => adr.rawContent,
    });
  }

  // Specs individuais
  const specs = snapshot.entries.filter(
    (e) =>
      e.type === "platform-service-spec" ||
      e.type === "domain-spec" ||
      e.type === "model-spec" ||
      e.type === "engineering-spec" ||
      e.type === "implementation-spec" ||
      e.type === "external-system-spec",
  );
  for (const spec of specs) {
    const parts = spec.path.replace("ADR/Specs/", "").replace(/\.md$/i, "").split("/");
    const uri = `premiumlub://docs/spec/${parts.join("/")}`;
    resources.push({
      uri,
      name: spec.title,
      description: `Spec — ${spec.title}`,
      mimeType: "text/markdown",
      content: () => spec.rawContent,
    });
  }

  // Regras
  resources.push({
    uri: "premiumlub://rules/quality",
    name: "Regras de Qualidade",
    description: "Política padrão de qualidade para código novo",
    mimeType: "application/json",
    content: () => JSON.stringify(DEFAULT_QUALITY_POLICY, null, 2),
  });

  resources.push({
    uri: "premiumlub://rules/security",
    name: "Regras de Segurança",
    description: "Regras de segurança do projeto",
    mimeType: "application/json",
    content: () => JSON.stringify(SECURITY_RULES, null, 2),
  });

  resources.push({
    uri: "premiumlub://rules/testing",
    name: "Regras de Teste",
    description: "Regras de teste e CI/CD",
    mimeType: "application/json",
    content: () => JSON.stringify(TESTING_RULES, null, 2),
  });

  return resources;
}

/**
 * Busca um resource por URI.
 */
export function findResourceByUri(
  resources: ResourceEntry[],
  uri: string,
): ResourceEntry | null {
  return resources.find((r) => r.uri === uri) || null;
}