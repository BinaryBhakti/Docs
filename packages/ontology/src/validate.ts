import type { Issue, LinkedOntology, ValidationReport } from "./types.js";

export function validateOntology(linked: LinkedOntology): ValidationReport {
  const errors: Issue[] = [];
  const warnings: Issue[] = [];

  // Duplicate ids
  const conceptIds = new Set<string>();
  const dupConcepts = new Set<string>();
  for (const c of linked.concepts) {
    if (conceptIds.has(c.id)) dupConcepts.add(c.id);
    conceptIds.add(c.id);
  }
  for (const id of dupConcepts) {
    errors.push({
      code: "duplicate-concept-id",
      message: `Duplicate concept id: ${id}`,
      ref: id,
    });
  }

  const entityIds = new Set<string>();
  const dupEntities = new Set<string>();
  for (const e of linked.entities) {
    if (entityIds.has(e.id)) dupEntities.add(e.id);
    entityIds.add(e.id);
  }
  for (const id of dupEntities) {
    errors.push({
      code: "duplicate-entity-id",
      message: `Duplicate entity id: ${id}`,
      ref: id,
    });
  }

  const knownIds = new Set<string>([...conceptIds, ...entityIds]);

  // Broken relation refs
  const referencedByRelation = new Set<string>();
  for (const r of linked.relations) {
    if (!knownIds.has(r.from)) {
      errors.push({
        code: "relation-missing-from",
        message: `Relation 'from' references unknown id: ${r.from}`,
        ref: r.from,
      });
    } else {
      referencedByRelation.add(r.from);
    }
    if (!knownIds.has(r.to)) {
      errors.push({
        code: "relation-missing-to",
        message: `Relation 'to' references unknown id: ${r.to}`,
        ref: r.to,
      });
    } else {
      referencedByRelation.add(r.to);
    }
  }

  // Broken doc refs
  for (const conceptId of Object.keys(linked.docConceptEdges)) {
    if (!conceptIds.has(conceptId)) {
      const slugs = linked.docConceptEdges[conceptId] ?? [];
      errors.push({
        code: "doc-missing-concept",
        message: `Doc(s) [${slugs.join(", ")}] reference unknown concept: ${conceptId}`,
        ref: conceptId,
      });
    }
  }
  for (const entityId of Object.keys(linked.docEntityEdges)) {
    if (!entityIds.has(entityId)) {
      const slugs = linked.docEntityEdges[entityId] ?? [];
      errors.push({
        code: "doc-missing-entity",
        message: `Doc(s) [${slugs.join(", ")}] reference unknown entity: ${entityId}`,
        ref: entityId,
      });
    }
  }

  // Orphans: concepts/entities not referenced by any relation OR any doc
  for (const c of linked.concepts) {
    const refByDoc = (linked.docConceptEdges[c.id]?.length ?? 0) > 0;
    const refByRel = referencedByRelation.has(c.id);
    if (!refByDoc && !refByRel) {
      warnings.push({
        code: "orphan-concept",
        message: `Concept '${c.id}' is not referenced by any relation or doc`,
        ref: c.id,
      });
    }
  }
  for (const e of linked.entities) {
    const refByDoc = (linked.docEntityEdges[e.id]?.length ?? 0) > 0;
    const refByRel = referencedByRelation.has(e.id);
    if (!refByDoc && !refByRel) {
      warnings.push({
        code: "orphan-entity",
        message: `Entity '${e.id}' is not referenced by any relation or doc`,
        ref: e.id,
      });
    }
  }

  return { errors, warnings };
}
