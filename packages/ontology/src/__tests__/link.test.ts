import { describe, expect, it } from "vitest";
import { Frontmatter } from "@docs/core";
import { linkOntology } from "../link.js";
import type { DocInput, RawOntology } from "../types.js";

const ontology: RawOntology = {
  concepts: [
    { id: "concept.oauth", label: "OAuth", summary: "OAuth summary", aliases: [] },
    {
      id: "concept.bearer-token",
      label: "Bearer",
      summary: "Bearer summary",
      aliases: [],
    },
  ],
  entities: [
    {
      id: "endpoint.oauth.refresh",
      kind: "endpoint",
      label: "POST /oauth/token",
    },
  ],
  relations: [],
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

describe("linkOntology", () => {
  it("builds inverse concept and entity maps", () => {
    const docs = [
      makeDoc("quickstart", ["concept.oauth", "concept.bearer-token"]),
      makeDoc("reference/oauth", ["concept.oauth"], "endpoint.oauth.refresh"),
    ];
    const linked = linkOntology({ ontology, docs });
    expect(linked.docConceptEdges["concept.oauth"]?.sort()).toEqual([
      "quickstart",
      "reference/oauth",
    ]);
    expect(linked.docConceptEdges["concept.bearer-token"]).toEqual(["quickstart"]);
    expect(linked.docEntityEdges["endpoint.oauth.refresh"]).toEqual([
      "reference/oauth",
    ]);
  });

  it("deduplicates doc slugs in edges", () => {
    const docs = [makeDoc("a", ["concept.oauth", "concept.oauth"])];
    const linked = linkOntology({ ontology, docs });
    expect(linked.docConceptEdges["concept.oauth"]).toEqual(["a"]);
  });
});
