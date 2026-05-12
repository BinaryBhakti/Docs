import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { z } from "zod";
import { Concept, Entity, Relation } from "@docs/core";
import type { RawOntology } from "./types.js";

const ConceptArray = z.array(Concept);
const EntityArray = z.array(Entity);
const RelationArray = z.array(Relation);

/**
 * Dynamically import a TypeScript module using tsx's programmatic API.
 * Falls back to the parent's module loader when tsx is registered.
 */
async function importTs(filePath: string): Promise<Record<string, unknown>> {
  const { tsImport } = await import("tsx/esm/api");
  const url = pathToFileURL(filePath).href;
  // tsImport requires a parent URL; use this module's URL.
  const mod = (await tsImport(url, import.meta.url)) as Record<string, unknown>;
  return mod;
}

export async function loadOntology(rootDir: string): Promise<RawOntology> {
  const ontologyDir = resolve(rootDir, "ontology");

  const conceptsMod = await importTs(resolve(ontologyDir, "concepts.ts"));
  const entitiesMod = await importTs(resolve(ontologyDir, "entities.ts"));
  const relationsMod = await importTs(resolve(ontologyDir, "relations.ts"));

  const conceptsRaw = conceptsMod.concepts;
  const entitiesRaw = entitiesMod.entities;
  const relationsRaw = relationsMod.relations;

  if (!Array.isArray(conceptsRaw)) {
    throw new Error(
      `Expected 'concepts' to be an array export from ${ontologyDir}/concepts.ts`,
    );
  }
  if (!Array.isArray(entitiesRaw)) {
    throw new Error(
      `Expected 'entities' to be an array export from ${ontologyDir}/entities.ts`,
    );
  }
  if (!Array.isArray(relationsRaw)) {
    throw new Error(
      `Expected 'relations' to be an array export from ${ontologyDir}/relations.ts`,
    );
  }

  const concepts = ConceptArray.parse(conceptsRaw);
  const entities = EntityArray.parse(entitiesRaw);
  const relations = RelationArray.parse(relationsRaw);

  return { concepts, entities, relations };
}
