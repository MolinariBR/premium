/**
 * Tipos documentais do Development MCP.
 * Define estruturas para indexação de ADRs, Specs, Stack e Docs.
 */

export type DocType =
  | "blueprint"
  | "adr"
  | "stack"
  | "specs-readme"
  | "platform-service-spec"
  | "domain-spec"
  | "model-spec"
  | "engineering-spec"
  | "implementation-spec"
  | "external-system-spec"
  | "docs"
  | "plan"
  | "tasks";

export interface DocSection {
  /** Título da seção (ex: "3. Decisão") */
  title: string;
  /** Nível do heading (1 = #, 2 = ##, etc.) */
  level: number;
  /** Conteúdo texto da seção */
  content: string;
  /** Linha inicial no arquivo */
  startLine: number;
  /** Linha final aproximada */
  endLine: number;
}

export interface DocEntry {
  /** Caminho relativo do arquivo (ex: "ADR/003ADR.md") */
  path: string;
  /** Título principal do documento */
  title: string;
  /** Versão extraída do cabeçalho */
  version: string;
  /** Status extraído do cabeçalho */
  status: string;
  /** Data extraída do cabeçalho */
  date: string;
  /** Tipo documental */
  type: DocType;
  /** Seções extraídas do markdown */
  sections: DocSection[];
  /** Tags extraídas de links internos ou menções */
  tags: string[];
  /** Links internos encontrados (outros ADRs/Specs referenciados) */
  links: string[];
  /** Dependências mencionadas (outros ADRs/Specs) */
  dependencies: string[];
  /** Hash do conteúdo para detectar mudanças */
  contentHash: string;
  /** Última modificação do arquivo (ISO) */
  lastModified: string;
  /** Conteúdo bruto completo */
  rawContent: string;
}

export interface SearchResult {
  /** Entrada do documento encontrado */
  entry: DocEntry;
  /** Seção relevante */
  section: DocSection | null;
  /** Trecho que fez match */
  snippet: string;
  /** Score de relevância (0-100) */
  score: number;
}

export interface IndexSnapshot {
  /** Timestamp da indexação */
  indexedAt: string;
  /** Total de documentos indexados */
  totalDocs: number;
  /** Entradas indexadas */
  entries: DocEntry[];
}