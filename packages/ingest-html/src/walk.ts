import type { Block, BlockKind, Section, SectionKind } from "@struct-index/struct-core";
import { normalizePlainText, type Profile } from "@struct-index/struct-core";
import { detectBoldLineHeading, isTocContainer } from "./heuristics.js";
import { HtmlIdRegistry } from "./html-id.js";

const BLOCK_TAGS: Record<string, BlockKind> = {
  h1: "heading",
  h2: "heading",
  h3: "heading",
  h4: "heading",
  h5: "heading",
  h6: "heading",
  p: "paragraph",
  pre: "code",
  table: "table",
  img: "figure",
  a: "link",
  li: "list-item",
};

const HEADING_LEVEL: Record<string, number> = {
  h1: 0,
  h2: 1,
  h3: 2,
  h4: 3,
  h5: 4,
  h6: 5,
};

const LANDMARK_KIND: Record<string, SectionKind> = {
  main: "section",
  article: "article",
  section: "section",
  nav: "section",
  aside: "section",
};

const LANDMARK_TAGS = new Set(Object.keys(LANDMARK_KIND));

const INTERNAL_HREF = /^#([^#].*)$/;

export interface WalkResult {
  sections: Section[];
  blocks: Block[];
  title: string | null;
}

export class IdAllocator {
  private sectionCounter = 0;
  private blockCounter = 0;

  nextSectionId(): string {
    this.sectionCounter += 1;
    return `s-${String(this.sectionCounter).padStart(3, "0")}`;
  }

  nextBlockId(): string {
    this.blockCounter += 1;
    return `b-${String(this.blockCounter).padStart(3, "0")}`;
  }
}

function isHeadingSection(section: Section): boolean {
  return (
    /^dom:h[1-6]$/.test(section.method) ||
    section.method === "heuristic:bold-line"
  );
}

function popHeadingSectionsForLevel(sectionStack: Section[], level: number): void {
  while (sectionStack.length > 1) {
    const top = sectionStack[sectionStack.length - 1];
    if (top && isHeadingSection(top) && top.level >= level) {
      sectionStack.pop();
    } else {
      break;
    }
  }
}

function landmarkLabel(el: Element, tag: string): string {
  const aria = el.getAttribute("aria-label")?.trim();
  if (aria) return normalizePlainText(aria);
  const id = el.getAttribute("id")?.trim();
  if (id) return id;
  return tag;
}

function metaHtmlId(
  registry: HtmlIdRegistry,
  el: Element,
): Record<string, unknown> | undefined {
  const raw = el.getAttribute("id")?.trim();
  if (!raw) return undefined;
  return { htmlId: registry.register(raw) };
}

function linkMeta(href: string): Record<string, unknown> {
  const meta: Record<string, unknown> = { href };
  const m = href.trim().match(INTERNAL_HREF);
  if (m) meta.targetAnchor = `#${m[1]}`;
  return meta;
}

