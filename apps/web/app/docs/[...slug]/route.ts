import { negotiate, type Variant } from "@docs/pipeline/negotiate";
import { loadDocs } from "../../../lib/docs";

const AVAILABLE: Variant[] = ["html", "mdx", "json", "llms"];

const CONTENT_TYPE: Record<Variant, string> = {
  html: "text/html; charset=utf-8",
  mdx: "text/markdown; charset=utf-8",
  json: "application/json; charset=utf-8",
  llms: "text/plain; charset=utf-8",
};

function renderHtml(slug: string, raw: string, title: string): string {
  const escaped = raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${title}</title></head><body><main><h1>${title}</h1><pre data-slug="${slug}">${escaped}</pre></main></body></html>`;
}

export async function GET(
  req: Request,
  { params }: { params: Promise<{ slug: string[] }> },
) {
  const { slug: slugParts } = await params;
  const slug = slugParts.join("/");
  const { bySlug } = await loadDocs();
  const doc = bySlug.get(slug);
  if (!doc) return new Response("Not Found", { status: 404 });

  const variant = negotiate(req.headers.get("accept"), AVAILABLE);
  const headers = {
    "content-type": CONTENT_TYPE[variant],
    vary: "accept",
  };

  switch (variant) {
    case "html":
      return new Response(renderHtml(slug, doc.raw, doc.frontmatter.title), { headers });
    case "mdx":
      return new Response(doc.raw, { headers });
    case "json":
      return Response.json({
        slug,
        frontmatter: doc.frontmatter,
        sdg: doc.sdg,
      }, { headers });
    case "llms":
      return new Response(doc.sdg.plaintext ?? doc.raw, { headers });
  }
}
