import { watch } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";
import { defineCommand } from "citty";
import { consola } from "consola";
import { join, resolve } from "pathe";
import { loadOntology, loadPipeline } from "../sibling.js";

export const devCommand = defineCommand({
  meta: {
    name: "dev",
    description: "Watch content + ontology and re-run lint/index on change",
  },
  args: {
    dir: { type: "positional", required: false, default: ".", description: "Project directory" },
    out: { type: "string", description: "Output directory" },
  },
  async run({ args }) {
    const baseDir = resolve(process.cwd(), args.dir);
    const contentDir = resolve(baseDir, "content");
    const ontologyDir = resolve(baseDir, "ontology");
    const outDir = resolve(baseDir, args.out ?? ".docs-out");

    consola.info(`Watching ${contentDir} and ${ontologyDir}`);

    let timer: NodeJS.Timeout | undefined;
    let running = false;

    const run = async () => {
      if (running) return;
      running = true;
      const spinner = consola.withTag("dev");
      spinner.start("rebuilding...");
      try {
        const pipeline = await loadPipeline();
        const docs = await pipeline.compileDir(contentDir);

        let linked: unknown;
        try {
          const ontology = await loadOntology();
          const raw = await ontology.loadOntology(baseDir);
          linked = ontology.linkOntology({ ontology: raw, docs });
          const result = ontology.validateOntology(linked);
          for (const e of result.errors) spinner.error(String((e as { message?: string }).message ?? e));
          for (const w of result.warnings) spinner.warn(String((w as { message?: string }).message ?? w));
        } catch (err) {
          spinner.warn(`Ontology check skipped: ${(err as Error).message}`);
        }

        const llmsTxt = pipeline.emitLlmsTxt(docs);
        const llmsFullTxt = pipeline.emitLlmsFullTxt(docs);
        const graph = pipeline.emitDocsGraphJson(docs, linked);

        await mkdir(outDir, { recursive: true });
        await writeFile(join(outDir, "llms.txt"), llmsTxt, "utf8");
        await writeFile(join(outDir, "llms-full.txt"), llmsFullTxt, "utf8");
        await writeFile(join(outDir, "docs-graph.json"), JSON.stringify(graph, null, 2), "utf8");

        spinner.success(`rebuilt ${docs.length} doc(s) -> ${outDir}`);
      } catch (err) {
        spinner.error((err as Error).message);
      } finally {
        running = false;
      }
    };

    const schedule = () => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(run, 150);
    };

    await run();

    const tryWatch = (dir: string) => {
      try {
        watch(dir, { recursive: true }, (_event, filename) => {
          consola.debug(`change: ${filename}`);
          schedule();
        });
      } catch (err) {
        consola.warn(`Could not watch ${dir}: ${(err as Error).message}`);
      }
    };
    tryWatch(contentDir);
    tryWatch(ontologyDir);

    // Keep process alive.
    await new Promise<void>(() => {});
  },
});
