import type { Profile } from "@struct-index/struct-core";

import { UnsupportedInputError } from "./errors.js";

const HTML_SIGNATURE = /<html[\s>]/i;

export function assertHtml(bytes: Uint8Array, filename: string): void {
  const head = new TextDecoder("utf-8", { fatal: false }).decode(
    bytes.slice(0, Math.min(bytes.length, 8192)),
  );
  const trimmed = head.trimStart();
  if (
    !trimmed.startsWith("<!") &&
    !trimmed.startsWith("<html") &&
    !HTML_SIGNATURE.test(head)
  ) {
    throw new UnsupportedInputError(
      `Unsupported input: ${filename} does not look like HTML (bytes win over extension).`,
    );
  }
}

export function resolveProfile(
  requested: "generic" | "sec" | "auto",
  html: string,
  filename: string,
): Profile {
  if (requested === "sec") return "sec";
  if (requested === "generic") return "generic";

  const sample = html.slice(0, 120_000);
  if (/\b10[- ]?[kq]\b/i.test(filename)) return "sec";
  if (/\bFORM\s+10[- ]?[KQ]\b/i.test(sample)) return "sec";
  if (/(?:ITEM|Item)\s+\d+[A-Z]?/i.test(sample)) return "sec";
  if (/\bPART\s+[IVXLC]+\b/i.test(sample) && /(?:ITEM|Item)\s+\d/i.test(sample)) {
    return "sec";
  }
  return "generic";
}
