import type { CompiledDoc } from "./sibling.js";

export interface CriterionResult {
  name: string;
  weight: number;
  score: number; // 0..10
  weighted: number; // 0..weight
  reason: string;
}

export interface DocAuditResult {
  slug: string;
  path: string;
  total: number; // 0..100
  criteria: CriterionResult[];
}

const SEMANTIC_KEYS = ["kind", "stability"] as const;
const AGENT_KEYS = ["priority", "examples"] as const;

function countWords(s: string): number {
  return s.trim().split(/\s+/).filter(Boolean).length;
}

function countCodeBlocks(s: string): number {
  // Fenced code blocks.
  const matches = s.match(/```/g);
  return matches ? Math.floor(matches.length / 2) : 0;
}

function headingStructure(raw: string): { h1: number; h2: number } {
  // Strip fenced code blocks before counting headings.
  const cleaned = raw.replace(/```[\s\S]*?```/g, "");
  const lines = cleaned.split(/\r?\n/);
  let h1 = 0;
  let h2 = 0;
  for (const line of lines) {
    if (/^#\s+\S/.test(line)) h1++;
    else if (/^##\s+\S/.test(line)) h2++;
  }
  return { h1, h2 };
}

function frontmatterCompleteness(fm: CompiledDoc["frontmatter"]): {
  score: number;
  reason: string;
} {
  const semantic = fm.semantic ?? {};
  const agent = fm.agent ?? {};
  const required: Array<[string, boolean]> = [
    ["title", typeof fm.title === "string" && fm.title.length > 0],
    ["summary", typeof fm.summary === "string" && fm.summary.length > 0],
    ["semantic.kind", typeof semantic.kind === "string"],
    ["semantic.stability", typeof semantic.stability === "string"],
    ["agent.priority", typeof agent.priority === "number"],
    ["agent.examples", typeof agent.examples === "string"],
    ["audience", Array.isArray(fm.audience) && fm.audience.length > 0],
  ];
  const present = required.filter(([, ok]) => ok).length;
  const score = Math.round((present / required.length) * 10);
  const missing = required.filter(([, ok]) => !ok).map(([n]) => n);
  return {
    score,
    reason: missing.length === 0 ? "all required fields present" : `missing: ${missing.join(", ")}`,
  };
}

export function scoreDoc(doc: CompiledDoc): DocAuditResult {
  const fm = doc.frontmatter ?? ({} as CompiledDoc["frontmatter"]);
  const semantic = fm.semantic ?? {};
  const agent = fm.agent ?? {};
  const raw = doc.raw ?? "";

  const criteria: CriterionResult[] = [];

  // 1. Frontmatter completeness (20)
  {
    const { score, reason } = frontmatterCompleteness(fm);
    criteria.push({
      name: "frontmatter completeness",
      weight: 20,
      score,
      weighted: (score / 10) * 20,
      reason,
    });
    void SEMANTIC_KEYS;
    void AGENT_KEYS;
  }

  // 2. Summary >= 40 chars (10)
  {
    const len = (fm.summary ?? "").length;
    const score = len >= 40 ? 10 : Math.round((len / 40) * 10);
    criteria.push({
      name: "summary length",
      weight: 10,
      score,
      weighted: (score / 10) * 10,
      reason: `summary is ${len} chars (target >= 40)`,
    });
  }

  // 3. Agent priority set (10)
  {
    const ok = typeof agent.priority === "number";
    const score = ok ? 10 : 0;
    criteria.push({
      name: "agent priority set",
      weight: 10,
      score,
      weighted: score,
      reason: ok ? `priority=${agent.priority}` : "agent.priority not set",
    });
  }

  // 4. Concept refs (15)
  {
    const refs = semantic.requires ?? [];
    const score = refs.length >= 2 ? 10 : refs.length === 1 ? 7 : 0;
    criteria.push({
      name: "concept refs",
      weight: 15,
      score,
      weighted: (score / 10) * 15,
      reason: `${refs.length} concept ref(s) in semantic.requires`,
    });
  }

  // 5. Entity ref OR is a guide (10)
  {
    const hasEntity = !!semantic.entity?.id;
    const isGuide = semantic.kind === "guide" || semantic.kind === "tutorial";
    const ok = hasEntity || isGuide;
    const score = ok ? 10 : 0;
    criteria.push({
      name: "entity ref or guide",
      weight: 10,
      score,
      weighted: score,
      reason: hasEntity
        ? `entity=${semantic.entity?.id}`
        : isGuide
          ? `kind=${semantic.kind}`
          : "no entity ref and not a guide/tutorial",
    });
  }

  // 6. Heading structure (15)
  {
    const { h1, h2 } = headingStructure(raw);
    let score = 0;
    if (h1 === 1 && h2 >= 1) score = 10;
    else if (h1 === 1) score = 6;
    else if (h2 >= 1) score = 4;
    criteria.push({
      name: "heading structure",
      weight: 15,
      score,
      weighted: (score / 10) * 15,
      reason: `h1=${h1}, h2=${h2} (want h1=1 and h2>=1)`,
    });
  }

  // 7. Code examples (10)
  {
    const blocks = countCodeBlocks(raw);
    const score = blocks >= 1 ? 10 : 0;
    criteria.push({
      name: "code examples",
      weight: 10,
      score,
      weighted: score,
      reason: `${blocks} fenced code block(s)`,
    });
  }

  // 8. Length 100..4000 words (10)
  {
    const words = countWords(raw);
    let score = 0;
    if (words >= 100 && words <= 4000) score = 10;
    else if (words >= 50 && words < 100) score = 6;
    else if (words > 4000 && words <= 6000) score = 6;
    else if (words > 0) score = 2;
    criteria.push({
      name: "length",
      weight: 10,
      score,
      weighted: (score / 10) * 10,
      reason: `${words} words (target 100..4000)`,
    });
  }

  const total = Math.round(criteria.reduce((acc, c) => acc + c.weighted, 0));

  return {
    slug: doc.slug,
    path: doc.path,
    total,
    criteria,
  };
}

export function scoreDocs(docs: CompiledDoc[]): DocAuditResult[] {
  return docs.map(scoreDoc);
}
