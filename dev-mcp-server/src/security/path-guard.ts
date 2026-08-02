/**
 * Path Guard — validação de caminhos e bloqueio de arquivos sensíveis.
 * Garante que o MCP só leia arquivos dentro do workspace configurado
 * e nunca acesse credenciais, chaves, dumps ou arquivos sensíveis.
 */

import path from "node:path";

/** Padrões de nomes de arquivos sensíveis que nunca devem ser lidos. */
const SENSITIVE_FILE_PATTERNS = [
  /\.env$/i,
  /\.env\./i,
  /Credenciais\.md$/i,
  /Tokens\.json$/i,
  /\.key$/i,
  /\.pem$/i,
  /\.p12$/i,
  /\.pfx$/i,
  /id_rsa/i,
  /id_ed25519/i,
  /dump.*\.sql$/i,
  /backup.*\.sql$/i,
  /\.secret/i,
  /credentials/i,
  /service-account.*\.json$/i,
];

/** Diretórios que nunca devem ser lidos. */
const BLOCKED_DIRS = [
  "node_modules",
  ".git",
  "dist",
  "build",
  ".cache",
  "coverage",
];

/** Extensões de arquivos de código que o validador pode ler. */
export const ALLOWED_CODE_EXTENSIONS = [
  ".ts",
  ".tsx",
  ".js",
  ".jsx",
  ".dart",
  ".sql",
  ".prisma",
  ".css",
  ".html",
  ".json",
  ".yml",
  ".yaml",
  ".vue",
  ".scss",
];

export interface PathValidationResult {
  allowed: boolean;
  reason: string;
  resolvedPath: string;
}

/**
 * Valida se um caminho pode ser lido pelo MCP.
 * Retorna allowed=true se seguro, false caso contrário.
 */
export function validatePath(
  filePath: string,
  rootDir: string,
): PathValidationResult {
  const resolved = path.resolve(rootDir, filePath);
  const normalized = resolved.replace(/\\/g, "/");
  const relativeToRoot = path.relative(rootDir, resolved).replace(/\\/g, "/");

  // 1. Não pode sair do workspace
  if (relativeToRoot.startsWith("..") || path.isAbsolute(relativeToRoot)) {
    return {
      allowed: false,
      reason: `Caminho fora do workspace: ${filePath}`,
      resolvedPath: resolved,
    };
  }

  // 2. Não pode estar em diretório bloqueado
  for (const blocked of BLOCKED_DIRS) {
    if (normalized.includes(`/${blocked}/`) || normalized.endsWith(`/${blocked}`)) {
      return {
        allowed: false,
        reason: `Diretório bloqueado: ${blocked}`,
        resolvedPath: resolved,
      };
    }
  }

  // 3. Não pode ser arquivo sensível
  const fileName = path.basename(resolved);
  for (const pattern of SENSITIVE_FILE_PATTERNS) {
    if (pattern.test(fileName)) {
      return {
        allowed: false,
        reason: `Arquivo sensível bloqueado: ${fileName}`,
        resolvedPath: resolved,
      };
    }
  }

  return {
    allowed: true,
    reason: "OK",
    resolvedPath: resolved,
  };
}

/**
 * Valida se um arquivo de código pode ser validado pelo file-validator.
 * Aceita apenas extensões da lista de linguagens suportadas.
 */
export function isCodeFile(filePath: string): boolean {
  const ext = path.extname(filePath).toLowerCase();
  return ALLOWED_CODE_EXTENSIONS.includes(ext);
}

/**
 * Verifica se um caminho é um arquivo markdown (documentação).
 */
export function isMarkdownFile(filePath: string): boolean {
  const ext = path.extname(filePath).toLowerCase();
  return ext === ".md";
}