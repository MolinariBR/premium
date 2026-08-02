import { describe, it, expect } from "vitest";
import { validateFile } from "../src/validators/file-validator.js";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "../..");

describe("file-validator", () => {
  it("bloqueia arquivo .env", () => {
    const report = validateFile(".env", ROOT);
    expect(report.allowed).toBe(false);
    expect(report.blockReason).toContain("sensível");
  });

  it("bloqueia arquivo fora do workspace", () => {
    const report = validateFile("../../../etc/passwd", ROOT);
    expect(report.allowed).toBe(false);
  });

  it("bloqueia arquivo .md (não é código)", () => {
    const report = validateFile("ADR/00Blueprint.md", ROOT);
    expect(report.allowed).toBe(false);
    expect(report.blockReason).toContain("não suportada");
  });

  it("valida arquivo .ts do projeto", () => {
    const report = validateFile("dev-mcp-server/src/security/path-guard.ts", ROOT);
    expect(report.allowed).toBe(true);
    expect(report.totalLines).toBeGreaterThan(0);
  });

  it("reporta violações de arquivo válido", () => {
    const report = validateFile("dev-mcp-server/src/security/path-guard.ts", ROOT);
    expect(report.violations).toBeDefined();
    expect(report.summary).toBeDefined();
    expect(typeof report.summary.errors).toBe("number");
    expect(typeof report.summary.warnings).toBe("number");
  });

  it("valida arquivo .json do projeto", () => {
    const report = validateFile("dev-mcp-server/package.json", ROOT);
    expect(report.allowed).toBe(true);
  });

  it("bloqueia Credenciais.md mesmo sendo .md", () => {
    const report = validateFile("Docs/Credenciais.md", ROOT);
    expect(report.allowed).toBe(false);
    expect(report.blockReason).toContain("sensível");
  });
});