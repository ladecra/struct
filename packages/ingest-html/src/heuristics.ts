import { normalizePlainText } from "@struct-index/struct-core";

const INTERNAL_LINK = /^#([^#].*)$/;

/** Ordered list with several in-document fragment links (TOC pattern). */
export function isTocContainer(el: Element): boolean {
  const lists = el.querySelectorAll(":scope > ol, :scope > ul, ol, ul");
  for (const list of Array.from(lists)) {
    const links = Array.from(list.querySelectorAll("a[href]"));
    let internal = 0;
    for (const a of links) {
      const href = a.getAttribute("href")?.trim() ?? "";
      if (INTERNAL_LINK.test(href)) internal += 1;
    }
    if (internal >= 3) return true;
  }
  return false;
}

/**
 * Paragraph/div that looks like a fake heading (bold-only line).
 * Returns heading label or null.
 */
export function detectBoldLineHeading(el: Element): string | null {
  const tag = el.tagName.toLowerCase();
  if (tag !== "p" && tag !== "div") return null;

  const direct = Array.from(el.childNodes).filter(
    (n) => n.nodeType === 1 || (n.nodeType === 3 && n.textContent?.trim()),
  );
  if (direct.length === 0) return null;

  const boldTags = new Set(["strong", "b"]);
  let boldText = "";
  let otherText = "";

  for (const node of direct) {
    if (node.nodeType === 3) {
      otherText += node.textContent ?? "";
      continue;
    }
    const child = node as Element;
    const childTag = child.tagName.toLowerCase();
    if (boldTags.has(childTag)) {
      boldText += child.textContent ?? "";
    } else {
      otherText += child.textContent ?? "";
    }
  }

  const label = normalizePlainText(boldText);
  const rest = normalizePlainText(otherText);
  if (!label || rest.length > 0) return null;
  if (label.length > 120) return null;
  if (label.length < 2) return null;
  return label;
}
