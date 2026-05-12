import { describe, expect, it } from "vitest";
import { defineConfig, resolveConfig } from "../config.js";

describe("defineConfig", () => {
  it("returns the input verbatim", () => {
    const input = { rootDir: "docs", outDir: "out", ontologyDir: "onto" };
    expect(defineConfig(input)).toBe(input);
  });

  it("returns an empty object when nothing is passed", () => {
    expect(defineConfig()).toEqual({});
  });
});

describe("resolveConfig", () => {
  it("fills defaults from the base directory", () => {
    const r = resolveConfig({}, "/tmp/proj");
    expect(r.rootDir).toBe("/tmp/proj");
    expect(r.outDir).toBe("/tmp/proj/.docs-out");
    expect(r.ontologyDir).toBe("/tmp/proj/ontology");
  });

  it("honours overrides", () => {
    const r = resolveConfig(
      { rootDir: "/r", outDir: "/o", ontologyDir: "/ont" },
      "/tmp/proj",
    );
    expect(r).toEqual({ rootDir: "/r", outDir: "/o", ontologyDir: "/ont" });
  });
});
