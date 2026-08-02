import { describe, it, expect } from "vitest";
import {
  extractTitle,
  extractVersion,
  extractStatus,
  extractDate,
  extractSections,
  extractLinks,
  extractDependencies,
  extractTags,
  computeHash,
} from "../src/indexer/markdown-parser.js";

const SAMPLE = `# Test Document

**Versão:** 1.0
**Status:** Aceito
**Data:** 20/07/2026

## 1. Introdução

Texto de introdução.

## 2. Decisão

Decisão importante baseada em ADR-003 e ADR-004.

Veja \`ADR/Specs/platform-services/audit.md\` para detalhes.

## 3. Conclusão

Fim.
`;

describe("markdown-parser", () => {
  it("extractTitle pega primeiro #", () => {
    expect(extractTitle(SAMPLE)).toBe("Test Document");
  });

  it("extractVersion pega versão", () => {
    expect(extractVersion(SAMPLE)).toBe("1.0");
  });

  it("extractStatus pega status", () => {
    expect(extractStatus(SAMPLE)).toBe("Aceito");
  });

  it("extractDate pega data", () => {
    expect(extractDate(SAMPLE)).toBe("20/07/2026");
  });

  it("extractSections retorna seções", () => {
    const sections = extractSections(SAMPLE);
    expect(sections.length).toBe(4);
    expect(sections[0].title).toBe("Test Document");
    expect(sections[1].title).toBe("1. Introdução");
    expect(sections[2].title).toBe("2. Decisão");
  });

  it("extractSections inclui conteúdo", () => {
    const sections = extractSections(SAMPLE);
    expect(sections[1].content).toContain("Texto de introdução");
  });

  it("extractLinks encontra links internos", () => {
    const links = extractLinks(SAMPLE);
    expect(links.some((l) => l.includes("audit.md"))).toBe(true);
  });

  it("extractDependencies encontra ADRs", () => {
    const deps = extractDependencies(SAMPLE);
    expect(deps).toContain("ADR-003");
    expect(deps).toContain("ADR-004");
  });

  it("extractTags retorna tags", () => {
    const tags = extractTags(SAMPLE);
    expect(tags.length).toBeGreaterThan(0);
  });

  it("computeHash retorna hash consistente", () => {
    const hash1 = computeHash("conteudo");
    const hash2 = computeHash("conteudo");
    expect(hash1).toBe(hash2);
    expect(hash1).toHaveLength(16);
  });

  it("computeHash muda com conteúdo diferente", () => {
    const hash1 = computeHash("conteudo1");
    const hash2 = computeHash("conteudo2");
    expect(hash1).not.toBe(hash2);
  });
});