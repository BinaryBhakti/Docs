// Dynamic-import helpers for sibling packages that may not yet be installed
// during isolated builds. Each loader returns the module or throws a
// human-readable error.

export interface CompiledDoc {
  slug: string;
  frontmatter: {
    title?: string;
    summary?: string;
    semantic?: {
      kind?: string;
      entity?: { id: string; version?: string };
      requires?: Array<{ id: string }>;
      stability?: string;
    };
    agent?: {
      priority?: number;
      canonicalFor?: string[];
      avoidFor?: string[];
      examples?: string;
    };
    audience?: string[];
  };
  sdg: unknown;
  raw: string;
  path: string;
}

export interface PipelineModule {
  compileDir(absDir: string): Promise<CompiledDoc[]>;
  emitLlmsTxt(docs: CompiledDoc[]): string;
  emitLlmsFullTxt(docs: CompiledDoc[]): string;
  emitDocsGraphJson(docs: CompiledDoc[], ontologyGraph?: unknown): unknown;
}

export interface OntologyModule {
  loadOntology(rootDir: string): Promise<unknown>;
  linkOntology(args: { ontology: unknown; docs: CompiledDoc[] }): unknown;
  validateOntology(linked: unknown): { errors: unknown[]; warnings: unknown[] };
  emitDocsGraph(linked: unknown, docs: CompiledDoc[]): unknown;
}

// Use indirect specifiers so tsc does not try to resolve sibling packages
// that may not be built yet during isolated CLI builds. At runtime the bundler
// (tsx / node) resolves them normally.
const PIPELINE_PKG = "@docs/pipeline";
const ONTOLOGY_PKG = "@docs/ontology";

export async function loadPipeline(): Promise<PipelineModule> {
  try {
    const mod = (await import(/* @vite-ignore */ PIPELINE_PKG)) as unknown;
    return mod as PipelineModule;
  } catch (err) {
    throw new Error(
      `Failed to load @docs/pipeline. Is the package installed and built?\n  ${(err as Error).message}`,
    );
  }
}

export async function loadOntology(): Promise<OntologyModule> {
  try {
    const mod = (await import(/* @vite-ignore */ ONTOLOGY_PKG)) as unknown;
    return mod as OntologyModule;
  } catch (err) {
    throw new Error(
      `Failed to load @docs/ontology. Is the package installed and built?\n  ${(err as Error).message}`,
    );
  }
}
