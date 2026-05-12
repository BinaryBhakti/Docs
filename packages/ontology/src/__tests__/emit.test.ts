import { describe, expect, it } from "vitest";
import { DocsGraphJson, Frontmatter } from "@docs/core";
import { linkOntology } from "../link.js";
import { emitDocsGraph } from "../emit.js";
import type { DocInput, RawOntology } from "../types.js";

const ontology: RawOntology = {
  concepts: [
    { id: "concept.oauth", label: "OAuth", summary: "OAuth summary", aliases: [] },
  ],
  entities: [
    {
      id: "endpoint.oauth.refresh",
      kind: "endpoint",
      label: "POST /oauth/token",
    },
  ],
  relations: [
    { from: "endpoint.oauth.refresh", to: "concept.oauth", kind: "example-of" },
  ],
};

function makeDoc(slug: string, requires: string[], entityId?: string): DocInput {
  const frontmatter = Frontmatter.parse({
    title: slug,
    summary: `Summary for ${slug}`,
    semantic: {
      kind: "guide",
      requires: requires.map((id) => ({ id })),
      ...(entityId ? { entity: { id: entityId } } : {}),
    },
  });
  return { slug, frontmatter };
}

describe("emitDocsGraph", () => {
  it("produces a graph that conforms to DocsGraphJson", () => {
    const docs = [
      makeDoc("reference/oauth", ["concept.oauth"], "endpoint.oauth.refresh"),
    ];
    const linked = linkOntology({ ontology, docs });
    const graph = emitDocsGraph(linked, docs, {
      site: { name: "Acme Docs", baseUrl: "https://docs.acme.dev" },
    });
    // round-trip validation
    expect(() => DocsGraphJson.parse(graph)).not.toThrow();
    expect(graph.concepts[0]?.docs).toEqual(["reference/oauth"]);
    expect(graph.entities[0]?.docs).toEqual(["reference/oauth"]);
    expect(graph.relations).toHaveLength(1);
  });
});
