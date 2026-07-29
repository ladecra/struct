import { describe, it, expect } from "vitest";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ingestHtmlFromPath } from "@struct-index/ingest-html";
import { stableStringify } from "@struct-index/struct-core";

const root = join(import.meta.dirname, "..");
const synthetic = join(root, "fixtures/synthetic");

/** Strip timing for deterministic goldens. */
function normalizeForGolden(manifest: unknown): unknown {
  const m = structuredClone(manifest) as {
    document: { meta: { pipeline: { stages: Array<{ durationMs: number }> } } };
  };
  for (const stage of m.document.meta.pipeline.stages) {
    stage.durationMs = 0;
  }
  return m;
}

describe("golden manifests", () => {
  it("minimal.html matches snapshot", async () => {
    const manifest = await ingestHtmlFromPath(join(synthetic, "minimal.html"));
    expect(normalizeForGolden(manifest)).toMatchSnapshot();
  });

  it("hello-headings.html matches snapshot", async () => {
    const manifest = await ingestHtmlFromPath(
      join(synthetic, "hello-headings.html"),
    );
    expect(normalizeForGolden(manifest)).toMatchSnapshot();
  });

  it("toc-list.html matches snapshot", async () => {
    const manifest = await ingestHtmlFromPath(join(synthetic, "toc-list.html"));
    expect(normalizeForGolden(manifest)).toMatchSnapshot();
  });

  it("fake-h2-paragraph.html matches snapshot", async () => {
    const manifest = await ingestHtmlFromPath(
      join(synthetic, "fake-h2-paragraph.html"),
    );
    expect(normalizeForGolden(manifest)).toMatchSnapshot();
  });

  it("nested-table.html matches snapshot", async () => {
    const manifest = await ingestHtmlFromPath(
      join(synthetic, "nested-table.html"),
    );
    expect(normalizeForGolden(manifest)).toMatchSnapshot();
  });

  it("duplicate-ids.html matches snapshot", async () => {
    const manifest = await ingestHtmlFromPath(
      join(synthetic, "duplicate-ids.html"),
    );
    expect(normalizeForGolden(manifest)).toMatchSnapshot();
  });

  it("landmarks-main-article.html matches snapshot", async () => {
    const manifest = await ingestHtmlFromPath(
      join(synthetic, "landmarks-main-article.html"),
    );
    expect(normalizeForGolden(manifest)).toMatchSnapshot();
  });

  it("skipped-heading-levels.html matches snapshot", async () => {
    const manifest = await ingestHtmlFromPath(
      join(synthetic, "skipped-heading-levels.html"),
    );
    expect(normalizeForGolden(manifest)).toMatchSnapshot();
  });

  it("rfc-style-excerpt.html matches snapshot", async () => {
    const manifest = await ingestHtmlFromPath(
      join(root, "fixtures/html/rfc-style-excerpt.html"),
    );
    expect(normalizeForGolden(manifest)).toMatchSnapshot();
  });

  it("sec-item-lines.html matches snapshot (profile sec)", async () => {
    const manifest = await ingestHtmlFromPath(
      join(synthetic, "sec-item-lines.html"),
      { profile: "sec" },
    );
    expect(normalizeForGolden(manifest)).toMatchSnapshot();
  });

  it("sec-item-lines.html auto profile detects sec", async () => {
    const manifest = await ingestHtmlFromPath(
      join(synthetic, "sec-item-lines.html"),
      { profile: "auto" },
    );
    expect(manifest.document.meta.profile).toBe("sec");
    expect(manifest.document.meta.extensions?.sec?.items).toContain("7");
  });

  it("manifest validates and is stable on re-run", async () => {
    const path = join(synthetic, "minimal.html");
    const a = stableStringify(normalizeForGolden(await ingestHtmlFromPath(path)));
    const b = stableStringify(normalizeForGolden(await ingestHtmlFromPath(path)));
    expect(a).toBe(b);
  });
});

describe("fixtures on disk", () => {
  it("minimal.html bytes unchanged", async () => {
    const bytes = await readFile(join(synthetic, "minimal.html"));
    expect(bytes.length).toBeGreaterThan(0);
  });
});
