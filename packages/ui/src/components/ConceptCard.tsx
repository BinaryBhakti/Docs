import type { Concept } from "@docs/core";
import { cn } from "../lib/cn.js";

export interface ConceptCardProps {
  concept: Concept;
  href?: string;
  className?: string;
}

export function ConceptCard({ concept, href, className }: ConceptCardProps) {
  const Tag = (href ? "a" : "div") as "a" | "div";
  const tagProps = href ? { href } : {};
  return (
    <Tag
      {...tagProps}
      data-testid="concept-card"
      className={cn(
        "group block rounded-2xl border border-[var(--color-glass-border)] bg-[var(--color-glass-fill)] p-5 transition-colors hover:border-[oklch(0.72_0.18_280_/_0.5)]",
        className,
      )}
    >
      <div className="flex items-baseline justify-between gap-3">
        <h3
          className="text-base tracking-tight"
          style={{ fontFamily: "var(--font-display)" }}
        >
          {concept.label}
        </h3>
        <span className="font-mono text-[10px] uppercase tracking-wider opacity-50">
          {concept.id}
        </span>
      </div>
      <p className="mt-2 text-sm opacity-80">{concept.summary}</p>
      {concept.aliases.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="aliases">
          {concept.aliases.map((a) => (
            <li
              key={a}
              className="rounded-full border border-[var(--color-glass-border)] px-2 py-0.5 font-mono text-[11px] opacity-70"
            >
              {a}
            </li>
          ))}
        </ul>
      )}
    </Tag>
  );
}
