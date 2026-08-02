import { describe, it, expect } from "vitest";
import { search, findRelated } from "../src/search/search-engine.js";
import { indexDocuments, findByPath } from "../src/indexer/document-indexer.js";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "../..");
const snapshot = indexDocuments(ROOT);

describe("search-engine", () => {
  it("busca por 'workflow' retorna resultados", () => {
    const results = search(snapshot.entries, "workflow");
    expect(results.length).toBeGreaterThan(0);
  });

  it("busca por 'outbox' retorna resultados", () => {
    const results = search(snapshot.entries, "outbox");
    expect(results.length).toBeGreaterThan(0);
  });

  it("busca por 'permissao' retorna resultados (sem acento)", () => {
    const results = search(snapshot.entries, "permissao");
    expect(results.length).toBeGreaterThan(0);
  });

  it("busca por 'permissão' retorna resultados (com acento)", () => {
    const results = search(snapshot.entries, "permissão");
    expect(results.length).toBeGreaterThan(0);
  });

  it("resultados têm score", () => {
    const results = search(snapshot.entries, "workflow");
    for (const r of results) {
      expect(r.score).toBeGreaterThan(0);
      expect(r.score).toBeLessThanOrEqual(100);
    }
  });

  it("resultados estão ordenados por score", () => {
    const results = search(snapshot.entries, "workflow event");
    for (let i = 1; i < results.length; i++) {
      expect(results[i].score).toBeLessThanOrEqual(results[i - 1].score);
    }
  });

  it("busca com type filter funciona", () => {
    const results = search(snapshot.entries, "document", { type: "adr" });
    for (const r of results) {
      expect(r.entry.type).toBe("adr");
    }
  });

  it("busca com limit funciona", () => {
    const results = search(snapshot.entries, "engine", { limit: 3 });
    expect(results.length).toBeLessThanOrEqual(3);
  });

  it("busca vazia retorna array vazio", () => {
    const results = search(snapshot.entries, "");
    expect(results).toEqual([]);
  });

  it("findRelated retorna documentos relacionados", () => {
    const adr003 = findByPath(snapshot.entries, "ADR/03ADR.md");
    if (adr003) {
      const related = findRelated(snapshot.entries, adr003, 5);
      expect(related.length).toBeGreaterThan(0);
    }
  });

  it("findRelated não inclui o próprio documento", () => {
    const blueprint = findByPath(snapshot.entries, "ADR/00Blueprint.md");
    if (blueprint) {
      const related = findRelated(snapshot.entries, blueprint, 10);
      expect(related.every((r) => r.entry.path !== blueprint.path)).toBe(true);
    }
  });
});