import { promises as fs } from "node:fs";
import * as path from "node:path";
import { createHash } from "node:crypto";
import matter from "gray-matter";
import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkMdx from "remark-mdx";
import remarkGfm from "remark-gfm";
import { toString as mdastToString } from "mdast-util-to-string";
import GithubSlugger from "github-slugger";
import { Frontmatter, type SDGNode } from "@docs/core";

export interface CompiledDoc {
  frontmatter: Frontmatter;
  sdg: SDGNode;
  raw: string;
}

const MDX_EXT = new Set([".mdx", ".md"]);

function toDocPath(absPath: string, rootDir: string): string {
  const rel = path.relative(rootDir, absPath).replace(/\\/g, "/");
  const noExt = rel.replace(/\.(mdx|md)$/i, "");
  return "/" + noExt;
}

function hashContent(input: string): string {
  return createHash("sha256").update(input).digest("hex");
}

function extractHeadings(tree: any): Array<{ depth: number; text: string; anchor: string }> {
  const slugger = new GithubSlugger();
  const out: Array<{ depth: number; text: string; anchor: string }> = [];
  function walk(node: any): void {
    if (!node) return;
    if (node.type === "heading" && typeof node.depth === "number") {
      const text = mdastToString(node);
      out.push({ depth: node.depth, text, anchor: slugger.slug(text) });
    }
    if (Array.isArray(node.children)) {
      for (const child of node.children) walk(child);
    }
  }
  walk(tree);
  return out;
}

function extractPlaintext(tree: any): string {
  // Concatenate plaintext from paragraphs / headings / list items / code blocks
  const parts: string[] = [];
  function walk(node: any): void {
    if (!node) return;
    if (
      node.type === "paragraph" ||
      node.type === "heading" ||
      node.type === "listItem" ||
      node.type === "blockquote" ||
      node.type === "code" ||
      node.type === "tableCell"
    ) {
      const text = mdastToString(node);
      if (text.trim().length > 0) parts.push(text);
      if (node.type === "code") return; // don't descend further
    }
    if (Array.isArray(node.children)) {
      for (const child of node.children) walk(child);
    }
  }
  walk(tree);
  return parts.join("\n\n");
}

export interface CompileOptions {
  /** The root content directory that determines the doc's logical path. Defaults to dirname(absPath). */
  rootDir?: string;
}

export async function compileMdxFile(
  absPath: string,
  options: CompileOptions = {}
): Promise<CompiledDoc> {
  const raw = await fs.readFile(absPath, "utf8");
  const parsed = matter(raw);
  const frontmatter = Frontmatter.parse(parsed.data);

  const processor = unified().use(remarkParse).use(remarkGfm).use(remarkMdx);
  const tree = processor.parse(parsed.content);

  const headings = extractHeadings(tree);
  const plaintext = extractPlaintext(tree);
  const rootDir = options.rootDir ?? path.dirname(absPath);
  const docPath = toDocPath(absPath, rootDir);
  const id = docPath;
  const sourcePath = absPath.replace(/\\/g, "/");

  const sdg: SDGNode = {
    id,
    path: docPath,
    sourcePath,
    frontmatter,
    headings,
    plaintext,
    rawMdx: parsed.content,
    contentHash: hashContent(raw),
  };

  return { frontmatter, sdg, raw };
}

async function walkDir(dir: string, acc: string[] = []): Promise<string[]> {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      await walkDir(full, acc);
    } else if (entry.isFile() && MDX_EXT.has(path.extname(entry.name).toLowerCase())) {
      acc.push(full);
    }
  }
  return acc;
}

export async function compileDir(absDir: string): Promise<CompiledDoc[]> {
  const files = await walkDir(absDir);
  files.sort();
  const docs: CompiledDoc[] = [];
  for (const file of files) {
    docs.push(await compileMdxFile(file, { rootDir: absDir }));
  }
  return docs;
}
