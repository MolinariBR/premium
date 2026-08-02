import { describe, it, expect } from "vitest";
import { validatePath, isCodeFile, isMarkdownFile } from "../src/security/path-guard.js";
import path from "node:path";

const ROOT = "/home/mau/molinari/Lub";

describe("path-guard", () => {
  it("permite caminho dentro do workspace", () => {
    const result = validatePath("ADR/003ADR.md", ROOT);
    expect(result.allowed).toBe(true);
  });

  it("bloqueia caminho fora do workspace", () => {
    const result = validatePath("../../../etc/passwd", ROOT);
    expect(result.allowed).toBe(false);
    expect(result.reason).toContain("fora do workspace");
  });

  it("bloqueia arquivo .env", () => {
    const result = validatePath(".env", ROOT);
    expect(result.allowed).toBe(false);
    expect(result.reason).toContain("sensível");
  });

  it("bloqueia arquivo .env.local", () => {
    const result = validatePath(".env.local", ROOT);
    expect(result.allowed).toBe(false);
  });

  it("bloqueia Credenciais.md", () => {
    const result = validatePath("Docs/Credenciais.md", ROOT);
    expect(result.allowed).toBe(false);
    expect(result.reason).toContain("sensível");
  });

  it("bloqueia Tokens.json", () => {
    const result = validatePath("Docs/Tokens.json", ROOT);
    expect(result.allowed).toBe(false);
  });

  it("bloqueia node_modules", () => {
    const result = validatePath("node_modules/package/index.js", ROOT);
    expect(result.allowed).toBe(false);
    expect(result.reason).toContain("bloqueado");
  });

  it("bloqueia .git", () => {
    const result = validatePath(".git/config", ROOT);
    expect(result.allowed).toBe(false);
  });

  it("bloqueia arquivo .key", () => {
    const result = validatePath("private.key", ROOT);
    expect(result.allowed).toBe(false);
  });

  it("bloqueia arquivo .pem", () => {
    const result = validatePath("cert.pem", ROOT);
    expect(result.allowed).toBe(false);
  });

  it("isCodeFile reconhece .ts", () => {
    expect(isCodeFile("src/server.ts")).toBe(true);
  });

  it("isCodeFile reconhece .tsx", () => {
    expect(isCodeFile("src/App.tsx")).toBe(true);
  });

  it("isCodeFile reconhece .dart", () => {
    expect(isCodeFile("lib/main.dart")).toBe(true);
  });

  it("isCodeFile reconhece .sql", () => {
    expect(isCodeFile("migrations/001.sql")).toBe(true);
  });

  it("isCodeFile reconhece .prisma", () => {
    expect(isCodeFile("schema.prisma")).toBe(true);
  });

  it("isCodeFile rejeita .md", () => {
    expect(isCodeFile("README.md")).toBe(false);
  });

  it("isCodeFile rejeita .env", () => {
    expect(isCodeFile(".env")).toBe(false);
  });

  it("isMarkdownFile reconhece .md", () => {
    expect(isMarkdownFile("ADR/003ADR.md")).toBe(true);
  });

  it("isMarkdownFile rejeita .ts", () => {
    expect(isMarkdownFile("server.ts")).toBe(false);
  });
});