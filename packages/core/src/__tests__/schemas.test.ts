import { describe, expect, it } from "vitest";
import { Frontmatter } from "../frontmatter.js";

describe("Frontmatter schema", () => {
  const validBase = {
    title: "Quickstart",
    summary: "A short summary under 160 chars.",
    semantic: { kind: "guide" as const },
  };

  it("parses valid frontmatter", () => {
    const parsed = Frontmatter.parse(validBase);
    expect(parsed.title).toBe("Quickstart");
    expect(parsed.semantic.kind).toBe("guide");
  });

  it("rejects summary > 160 chars", () => {
    const bad = { ...validBase, summary: "x".repeat(161) };
    expect(() => Frontmatter.parse(bad)).toThrow();
  });

  it("rejects frontmatter missing semantic.kind", () => {
    const bad = { title: "X", summary: "y", semantic: {} };
    expect(() => Frontmatter.parse(bad)).toThrow();
  });

  it("applies defaults: audience -> ['developer'], agent.priority -> 5", () => {
    const parsed = Frontmatter.parse(validBase);
    expect(parsed.audience).toEqual(["developer"]);
    expect(parsed.agent.priority).toBe(5);
    expect(parsed.agent.examples).toBe("illustrative");
    expect(parsed.semantic.stability).toBe("stable");
    expect(parsed.semantic.requires).toEqual([]);
  });
});
