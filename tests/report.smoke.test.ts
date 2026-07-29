import { describe, it, expect } from "vitest";
import { join } from "node:path";
import { ingestHtmlFromPath } from "@struct-index/ingest-html";
import { renderReportHtml } from "@struct-index/report";

const root = join(import.meta.dirname, "..");

describe("report smoke", () => {
  it("rendered HTML includes section anchors", async () => {
    const manifest = await ingestHtmlFromPath(
      join(root, "fixtures/synthetic/minimal.html"),
    );
    const html = renderReportHtml(manifest);
    expect(html).toContain("#s-001");
    expect(html).toContain("Section tree");
    expect(html).toContain("<details");
  });
});
