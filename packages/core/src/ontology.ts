import { z } from "zod";

export const Concept = z.object({
  id: z.string(),
  label: z.string(),
  summary: z.string(),
  aliases: z.array(z.string()).default([]),
});

export const Entity = z.object({
  id: z.string(),
  kind: z.enum(["product", "endpoint", "sdk", "service"]),
  label: z.string(),
  version: z.string().optional(),
});

export const Relation = z.object({
  from: z.string(),
  to: z.string(),
  kind: z.enum(["depends-on", "supersedes", "example-of", "part-of", "related"]),
});

export type Concept = z.infer<typeof Concept>;
export type Entity = z.infer<typeof Entity>;
export type Relation = z.infer<typeof Relation>;
