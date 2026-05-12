"use client";

import { useEffect, useState } from "react";
import { cn } from "../lib/cn.js";

export interface CodeBentoProps {
  code: string;
  lang: string;
  filename?: string;
  highlightLines?: number[];
  className?: string;
}

export function CodeBento({
  code,
  lang,
  filename,
  highlightLines = [],
  className,
}: CodeBentoProps) {
  const [html, setHtml] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const shiki = await import("shiki");
        const out = await shiki.codeToHtml(code, {
          lang,
          theme: "github-dark",
        });
        if (!cancelled) setHtml(out);
      } catch {
        if (!cancelled) setHtml(null);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [code, lang]);

  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* ignore */
    }
  };

  return (
    <div
      data-testid="code-bento"
      className={cn(
        "overflow-hidden rounded-2xl border border-[var(--color-glass-border)] bg-[oklch(0.12_0.02_250)]",
        className,
      )}
    >
      <div className="flex items-center justify-between border-b border-[var(--color-glass-border)] px-4 py-2">
        <span className="font-mono text-xs opacity-70">
          {filename ?? lang}
        </span>
        <button
          type="button"
          onClick={onCopy}
          className="rounded-md border border-[var(--color-glass-border)] px-2 py-1 font-mono text-[10px] uppercase tracking-wider transition-colors hover:bg-[var(--color-glass-fill)]"
        >
          {copied ? "copied" : "copy"}
        </button>
      </div>
      <div className="relative overflow-x-auto p-4 font-mono text-[13px] leading-relaxed">
        {html ? (
          // biome-ignore lint: shiki-rendered html
          <div dangerouslySetInnerHTML={{ __html: html }} />
        ) : (
          <pre className="text-[var(--color-foreground)]">
            {code.split("\n").map((line, i) => {
              const n = i + 1;
              const hl = highlightLines.includes(n);
              return (
                <div
                  key={n}
                  className={cn(
                    "whitespace-pre",
                    hl && "bg-[oklch(0.72_0.18_280_/_0.15)]",
                  )}
                >
                  {line || " "}
                </div>
              );
            })}
          </pre>
        )}
      </div>
    </div>
  );
}
