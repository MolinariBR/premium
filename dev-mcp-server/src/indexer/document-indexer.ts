/**
 * Indexador de documentos — percorre ADR/, ADR/Specs/, Stack.md e Docs/
 * construindo um índice em memória com metadados e seções.
 */

import fs from "node:fs";
import path from "node:path";
import type { DocEntry, DocType, IndexSnapshot } from "./types.js";
import {
  computeHash,
  extractDate,
  extractDependencies,
  extractLinks,
  extractSections,
  extractStatus,
  extractTags,
  extractTitle,
  extractVersion,
} from "./markdown-parser.js";

/**
 * Determina o tipo documental a partir do caminho do arquivo.
 */
function detectDocType(filePath: string): DocType {
  const normalized = filePath.replace(/\\/g, "/");

  if (normalized.includes("00Blueprint")) return "blueprint";
  if (normalized.endsWith("Stack.md")) return "stack";
  if (normalized.endsWith("Specs/README.md")) return "specs-readme";
  if (normalized.includes("Specs/platform-services/")) return "platform-service-spec";
  if (normalized.includes("Specs/domains/")) return "domain-spec";
  if (normalized.includes("Specs/models/")) return "model-spec";
  if (normalized.includes("Specs/engineering/")) return "engineering-spec";
  if (normalized.includes("Specs/implementation/")) return "implementation-spec";
  if (normalized.includes("Specs/external-systems/")) return "external-system-spec";
  if (normalized.endsWith("Plan.md") || normalized.endsWith("plan.md")) return "plan";
  if (normalized.endsWith("Tasks.md") || normalized.endsWith("tasks.md")) return "tasks";
  if (normalized.startsWith("Docs/")) return "docs";
  if (normalized.match(/ADR\/\d+\w*ADR/i)) return "adr";
  return "docs";
}

/**
 * Indexa um único arquivo markdown.
 */
function indexFile(filePath: string, rootDir: string): DocEntry | null {
  try {
    const fullPath = path.join(rootDir, filePath);
    if (!fs.existsSync(fullPath)) return null;

    const stat = fs.statSync(fullPath);
    if (!stat.isFile()) return null;

    const content = fs.readFileSync(fullPath, "utf-8");
    if (!content.trim()) return null;

    return {
      path: filePath.replace(/\\/g, "/"),
      title: extractTitle(content),
      version: extractVersion(content),
      status: extractStatus(content),
      date: extractDate(content),
      type: detectDocType(filePath),
      sections: extractSections(content),
      tags: extractTags(content),
      links: extractLinks(content),
      dependencies: extractDependencies(content),
      contentHash: computeHash(content),
      lastModified: stat.mtime.toISOString(),
      rawContent: content,
    };
  } catch {
    return null;
  }
}

/**
 * Percorre um diretório recursivamente coletando arquivos .md.
 */
function collectMarkdownFiles(dirPath: string, rootDir: string, base: string = ""): string[] {
  const results: string[] = [];
  const fullDir = path.join(rootDir, base);

  if (!fs.existsSync(fullDir)) return results;

  const entries = fs.readdirSync(fullDir, { withFileTypes: true });
  for (const entry of entries) {
    const relativePath = base ? `${base}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      results.push(...collectMarkdownFiles(dirPath, rootDir, relativePath));
    } else if (entry.name.endsWith(".md") || entry.name.endsWith(".MD")) {
      results.push(relativePath);
    }
  }
  return results;
}

/**
 * Indexa todos os documentos do projeto.
 * Fontes (em ordem de prioridade):
 * 1. ADR/ (Blueprint, ADRs numerados, Stack, Specs)
 * 2. Docs/ (documentação de implementação — pode estar vazia)
 * 3. Plan.md e Tasks.md (raiz do projeto)
 */
export function indexDocuments(rootDir: string): IndexSnapshot {
  const entries: DocEntry[] = [];
  const seenPaths = new Set<string>();

  const sourceDirs = [
    { dir: "ADR", recursive: true },
    { dir: "Docs", recursive: true },
  ];

  for (const { dir, recursive } of sourceDirs) {
    const files = recursive
      ? collectMarkdownFiles(dir, rootDir)
      : collectMarkdownFiles(dir, rootDir).filter((f) => !f.includes("/"));

    for (const file of files) {
      if (seenPaths.has(file)) continue;
      const entry = indexFile(file, rootDir);
      if (entry) {
        entries.push(entry);
        seenPaths.add(file);
      }
    }
  }

  // Plan.md e Tasks.md na raiz
  for (const fileName of ["Plan.md", "Tasks.md"]) {
    if (seenPaths.has(fileName)) continue;
    const entry = indexFile(fileName, rootDir);
    if (entry) {
      entries.push(entry);
      seenPaths.add(fileName);
    }
  }

  return {
    indexedAt: new Date().toISOString(),
    totalDocs: entries.length,
    entries,
  };
}

/**
 * Filtra entradas por tipo.
 */
export function filterByType(entries: DocEntry[], type: DocType): DocEntry[] {
  return entries.filter((e) => e.type === type);
}

/**
 * Busca uma entrada por caminho.
 */
export function findByPath(entries: DocEntry[], filePath: string): DocEntry | null {
  const normalized = filePath.replace(/\\/g, "/");
  return entries.find((e) => e.path === normalized) || null;
}

/**
 * Busca ADRs por número/ID.
 */
export function findAdrById(entries: DocEntry[], id: string): DocEntry | null {
  const normalized = id.toUpperCase().replace(/ADR[-\s]?/, "");
  const num = parseInt(normalized, 10);
  if (isNaN(num)) return null;
  const candidates = [
    num.toString(),
    num.toString().padStart(2, "0"),
    num.toString().padStart(3, "0"),
  ];
  return (
    entries.find((e) => {
      if (e.type !== "adr") return false;
      return candidates.some((c) => e.path.includes(`${c}ADR`));
    }) || null
  );
}
