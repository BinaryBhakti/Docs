import { defineCommand } from "citty";
import { consola } from "consola";
import { resolve } from "pathe";
import { scoreDocs } from "../audit.js";
import { loadPipeline } from "../sibling.js";

export const auditCommand = defineCommand({
  meta: {
    name: "audit",
    description: "Score each doc on agent-readability with a transparent rubric",
  },
  args: {
    dir: { type: "positional", required: false, default: ".", description: "Project directory" },
    json: { type: "boolean", description: "Emit JSON instead of table" },
  },
  async run({ args }) {
    const baseDir = resolve(process.cwd(), args.dir);
    const contentDir = resolve(baseDir, "content");

    const pipeline = await loadPipeline();
    const docs = await pipeline.compileDir(contentDir);
    const results = scoreDocs(docs);

    if (args.json) {
      process.stdout.write(`${JSON.stringify(results, null, 2)}\n`);
      return;
    }

    if (results.length === 0) {
      consola.info("No docs found.");
      return;
    }

    consola.box("Agent-readability audit");
    for (const r of results) {
      process.stdout.write(`\n${r.slug}  [${r.total}/100]   (${r.path})\n`);
      for (const c of r.criteria) {
        const pct = c.weighted.toFixed(1).padStart(5);
        process.stdout.write(`  ${pct}/${c.weight.toString().padStart(2)}  ${c.name}: ${c.reason}\n`);
      }
    }
    const avg = Math.round(results.reduce((a, r) => a + r.total, 0) / results.length);
    process.stdout.write(`\nAverage score: ${avg}/100 across ${results.length} doc(s)\n`);
  },
});
