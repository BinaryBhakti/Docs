export type Variant = "html" | "mdx" | "json" | "llms";

interface ParsedMedia {
  type: string;
  subtype: string;
  q: number;
  /** Original specificity order in the Accept header (lower = earlier). */
  order: number;
}

function parseAccept(header: string): ParsedMedia[] {
  if (!header || header.trim() === "") return [];
  const parts = header.split(",");
  const result: ParsedMedia[] = [];
  parts.forEach((part, idx) => {
    const trimmed = part.trim();
    if (!trimmed) return;
    const [media, ...params] = trimmed.split(";").map((s) => s.trim());
    if (!media) return;
    const [type, subtype] = media.split("/");
    if (!type || !subtype) return;
    let q = 1.0;
    for (const param of params) {
      const eq = param.indexOf("=");
      if (eq === -1) continue;
      const k = param.slice(0, eq).trim().toLowerCase();
      const v = param.slice(eq + 1).trim();
      if (k === "q") {
        const parsed = Number.parseFloat(v);
        if (!Number.isNaN(parsed)) q = parsed;
      }
    }
    result.push({ type: type.toLowerCase(), subtype: subtype.toLowerCase(), q, order: idx });
  });
  return result;
}

function matches(media: ParsedMedia, candType: string, candSub: string): boolean {
  const typeOk = media.type === "*" || media.type === candType;
  const subOk = media.subtype === "*" || media.subtype === candSub;
  return typeOk && subOk;
}

/**
 * Each available variant maps to one or more concrete media types. We score the
 * variant by the best matching media range in the Accept header (highest q,
 * then highest specificity, then earliest order).
 */
const VARIANT_MEDIA: Record<Variant, Array<{ type: string; sub: string }>> = {
  html: [{ type: "text", sub: "html" }],
  mdx: [
    { type: "text", sub: "markdown" },
    { type: "text", sub: "x-markdown" },
    { type: "text", sub: "mdx" },
  ],
  json: [{ type: "application", sub: "json" }],
  llms: [
    { type: "text", sub: "plain" },
    { type: "text", sub: "llms" },
  ],
};

interface Score {
  q: number;
  specificity: number;
  order: number;
}

function specificityOf(media: ParsedMedia): number {
  if (media.type === "*" && media.subtype === "*") return 0;
  if (media.subtype === "*") return 1;
  return 2;
}

function scoreVariant(variant: Variant, parsed: ParsedMedia[]): Score | null {
  let best: Score | null = null;
  for (const m of VARIANT_MEDIA[variant]) {
    for (const media of parsed) {
      if (!matches(media, m.type, m.sub)) continue;
      if (media.q <= 0) continue;
      const candidate: Score = { q: media.q, specificity: specificityOf(media), order: media.order };
      if (
        !best ||
        candidate.q > best.q ||
        (candidate.q === best.q && candidate.specificity > best.specificity) ||
        (candidate.q === best.q &&
          candidate.specificity === best.specificity &&
          candidate.order < best.order)
      ) {
        best = candidate;
      }
    }
  }
  return best;
}

/**
 * RFC 7231-style content negotiation. Returns the chosen variant from
 * `available`, or the first available when the header is missing/empty.
 */
export function negotiate(acceptHeader: string | null | undefined, available: Variant[]): Variant {
  if (available.length === 0) {
    throw new Error("negotiate: at least one available variant is required");
  }
  // Non-null assertion below is safe because length > 0
  const fallback = available[0] as Variant;
  if (!acceptHeader || acceptHeader.trim() === "") return fallback;
  const parsed = parseAccept(acceptHeader);
  if (parsed.length === 0) return fallback;

  let best: { variant: Variant; score: Score; availIdx: number } | null = null;
  available.forEach((variant, idx) => {
    const score = scoreVariant(variant, parsed);
    if (!score) return;
    if (
      !best ||
      score.q > best.score.q ||
      (score.q === best.score.q && score.specificity > best.score.specificity) ||
      (score.q === best.score.q &&
        score.specificity === best.score.specificity &&
        idx < best.availIdx)
    ) {
      best = { variant, score, availIdx: idx };
    }
  });

  return best ? (best as { variant: Variant }).variant : fallback;
}
