import { NextResponse, type NextRequest } from "next/server";

// Cheap server-side Accept sniff: only rewrite to the API route when the
// client clearly does NOT want html. Browsers always send "text/html,..." so
// they fall through to the page render.
function prefersNonHtml(accept: string): boolean {
  if (!accept) return false;
  const ranges = accept.split(",").map((r) => r.trim().toLowerCase());
  const wantsHtml = ranges.some(
    (r) => r.startsWith("text/html") || r.startsWith("application/xhtml"),
  );
  if (wantsHtml) return false;
  return ranges.some(
    (r) =>
      r.startsWith("text/markdown") ||
      r.startsWith("text/x-markdown") ||
      r.startsWith("application/json") ||
      r.startsWith("text/plain") ||
      r.startsWith("text/llms"),
  );
}

export function middleware(req: NextRequest) {
  const accept = req.headers.get("accept") ?? "";
  if (prefersNonHtml(accept)) {
    const url = req.nextUrl.clone();
    url.pathname = url.pathname.replace(/^\/docs\//, "/api/docs/");
    return NextResponse.rewrite(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/docs/:path*"],
};
