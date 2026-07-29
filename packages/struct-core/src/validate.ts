import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import type { ErrorObject } from "ajv";
import type { Manifest } from "./types.js";

const require = createRequire(import.meta.url);
// eslint-disable-next-line @typescript-eslint/no-require-imports
const Ajv2020 = require("ajv/dist/2020") as new (opts?: object) => {
  compile: (
    schema: object,
  ) => ((data: unknown) => boolean) & { errors?: ErrorObject[] | null };
};
// eslint-disable-next-line @typescript-eslint/no-require-imports
const addFormats = require("ajv-formats") as (ajv: InstanceType<typeof Ajv2020>) => void;

const schemaPath = join(
  dirname(fileURLToPath(import.meta.url)),
  "../../../schemas/manifest.v1.schema.json",
);

let compiledValidate: ReturnType<InstanceType<typeof Ajv2020>["compile"]> | null =
  null;

function getValidator() {
  if (!compiledValidate) {
    const ajv = new Ajv2020({ allErrors: true, strict: false });
    addFormats(ajv);
    const schema = JSON.parse(readFileSync(schemaPath, "utf8"));
    compiledValidate = ajv.compile(schema);
  }
  return compiledValidate;
}

export interface ValidationResult {
  ok: boolean;
  errors: string[] | null;
}

export function validateManifest(manifest: unknown): ValidationResult {
  const validate = getValidator();
  const ok = validate(manifest) as boolean;
  if (ok) return { ok: true, errors: null };
  const errors =
    validate.errors?.map((e) => `${e.instancePath || "/"} ${e.message}`) ?? [
      "unknown validation error",
    ];
  return { ok: false, errors };
}

export function assertValidManifest(manifest: Manifest): void {
  const result = validateManifest(manifest);
  if (!result.ok) {
    throw new Error(`Invalid manifest:\n${result.errors?.join("\n")}`);
  }
}

export function getSchemaPath(): string {
  return schemaPath;
}
