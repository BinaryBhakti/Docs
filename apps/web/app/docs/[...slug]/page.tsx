import Link from "next/link";
import { notFound } from "next/navigation";
import { Callout, NavHeatmap } from "@docs/ui";
import { loadDocs } from "../../../lib/docs";

export async function generateStaticParams() {
  const { docs } = await loadDocs();
  return docs.map((d) => ({ slug: d.slug.split("/") }));
}

export default async function DocPage({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const { slug: slugParts } = await params;
  const slug = slugParts.join("/");
  const { bySlug, docs } = await loadDocs();
  const doc = bySlug.get(slug);
  if (!doc) notFound();

  const navItems = docs.map((d) => ({
    href: `/docs/${d.slug}`,
    label: d.frontmatter.title,
    priority: d.frontmatter.agent?.priority,
  }));

  const fm = doc.frontmatter;

  return (
    <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 p-8 lg:grid-cols-[220px_1fr]">
      <aside className="hidden lg:block">
        <div className="sticky top-8">
          <Link
            href="/"
            className="mb-4 inline-block font-mono text-[11px] uppercase tracking-[0.2em] opacity-60 hover:opacity-100"
          >
            ← home
          </Link>
          <NavHeatmap items={navItems} />
        </div>
      </aside>

      <article className="min-w-0">
        <header className="mb-8 flex flex-col gap-3 border-b border-[var(--color-glass-border)] pb-6">
          <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-wider opacity-60">
            <span>{fm.semantic.kind}</span>
            <span>·</span>
            <span>{fm.semantic.stability}</span>
            {fm.agent?.priority !== undefined && (
              <>
                <span>·</span>
                <span>priority {fm.agent.priority}</span>
              </>
            )}
          </div>
          <h1
            className="text-4xl tracking-tight"
            style={{ fontFamily: "var(--font-display)" }}
          >
            {fm.title}
          </h1>
          <p className="text-base opacity-80">{fm.summary}</p>
        </header>

        <div
          className="doc-prose"
          // eslint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{ __html: doc.html }}
        />

        <footer className="mt-12 flex flex-col gap-3 border-t border-[var(--color-glass-border)] pt-6">
          <Callout variant="machine" title="this doc, for machines">
            <div className="flex flex-col gap-1 font-mono text-[11px]">
              <span>same URL, different Accept header:</span>
              <code>curl -H &quot;accept: text/markdown&quot; /docs/{slug}</code>
              <code>curl -H &quot;accept: application/json&quot; /docs/{slug}</code>
              <code>curl -H &quot;accept: text/plain&quot; /docs/{slug}</code>
            </div>
          </Callout>
        </footer>
      </article>
    </div>
  );
}
