import { DocsGraphJson } from "@docs/core";
import type { DocInput, LinkedOntology } from "./types.js";

export interface EmitOptions {
  site?: { name: string; baseUrl: string };
}

export function emitDocsGraph(
  linked: LinkedOntology,
  _docs: DocInput[],
  opts: EmitOptions = {},
): DocsGraphJson {
  const site = opts.site ?? { name: "docs", baseUrl: "/" };

  const graph = {
    version: 1 as const,
    site,
    concepts: linked.concepts.map((c) => ({
      id: c.id,
      label: c.label,
      summary: c.summary,
      docs: linked.docConceptEdges[c.id] ?? [],
    })),
    entities: linked.entities.map((e) => ({
      id: e.id,
      kind: e.kind,
      label: e.label,
      docs: linked.docEntityEdges[e.id] ?? [],
    })),
    relations: linked.relations.map((r) => ({
      from: r.from,
      to: r.to,
      kind: r.kind,
    })),
  };

  return DocsGraphJson.parse(graph);
}
