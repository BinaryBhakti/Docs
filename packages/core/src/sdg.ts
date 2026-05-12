import { z } from "zod";
import { Frontmatter } from "./frontmatter.js";

// Semantic Doc Graph node — one per source MDX file
export const SDGNode = z.object({
  id: z.string(),
  path: z.string(),
  sourcePath: z.string(),
  frontmatter: Frontmatter,
  headings: z.array(
    z.object({ depth: z.number(), text: z.string(), anchor: z.string() }),
  ),
  plaintext: z.string(),
  rawMdx: z.string(),
  contentHash: z.string(),
});

export const SDG = z.object({
  version: z.literal(1),
  generatedAt: z.string(),
  nodes: z.array(SDGNode),
});

export type SDGNode = z.infer<typeof SDGNode>;
export type SDG = z.infer<typeof SDG>;
