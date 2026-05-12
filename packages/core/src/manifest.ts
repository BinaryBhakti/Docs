import { z } from "zod";

export const LlmsTxtEntry = z.object({
  title: z.string(),
  url: z.string(),
  summary: z.string(),
});

export const DocsGraphJson = z.object({
  version: z.literal(1),
  site: z.object({ name: z.string(), baseUrl: z.string() }),
  concepts: z.array(
    z.object({
      id: z.string(),
      label: z.string(),
      summary: z.string(),
      docs: z.array(z.string()),
    }),
  ),
  entities: z.array(
    z.object({
      id: z.string(),
      kind: z.string(),
      label: z.string(),
      docs: z.array(z.string()),
    }),
  ),
  relations: z.array(z.object({ from: z.string(), to: z.string(), kind: z.string() })),
});

export type DocsGraphJson = z.infer<typeof DocsGraphJson>;
