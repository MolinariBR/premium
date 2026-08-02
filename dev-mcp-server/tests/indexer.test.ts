import { describe, it, expect } from "vitest";
import { indexDocuments, findByPath, findAdrById, filterByType } from "../src/indexer/document-indexer.js";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "../..");

// Cachear o snapshot para evitar reindexação em cada teste
const snapshot = indexDocuments(ROOT);

describe("document-indexer", () => {
  it("indexa documentos do projeto real", () => {
    expect(snapshot.totalDocs).toBeGreaterThan(0);
  });

  it("encontra Blueprint", () => {
    const blueprint = findByPath(snapshot.entries, "ADR/00Blueprint.md");
    expect(blueprint).not.toBeNull();
    expect(blueprint?.type).toBe("blueprint");
  });

  it("encontra Stack", () => {
    const stack = findByPath(snapshot.entries, "ADR/Stack.md");
    expect(stack).not.toBeNull();
    expect(stack?.type).toBe("stack");
  });

  it("encontra Specs README", () => {
    const readme = findByPath(snapshot.entries, "ADR/Specs/README.md");
    expect(readme).not.toBeNull();
    expect(readme?.type).toBe("specs-readme");
  });

  it("encontra development-mcp spec", () => {
    const mcp = findByPath(snapshot.entries, "ADR/Specs/engineering/development-mcp.md");
    expect(mcp).not.toBeNull();
    expect(mcp?.type).toBe("engineering-spec");
  });

  it("encontra release-01", () => {
    const release = findByPath(
      snapshot.entries,
      "ADR/Specs/implementation/release-01-foundation-commercial.md",
    );
    expect(release).not.toBeNull();
    expect(release?.type).toBe("implementation-spec");
  });

  it("filterByType retorna ADRs", () => {
    const adrs = filterByType(snapshot.entries, "adr");
    expect(adrs.length).toBeGreaterThan(0);
    expect(adrs.every((a) => a.type === "adr")).toBe(true);
  });

  it("filterByType retorna platform-service-specs", () => {
    const specs = filterByType(snapshot.entries, "platform-service-spec");
    expect(specs.length).toBeGreaterThan(0);
  });

  it("findAdrById encontra ADR-003", () => {
    const adr = findAdrById(snapshot.entries, "003");
    expect(adr).not.toBeNull();
    expect(adr?.path).toContain("03ADR");
  });

  it("findAdrById aceita formato ADR-003", () => {
    const adr = findAdrById(snapshot.entries, "ADR-003");
    expect(adr).not.toBeNull();
  });

  it("todas entradas têm título", () => {
    for (const entry of snapshot.entries) {
      expect(entry.title).toBeTruthy();
    }
  });

  it("todas entradas têm hash", () => {
    for (const entry of snapshot.entries) {
      expect(entry.contentHash).toHaveLength(16);
    }
  });
});