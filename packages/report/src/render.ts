import { writeFile, mkdir, copyFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import type { Block, Manifest, Section } from "@struct-index/struct-core";

export interface WriteReportOptions {
  outDir: string;
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function methodBadge(method: string, kind: string): string {
  const cls =
    method.startsWith("heuristic:") || kind === "toc"
      ? "badge badge-heuristic"
      : method.startsWith("sec:")
        ? "badge badge-sec"
        : "badge";
  return `<span class="${cls}">${escapeHtml(method)}</span>`;
}

function childrenOf(parentId: string, sections: Section[]): Section[] {
  return sections.filter((s) => s.parentId === parentId);
}

function renderSectionNode(section: Section, sections: Section[]): string {
  const kids = childrenOf(section.id, sections);
  const label = `<a href="${escapeHtml(section.anchor)}">${escapeHtml(section.label)}</a> ${methodBadge(section.method, section.kind)} <span class="kind">${escapeHtml(section.kind)}</span>`;
  if (kids.length === 0) {
    return `<li>${label}</li>`;
  }
  const nested = kids.map((k) => renderSectionNode(k, sections)).join("\n");
  return `<li>${label}<ul>${nested}</ul></li>`;
}

function renderTree(sections: Section[]): string {
  const roots = sections.filter(
    (s) => s.parentId === null && s.kind !== "document",
  );
  const docRoot = sections.find((s) => s.kind === "document");
  const top =
    roots.length > 0
      ? roots
      : docRoot
        ? childrenOf(docRoot.id, sections)
        : [];
  if (top.length === 0) return `<p class="empty">No sections detected.</p>`;
  const lis = top.map((s) => renderSectionNode(s, sections)).join("\n");
  return `<ul class="tree">${lis}</ul>`;
}

function firstPreviewBlock(blocks: Block[], sectionId: string): Block | undefined {
  return blocks.find(
    (b) => b.sectionId === sectionId && b.kind !== "heading",
  );
}

function renderBlockStream(sections: Section[], blocks: Block[]): string {
  const contentSections = sections.filter((s) => s.kind !== "document");
  if (contentSections.length === 0) {
    return `<p class="empty">No sections.</p>`;
  }

  const parts: string[] = [];
  for (const s of contentSections) {
    const headings = blocks.filter(
      (b) => b.sectionId === s.id && b.kind === "heading",
    );
    const preview = firstPreviewBlock(blocks, s.id);
    const headingHtml =
      headings.length > 0
        ? headings
            .map(
              (h) =>
                `<li><span class="kind">${escapeHtml(h.kind)}</span> <a href="${escapeHtml(h.anchor)}">${escapeHtml(h.text.slice(0, 120))}</a></li>`,
            )
            .join("")
        : `<li class="empty">No headings</li>`;
    const previewHtml = preview
      ? `<p class="preview">${escapeHtml(preview.text.slice(0, 200))}${preview.text.length > 200 ? "…" : ""}</p>`
      : "";

    parts.push(`<details class="section-panel">
  <summary>${escapeHtml(s.label)} ${methodBadge(s.method, s.kind)}</summary>
  <ul class="blocks">${headingHtml}</ul>
  ${previewHtml}
</details>`);
  }

  const more =
    blocks.length > 0
      ? `<p class="note">${blocks.length} blocks total in manifest (headings + preview per section).</p>`
      : "";
  return parts.join("\n") + more;
}

function renderDerivedIndex(blocks: Block[]): string {
  const tables = blocks.filter((b) => b.kind === "table");
  const links = blocks.filter((b) => b.kind === "link" || b.meta?.href);
  if (tables.length === 0 && links.length === 0) {
    return `<p class="empty">No tables or links indexed.</p>`;
  }
  const parts: string[] = ['<ul class="index">'];
  for (const t of tables) {
    parts.push(
      `<li>Table <a href="${escapeHtml(t.anchor)}">${escapeHtml(t.id)}</a> (${String(t.meta?.rowCount ?? "?")}×${String(t.meta?.colCount ?? "?")})</li>`,
    );
  }
  for (const l of links) {
    const href = String(l.meta?.href ?? "");
    const target = l.meta?.targetAnchor
      ? ` <span class="kind">→ ${escapeHtml(String(l.meta.targetAnchor))}</span>`
      : href
        ? ` → ${escapeHtml(href)}`
        : "";
    parts.push(
      `<li>Link <a href="${escapeHtml(l.anchor)}">${escapeHtml(l.text.slice(0, 80))}</a>${target}</li>`,
    );
  }
  parts.push("</ul>");
  return parts.join("\n");
}

export function renderReportHtml(manifest: Manifest): string {
  const { document, sections, blocks } = manifest;
  const stats = document.meta.stats;
  const title = document.title ?? document.meta.source.filename;
  const shortId = document.id.replace(/^sha256:/, "").slice(0, 12);
  const profile = document.meta.profile;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(title)} — struct-index</title>
  <link rel="stylesheet" href="report.css">
</head>
<body>
  <div class="wrap">
    <header>
      <h1>${escapeHtml(title)}</h1>
      <p class="sub">${escapeHtml(document.id)} · profile <span class="profile-pill">${escapeHtml(profile)}</span> · ${escapeHtml(document.meta.source.filename)}</p>
      <div class="stats">
        <span>${stats.sectionCount} sections</span>
        <span>${stats.blockCount} blocks</span>
        <span>${stats.tableBlockCount} tables</span>
        <span>${stats.linkBlockCount} links</span>
        <span>depth ${stats.maxDepth}</span>
      </div>
    </header>
    <section>
      <h2>Section tree</h2>
      ${renderTree(sections)}
    </section>
    <section>
      <h2>Block stream</h2>
      ${renderBlockStream(sections, blocks)}
    </section>
    <section>
      <h2>Derived index</h2>
      ${renderDerivedIndex(blocks)}
    </section>
    <footer>struct-index report · doc ${shortId}…</footer>
  </div>
</body>
</html>`;
}

export async function writeReport(
  manifest: Manifest,
  options: WriteReportOptions,
): Promise<{ htmlPath: string; cssPath: string }> {
  const { outDir } = options;
  await mkdir(outDir, { recursive: true });
  const htmlPath = join(outDir, "report.html");
  const cssPath = join(outDir, "report.css");
  await writeFile(htmlPath, renderReportHtml(manifest), "utf8");

  const assetsDir = join(
    dirname(fileURLToPath(import.meta.url)),
    "assets",
  );
  await copyFile(join(assetsDir, "report.css"), cssPath);

  return { htmlPath, cssPath };
}
