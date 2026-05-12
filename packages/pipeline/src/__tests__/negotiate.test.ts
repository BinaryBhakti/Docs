import { describe, it, expect } from "vitest";
import { negotiate } from "../negotiate.js";

describe("negotiate", () => {
  const all = ["html", "mdx", "json", "llms"] as const;

  it("returns first available when header is missing", () => {
    expect(negotiate(undefined, [...all])).toBe("html");
    expect(negotiate("", [...all])).toBe("html");
    expect(negotiate(null, [...all])).toBe("html");
  });

  it("prefers explicit text/html", () => {
    expect(negotiate("text/html", [...all])).toBe("html");
  });

  it("matches text/markdown to mdx", () => {
    expect(negotiate("text/markdown", [...all])).toBe("mdx");
    expect(negotiate("text/x-markdown", [...all])).toBe("mdx");
  });

  it("matches application/json to json", () => {
    expect(negotiate("application/json", [...all])).toBe("json");
  });

  it("matches text/plain to llms", () => {
    expect(negotiate("text/plain", [...all])).toBe("llms");
  });

  it("respects q-value precedence", () => {
    expect(
      negotiate("text/html;q=0.5, application/json;q=0.9", [...all])
    ).toBe("json");
    expect(
      negotiate("application/json;q=0.2, text/html;q=0.9", [...all])
    ).toBe("html");
  });

  it("treats q=0 as not acceptable", () => {
    // text/html refused, only json acceptable
    expect(
      negotiate("text/html;q=0, application/json", [...all])
    ).toBe("json");
  });

  it("handles wildcards", () => {
    // */* with no specific preference -> first available
    expect(negotiate("*/*", [...all])).toBe("html");
    // text/* prefers html (most specific match) over json
    expect(negotiate("text/*", [...all])).toBe("html");
    // specific outranks wildcard at same q
    expect(negotiate("*/*, application/json", [...all])).toBe("json");
  });

  it("returns first available when nothing matches", () => {
    expect(negotiate("image/png", [...all])).toBe("html");
  });

  it("honors the available list ordering", () => {
    expect(negotiate("*/*", ["json", "html"])).toBe("json");
  });
});
