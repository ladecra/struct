import { describe, it, expect } from "vitest";
import { spawn } from "node:child_process";
import { access, readFile } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";

const root = join(import.meta.dirname, "..");
const cli = join(root, "packages/cli/dist/main.js");
const fixture = join(root, "fixtures/synthetic/minimal.html");

function runCli(args: string[]): Promise<{ code: number; stdout: string }> {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [cli, ...args], {
      cwd: root,
    });
    let stdout = "";
    child.stdout.on("data", (c) => {
      stdout += c.toString();
    });
    child.on("error", reject);
    child.on("close", (code) => {
      resolve({ code: code ?? 1, stdout });
    });
  });
}

describe("cli analyze", () => {
  it("writes manifest and report", async () => {
    const outDir = join(tmpdir(), `struct-index-e2e-${Date.now()}`);
    const { code, stdout } = await runCli([
      "analyze",
      fixture,
      "-o",
      outDir,
    ]);
    expect(code).toBe(0);
    const lines = stdout.trim().split("\n");
    expect(lines[0]).toBe(join(outDir, "manifest.json"));
    await access(join(outDir, "manifest.json"));
    await access(join(outDir, "report.html"));
    await access(join(outDir, "report.css"));
    const manifest = JSON.parse(
      await readFile(join(outDir, "manifest.json"), "utf8"),
    );
    expect(manifest.schemaVersion).toBe("1.0");
  });

  it("--no-report skips report files in output listing", async () => {
    const outDir = join(tmpdir(), `struct-index-e2e-nor-${Date.now()}`);
    const { code, stdout } = await runCli([
      "analyze",
      fixture,
      "-o",
      outDir,
      "--no-report",
    ]);
    expect(code).toBe(0);
    const lines = stdout.trim().split("\n");
    expect(lines).toHaveLength(1);
    expect(lines[0]).toContain("manifest.json");
  });
});
