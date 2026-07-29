import { describe, it, expect } from "vitest";
import { validateManifest } from "@struct-index/struct-core";

describe("validateManifest", () => {
  it("rejects missing schemaVersion", () => {
    const result = validateManifest({
      document: {
        id: "sha256:ab",
        meta: {
          source: {
            filename: "x.html",
            mediaType: "text/html",
            byteLength: 1,
          },
          profile: "generic",
          pipeline: { name: "struct-index", version: "0.1.0", stages: [] },
          stats: {
            sectionCount: 0,
            blockCount: 0,
            tableBlockCount: 0,
            linkBlockCount: 0,
            maxDepth: 0,
          },
        },
      },
      sections: [],
      blocks: [],
    });
    expect(result.ok).toBe(false);
    expect(result.errors?.length).toBeGreaterThan(0);
  });

  it("accepts minimal valid manifest", () => {
    const result = validateManifest({
      schemaVersion: "1.0",
      document: {
        id: "sha256:ab",
        meta: {
          source: {
            filename: "x.html",
            mediaType: "text/html",
            byteLength: 1,
          },
          profile: "generic",
          pipeline: { name: "struct-index", version: "0.1.0", stages: [] },
          stats: {
            sectionCount: 1,
            blockCount: 0,
            tableBlockCount: 0,
            linkBlockCount: 0,
            maxDepth: 0,
          },
        },
      },
      sections: [
        {
          id: "s-000",
          anchor: "#s-000",
          label: "Doc",
          parentId: null,
          level: 0,
          kind: "document",
          confidence: 1,
          method: "dom:root",
        },
      ],
      blocks: [],
    });
    expect(result.ok).toBe(true);
  });
});
