export const docsConfig = {
  site: {
    name: "Acme Docs",
    baseUrl: "https://docs.acme.example",
  },
  contentDir: "content",
  ontologyDir: "ontology",
} as const;

export type DocsConfig = typeof docsConfig;
