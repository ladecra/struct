#!/usr/bin/env node
import { writeFile, mkdir } from "node:fs/promises";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { ingestHtmlFromPath } from "@struct-index/ingest-html";
import { writeReport } from "@struct-index/report";
import { stableStringify, validateManifest } from "@struct-index/struct-core";

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    out: { type: "string", short: "o" },
    profile: { type: "string", default: "generic" },
    "no-report": { type: "boolean", default: false },
    help: { type: "boolean", short: "h", default: false },
  },
});

if (values.help || positionals[0] !== "analyze") {
  console.log(`struct-index — deterministic HTML structure

Usage:
  struct-index analyze <file.html> -o <out-dir> [--profile generic|sec|auto] [--no-report]

Exits: 0 ok, 1 validation error, 2 unsupported input, 3 parse error
`);
  process.exit(values.help ? 0 : 1);
}

const inputPath = positionals[1];
if (!inputPath || !values.out) {
  console.error("analyze requires <file.html> and -o <out-dir>");
  process.exit(1);
}

const profile = values.profile as "generic" | "sec" | "auto";
const outDir = resolve(values.out);

try {
  const manifest = await ingestHtmlFromPath(resolve(inputPath), { profile });
  const validation = validateManifest(manifest);
  if (!validation.ok) {
    console.error(validation.errors?.join("\n"));
    process.exit(1);
  }

  await mkdir(outDir, { recursive: true });
  const manifestPath = join(outDir, "manifest.json");
  await writeFile(manifestPath, stableStringify(manifest), "utf8");

  let reportPaths: { htmlPath: string; cssPath: string } | null = null;
  if (!values["no-report"]) {
    reportPaths = await writeReport(manifest, { outDir });
  }

  console.log(manifestPath);
  if (reportPaths) {
    console.log(reportPaths.htmlPath);
    console.log(reportPaths.cssPath);
  }
} catch (e) {
  const err = e as Error & { code?: string; name?: string };
  if (err.name === "UnsupportedInputError" || err.code === "UNSUPPORTED_INPUT") {
    console.error(err.message);
    process.exit(2);
  }
  if (err.name === "ParseError" || err.code === "PARSE_ERROR") {
    console.error(err.message);
    process.exit(3);
  }
  throw e;
}
