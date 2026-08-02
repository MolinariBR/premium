/**
 * Engine de busca textual sobre o índice documental.
 * Busca por tema, palavra-chave, seção e tipo — sem dependências externas.
 */

import type { DocEntry, DocType, SearchResult } from "../indexer/types.js";

/**
 * Normaliza texto para busca (minúsculo, sem acentos).
 */
function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

/**
 * Tokeniza uma query em termos.
 */
function tokenize(query: string): string[] {
  return normalize(query)
    .split(/[\s,;:.!?()[\]{}'"`|/\\-]+/)
    .filter((t) => t.length > 1);
}

/**
 * Calcula score de relevância para um documento.
 * Pontua por: título, tags, seções, conteúdo.
 */
function scoreEntry(entry: DocEntry, terms: string[]): number {
  const titleNorm = normalize(entry.title);
  const tagsNorm = entry.tags.map(normalize);
  let score = 0;

  for (const term of terms) {
    if (titleNorm.includes(term)) score += 30;
    if (tagsNorm.some((t) => t.includes(term))) score += 15;

    for (const section of entry.sections) {
      const sectionTitleNorm = normalize(section.title);
      const sectionContentNorm = normalize(section.content);

      if (sectionTitleNorm.includes(term)) score += 10;
      if (sectionContentNorm.includes(term)) score += 5;
    }

    if (normalize(entry.rawContent).includes(term)) score += 2;
  }

  // Bonus por tipo documental (autoridade)
  const typeBonus: Record<DocType, number> = {
    blueprint: 20,
    adr: 15,
    stack: 15,
    "specs-readme": 10,
    "platform-service-spec": 8,
    "domain-spec": 8,
    "model-spec": 8,
    "engineering-spec": 8,
    "implementation-spec": 8,
    "external-system-spec": 5,
    docs: 3,
    plan: 5,
    tasks: 5,
  };
  score += typeBonus[entry.type] || 0;

  return Math.min(score, 100);
}

/**
 * Encontra a seção mais relevante de um documento para os termos buscados.
 */
function findBestSection(entry: DocEntry, terms: string[]): SearchResult["section"] {
  let bestSection: SearchResult["section"] = null;
  let bestScore = 0;

  for (const section of entry.sections) {
    const titleNorm = normalize(section.title);
    const contentNorm = normalize(section.content);
    let sectionScore = 0;

    for (const term of terms) {
      if (titleNorm.includes(term)) sectionScore += 15;
      if (contentNorm.includes(term)) sectionScore += 8;
    }

    if (sectionScore > bestScore) {
      bestScore = sectionScore;
      bestSection = section;
    }
  }

  return bestSection;
}

/**
 * Extrai um snippet relevante do conteúdo.
 */
function extractSnippet(entry: DocEntry, terms: string[], maxLength = 200): string {
  const content = entry.rawContent;
  const contentNorm = normalize(content);
  const firstTerm = terms.find((t) => contentNorm.includes(t));

  if (!firstTerm) {
    return content.slice(0, maxLength).trim() + "...";
  }

  const idx = contentNorm.indexOf(firstTerm);
  const start = Math.max(0, idx - 50);
  const end = Math.min(content.length, idx + maxLength - 50);
  const snippet = content.slice(start, end).trim();
  return (start > 0 ? "..." : "") + snippet + (end < content.length ? "..." : "");
}

/**
 * Busca documentos por query textual.
 */
export function search(
  entries: DocEntry[],
  query: string,
  options: {
    type?: DocType;
    limit?: number;
  } = {},
): SearchResult[] {
  const terms = tokenize(query);
  if (terms.length === 0) return [];

  let filtered = entries;
  if (options.type) {
    filtered = entries.filter((e) => e.type === options.type);
  }

  const results: SearchResult[] = filtered
    .map((entry): SearchResult | null => {
      const score = scoreEntry(entry, terms);
      if (score === 0) return null;

      const section = findBestSection(entry, terms);
      const snippet = extractSnippet(entry, terms);

      return { entry, section, snippet, score };
    })
    .filter((r): r is SearchResult => r !== null)
    .sort((a, b) => b.score - a.score);

  const limit = options.limit || 10;
  return results.slice(0, limit);
}

/**
 * Busca documentos relacionados a um documento de referência.
 * Usa links, dependências e tags em comum.
 */
export function findRelated(entries: DocEntry[], refEntry: DocEntry, limit = 10): SearchResult[] {
  const refTags = new Set(refEntry.tags.map(normalize));
  const refDeps = new Set(refEntry.dependencies);
  const refLinks = new Set(refEntry.links);

  const results: SearchResult[] = entries
    .filter((e) => e.path !== refEntry.path)
    .map((entry): SearchResult | null => {
      let score = 0;

      // Pontos por dependências compartilhadas
      for (const dep of entry.dependencies) {
        if (refDeps.has(dep)) score += 20;
      }

      // Pontos por links compartilhados
      for (const link of entry.links) {
        if (refLinks.has(link)) score += 15;
      }

      // Pontos por tags em comum
      for (const tag of entry.tags) {
        if (refTags.has(normalize(tag))) score += 10;
      }

      // Pontos por referência direta (um documento referencia o outro)
      if (entry.links.some((l) => l.includes(refEntry.path))) score += 25;
      if (refEntry.links.some((l) => l.includes(entry.path))) score += 25;

      if (score === 0) return null;

      return {
        entry,
        section: null,
        snippet: entry.title,
        score: Math.min(score, 100),
      };
    })
    .filter((r): r is SearchResult => r !== null)
    .sort((a, b) => b.score - a.score);

  return results.slice(0, limit);
}