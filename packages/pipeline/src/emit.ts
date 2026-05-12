import type { DocsGraphJson } from "@docs/core";
import type { CompiledDoc } from "./compile.js";

export interface EmitSiteInfo {
  name: string;
  baseUrl: string;
}

const DEFAULT_SITE: EmitSiteInfo = {
  name: "Docs",
  baseUrl: "https://example.com",
};

function docUrl(site: EmitSiteInfo, docPath: string): string {
  const base = site.baseUrl.replace(/\/$/, "");
  const p = docPath.startsWith("/") ? docPath : "/" + docPath;
  return base + p;
}

/**
 * Produce a short `llms.txt` index — one entry per doc with title + summary + url.
 * Spec-ish: https://llmstxt.org/
 */
export function emitLlmsTxt(docs: CompiledDoc[], site: EmitSiteInfo = DEFAULT_SITE): string {
  const lines: string[] = [];
  lines.push(`# ${site.name}`);
  lines.push("");
  lines.push("> Index of documentation pages, machine-readable for LLMs.");
  lines.push("");
  lines.push("## Docs");
  lines.push("");
  for (const doc of docs) {
    const { title, summary } = doc.frontmatter;
    const url = docUrl(site, doc.sdg.path);
    lines.push(`- [${title}](${url}): ${summary}`);
  }
  lines.push("");
  return lines.join("\n");
}

/**
 * Full machine-readable concatenation. Each doc gets a section marker, frontmatter
 * essentials, then its plaintext body.
 */
export function emitLlmsFullTxt(docs: CompiledDoc[], site: EmitSiteInfo = DEFAULT_SITE): string {
  const lines: string[] = [];
  lines.push(`# ${site.name} — full`);
  lines.push("");
  for (const doc of docs) {
    const { title, summary, semantic, audience } = doc.frontmatter;
    const url = docUrl(site, doc.sdg.path);
    lines.push("---");
    lines.push(`# ${title}`);
    lines.push(`url: ${url}`);
    lines.push(`kind: ${semantic.kind}`);
    lines.push(`stability: ${semantic.stability}`);
    lines.push(`audience: ${audience.join(", ")}`);
    lines.push(`summary: ${summary}`);
    lines.push("");
    lines.push(doc.sdg.plaintext);
    lines.push("");
  }
  return lines.join("\n");
}

/**
 * Build the `DocsGraphJson` manifest. Accepts an optional ontology graph that may
 * supply pre-known concepts/entities/relations — those are merged on top of what
 * we derive from the docs' frontmatter.
 */
export function emitDocsGraphJson(
  docs: CompiledDoc[],
  ontologyGraph?: Partial<DocsGraphJson> | unknown,
  site: EmitSiteInfo = DEFAULT_SITE
): DocsGraphJson {
  const entitiesMap = new Map<string, { id: string; kind: string; label: string; docs: string[] }>();
  const conceptsMap = new Map<string, { id: string; label: string; summary: string; docs: string[] }>();

  // Seed from ontology if it looks like a partial DocsGraphJson
  const og = (ontologyGraph as Partial<DocsGraphJson> | undefined) ?? undefined;
  if (og && Array.isArray(og.entities)) {
    for (const e of og.entities) {
      entitiesMap.set(e.id, { id: e.id, kind: e.kind, label: e.label, docs: [...e.docs] });
    }
  }
  if (og && Array.isArray(og.concepts)) {
    for (const c of og.concepts) {
      conceptsMap.set(c.id, { id: c.id, label: c.label, summary: c.summary, docs: [...c.docs] });
    }
  }

  for (const doc of docs) {
    const fm = doc.frontmatter;
    const docPath = doc.sdg.path;
    if (fm.semantic.entity) {
      const eid = fm.semantic.entity.id;
      const existing = entitiesMap.get(eid);
      if (existing) {
        if (!existing.docs.includes(docPath)) existing.docs.push(docPath);
      } else {
        entitiesMap.set(eid, {
          id: eid,
          kind: eid.split(".")[0] ?? "entity",
          label: fm.title,
          docs: [docPath],
        });
      }
    }
    // requires[] are concept refs
    for (const req of fm.semantic.requires) {
      const existing = conceptsMap.get(req.id);
      if (existing) {
        if (!existing.docs.includes(docPath)) existing.docs.push(docPath);
      } else {
        conceptsMap.set(req.id, {
          id: req.id,
          label: req.id,
          summary: "",
          docs: [docPath],
        });
      }
    }
  }

  const relations =
    og && Array.isArray(og.relations) ? og.relations.map((r) => ({ ...r })) : [];

  const siteInfo = og && og.site ? og.site : site;

  return {
    version: 1 as const,
    site: { name: siteInfo.name, baseUrl: siteInfo.baseUrl },
    concepts: Array.from(conceptsMap.values()),
    entities: Array.from(entitiesMap.values()),
    relations,
  };
}
