import { loadDocs } from "../../lib/docs";

export const dynamic = "force-static";

export async function GET() {
  const { graph } = await loadDocs();
  return Response.json(graph);
}
