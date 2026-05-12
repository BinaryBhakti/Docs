import { existsSync } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";
import { defineCommand } from "citty";
import { consola } from "consola";
import { dirname, join, resolve } from "pathe";

const QUICKSTART_MDX = `---
title: Quickstart
summary: A short tour of this docs project and how it is structured for agents and humans.
semantic:
  kind: guide
  stability: stable
  requires: []
agent:
  priority: 8
  examples: illustrative
audience:
  - developer
  - agent
---

# Quickstart

Welcome to your new docs project.

## Why this exists

This project is structured so both humans and AI agents can read it efficiently.
Frontmatter describes each doc semantically; an ontology describes the concepts
and entities the docs refer to.

## Try it

\`\`\`bash
docs lint
docs audit
docs index
\`\`\`
`;

const CONCEPTS_TS = `import { defineConcepts } from "@docs/core";

export default defineConcepts?.([
  // { id: "concept.example", label: "Example Concept", summary: "..." },
]) ?? [];
`;

const ENTITIES_TS = `import { defineEntities } from "@docs/core";

export default defineEntities?.([
  // { id: "entity.example", label: "Example Entity", version: "1.0.0" },
]) ?? [];
`;

const RELATIONS_TS = `import { defineRelations } from "@docs/core";

export default defineRelations?.([
  // { from: "concept.a", to: "concept.b", kind: "requires" },
]) ?? [];
`;

const CONFIG_TS = `import { defineConfig } from "@docs/cli";

export default defineConfig({
  rootDir: ".",
  outDir: ".docs-out",
  ontologyDir: "ontology",
});
`;

export const initCommand = defineCommand({
  meta: {
    name: "init",
    description: "Scaffold a new docs project",
  },
  args: {
    dir: { type: "positional", required: false, default: ".", description: "Project directory" },
  },
  async run({ args }) {
    const baseDir = resolve(process.cwd(), args.dir);
    const files: Array<[string, string]> = [
      [join(baseDir, "content", "quickstart.mdx"), QUICKSTART_MDX],
      [join(baseDir, "ontology", "concepts.ts"), CONCEPTS_TS],
      [join(baseDir, "ontology", "entities.ts"), ENTITIES_TS],
      [join(baseDir, "ontology", "relations.ts"), RELATIONS_TS],
      [join(baseDir, "docs.config.ts"), CONFIG_TS],
    ];

    let created = 0;
    let skipped = 0;
    for (const [path, content] of files) {
      if (existsSync(path)) {
        consola.info(`skip (exists): ${path}`);
        skipped++;
        continue;
      }
      await mkdir(dirname(path), { recursive: true });
      await writeFile(path, content, "utf8");
      consola.success(`created: ${path}`);
      created++;
    }
    consola.box(`docs init: ${created} created, ${skipped} skipped`);
  },
});
