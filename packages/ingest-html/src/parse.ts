import { parseHTML } from "linkedom";
import {
  attachStats,
  documentIdFromBytes,
  PIPELINE_NAME,
  SCHEMA_VERSION,
  type Manifest,
  type Profile,
} from "@struct-index/struct-core";
import { ParseError } from "./errors.js";
import {
  decodeHtmlBytes,
  removeNonContentNodes,
  stripNonContentMarkup,
} from "./normalize.js";
import { IdAllocator, walkBody } from "./walk.js";
import { applySecProfile } from "./profile-sec.js";

export interface IngestOptions {
  filename: string;
  profile: Profile;
  pipelineVersion: string;
}

function stage<T>(_stageId: string, fn: () => T): { result: T; durationMs: number } {
  const start = performance.now();
  const result = fn();
  return { result, durationMs: Math.round(performance.now() - start) };
}

export function ingestHtml(bytes: Uint8Array, options: IngestOptions): Manifest {
  const stages: Array<{ id: string; durationMs: number }> = [];

  const normalizeStage = stage("normalize", () => {
    const decoded = decodeHtmlBytes(bytes);
    return stripNonContentMarkup(decoded);
  });
  stages.push({ id: "normalize", durationMs: normalizeStage.durationMs });

  const parseStage = stage("parse", () => {
    try {
      return parseHTML(normalizeStage.result);
    } catch (e) {
      throw new ParseError(
        e instanceof Error ? e.message : "Failed to parse HTML",
      );
    }
  });
  stages.push({ id: "parse", durationMs: parseStage.durationMs });

  const domNormalizeStage = stage("normalize-dom", () => {
    removeNonContentNodes(parseStage.result.document);
  });
  stages.push({ id: "normalize-dom", durationMs: domNormalizeStage.durationMs });

  const walkStage = stage("extract", () =>
    walkBody(parseStage.result.document, options.profile, new IdAllocator()),
  );
  stages.push({ id: "extract", durationMs: walkStage.durationMs });
  const { sections, blocks, title } = walkStage.result;

  const manifestBase: Manifest = {
    schemaVersion: SCHEMA_VERSION,
    document: {
      id: documentIdFromBytes(bytes),
      title,
      meta: {
        source: {
          filename: options.filename,
          mediaType: "text/html",
          byteLength: bytes.length,
        },
        profile: options.profile,
        pipeline: {
          name: PIPELINE_NAME,
          version: options.pipelineVersion,
          stages,
        },
        stats: {
          sectionCount: 0,
          blockCount: 0,
          tableBlockCount: 0,
          linkBlockCount: 0,
          maxDepth: 0,
        },
      },
    },
    sections,
    blocks,
  };

  if (options.profile === "sec") {
    const secStage = stage("profile-sec", () => applySecProfile(manifestBase));
    stages.push({ id: "profile-sec", durationMs: secStage.durationMs });
    manifestBase.document.meta.pipeline.stages = stages;
    return attachStats(secStage.result);
  }

  return attachStats(manifestBase);
}
