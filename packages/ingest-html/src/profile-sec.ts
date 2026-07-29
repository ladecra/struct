import type { Manifest, Section } from "@struct-index/struct-core";

const ITEM_LINE =
  /^\s*(?:ITEM|Item)\s+(\d+[A-Z]?)\s*[.:\u2014-]?\s*(.*)$/i;
const PART_LINE = /^\s*PART\s+([IVXLC]+|\d+)\s*[.:\u2014-]?\s*(.*)$/i;
const EXHIBIT_LINE = /^\s*(EX[-\s]?\d+(?:\.\d+)?)\s*[.:\u2014-]?\s*(.*)$/i;

function maxSectionNum(sections: Section[]): number {
  let max = 0;
  for (const s of sections) {
    const m = /^s-(\d+)$/.exec(s.id);
    if (m) max = Math.max(max, Number.parseInt(m[1], 10));
  }
  return max;
}

/** Post-pass SEC structure on generic manifest (never drops blocks). */
export function applySecProfile(manifest: Manifest): Manifest {
  const sections = [...manifest.sections];
  const blocks = manifest.blocks.map((b) => ({
    ...b,
    meta: b.meta ? { ...b.meta } : undefined,
  }));

  const items: string[] = [];
  const exhibits: string[] = [];
  let form: string | null = null;

  const title = manifest.document.title ?? "";
  if (/10-K/i.test(title)) form = "10-K";
  else if (/10-Q/i.test(title)) form = "10-Q";
  else if (/8-K/i.test(title)) form = "8-K";

  const docRoot = sections.find((s) => s.kind === "document") ?? sections[0];
  if (!docRoot) return manifest;

  let sectionCounter = maxSectionNum(sections);
  let currentSecSection = docRoot.id;

  const ensureSecSection = (
    label: string,
    method: string,
    kind: Section["kind"],
  ): string => {
    sectionCounter += 1;
    const id = `s-${String(sectionCounter).padStart(3, "0")}`;
    const section: Section = {
      id,
      anchor: `#${id}`,
      label,
      parentId: docRoot.id,
      level: 1,
      kind,
      confidence: 0.9,
      method,
    };
    sections.push(section);
    return id;
  };

  for (const block of blocks) {
    const text = block.text.trim();
    if (!text) continue;

    const part = text.match(PART_LINE);
    if (part) {
      const label = `Part ${part[1]}`;
      currentSecSection = ensureSecSection(label, "sec:part-line", "part");
      block.sectionId = currentSecSection;
      block.method = "sec:part-line";
      block.confidence = 0.9;
      continue;
    }

    const item = text.match(ITEM_LINE);
    if (item) {
      const num = item[1];
      items.push(num);
      const label = item[2]?.trim()
        ? `Item ${num} — ${item[2].trim()}`
        : `Item ${num}`;
      currentSecSection = ensureSecSection(label, "sec:item-line", "section");
      block.sectionId = currentSecSection;
      block.method = "sec:item-line";
      block.confidence = 0.9;
      if (block.kind !== "heading") block.kind = "heading";
      continue;
    }

    const ex = text.match(EXHIBIT_LINE);
    if (ex) {
      exhibits.push(ex[1].replace(/\s+/g, "-").toUpperCase());
      currentSecSection = ensureSecSection(
        ex[2]?.trim() ? `${ex[1]} — ${ex[2].trim()}` : ex[1],
        "sec:exhibit-line",
        "appendix",
      );
      block.sectionId = currentSecSection;
      block.method = "sec:exhibit-line";
      block.confidence = 0.85;
      continue;
    }

    if (block.sectionId === docRoot.id && currentSecSection !== docRoot.id) {
      block.sectionId = currentSecSection;
    }
  }

  return {
    ...manifest,
    document: {
      ...manifest.document,
      meta: {
        ...manifest.document.meta,
        profile: "sec",
        extensions: {
          sec: {
            form,
            items: [...new Set(items)],
            exhibits: [...new Set(exhibits)],
          },
        },
      },
    },
    sections,
    blocks,
  };
}
