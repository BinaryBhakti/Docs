import type { Concept, Entity, Relation, Frontmatter, SDG } from "@docs/core";

export interface RawOntology {
  concepts: Concept[];
  entities: Entity[];
  relations: Relation[];
}

/**
 * Loose doc input shape. We deliberately avoid importing from @docs/pipeline.
 * Coordinator must reconcile this with the pipeline's actual output.
 */
export interface DocInput {
  slug: string;
  frontmatter: Frontmatter;
  sdg?: SDG;
}

export interface LinkedOntology {
  concepts: Concept[];
  entities: Entity[];
  relations: Relation[];
  /** conceptId -> docSlug[] */
  docConceptEdges: Record<string, string[]>;
  /** entityId -> docSlug[] */
  docEntityEdges: Record<string, string[]>;
}

export interface Issue {
  code: string;
  message: string;
  ref?: string;
}

export interface ValidationReport {
  errors: Issue[];
  warnings: Issue[];
}
