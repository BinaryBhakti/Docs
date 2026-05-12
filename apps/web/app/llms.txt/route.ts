import { loadDocs } from "../../lib/docs";

export const dynamic = "force-static";

export async function GET() {
  const { llms } = await loadDocs();
  return new Response(llms, {
    headers: { "content-type": "text/plain; charset=utf-8" },
  });
}
