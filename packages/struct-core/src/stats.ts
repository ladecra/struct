import type { Block, DocumentStats, Manifest, Section } from "./types.js";

export function computeStats(sections: Section[], blocks: Block[]): DocumentStats {
  let maxDepth = 0;
  const depthById = new Map<string, number>();
  for (const s of sections) {
    const depth =
      s.parentId === null ? 0 : (depthById.get(s.parentId) ?? 0) + 1;
    depthById.set(s.id, depth);
    if (depth > maxDepth) maxDepth = depth;
  }

  return {
    sectionCount: sections.length,
    blockCount: blocks.length,
    tableBlockCount: blocks.filter((b) => b.kind === "table").length,
    linkBlockCount: blocks.filter(
      (b) => b.kind === "link" || (b.meta && "href" in b.meta),
    ).length,
    maxDepth,
  };
}

export function attachStats(manifest: Manifest): Manifest {
  const stats = computeStats(manifest.sections, manifest.blocks);
  return {
    ...manifest,
    document: {
      ...manifest.document,
      meta: {
        ...manifest.document.meta,
        stats,
      },
    },
  };
}

/** Deterministic JSON for golden tests (stable key order). */
export function stableStringify(value: unknown): string {
  return `${JSON.stringify(value, replacer, 2)}\n`;

  function replacer(_key: string, v: unknown): unknown {
    if (v && typeof v === "object" && !Array.isArray(v)) {
      const obj = v as Record<string, unknown>;
      const sorted: Record<string, unknown> = {};
      for (const k of Object.keys(obj).sort()) {
        sorted[k] = obj[k];
      }
      return sorted;
    }
    return v;
  }
}
