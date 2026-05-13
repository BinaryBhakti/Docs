"use client";

import { useState } from "react";
import {
  AgentModeProvider,
  AgentModeToggle,
  APIConsole,
  Bento,
  BentoTile,
  Callout,
  CodeBento,
  ConceptCard,
  NavHeatmap,
  VersionDrawer,
  type VersionItem,
} from "@docs/ui";

const versions: VersionItem[] = [
  { id: "v1", label: "v1 (legacy)", stability: "deprecated" },
  { id: "v2", label: "v2", stability: "stable" },
  { id: "v3", label: "v3", stability: "beta" },
  { id: "v4", label: "v4-next", stability: "experimental" },
];

export default function ShowcasePage() {
  const [active, setActive] = useState("v2");
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <AgentModeProvider>
      <main className="min-h-screen p-8">
        <header className="mb-8 flex items-center justify-between">
          <h1
            className="text-2xl tracking-tight"
            style={{ fontFamily: "var(--font-display)" }}
          >
            @docs/ui — showcase
          </h1>
          <div className="flex items-center gap-3">
            <AgentModeToggle />
            <button
              type="button"
              onClick={() => setDrawerOpen((o) => !o)}
              className="rounded-full border border-[var(--color-glass-border)] bg-[var(--color-glass-fill)] px-3 py-1 font-mono text-xs uppercase tracking-wider"
            >
              versions
            </button>
          </div>
        </header>

        <Bento cols={3} gap="md">
          <BentoTile span={{ col: 2 }} variant="accent">
            <h2
              className="text-lg tracking-tight"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Bento layout
            </h2>
            <p className="mt-2 text-sm opacity-80">
              Responsive grid container with polymorphic tiles, spans, and
              variants.
            </p>
          </BentoTile>
          <BentoTile variant="muted">
            <span className="font-mono text-[11px] uppercase tracking-wider opacity-70">
              muted tile
            </span>
          </BentoTile>

          <BentoTile span={{ col: 1 }}>
            <ConceptCard
              href="/concepts/rate-limit"
              concept={{
                id: "rate-limit",
                label: "Rate Limit",
                summary: "Per-key throughput ceiling enforced at the edge.",
                aliases: ["throttle", "quota"],
              }}
            />
          </BentoTile>

          <BentoTile span={{ col: 2 }}>
            <CodeBento
              filename="example.ts"
              lang="ts"
              highlightLines={[2]}
              code={`import { client } from "@acme/sdk";\nconst r = await client.items.list({ limit: 10 });\nconsole.log(r);`}
            />
          </BentoTile>

          <BentoTile span={{ col: 3 }}>
            <APIConsole
              method="GET"
              url="https://api.example.com/v2/items"
              headers={{ Authorization: "Bearer demo-token" }}
            />
          </BentoTile>

          <BentoTile>
            <Callout variant="info" title="Heads up">
              Pagination defaults to 20 items.
            </Callout>
          </BentoTile>
          <BentoTile>
            <Callout variant="warn" title="Deprecation">
              v1 will be removed 2026-Q4.
            </Callout>
          </BentoTile>
          <BentoTile>
            <Callout variant="machine" title="agent-only">
              {`{"requires":["auth.bearer"],"idempotent":true}`}
            </Callout>
          </BentoTile>

          <BentoTile span={{ col: 1 }}>
            <NavHeatmap
              items={[
                { href: "/quickstart", label: "Quickstart", priority: 10 },
                { href: "/auth", label: "Authentication", priority: 8 },
                { href: "/items", label: "Items API", priority: 6 },
                { href: "/webhooks", label: "Webhooks", priority: 4 },
                { href: "/changelog", label: "Changelog", priority: 2 },
              ]}
            />
          </BentoTile>

          <BentoTile span={{ col: 2 }} variant="muted">
            <Callout variant="success" title="All green">
              <span className="font-mono text-xs">
                Click "versions" to open the drawer. Active: {active}
              </span>
            </Callout>
          </BentoTile>
        </Bento>

        <VersionDrawer
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          versions={versions}
          active={active}
          onChange={(id) => setActive(id)}
        />
      </main>
    </AgentModeProvider>
  );
}
