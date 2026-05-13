import path from "node:path";
import fs from "node:fs/promises";
import type { Frontmatter, SDGNode, DocsGraphJson } from "@docs/core";

const CACHE_DIR = path.resolve(process.cwd(), ".docs-cache");

export interface CachedDoc {
  slug: string;
  frontmatter: Frontmatter;
  sdg: SDGNode;
  raw: string;
  html: string;
}

interface Bundle {
  site: { name: string; baseUrl: string };
  docs: CachedDoc[];
  bySlug: Map<string, CachedDoc>;
  graph: DocsGraphJson;
  llms: string;
  llmsFull: string;
}

let cached: Promise<Bundle> | null = null;

export function loadDocs(): Promise<Bundle> {
  if (cached) return cached;
  cached = (async () => {
    const [docsRaw, graphRaw, llms, llmsFull] = await Promise.all([
      fs.readFile(path.join(CACHE_DIR, "docs.json"), "utf8"),
      fs.readFile(path.join(CACHE_DIR, "graph.json"), "utf8"),
      fs.readFile(path.join(CACHE_DIR, "llms.txt"), "utf8"),
      fs.readFile(path.join(CACHE_DIR, "llms-full.txt"), "utf8"),
    ]);
    const parsed = JSON.parse(docsRaw) as { site: Bundle["site"]; docs: CachedDoc[] };
    const bySlug = new Map<string, CachedDoc>();
    for (const d of parsed.docs) bySlug.set(d.slug, d);
    return {
      site: parsed.site,
      docs: parsed.docs,
      bySlug,
      graph: JSON.parse(graphRaw) as DocsGraphJson,
      llms,
      llmsFull,
    };
  })();
  return cached;
}
