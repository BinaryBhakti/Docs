import { describe, expect, it } from "vitest";
import { Frontmatter } from "@docs/core";
import { linkOntology } from "../link.js";
import { validateOntology } from "../validate.js";
import type { DocInput, RawOntology } from "../types.js";

function baseOntology(): RawOntology {
  return {
    concepts: [
      {
        id: "concept.oauth",
        label: "OAuth",
        summary: "OAuth summary",
        aliases: [],
      },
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
    relations: [
      { from: "endpoint.oauth.refresh", to: "concept.oauth", kind: "example-of" },
    ],
  };
}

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

describe("validateOntology", () => {
  it("clean fixture: every concept and entity referenced -> no errors, no warnings", () => {
    const ontology = baseOntology();
    const docs = [
      makeDoc("quickstart", ["concept.bearer-token"]),
      makeDoc("reference/oauth", ["concept.oauth"], "endpoint.oauth.refresh"),
    ];
    const linked = linkOntology({ ontology, docs });
    const report = validateOntology(linked);
    expect(report.errors).toEqual([]);
    expect(report.warnings).toEqual([]);
  });

  it("flags duplicate concept ids as errors", () => {
    const ontology = baseOntology();
    ontology.concepts.push({
      id: "concept.oauth",
      label: "Dup",
      summary: "dup",
      aliases: [],
    });
    const linked = linkOntology({ ontology, docs: [] });
    const report = validateOntology(linked);
    expect(report.errors.some((e) => e.code === "duplicate-concept-id")).toBe(true);
  });

  it("flags doc referencing missing concept as error", () => {
    const ontology = baseOntology();
    const docs = [makeDoc("guide", ["concept.does-not-exist"])];
    const linked = linkOntology({ ontology, docs });
    const report = validateOntology(linked);
    expect(report.errors.some((e) => e.code === "doc-missing-concept")).toBe(true);
  });

  it("flags orphan concept as warning", () => {
    const ontology = baseOntology();
    ontology.concepts.push({
      id: "concept.orphan",
      label: "Orphan",
      summary: "Lonely",
      aliases: [],
    });
    const linked = linkOntology({ ontology, docs: [] });
    const report = validateOntology(linked);
    expect(
      report.warnings.some(
        (w) => w.code === "orphan-concept" && w.ref === "concept.orphan",
      ),
    ).toBe(true);
  });
});
