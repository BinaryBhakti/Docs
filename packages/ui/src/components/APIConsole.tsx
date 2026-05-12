"use client";

import { useState } from "react";
import { cn } from "../lib/cn.js";

export type HTTPMethod = "GET" | "POST" | "PUT" | "DELETE";

export interface APIConsoleTransport {
  (req: {
    method: HTTPMethod;
    url: string;
    headers: Record<string, string>;
    body?: string;
  }): Promise<{
    status: number;
    headers: Record<string, string>;
    body: string;
  }>;
}

export interface APIConsoleProps {
  method: HTTPMethod;
  url: string;
  headers?: Record<string, string>;
  body?: string;
  transport?: APIConsoleTransport;
  className?: string;
}

const defaultTransport: APIConsoleTransport = async (req) => {
  const res = await fetch(req.url, {
    method: req.method,
    headers: req.headers,
    body: req.method === "GET" ? undefined : req.body,
  });
  const headers: Record<string, string> = {};
  res.headers.forEach((v, k) => {
    headers[k] = v;
  });
  const text = await res.text();
  return { status: res.status, headers, body: text };
};

export function APIConsole({
  method: initialMethod,
  url: initialUrl,
  headers: initialHeaders = {},
  body: initialBody = "",
  transport = defaultTransport,
  className,
}: APIConsoleProps) {
  const [method, setMethod] = useState<HTTPMethod>(initialMethod);
  const [url, setUrl] = useState(initialUrl);
  const [headersText, setHeadersText] = useState(
    Object.entries(initialHeaders)
      .map(([k, v]) => `${k}: ${v}`)
      .join("\n"),
  );
  const [body, setBody] = useState(initialBody);
  const [response, setResponse] = useState<{
    status: number;
    headers: Record<string, string>;
    body: string;
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const parseHeaders = (): Record<string, string> => {
    const out: Record<string, string> = {};
    for (const line of headersText.split("\n")) {
      const idx = line.indexOf(":");
      if (idx > 0) {
        const k = line.slice(0, idx).trim();
        const v = line.slice(idx + 1).trim();
        if (k) out[k] = v;
      }
    }
    return out;
  };

  const onSend = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await transport({
        method,
        url,
        headers: parseHeaders(),
        body: body || undefined,
      });
      setResponse(res);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      data-testid="api-console"
      className={cn(
        "rounded-2xl border border-[var(--color-glass-border)] bg-[var(--color-glass-fill)] p-4",
        className,
      )}
    >
      <div className="flex gap-2">
        <select
          aria-label="method"
          value={method}
          onChange={(e) => setMethod(e.target.value as HTTPMethod)}
          className="rounded-md border border-[var(--color-glass-border)] bg-transparent px-2 py-1 font-mono text-xs"
        >
          {(["GET", "POST", "PUT", "DELETE"] as const).map((m) => (
            <option key={m} value={m} className="bg-[var(--color-background)]">
              {m}
            </option>
          ))}
        </select>
        <input
          aria-label="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          className="flex-1 rounded-md border border-[var(--color-glass-border)] bg-transparent px-2 py-1 font-mono text-xs"
        />
        <button
          type="button"
          onClick={onSend}
          disabled={loading}
          className="rounded-md border border-[oklch(0.72_0.18_280_/_0.5)] bg-[oklch(0.72_0.18_280_/_0.15)] px-3 py-1 font-mono text-xs uppercase tracking-wider disabled:opacity-50"
        >
          {loading ? "..." : "send"}
        </button>
      </div>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-[10px] uppercase tracking-wider opacity-70">
          headers
          <textarea
            aria-label="headers"
            value={headersText}
            onChange={(e) => setHeadersText(e.target.value)}
            rows={4}
            className="rounded-md border border-[var(--color-glass-border)] bg-transparent p-2 font-mono text-[11px]"
          />
        </label>
        <label className="flex flex-col gap-1 text-[10px] uppercase tracking-wider opacity-70">
          body
          <textarea
            aria-label="body"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={4}
            className="rounded-md border border-[var(--color-glass-border)] bg-transparent p-2 font-mono text-[11px]"
          />
        </label>
      </div>
      {error && (
        <div
          role="alert"
          className="mt-3 rounded-md border border-red-500/40 bg-red-500/10 p-2 font-mono text-xs"
        >
          {error}
        </div>
      )}
      {response && (
        <div data-testid="api-response" className="mt-3 space-y-2">
          <div className="font-mono text-xs">
            <span className="opacity-60">status:</span> {response.status}
          </div>
          <pre className="max-h-48 overflow-auto rounded-md border border-[var(--color-glass-border)] bg-black/30 p-2 font-mono text-[11px]">
            {response.body}
          </pre>
        </div>
      )}
    </div>
  );
}
