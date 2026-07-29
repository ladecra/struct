import { readFile } from "node:fs/promises";
import { basename } from "node:path";
import type { Manifest, Profile } from "@struct-index/struct-core";
import { assertValidManifest } from "@struct-index/struct-core";
import { ingestHtml } from "./parse.js";
import { assertHtml, resolveProfile } from "./sniff.js";
import { decodeHtmlBytes } from "./normalize.js";

export const INGEST_HTML_VERSION = "0.1.0";

export type IngestProfileFlag = "generic" | "sec" | "auto";

export interface IngestFromPathOptions {
  profile?: IngestProfileFlag;
}

export async function ingestHtmlFromPath(
  filePath: string,
  options: IngestFromPathOptions = {},
): Promise<Manifest> {
  const bytes = new Uint8Array(await readFile(filePath));
  const filename = basename(filePath);
  assertHtml(bytes, filename);
  const profileFlag = options.profile ?? "generic";
  const htmlPreview = decodeHtmlBytes(bytes);
  const profile: Profile = resolveProfile(profileFlag, htmlPreview, filename);
  const manifest = ingestHtml(bytes, {
    filename,
    profile,
    pipelineVersion: INGEST_HTML_VERSION,
  });
  assertValidManifest(manifest);
  return manifest;
}

export { ingestHtml } from "./parse.js";
export { UnsupportedInputError, ParseError } from "./errors.js";
