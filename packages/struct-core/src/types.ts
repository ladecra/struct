export type SectionKind =
  | "document"
  | "section"
  | "part"
  | "article"
  | "appendix"
  | "toc"
  | "front-matter"
  | "back-matter"
  | "unknown";

export type BlockKind =
  | "heading"
  | "paragraph"
  | "list"
  | "list-item"
  | "table"
  | "figure"
  | "code"
  | "link"
  | "other";

export type Profile = "generic" | "sec" | "unknown";

export interface DocumentMeta {
  source: {
    filename: string;
    mediaType: "text/html";
    byteLength: number;
  };
  profile: Profile;
  pipeline: {
    name: "struct-index";
    version: string;
    stages: Array<{ id: string; durationMs: number }>;
  };
  stats: DocumentStats;
  extensions?: {
    sec?: {
      form: string | null;
      items: string[];
      exhibits: string[];
    };
  };
  [key: string]: unknown;
}

export interface DocumentStats {
  sectionCount: number;
  blockCount: number;
  tableBlockCount: number;
  linkBlockCount: number;
  maxDepth: number;
}

export interface ManifestDocument {
  id: string;
  title?: string | null;
  meta: DocumentMeta;
}

export interface Section {
  id: string;
  anchor: string;
  label: string;
  parentId: string | null;
  level: number;
  kind: SectionKind;
  confidence: number;
  method: string;
  meta?: Record<string, unknown>;
}

export interface Block {
  id: string;
  anchor: string;
  sectionId: string;
  order: number;
  kind: BlockKind;
  text: string;
  confidence: number;
  method: string;
  meta?: Record<string, unknown>;
}

export interface Manifest {
  schemaVersion: "1.0";
  document: ManifestDocument;
  sections: Section[];
  blocks: Block[];
}

export const PIPELINE_NAME = "struct-index" as const;
export const SCHEMA_VERSION = "1.0" as const;
export const NORMALIZATION_VERSION = "1" as const;
