import { loadDocs } from "../../lib/docs";

export const dynamic = "force-static";

export async function GET() {
  const { llmsFull } = await loadDocs();
  return new Response(llmsFull, {
    headers: { "content-type": "text/plain; charset=utf-8" },
  });
}
