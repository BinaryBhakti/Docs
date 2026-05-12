import { mkdir, writeFile } from "node:fs/promises";
import { defineCommand } from "citty";
import { consola } from "consola";
import { join, resolve } from "pathe";
import { loadOntology, loadPipeline } from "../sibling.js";

export const indexCommand = defineCommand({
  meta: {
    name: "index",
    description: "Emit llms.txt, llms-full.txt, and docs-graph.json",
  },
  args: {
    dir: { type: "positional", required: false, default: ".", description: "Project directory" },
    out: { type: "string", description: "Output directory" },
  },
  async run({ args }) {
    const baseDir = resolve(process.cwd(), args.dir);
    const contentDir = resolve(baseDir, "content");
    const outDir = resolve(baseDir, args.out ?? ".docs-out");

    consola.start(`Indexing ${contentDir} -> ${outDir}`);
    const pipeline = await loadPipeline();
    const docs = await pipeline.compileDir(contentDir);

    let ontologyGraph: unknown = undefined;
    try {
      const ontology = await loadOntology();
      const raw = await ontology.loadOntology(baseDir);
      const linked = ontology.linkOntology({ ontology: raw, docs });
      ontologyGraph = linked;
    } catch (err) {
      consola.warn(`Ontology not linked: ${(err as Error).message}`);
    }

    const llmsTxt = pipeline.emitLlmsTxt(docs);
    const llmsFullTxt = pipeline.emitLlmsFullTxt(docs);
    const graph = pipeline.emitDocsGraphJson(docs, ontologyGraph);

    await mkdir(outDir, { recursive: true });
    await writeFile(join(outDir, "llms.txt"), llmsTxt, "utf8");
    await writeFile(join(outDir, "llms-full.txt"), llmsFullTxt, "utf8");
    await writeFile(join(outDir, "docs-graph.json"), JSON.stringify(graph, null, 2), "utf8");

    consola.success(`Wrote 3 file(s) to ${outDir}`);
  },
});
