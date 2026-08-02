/**
 * File Validator — valida aderência de arquivos de código em modo read-only.
 * Suporta múltiplas linguagens: TypeScript, JavaScript, Dart, SQL, Prisma, CSS, JSON, YAML.
 * Fonte das regras: ADR/Specs/engineering/development-mcp.md seção 10.
 */

import fs from "node:fs";
import path from "node:path";
import { validatePath, isCodeFile } from "../security/path-guard.js";
import { DEFAULT_QUALITY_POLICY } from "../rules/quality-rules.js";

export interface FileViolation {
  ruleId: string;
  severity: "error" | "warning";
  message: string;
  line?: number;
  detail?: string;
}

export interface FileValidationReport {
  filePath: string;
  allowed: boolean;
  blockReason?: string;
  totalLines: number;
  violations: FileViolation[];
  summary: {
    errors: number;
    warnings: number;
  };
}

/**
 * Detecta o tipo de entrega pelo caminho do arquivo.
 */
function detectDeliveryType(filePath: string): "backend" | "frontend" | "mobile" | "sql" | "config" | "general" {
  const normalized = filePath.replace(/\\/g, "/").toLowerCase();

  if (normalized.includes("frontend-app/") || normalized.endsWith(".dart")) return "mobile";
  if (normalized.includes("backend/") || normalized.includes("lub-ai-backend/")) return "backend";
  if (normalized.includes("frontend-erp/") || normalized.includes("frontend-admin/") || normalized.includes("frontend-store/")) return "frontend";
  if (normalized.includes("frontend-landing/") || normalized.includes("landingpage/")) return "frontend";
  if (normalized.endsWith(".sql") || normalized.endsWith(".prisma")) return "sql";
  if (normalized.endsWith(".json") || normalized.endsWith(".yml") || normalized.endsWith(".yaml")) return "config";
  if (normalized.endsWith(".ts") || normalized.endsWith(".tsx") || normalized.endsWith(".js") || normalized.endsWith(".jsx")) {
    if (normalized.includes("frontend")) return "frontend";
    return "backend";
  }
  return "general";
}

/**
 * Conta linhas de uma função/bloco (aproximação por chaves/indentação).
 */
function findLongFunctions(content: string, maxLines: number): { line: number; length: number }[] {
  const lines = content.split("\n");
  const longBlocks: { line: number; length: number }[] = [];
  let braceDepth = 0;
  let blockStart = 0;
  let blockStartDepth = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const opens = (line.match(/{/g) || []).length;
    const closes = (line.match(/}/g) || []).length;

    if (braceDepth === 0 && opens > closes) {
      blockStart = i + 1;
      blockStartDepth = braceDepth + opens - closes;
    }

    braceDepth += opens - closes;

    if (braceDepth === 0 && blockStart > 0 && i - blockStart + 1 > maxLines) {
      longBlocks.push({ line: blockStart, length: i - blockStart + 1 });
    }
  }

  return longBlocks;
}

/**
 * Verifica uso de `any` sem justificativa em TypeScript.
 */
function findUnjustifiedAny(content: string, ext: string): { line: number; detail: string }[] {
  if (![".ts", ".tsx"].includes(ext)) return [];
  const lines = content.split("\n");
  const violations: { line: number; detail: string }[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (/\bany\b/.test(line) && !/\/\/.*justif/i.test(line) && !/\/\*.*justif/i.test(line)) {
      if (!line.includes("// any") && !line.includes("/* any")) {
        violations.push({ line: i + 1, detail: line.trim() });
      }
    }
  }

  return violations;
}

/**
 * Verifica linhas que excedem o limite de caracteres.
 */
function findLongLines(content: string, maxLength: number): { line: number; length: number }[] {
  const lines = content.split("\n");
  const longLines: { line: number; length: number }[] = [];

  for (let i = 0; i < lines.length; i++) {
    if (lines[i].length > maxLength) {
      longLines.push({ line: i + 1, length: lines[i].length });
    }
  }

  return longLines;
}

/**
 * Valida um único arquivo de código.
 */
export function validateFile(filePath: string, rootDir: string): FileValidationReport {
  const pathValidation = validatePath(filePath, rootDir);

  if (!pathValidation.allowed) {
    return {
      filePath,
      allowed: false,
      blockReason: pathValidation.reason,
      totalLines: 0,
      violations: [],
      summary: { errors: 0, warnings: 0 },
    };
  }

  if (!isCodeFile(filePath)) {
    return {
      filePath,
      allowed: false,
      blockReason: `Extensão não suportada para validação: ${path.extname(filePath)}`,
      totalLines: 0,
      violations: [],
      summary: { errors: 0, warnings: 0 },
    };
  }

  const fullPath = pathValidation.resolvedPath;
  let content: string;
  try {
    content = fs.readFileSync(fullPath, "utf-8");
  } catch {
    return {
      filePath,
      allowed: false,
      blockReason: "Não foi possível ler o arquivo",
      totalLines: 0,
      violations: [],
      summary: { errors: 0, warnings: 0 },
    };
  }

  const lines = content.split("\n");
  const totalLines = lines.length;
  const ext = path.extname(filePath).toLowerCase();
  const violations: FileViolation[] = [];
  const policy = DEFAULT_QUALITY_POLICY;

  // 1. Máximo de linhas por arquivo
  if (totalLines > policy.maxFileLines) {
    violations.push({
      ruleId: "max-file-lines",
      severity: "error",
      message: `Arquivo tem ${totalLines} linhas (máximo: ${policy.maxFileLines})`,
    });
  }

  // 2. Máximo de linhas por função/bloco
  const longFunctions = findLongFunctions(content, policy.maxFunctionLines);
  for (const fn of longFunctions.slice(0, 5)) {
    violations.push({
      ruleId: "max-function-lines",
      severity: "error",
      message: `Bloco a partir da linha ${fn.line} tem ${fn.length} linhas (máximo: ${policy.maxFunctionLines})`,
      line: fn.line,
    });
  }

  // 3. Linhas longas
  const longLines = findLongLines(content, policy.maxLineLength);
  for (const ll of longLines.slice(0, 10)) {
    violations.push({
      ruleId: "max-line-length",
      severity: "warning",
      message: `Linha ${ll.line} tem ${ll.length} caracteres (máximo: ${policy.maxLineLength})`,
      line: ll.line,
    });
  }

  // 4. Uso de `any` sem justificativa (TypeScript apenas)
  const anyViolations = findUnjustifiedAny(content, ext);
  for (const av of anyViolations.slice(0, 5)) {
    violations.push({
      ruleId: "no-any-without-justification",
      severity: "warning",
      message: `Uso de \`any\` na linha ${av.line} sem justificativa explícita`,
      line: av.line,
      detail: av.detail,
    });
  }

  const errors = violations.filter((v) => v.severity === "error").length;
  const warnings = violations.filter((v) => v.severity === "warning").length;

  return {
    filePath,
    allowed: true,
    totalLines,
    violations,
    summary: { errors, warnings },
  };
}

/**
 * Valida múltiplos arquivos e retorna relatório consolidado.
 */
export function validateFiles(filePaths: string[], rootDir: string): FileValidationReport[] {
  return filePaths.map((fp) => validateFile(fp, rootDir));
}