export function walkBody(
  document: Document,
  _profile: Profile,
  ids: IdAllocator,
): WalkResult {
  const titleEl = document.querySelector("title");
  const title = titleEl ? normalizePlainText(titleEl.textContent ?? "") : null;

  const body = document.body;
  if (!body) {
    return { sections: [], blocks: [], title };
  }

  const sections: Section[] = [];
  const blocks: Block[] = [];
  let blockOrder = 0;
  const htmlIds = new HtmlIdRegistry();

  const rootSection: Section = {
    id: "s-000",
    anchor: "#s-000",
    label: title ?? "Document",
    parentId: null,
    level: 0,
    kind: "document",
    confidence: 1,
    method: "dom:root",
  };
  sections.push(rootSection);

  const sectionStack: Section[] = [rootSection];

  const pushHeadingSection = (
    headingTag: string,
    label: string,
    method: string,
    confidence: number,
    el: Element,
  ) => {
    const level = HEADING_LEVEL[headingTag] ?? 1;
    popHeadingSectionsForLevel(sectionStack, level);
    const parent = sectionStack[sectionStack.length - 1] ?? rootSection;
    const id = ids.nextSectionId();
    const display = label || id;
    const htmlMeta = metaHtmlId(htmlIds, el);
    const section: Section = {
      id,
      anchor: `#${id}`,
      label: display,
      parentId: parent.id,
      level,
      kind: "section",
      confidence,
      method,
      ...(htmlMeta ? { meta: htmlMeta } : {}),
    };
    sections.push(section);
    sectionStack.push(section);

    const blockId = ids.nextBlockId();
    blocks.push({
      id: blockId,
      anchor: `#${blockId}`,
      sectionId: section.id,
      order: blockOrder++,
      kind: "heading",
      text: display,
      confidence,
      method,
      meta: {
        htmlTag: el.tagName.toLowerCase(),
        ...(metaHtmlId(htmlIds, el) ?? {}),
      },
    });
  };

  const pushBlock = (
    el: Element,
    tag: string,
    blockKind: BlockKind,
    method: string,
    confidence: number,
    text: string,
    extraMeta?: Record<string, unknown>,
  ) => {
    const owner = sectionStack[sectionStack.length - 1] ?? rootSection;
    const blockId = ids.nextBlockId();
    const htmlMeta = metaHtmlId(htmlIds, el);
    const block: Block = {
      id: blockId,
      anchor: `#${blockId}`,
      sectionId: owner.id,
      order: blockOrder++,
      kind: blockKind,
      text,
      confidence,
      method,
      meta: { htmlTag: tag, ...(htmlMeta ?? {}), ...(extraMeta ?? {}) },
    };
    if (tag === "a") {
      const href = el.getAttribute("href");
      if (href) block.meta = { ...block.meta, ...linkMeta(href) };
    }
    if (tag === "table") {
      const rows = el.querySelectorAll("tr");
      const firstRow = el.querySelector("tr");
      const cols = firstRow?.querySelectorAll("th, td").length ?? 0;
      block.meta = {
        ...block.meta,
        rowCount: rows.length,
        colCount: cols,
      };
    }
    if (tag === "ul" || tag === "ol") {
      const items = el.querySelectorAll(":scope > li");
      block.meta = {
        ...block.meta,
        itemCount: items.length,
      };
    }
    blocks.push(block);
  };

  const pushInlineText = (text: string) => {
    const owner = sectionStack[sectionStack.length - 1] ?? rootSection;
    const blockId = ids.nextBlockId();
    blocks.push({
      id: blockId,
      anchor: `#${blockId}`,
      sectionId: owner.id,
      order: blockOrder++,
      kind: "paragraph",
      text,
      confidence: 0.6,
      method: "fallback:inline-text",
    });
  };

  const visitList = (el: Element, tag: "ul" | "ol") => {
    const items = Array.from(el.querySelectorAll(":scope > li"));
    const joined = items
      .map((li) => normalizePlainText(li.textContent ?? ""))
      .filter(Boolean)
      .join(" · ");
    pushBlock(el, tag, "list", `dom:${tag}`, 1, joined || normalizePlainText(el.textContent ?? ""));
    for (const li of items) {
      const t = normalizePlainText(li.textContent ?? "");
      if (t) pushBlock(li, "li", "list-item", "dom:li", 1, t);
    }
  };

  const visit = (node: Node) => {
    if (node.nodeType === 3) {
      const text = normalizePlainText(node.textContent ?? "");
      if (text) pushInlineText(text);
      return;
    }
    if (node.nodeType !== 1) return;
    const el = node as Element;
    const tag = el.tagName.toLowerCase();

    if (tag === "script" || tag === "style" || tag === "noscript") return;

    if (LANDMARK_TAGS.has(tag)) {
      const parent = sectionStack[sectionStack.length - 1] ?? rootSection;
      const id = ids.nextSectionId();
      const toc = tag === "nav" && isTocContainer(el);
      const kind: SectionKind = toc ? "toc" : (LANDMARK_KIND[tag] ?? "section");
      const method = toc ? "heuristic:toc" : `dom:${tag}`;
      const htmlMeta = metaHtmlId(htmlIds, el);
      const section: Section = {
        id,
        anchor: `#${id}`,
        label: landmarkLabel(el, tag),
        parentId: parent.id,
        level: parent.level + 1,
        kind,
        confidence: toc ? 0.85 : 1,
        method,
        ...(htmlMeta ? { meta: htmlMeta } : {}),
      };
      sections.push(section);
      sectionStack.push(section);
      for (const child of Array.from(el.childNodes)) visit(child);
      sectionStack.pop();
      return;
    }

    if (tag === "ol" || tag === "ul") {
      const parent = sectionStack[sectionStack.length - 1] ?? rootSection;
      if (parent === rootSection && isTocContainer(el)) {
        const id = ids.nextSectionId();
        const section: Section = {
          id,
          anchor: `#${id}`,
          label: "Table of contents",
          parentId: rootSection.id,
          level: 1,
          kind: "toc",
          confidence: 0.85,
          method: "heuristic:toc",
        };
        sections.push(section);
        sectionStack.push(section);
        for (const child of Array.from(el.childNodes)) visit(child);
        sectionStack.pop();
        return;
      }
      visitList(el, tag);
      return;
    }

    const blockKind = BLOCK_TAGS[tag];
    if (blockKind) {
      if (tag.startsWith("h")) {
        const label = normalizePlainText(el.textContent ?? "");
        pushHeadingSection(tag, label, `dom:${tag}`, 1, el);
        return;
      }

      if (tag === "p" || tag === "div") {
        const boldLabel = detectBoldLineHeading(el);
        if (boldLabel) {
          pushHeadingSection("h2", boldLabel, "heuristic:bold-line", 0.45, el);
          return;
        }
      }

      if (tag === "li") {
        const text = normalizePlainText(el.textContent ?? "");
        if (text) pushBlock(el, tag, blockKind, "dom:li", 1, text);
        return;
      }

      const text = normalizePlainText(el.textContent ?? "");
      pushBlock(el, tag, blockKind, `dom:${tag}`, 1, text);
      return;
    }

    for (const child of Array.from(el.childNodes)) visit(child);
  };

  for (const child of Array.from(body.childNodes)) visit(child);

  if (blocks.length === 0 && body.textContent?.trim()) {
    const id = ids.nextBlockId();
    blocks.push({
      id,
      anchor: `#${id}`,
      sectionId: rootSection.id,
      order: 0,
      kind: "paragraph",
      text: normalizePlainText(body.textContent),
      confidence: 0.5,
      method: "fallback:body-text",
    });
  }

  return { sections, blocks, title };
}
