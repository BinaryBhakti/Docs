import { describe, expect, it } from "vitest";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { loadOntology } from "../load.js";

const here = fileURLToPath(new URL(".", import.meta.url));
const demoRoot = resolve(here, "../../../..", "apps/demo-docs");

describe("loadOntology", () => {
  it("loads concepts, entities, and relations from apps/demo-docs", async () => {
    const ontology = await loadOntology(demoRoot);
    expect(ontology.concepts.length).toBe(2);
    expect(ontology.entities.length).toBe(1);
    expect(ontology.relations.length).toBe(1);
    expect(ontology.concepts.map((c) => c.id).sort()).toEqual([
      "concept.bearer-token",
      "concept.oauth",
    ]);
    expect(ontology.entities[0]?.id).toBe("endpoint.oauth.refresh");
    expect(ontology.relations[0]).toMatchObject({
      from: "endpoint.oauth.refresh",
      to: "concept.oauth",
      kind: "example-of",
    });
  });
});
