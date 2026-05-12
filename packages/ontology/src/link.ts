import type { DocInput, LinkedOntology, RawOntology } from "./types.js";

export interface LinkOntologyInput {
  ontology: RawOntology;
  docs: DocInput[];
}

export function linkOntology({ ontology, docs }: LinkOntologyInput): LinkedOntology {
  const docConceptEdges: Record<string, string[]> = {};
  const docEntityEdges: Record<string, string[]> = {};

  for (const doc of docs) {
    const fm = doc.frontmatter;
    const requires = fm?.semantic?.requires ?? [];
    for (const ref of requires) {
      if (!ref?.id) continue;
      const list = docConceptEdges[ref.id] ?? (docConceptEdges[ref.id] = []);
      if (!list.includes(doc.slug)) list.push(doc.slug);
    }
    const entityRef = fm?.semantic?.entity;
    if (entityRef?.id) {
      const list =
        docEntityEdges[entityRef.id] ?? (docEntityEdges[entityRef.id] = []);
      if (!list.includes(doc.slug)) list.push(doc.slug);
    }
  }

  return {
    concepts: ontology.concepts,
    entities: ontology.entities,
    relations: ontology.relations,
    docConceptEdges,
    docEntityEdges,
  };
}
