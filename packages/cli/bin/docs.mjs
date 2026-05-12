#!/usr/bin/env node
// Bin shim: load tsx loader then run the TS entry.
import { register } from "node:module";
import { pathToFileURL } from "node:url";

const entry = new URL("../src/index.ts", import.meta.url);
try {
  register("tsx/esm", pathToFileURL("./"));
} catch {
  // tsx may already be active (e.g., when invoked via `tsx bin/docs.mjs`).
}
await import(entry.href);
