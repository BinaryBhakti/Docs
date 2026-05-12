import { defineCommand } from "citty";
import { consola } from "consola";
import { resolve } from "pathe";
import { loadOntology, loadPipeline } from "../sibling.js";

export const lintCommand = defineCommand({
  meta: {
    name: "lint",
    description: "Compile MDX and validate frontmatter + ontology",
  },
  args: {
    dir: { type: "positional", required: false, default: ".", description: "Project directory" },
  },
  async run({ args }) {
    const baseDir = resolve(process.cwd(), args.dir);
    const contentDir = resolve(baseDir, "content");
    consola.start(`Linting ${contentDir}`);

    let errors = 0;
    let warnings = 0;

    try {
      const pipeline = await loadPipeline();
      const docs = await pipeline.compileDir(contentDir);
      consola.info(`Compiled ${docs.length} doc(s)`);

      try {
        const ontology = await loadOntology();
        const raw = await ontology.loadOntology(baseDir);
        const linked = ontology.linkOntology({ ontology: raw, docs });
        const result = ontology.validateOntology(linked);
        for (const e of result.errors) {
          errors++;
          consola.error(formatIssue(e));
        }
        for (const w of result.warnings) {
          warnings++;
          consola.warn(formatIssue(w));
        }
      } catch (err) {
        consola.warn(`Ontology check skipped: ${(err as Error).message}`);
      }
    } catch (err) {
      errors++;
      consola.error((err as Error).message);
    }

    if (errors > 0) {
      consola.fail(`Lint failed: ${errors} error(s), ${warnings} warning(s)`);
      process.exit(1);
    }
    consola.success(`Lint passed (${warnings} warning(s))`);
  },
});

function formatIssue(issue: unknown): string {
  if (typeof issue === "string") return issue;
  if (issue && typeof issue === "object") {
    const i = issue as Record<string, unknown>;
    const where = i.path ? `${String(i.path)}${i.line ? `:${String(i.line)}` : ""}: ` : "";
    return `${where}${String(i.message ?? JSON.stringify(issue))}`;
  }
  return JSON.stringify(issue);
}
