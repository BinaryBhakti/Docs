import { z } from "zod";

export const Stability = z.enum(["stable", "beta", "experimental", "deprecated"]);
export const DocKind = z.enum(["concept", "guide", "reference", "tutorial", "changelog"]);
export const Audience = z.enum(["developer", "integrator", "architect", "agent"]);
export const ExampleAuthority = z.enum(["authoritative", "illustrative"]);

export const EntityRef = z.object({ id: z.string(), version: z.string().optional() });
export const ConceptRef = z.object({ id: z.string() });
export const DocRef = z.object({ path: z.string() });

export const SemanticMeta = z.object({
  kind: DocKind,
  entity: EntityRef.optional(),
  requires: z.array(ConceptRef).default([]),
  supersedes: DocRef.optional(),
  stability: Stability.default("stable"),
});

export const AgentMeta = z.object({
  priority: z.number().int().min(0).max(10).default(5),
  canonicalFor: z.array(z.string()).default([]),
  avoidFor: z.array(z.string()).default([]),
  examples: ExampleAuthority.default("illustrative"),
});

export const Frontmatter = z.object({
  title: z.string().min(1),
  summary: z.string().max(160),
  semantic: SemanticMeta,
  agent: AgentMeta.default({}),
  audience: z.array(Audience).default(["developer"]),
});

export type Frontmatter = z.infer<typeof Frontmatter>;
