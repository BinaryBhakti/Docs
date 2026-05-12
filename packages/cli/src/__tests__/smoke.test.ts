import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const here = fileURLToPath(new URL(".", import.meta.url));
const cliEntry = resolve(here, "..", "index.ts");
const req = createRequire(import.meta.url);
const tsxBin = req.resolve("tsx/cli");

describe("cli --help smoke", () => {
  it("exits 0 and lists all subcommands", () => {
    const result = spawnSync(process.execPath, [tsxBin, cliEntry, "--help"], {
      encoding: "utf8",
      timeout: 30_000,
      env: {
        ...process.env,
        FORCE_COLOR: "0",
        NODE_ENV: "production",
        CONSOLA_LEVEL: "5",
      },
    });
    const output = `${result.stdout}\n${result.stderr}`;
    if (result.status !== 0) {
      // Surface output to aid diagnosis when this guard test fails.
      // eslint-disable-next-line no-console
      console.log("docs --help status:", result.status, "\noutput:\n", output);
    }
    expect(result.status).toBe(0);
    for (const cmd of ["lint", "index", "audit", "dev", "init"]) {
      expect(output).toContain(cmd);
    }
  }, 40_000);
});
