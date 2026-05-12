import { describe, it, expect } from "vitest";
import * as path from "node:path";
import { fileURLToPath } from "node:url";
import { compileMdxFile, compileDir } from "../compile.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CONTENT_DIR = path.resolve(__dirname, "../../../../apps/demo-docs/content");

describe("compileMdxFile", () => {
  it("parses quickstart frontmatter and SDG", async () => {
    const abs = path.join(CONTENT_DIR, "quickstart.mdx");
    const { frontmatter, sdg, raw } = await compileMdxFile(abs, { rootDir: CONTENT_DIR });
    expect(frontmatter.title).toBe("Quickstart");
    expect(frontmatter.semantic.kind).toBe("guide");
    expect(frontmatter.semantic.stability).toBe("stable");
    // AgentMeta defaults intact
    expect(frontmatter.agent.examples).toBe("illustrative");
    expect(frontmatter.agent.avoidFor).toEqual([]);
    expect(sdg.path).toBe("/quickstart");
    expect(sdg.id).toBe("/quickstart");
    expect(sdg.headings.length).toBeGreaterThanOrEqual(4); // 1 H1 + 3 H2
    expect(sdg.headings[0]?.depth).toBe(1);
    expect(sdg.headings[0]?.text).toBe("Quickstart");
    expect(sdg.plaintext).toContain("Acme");
    expect(sdg.contentHash).toMatch(/^[0-9a-f]{64}$/);
    expect(raw.length).toBeGreaterThan(0);
  });

  it("parses oauth reference with entity in frontmatter", async () => {
    const abs = path.join(CONTENT_DIR, "reference/oauth.mdx");
    const { frontmatter, sdg } = await compileMdxFile(abs, { rootDir: CONTENT_DIR });
    expect(frontmatter.semantic.kind).toBe("reference");
    expect(frontmatter.semantic.entity?.id).toBe("endpoint.oauth.refresh");
    expect(frontmatter.agent.examples).toBe("authoritative");
    expect(sdg.path).toBe("/reference/oauth");
    const h2s = sdg.headings.filter((h) => h.depth === 2);
    // Request, Parameters, Response, Errors
    expect(h2s.map((h) => h.text)).toEqual(["Request", "Parameters", "Response", "Errors"]);
  });
});

describe("compileDir", () => {
  it("compiles every mdx file under the demo content dir", async () => {
    const docs = await compileDir(CONTENT_DIR);
    expect(docs.length).toBe(2);
    const paths = docs.map((d) => d.sdg.path).sort();
    expect(paths).toEqual(["/quickstart", "/reference/oauth"]);
    for (const doc of docs) {
      expect(doc.sdg.plaintext.length).toBeGreaterThan(0);
      expect(doc.sdg.rawMdx.length).toBeGreaterThan(0);
    }
  });
});
