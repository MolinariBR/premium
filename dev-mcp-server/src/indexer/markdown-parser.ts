/**
 * Parser de Markdown para extrair metadados e seções de documentos.
 * Sem dependências externas — usa regex e split para parsing.
 */

import { createHash } from "node:crypto";
import type { DocSection } from "./types.js";

/**
 * Extrai o título principal (primeiro # ou primeiro heading) do markdown.
 */
export function extractTitle(content: string): string {
  const match = content.match(/^#\s+(.+)$/m);
  if (match) return match[1].trim();
  const h2 = content.match(/^##\s+(.+)$/m);
  if (h2) return h2[1].trim();
  return "Sem título";
}

/**
 * Extrai versão do cabeçalho do documento.
 * Procura por "**Versão:** 1.0", "**Versão** 1.0", "Versão: 1.0" etc.
 */
export function extractVersion(content: string): string {
  const patterns = [
    /\*\*Versão:\*\*\s*(.+)/i,
    /\*\*Versao:\*\*\s*(.+)/i,
    /\*\*Versão\*\*:?\s*(.+)/i,
    /\*\*Versao\*\*:?\s*(.+)/i,
    /Versão:\s*(.+)/i,
    /Versao:\s*(.+)/i,
  ];
  for (const pattern of patterns) {
    const match = content.match(pattern);
    if (match && match[1]) {
      return match[1].replace(/\|/g, "").trim();
    }
  }
  // Tenta formato de tabela | Versão | 1.0 |
  const tableMatch = content.match(/\|\s*Versão\s*\|\s*(.+?)\s*\|/i);
  if (tableMatch && tableMatch[1]) {
    return tableMatch[1].trim();
  }
  return "";
}

/**
 * Extrai status do cabeçalho do documento.
 */
export function extractStatus(content: string): string {
  const patterns = [
    /\*\*Status:\*\*\s*(.+)/i,
    /\*\*Status\*\*:?\s*(.+)/i,
    /Status:\s*(.+)/i,
  ];
  for (const pattern of patterns) {
    const match = content.match(pattern);
    if (match && match[1]) {
      return match[1].replace(/\|/g, "").trim();
    }
  }
  const tableMatch = content.match(/\|\s*Status\s*\|\s*(.+?)\s*\|/i);
  if (tableMatch && tableMatch[1]) {
    return tableMatch[1].trim();
  }
  return "";
}

/**
 * Extrai data do cabeçalho do documento.
 */
export function extractDate(content: string): string {
  const patterns = [
    /\*\*Data:\*\*\s*(.+)/i,
    /\*\*Data\*\*:?\s*(.+)/i,
    /Data:\s*(.+)/i,
  ];
  for (const pattern of patterns) {
    const match = content.match(pattern);
    if (match && match[1]) {
      return match[1].replace(/\|/g, "").trim();
    }
  }
  const tableMatch = content.match(/\|\s*Data\s*\|\s*(.+?)\s*\|/i);
  if (tableMatch && tableMatch[1]) {
    return tableMatch[1].trim();
  }
  return "";
}

/**
 * Extrai todas as seções do markdown (baseado em headings #, ##, ###, etc.)
 */
export function extractSections(content: string): DocSection[] {
  const lines = content.split("\n");
  const sections: DocSection[] = [];
  let currentTitle = "";
  let currentLevel = 0;
  let currentStartLine = 0;
  let currentContent: string[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const headingMatch = line.match(/^(#{1,6})\s+(.+)$/);

    if (headingMatch) {
      if (currentTitle) {
        sections.push({
          title: currentTitle,
          level: currentLevel,
          content: currentContent.join("\n").trim(),
          startLine: currentStartLine,
          endLine: i - 1,
        });
      }
      currentLevel = headingMatch[1].length;
      currentTitle = headingMatch[2].trim();
      currentStartLine = i + 1;
      currentContent = [];
    } else {
      currentContent.push(line);
    }
  }

  if (currentTitle) {
    sections.push({
      title: currentTitle,
      level: currentLevel,
      content: currentContent.join("\n").trim(),
      startLine: currentStartLine,
      endLine: lines.length - 1,
    });
  }

  return sections;
}

/**
 * Extrai links internos do markdown (referências a outros ADRs/Specs).
 * Procura por padrões como `ADR/01ADR.md`, `Specs/platform-services/audit.md`, etc.
 */
export function extractLinks(content: string): string[] {
  const links = new Set<string>();
  const patterns = [
    /`ADR\/(\d+\w*ADR\.md)`/gi,
    /`ADR\/Specs\/([^`]+\.md)`/gi,
    /`ADR\/Specs\/([^`]+)\/([^`]+\.md)`/gi,
    /`ADR\/(00Blueprint\.md)`/gi,
    /`ADR\/(Stack\.md)`/gi,
    /`ADR\/(Index\.md)`/gi,
    /`ADR\/Specs\/(README\.md)`/gi,
    /`Docs\/([^`]+\.md)`/gi,
  ];

  for (const pattern of patterns) {
    let match: RegExpExecArray | null;
    while ((match = pattern.exec(content)) !== null) {
      links.add(match[0].replace(/`/g, ""));
    }
  }

  return [...links];
}

/**
 * Extrai dependências mencionadas (ADRs referenciados por ID).
 * Procura por "ADR-001", "ADR-003", etc.
 */
export function extractDependencies(content: string): string[] {
  const deps = new Set<string>();
  const pattern = /ADR[-\s]?(\d{1,3}[A-C]?)/gi;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(content)) !== null) {
    const num = match[1].toUpperCase().padStart(3, "0");
    deps.add(`ADR-${num}`);
  }
  return [...deps];
}

/**
 * Extrai tags do conteúdo (palavras-chave entre colchetes, backticks e headings).
 */
export function extractTags(content: string): string[] {
  const tags = new Set<string>();
  const patterns = [
    /\[([^\]]+)\]\(#[^)]+\)/g,
    /`([a-z][a-z-]+)`/g,
    /`([a-z][a-z-]+\/[a-z-]+)`/g,
  ];

  for (const pattern of patterns) {
    let match: RegExpExecArray | null;
    while ((match = pattern.exec(content)) !== null) {
      const tag = match[1].trim().toLowerCase();
      if (tag.length > 2 && tag.length < 40 && !tag.includes("\n")) {
        tags.add(tag);
      }
    }
  }

  // Também extrai palavras-chave de headings
  const headingPattern = /^#{1,6}\s+(.+)$/gm;
  let headingMatch: RegExpExecArray | null;
  while ((headingMatch = headingPattern.exec(content)) !== null) {
    const words = headingMatch[1]
      .toLowerCase()
      .split(/[\s,;:.!?()[\]{}'"`|/\\-]+/)
      .filter((w) => w.length > 3 && w.length < 30);
    for (const word of words.slice(0, 3)) {
      tags.add(word);
    }
  }

  return [...tags].slice(0, 50);
}

/**
 * Calcula hash do conteúdo para detectar mudanças.
 */
export function computeHash(content: string): string {
  return createHash("sha256").update(content).digest("hex").slice(0, 16);
}