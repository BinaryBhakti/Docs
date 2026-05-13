#!/usr/bin/env node
import path from "node:path";
import fs from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { compileDir, emitLlmsTxt, emitLlmsFullTxt } from "@docs/pipeline";
import { loadOntology, linkOntology, emitDocsGraph } from "@docs/ontology";
import { marked } from "marked";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WEB_ROOT = path.resolve(__dirname, "..");
const DEMO_ROOT = path.resolve(WEB_ROOT, "..", "demo-docs");
const CONTENT_DIR = path.join(DEMO_ROOT, "content");
const OUT_DIR = path.join(WEB_ROOT, ".docs-cache");

const SITE = { name: "Acme Docs", baseUrl: "https://docs.acme.example" };

async function main() {
  await fs.mkdir(OUT_DIR, { recursive: true });

  const docs = await compileDir(CONTENT_DIR);
  const linkedDocs = docs.map((d) => ({
    slug: d.sdg.path.replace(/^\//, ""),
    frontmatter: d.frontmatter,
  }));

  const ontology = await loadOntology(DEMO_ROOT);
  const linked = linkOntology({ ontology, docs: linkedDocs });
  const graph = emitDocsGraph(linked, linkedDocs, { site: SITE });

  const llms = emitLlmsTxt(docs, SITE);
  const llmsFull = emitLlmsFullTxt(docs, SITE);

  function stripFrontmatter(raw) {
    return raw.replace(/^---[\s\S]*?---\s*/m, "");
  }

  const bundle = {
    site: SITE,
    docs: docs.map((d) => {
      const body = stripFrontmatter(d.raw);
      return {
        slug: d.sdg.path.replace(/^\//, ""),
        frontmatter: d.frontmatter,
        sdg: d.sdg,
        raw: d.raw,
        html: marked.parse(body, { gfm: true, breaks: false }),
      };
    }),
  };

  await fs.writeFile(path.join(OUT_DIR, "docs.json"), JSON.stringify(bundle));
  await fs.writeFile(path.join(OUT_DIR, "graph.json"), JSON.stringify(graph));
  await fs.writeFile(path.join(OUT_DIR, "llms.txt"), llms);
  await fs.writeFile(path.join(OUT_DIR, "llms-full.txt"), llmsFull);

  console.log(`[build-docs] compiled ${docs.length} docs → ${path.relative(WEB_ROOT, OUT_DIR)}`);
}

main().catch((err) => {
  console.error("[build-docs] failed:", err);
  process.exit(1);
});
