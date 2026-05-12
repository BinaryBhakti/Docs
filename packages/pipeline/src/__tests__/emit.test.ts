import { describe, it, expect } from "vitest";
import * as path from "node:path";
import { fileURLToPath } from "node:url";
import { DocsGraphJson } from "@docs/core";
import { compileDir } from "../compile.js";
import { emitLlmsTxt, emitLlmsFullTxt, emitDocsGraphJson } from "../emit.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CONTENT_DIR = path.resolve(__dirname, "../../../../apps/demo-docs/content");
const SITE = { name: "Acme Docs", baseUrl: "https://docs.acme.example" };

describe("emit", () => {
  it("emitLlmsTxt produces a stable index format", async () => {
    const docs = await compileDir(CONTENT_DIR);
    const out = emitLlmsTxt(docs, SITE);
    expect(out).toMatchSnapshot();
    expect(out).toContain("# Acme Docs");
    expect(out).toContain("[Quickstart](https://docs.acme.example/quickstart)");
    expect(out).toContain("[Refresh OAuth Token](https://docs.acme.example/reference/oauth)");
  });

  it("emitLlmsFullTxt concatenates all doc bodies with section markers", async () => {
    const docs = await compileDir(CONTENT_DIR);
    const out = emitLlmsFullTxt(docs, SITE);
    expect(out).toMatchSnapshot();
    expect(out).toContain("# Acme Docs — full");
    expect(out).toContain("kind: guide");
    expect(out).toContain("kind: reference");
  });

  it("emitDocsGraphJson validates against the DocsGraphJson schema", async () => {
    const docs = await compileDir(CONTENT_DIR);
    const graph = emitDocsGraphJson(docs, undefined, SITE);
    const parsed = DocsGraphJson.parse(graph);
    expect(parsed.version).toBe(1);
    expect(parsed.site.name).toBe("Acme Docs");
    // oauth doc declares an entity, quickstart does not
    expect(parsed.entities.length).toBe(1);
    expect(parsed.entities[0]?.id).toBe("endpoint.oauth.refresh");
    expect(parsed.entities[0]?.docs).toContain("/reference/oauth");
    // No requires declared anywhere in the demo content
    expect(parsed.concepts).toEqual([]);
    expect(parsed.relations).toEqual([]);
  });

  it("emitDocsGraphJson merges an ontology partial when provided", async () => {
    const docs = await compileDir(CONTENT_DIR);
    const ontology: Partial<DocsGraphJson> = {
      concepts: [{ id: "concept.auth", label: "Authentication", summary: "How auth works", docs: [] }],
      relations: [{ from: "concept.auth", to: "endpoint.oauth.refresh", kind: "describes" }],
    };
    const graph = emitDocsGraphJson(docs, ontology, SITE);
    const parsed = DocsGraphJson.parse(graph);
    expect(parsed.concepts.map((c) => c.id)).toContain("concept.auth");
    expect(parsed.relations.length).toBe(1);
    expect(parsed.relations[0]?.kind).toBe("describes");
  });
});
