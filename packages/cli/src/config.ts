export interface DocsConfig {
  rootDir?: string;
  outDir?: string;
  ontologyDir?: string;
}

export interface ResolvedDocsConfig {
  rootDir: string;
  outDir: string;
  ontologyDir: string;
}

export function defineConfig(config: DocsConfig = {}): DocsConfig {
  return config;
}

export function resolveConfig(config: DocsConfig, baseDir: string): ResolvedDocsConfig {
  return {
    rootDir: config.rootDir ?? baseDir,
    outDir: config.outDir ?? `${baseDir}/.docs-out`,
    ontologyDir: config.ontologyDir ?? `${baseDir}/ontology`,
  };
}
