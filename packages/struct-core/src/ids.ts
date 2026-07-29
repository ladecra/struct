import { createHash } from "node:crypto";
import { NORMALIZATION_VERSION } from "./types.js";

/** Stable document id from raw HTML bytes (normalization v1: exact bytes). */
export function documentIdFromBytes(bytes: Uint8Array): string {
  const hash = createHash("sha256").update(bytes).digest("hex");
  return `sha256:${hash}`;
}

export function normalizePlainText(text: string): string {
  return text.normalize("NFKC").replace(/\s+/g, " ").trim();
}

export function normalizationFingerprint(bytes: Uint8Array): string {
  const hash = createHash("sha256")
    .update(NORMALIZATION_VERSION)
    .update(bytes)
    .digest("hex")
    .slice(0, 16);
  return `norm-${NORMALIZATION_VERSION}:${hash}`;
}
