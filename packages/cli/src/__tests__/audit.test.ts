import { describe, expect, it } from "vitest";
import { scoreDoc } from "../audit.js";
import type { CompiledDoc } from "../sibling.js";

function makeDoc(overrides: Partial<CompiledDoc> = {}): CompiledDoc {
  const raw = overrides.raw ?? buildRaw();
  return {
    slug: "example",
    path: "content/example.mdx",
    sdg: null,
    raw,
    frontmatter: {
      title: "Example",
      summary: "A clear, complete summary that is comfortably over forty characters long.",
      semantic: {
        kind: "reference",
        entity: { id: "entity.example", version: "1.0.0" },
        requires: [{ id: "concept.a" }, { id: "concept.b" }],
        stability: "stable",
      },
      agent: { priority: 7, canonicalFor: [], avoidFor: [], examples: "authoritative" },
      audience: ["developer", "agent"],
    },
    ...overrides,
  };
}

function buildRaw(): string {
  const body = Array.from({ length: 60 }, () => "word").join(" ");
  return `# Title\n\n## Section\n\n${body}\n\n\`\`\`ts\nconst x = 1;\n\`\`\`\n\n${body}\n`;
}

describe("scoreDoc", () => {
  it("awards a high score for a fully-populated doc", () => {
    const r = scoreDoc(makeDoc());
    expect(r.total).toBeGreaterThanOrEqual(95);
    expect(r.criteria).toHaveLength(8);
    for (const c of r.criteria) {
      expect(c.score).toBeGreaterThanOrEqual(8);
    }
  });

  it("penalises missing frontmatter fields", () => {
    const r = scoreDoc(
      makeDoc({
        frontmatter: {
          title: "x",
          // no summary, no semantic, no agent, no audience
        } as CompiledDoc["frontmatter"],
      }),
    );
    const fm = r.criteria.find((c) => c.name === "frontmatter completeness");
    expect(fm).toBeDefined();
    expect(fm?.score).toBeLessThanOrEqual(2);
    const priority = r.criteria.find((c) => c.name === "agent priority set");
    expect(priority?.score).toBe(0);
    expect(r.total).toBeLessThan(40);
  });

  it("penalises docs with no code blocks", () => {
    const noCode = "# Title\n\n## Section\n\n" + Array.from({ length: 150 }, () => "word").join(" ");
    const r = scoreDoc(makeDoc({ raw: noCode }));
    const code = r.criteria.find((c) => c.name === "code examples");
    expect(code?.score).toBe(0);
    expect(code?.weighted).toBe(0);
  });

  it("penalises docs that are too short", () => {
    const tiny = "# Title\n\n## H2\n\nonly a few words here.\n";
    const r = scoreDoc(makeDoc({ raw: tiny }));
    const len = r.criteria.find((c) => c.name === "length");
    expect(len?.score).toBeLessThan(10);
  });
});
