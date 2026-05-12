#!/usr/bin/env tsx
import { defineCommand, runMain } from "citty";
import { auditCommand } from "./commands/audit.js";
import { devCommand } from "./commands/dev.js";
import { indexCommand } from "./commands/index-cmd.js";
import { initCommand } from "./commands/init.js";
import { lintCommand } from "./commands/lint.js";

export { defineConfig, resolveConfig } from "./config.js";
export type { DocsConfig, ResolvedDocsConfig } from "./config.js";
export { scoreDoc, scoreDocs } from "./audit.js";
export type { CriterionResult, DocAuditResult } from "./audit.js";

const main = defineCommand({
  meta: {
    name: "docs",
    version: "0.0.0",
    description: "Docs platform CLI: lint, index, audit, dev, init",
  },
  subCommands: {
    lint: lintCommand,
    index: indexCommand,
    audit: auditCommand,
    dev: devCommand,
    init: initCommand,
  },
});

// This module is the CLI entry. When imported by user config or tests, set
// DOCS_CLI_SKIP_AUTORUN=1 to suppress execution.
if (!process.env.DOCS_CLI_SKIP_AUTORUN) {
  void runMain(main);
}

export { main };
