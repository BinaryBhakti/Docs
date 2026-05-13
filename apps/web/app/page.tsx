import Link from "next/link";
import {
  Bento,
  BentoTile,
  Callout,
  ConceptCard,
  NavHeatmap,
} from "@docs/ui";
import { loadDocs } from "../lib/docs";

export default async function Home() {
  const { docs, graph, site } = await loadDocs();

  const navItems = docs.map((d) => ({
    href: `/docs/${d.slug}`,
    label: d.frontmatter.title,
    priority: d.frontmatter.agent?.priority,
  }));

  const featuredConcepts = graph.concepts.slice(0, 2);

  return (
    <main className="mx-auto max-w-6xl p-8">
      <header className="mb-10 flex flex-col gap-3">
        <span className="font-mono text-[11px] uppercase tracking-[0.2em] opacity-60">
          {site.name}
        </span>
        <h1
          className="text-5xl tracking-tight"
          style={{ fontFamily: "var(--font-display)" }}
        >
          Docs that machines read first.
        </h1>
        <p className="max-w-2xl text-base opacity-80">
          Every page is served as HTML for humans, Markdown for editors, JSON
          for tools, and a flat agent feed for LLMs — picked by the
          <code className="mx-1 rounded bg-white/5 px-1.5 py-0.5 font-mono text-xs">
            Accept
          </code>
          header on a single URL. Ontology cross-links concepts and entities
          across the entire corpus.
        </p>
      </header>

      <Bento cols={3} gap="md">
        <BentoTile span={{ col: 2 }} variant="accent">
          <h2
            className="text-lg tracking-tight"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Start reading
          </h2>
          <p className="mt-2 text-sm opacity-80">
            {docs.length} doc{docs.length === 1 ? "" : "s"} compiled from
            <code className="mx-1 rounded bg-white/10 px-1.5 py-0.5 font-mono text-[11px]">
              apps/demo-docs/content
            </code>
            with ontology cross-links and an SDG per document.
          </p>
          <div className="mt-4">
            <NavHeatmap items={navItems} />
          </div>
        </BentoTile>

        <BentoTile>
          <Callout variant="machine" title="agent endpoints">
            <div className="flex flex-col gap-1 font-mono text-[11px]">
              <Link href="/llms.txt" className="underline-offset-2 hover:underline">
                /llms.txt
              </Link>
              <Link href="/llms-full.txt" className="underline-offset-2 hover:underline">
                /llms-full.txt
              </Link>
              <Link href="/docs-graph.json" className="underline-offset-2 hover:underline">
                /docs-graph.json
              </Link>
            </div>
          </Callout>
        </BentoTile>

        {featuredConcepts.map((c) => (
          <BentoTile key={c.id}>
            <ConceptCard
              concept={{
                id: c.id,
                label: c.label,
                summary: c.summary,
                aliases: [],
              }}
              href={c.docs[0] ? `/docs/${c.docs[0]}` : undefined}
            />
          </BentoTile>
        ))}

        <BentoTile variant="muted">
          <span className="font-mono text-[11px] uppercase tracking-wider opacity-70">
            graph
          </span>
          <div className="mt-2 grid grid-cols-3 gap-3">
            <Stat label="concepts" value={graph.concepts.length} />
            <Stat label="entities" value={graph.entities.length} />
            <Stat label="relations" value={graph.relations.length} />
          </div>
        </BentoTile>

        <BentoTile span={{ col: 3 }} variant="muted">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3
                className="text-base tracking-tight"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Component showcase
              </h3>
              <p className="mt-1 text-sm opacity-70">
                Bento, ConceptCard, CodeBento, APIConsole, Callout (incl.
                machine variant), NavHeatmap, VersionDrawer, AgentModeToggle.
              </p>
            </div>
            <Link
              href="/showcase"
              className="rounded-full border border-[var(--color-glass-border)] bg-[var(--color-glass-fill)] px-4 py-2 font-mono text-xs uppercase tracking-wider transition-colors hover:border-[oklch(0.72_0.18_280_/_0.5)]"
            >
              open showcase →
            </Link>
          </div>
        </BentoTile>
      </Bento>

      <footer className="mt-12 flex items-center justify-between border-t border-[var(--color-glass-border)] pt-6 font-mono text-[11px] uppercase tracking-wider opacity-50">
        <span>phase 1 · pipeline + ui + ontology + cli</span>
        <span>
          try{" "}
          <code className="font-mono">
            curl -H "accept: text/markdown" /docs/quickstart
          </code>
        </span>
      </footer>
    </main>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg border border-[var(--color-glass-border)] bg-[var(--color-glass-fill)] px-3 py-2">
      <div
        className="text-2xl tracking-tight"
        style={{ fontFamily: "var(--font-display)" }}
      >
        {value}
      </div>
      <div className="font-mono text-[10px] uppercase tracking-wider opacity-60">
        {label}
      </div>
    </div>
  );
}
