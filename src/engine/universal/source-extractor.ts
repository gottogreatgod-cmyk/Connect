/**
 * Static repository source extractor.
 *
 * It reads allow-listed Source Ledger repositories and local project roots.
 * It parses declarations and dependency metadata without importing or
 * executing repository code.
 */
import { createHash } from "node:crypto";
import { lstat, readFile, readdir, realpath } from "node:fs/promises";
import path from "node:path";
import * as ts from "typescript";
import { ALL_SOURCE_REPOS, type SourceRepo } from "@/engine/sources";
import { db } from "@/lib/db";

export type SourceLanguage =
  | "typescript" | "javascript" | "python" | "php" | "go" | "rust"
  | "java" | "csharp" | "ruby" | "unknown";

export interface ExtractedInput {
  name: string;
  type: string;
  optional: boolean;
  defaultValue?: string;
}
export interface RepositoryCodeSymbol {
  id: string;
  version: string;
  symbolType: "function" | "method" | "class" | "constructor";
  name: string;
  language: SourceLanguage;
  signature: string;
  description: string;
  inputs: ExtractedInput[];
  outputType: string;
  dependencies: string[];
  source: {
    sourceId: string;
    sourceType: "local" | "github";
    repository?: string;
    sourcePath: string;
    branch?: string;
    revision?: string;
    license?: string;
    checksum: string;
    importedAt: string;
  };
  exported: boolean;
  staticOnly: true;
  executionStatus: "not-executable";
  metadataCompleteness: number;
}
export interface RepositoryExtractionStatus {
  refreshedAt: string | null;
  localSymbols: number;
  remoteSymbols: number;
  sourceRepositories: number;
  scannedRepositories: number;
  scannedFiles: number;
  truncated: boolean;
  cacheHit: boolean;
  errors: string[];
  persistedSymbols?: number;
  persistentStorageAvailable?: boolean;
}
export interface RepositoryExtractionResult {
  symbols: RepositoryCodeSymbol[];
  status: RepositoryExtractionStatus;
}
export interface RepositoryExtractionOptions {
  force?: boolean;
  includeRemote?: boolean;
  limit?: number;
}

const CODE_EXTENSIONS: Record<string, SourceLanguage> = {
  ".ts": "typescript", ".tsx": "typescript", ".mts": "typescript", ".cts": "typescript",
  ".js": "javascript", ".jsx": "javascript", ".mjs": "javascript", ".cjs": "javascript",
  ".py": "python", ".php": "php", ".go": "go", ".rs": "rust",
  ".java": "java", ".cs": "csharp", ".rb": "ruby",
};
const SKIP_DIRS = new Set([
  ".git", "node_modules", ".next", "dist", "build", "coverage", "vendor",
  ".venv", "venv", "__pycache__", "target", "out", ".turbo", ".cache",
  "Pods", "DerivedData", "bin", "obj", ".idea",
]);
const MAX_FILE_BYTES = 320_000;
const LOCAL_TTL = 5 * 60_000;
const REMOTE_TTL = 6 * 60 * 60_000;
const PERSIST_SCOPE = "connect-universal-code-symbol-index";
const HISTORY_SCOPE = "connect-universal-code-symbol-versions";
const MAX_PERSISTED = Math.max(100, Math.min(20_000, Number(process.env.CONNECT_UNIVERSAL_MAX_PERSISTED_SYMBOLS) || 8_000));
const MAX_LOCAL_FILES = Math.max(100, Math.min(100_000, Number(process.env.CONNECT_UNIVERSAL_MAX_CODE_LOCAL_FILES) || 12_000));
const MAX_LOCAL_SYMBOLS = Math.max(100, Math.min(15_000, Number(process.env.CONNECT_UNIVERSAL_MAX_CODE_LOCAL_SYMBOLS) || 5_000));
const MAX_REMOTE_PER_REPO = Math.max(20, Math.min(1_500, Number(process.env.CONNECT_UNIVERSAL_MAX_CODE_REMOTE_PER_REPO) || 250));
const MAX_REMOTE_TOTAL = Math.max(100, Math.min(12_000, Number(process.env.CONNECT_UNIVERSAL_MAX_CODE_REMOTE_TOTAL) || 2_000));
let localCache: { at: number; symbols: RepositoryCodeSymbol[]; scannedFiles: number; truncated: boolean; errors: string[] } | null = null;
let remoteCache: { at: number; symbols: RepositoryCodeSymbol[]; scannedFiles: number; scanned: number; truncated: boolean; errors: string[] } | null = null;
let persistedCache: RepositoryCodeSymbol[] = [];
let persistedCount = 0;
let storageAvailable = false;
let inflight: Promise<RepositoryExtractionResult> | null = null;

const hash = (value: string) => createHash("sha256").update(value).digest("hex");
const slug = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80) || "symbol";
const within = (root: string, candidate: string) => {
  const relative = path.relative(root, candidate);
  return relative === "" || (!relative.startsWith(".." + path.sep) && relative !== ".." && !path.isAbsolute(relative));
};
const languageFor = (filePath: string): SourceLanguage => CODE_EXTENSIONS[path.extname(filePath).toLowerCase()] || "unknown";
const isCodeFile = (filePath: string) => Boolean(CODE_EXTENSIONS[path.extname(filePath).toLowerCase()]);

function splitTopLevel(value: string): string[] {
  const result: string[] = [];
  let start = 0;
  let depth = 0;
  let quote = "";
  for (let i = 0; i < value.length; i++) {
    const char = value[i];
    if (quote) {
      if (char === quote && value[i - 1] !== "\\") quote = "";
      continue;
    }
    if (char === "\"" || char === "'" || char === "\`") { quote = char; continue; }
    if (char === "(" || char === "[" || char === "{" || char === "<") depth++;
    else if (char === ")" || char === "]" || char === "}" || char === ">") depth = Math.max(0, depth - 1);
    else if (char === "," && depth === 0) {
      result.push(value.slice(start, i).trim());
      start = i + 1;
    }
  }
  const last = value.slice(start).trim();
  if (last) result.push(last);
  return result;
}

function sourceDescriptor(
  symbolType: RepositoryCodeSymbol["symbolType"],
  name: string,
  language: SourceLanguage,
  signature: string,
  description: string,
  inputs: ExtractedInput[],
  outputType: string,
  dependencies: string[],
  source: RepositoryCodeSymbol["source"],
  exported: boolean,
): RepositoryCodeSymbol {
  const identity = [
    source.sourceId, source.repository || "local", source.sourcePath, symbolType, name, signature,
  ].join("|");
  const checksum = source.checksum;
  const id = "code:" + slug(identity) + "-" + hash(identity).slice(0, 12);
  const completeness = [
    name.length > 0,
    signature.length > 0,
    description.length > 0,
    inputs.length > 0,
    outputType !== "unknown",
    dependencies.length > 0,
  ].filter(Boolean).length / 6;
  return {
    id,
    version: hash(checksum + "|" + identity).slice(0, 12),
    symbolType,
    name: name.slice(0, 160),
    language,
    signature: signature.slice(0, 1200),
    description: description.slice(0, 900),
    inputs: inputs.slice(0, 40),
    outputType: outputType.slice(0, 300),
    dependencies: dependencies.slice(0, 80),
    source: { ...source },
    exported,
    staticOnly: true,
    executionStatus: "not-executable",
    metadataCompleteness: completeness,
  };
}

function extractImports(sourceFile: ts.SourceFile): string[] {
  const found = new Set<string>();
  const visit = (node: ts.Node) => {
    if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier;
      if (moduleSpecifier && ts.isStringLiteral(moduleSpecifier)) found.add(moduleSpecifier.text);
    } else if (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.Identifier
      && (node.expression as ts.Identifier).text === "require" && node.arguments[0] && ts.isStringLiteral(node.arguments[0])) {
      found.add((node.arguments[0] as ts.StringLiteral).text);
    }
    ts.forEachChild(node, visit);
  };
  visit(sourceFile);
  return [...found];
}

function jsDoc(node: ts.Node): string {
  const docs = (node as ts.Node & { jsDoc?: Array<{ comment?: string | Array<{ text?: string }> }> }).jsDoc || [];
  return docs.map((doc) => {
    if (typeof doc.comment === "string") return doc.comment;
    return Array.isArray(doc.comment) ? doc.comment.map((part) => part.text || "").join("") : "";
  }).filter(Boolean).join(" ").replace(/\s+/g, " ").trim();
}

function tsParameters(parameters: ts.NodeArray<ts.ParameterDeclaration>, file: ts.SourceFile): ExtractedInput[] {
  return parameters.map((param) => ({
    name: param.name.getText(file).slice(0, 100),
    type: param.type?.getText(file) || (param.initializer ? "inferred" : "unknown"),
    optional: Boolean(param.questionToken || param.initializer || param.dotDotDotToken),
    ...(param.initializer ? { defaultValue: param.initializer.getText(file).slice(0, 120) } : {}),
  }));
}

function extractTypeScript(
  content: string,
  filePath: string,
  source: RepositoryCodeSymbol["source"],
): RepositoryCodeSymbol[] {
  const language = languageFor(filePath);
  const kind = filePath.endsWith(".tsx") || filePath.endsWith(".jsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS;
  const file = ts.createSourceFile(filePath, content, ts.ScriptTarget.Latest, true, kind);
  const dependencies = extractImports(file);
  const symbols: RepositoryCodeSymbol[] = [];
  const addFunction = (node: ts.SignatureDeclaration, symbolType: "function" | "method" | "constructor", name: string, exported: boolean) => {
    const signature = node.getText(file).split("{")[0].trim();
    symbols.push(sourceDescriptor(
      symbolType, name, language, signature, jsDoc(node),
      tsParameters(node.parameters, file),
      node.type?.getText(file) || "unknown",
      dependencies, source, exported,
    ));
  };
  const visit = (node: ts.Node) => {
    if (ts.isFunctionDeclaration(node) && node.name) {
      const modifiers = ts.canHaveModifiers(node) ? ts.getModifiers(node) : undefined;
      addFunction(node, "function", node.name.text, Boolean(modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)));
    } else if (ts.isMethodDeclaration(node) && node.name) {
      const modifiers = ts.canHaveModifiers(node) ? ts.getModifiers(node) : undefined;
      addFunction(node, "method", node.name.getText(file), Boolean(modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)));
    } else if (ts.isConstructorDeclaration(node)) {
      addFunction(node, "constructor", "constructor", false);
    } else if (ts.isClassDeclaration(node) && node.name) {
      const modifiers = ts.canHaveModifiers(node) ? ts.getModifiers(node) : undefined;
      const heritage = node.heritageClauses?.map((clause) => clause.getText(file)).join(" ") || "";
      symbols.push(sourceDescriptor("class", node.name.text, language, "class " + node.name.text + " " + heritage, jsDoc(node), [], "instance", dependencies, source,
        Boolean(modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword))));
    } else if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.initializer
      && (ts.isArrowFunction(node.initializer) || ts.isFunctionExpression(node.initializer))) {
      const parent = node.parent.parent.parent;
      const exported = ts.isVariableStatement(parent) && Boolean(ts.canHaveModifiers(parent) && ts.getModifiers(parent)?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword));
      addFunction(node.initializer, "function", node.name.text, exported);
    }
    ts.forEachChild(node, visit);
  };
  visit(file);
  return symbols;
}

function parseParams(value: string, typeSeparator: ":" | " " = ":"): ExtractedInput[] {
  return splitTopLevel(value.replace(/^\(|\)$/g, "")).map((part) => {
    const cleaned = part.replace(/^\.\.\./, "").trim();
    const optional = cleaned.includes("=") || cleaned.includes("?");
    const [left, ...rest] = cleaned.split(typeSeparator);
    const name = left.replace(/[?*]/g, "").trim().split(/\s+/).pop() || "arg";
    const type = rest.join(typeSeparator).split("=")[0].trim() || (cleaned.includes("=") ? "inferred" : "unknown");
    return { name: name.slice(0, 100), type: type.slice(0, 160), optional };
  }).filter((item) => item.name && item.name !== "self" && item.name !== "cls" && item.name !== "this");
}

function extractRegexLanguage(
  content: string,
  language: SourceLanguage,
  source: RepositoryCodeSymbol["source"],
): RepositoryCodeSymbol[] {
  const symbols: RepositoryCodeSymbol[] = [];
  const patterns: Array<{
    regex: RegExp;
    type: RepositoryCodeSymbol["symbolType"];
    groups: { name: number; params?: number; returns?: number };
    exported?: boolean;
  }> = [];
  if (language === "python") {
    patterns.push({ regex: /^[ \t]*(?:async[ \t]+)?def\s+([A-Za-z_]\w*)\s*\(([\s\S]*?)\)\s*(?:->\s*([^:\n]+))?\s*:/gm, type: "function", groups: { name: 1, params: 2, returns: 3 } });
    patterns.push({ regex: /^[ \t]*class\s+([A-Za-z_]\w*)\s*(?:\(([^)]*)\))?\s*:/gm, type: "class", groups: { name: 1, params: 2 } });
  } else if (language === "php") {
    patterns.push({ regex: /^[ \t]*(?:(?:public|protected|private|static|final|abstract)[ \t]+)*function\s+(&?\w+)\s*\(([^)]*)\)\s*(?::\s*([A-Za-z0-9_?\\\\|<>]+))?/gm, type: "method", groups: { name: 1, params: 2, returns: 3 } });
    patterns.push({ regex: /^[ \t]*(?:abstract[ \t]+)?class\s+([A-Za-z_]\w*)/gm, type: "class", groups: { name: 1 } });
  } else if (language === "go") {
    patterns.push({ regex: /^\s*func\s+(?:\([^)]*\)\s*)?([A-Za-z_]\w*)\s*\(([^)]*)\)\s*([^{\n]*)\{/gm, type: "function", groups: { name: 1, params: 2, returns: 3 } });
    patterns.push({ regex: /^\s*type\s+([A-Za-z_]\w*)\s+struct\s*\{/gm, type: "class", groups: { name: 1 } });
  } else if (language === "rust") {
    patterns.push({ regex: /^\s*(?:pub(?:\([^)]*\))?\s+)?(?:async\s+)?(?:unsafe\s+)?fn\s+([A-Za-z_]\w*)\s*(?:<[^>]*>)?\s*\(([^)]*)\)\s*(?:->\s*([^{\n]+))?/gm, type: "function", groups: { name: 1, params: 2, returns: 3 }, exported: true });
    patterns.push({ regex: /^\s*(?:pub\s+)?(?:struct|enum|trait)\s+([A-Za-z_]\w*)/gm, type: "class", groups: { name: 1 }, exported: true });
  } else if (language === "ruby") {
    patterns.push({ regex: /^\s*def\s+(?:self\.)?([A-Za-z_]\w*[!?=]?)\s*(?:\(([^)]*)\))?/gm, type: "function", groups: { name: 1, params: 2 } });
    patterns.push({ regex: /^\s*class\s+([A-Z]\w*)/gm, type: "class", groups: { name: 1 } });
  } else if (language === "java" || language === "csharp") {
    patterns.push({
      regex: /^\s*(?:(?:public|private|protected|static|async|virtual|override|final|abstract|synchronized|internal|sealed|new|extern)\s+)*(?:<[^>]+>\s*)?([\w.$<>\[\]?]+)\s+([A-Za-z_]\w*)\s*\(([^)]*)\)\s*(?:throws\s+[^{]+)?\{/gm,
      type: "method", groups: { name: 2, params: 3, returns: 1 },
    });
    patterns.push({ regex: /^\s*(?:(?:public|private|protected|internal|abstract|sealed|static)\s+)*(?:class|interface|record|struct)\s+([A-Za-z_]\w*)/gm, type: "class", groups: { name: 1 } });
  }
  const lines = content.split(/\r?\n/);
  for (const pattern of patterns) {
    for (const match of content.matchAll(pattern.regex)) {
      const name = match[pattern.groups.name] || "";
      if (!name || ["if", "for", "while", "switch", "catch", "return"].includes(name)) continue;
      const lineStart = content.lastIndexOf("\n", match.index || 0) + 1;
      const docLine = content.slice(Math.max(0, content.lastIndexOf("\n", lineStart - 2) + 1), lineStart).trim();
      const description = docLine.startsWith("#") || docLine.startsWith("//") || docLine.startsWith("*")
        ? docLine.replace(/^(#|\/\/|\/\*+|\*\/?)\s*/, "").slice(0, 500)
        : "";
      const params = match[pattern.groups.params || -1] || "";
      const returns = match[pattern.groups.returns || -1] || "unknown";
      const leadingWhitespace = match[0].match(/^[ \\t]*/)?.[0].length || 0;
      const symbolType = pattern.type === "function" && language === "python" && leadingWhitespace > 0
        ? "method"
        : pattern.type;
      const signature = match[0].trim().replace(/\s+/g, " ").slice(0, 1200);
      symbols.push(sourceDescriptor(
        symbolType, name, language, signature, description,
        symbolType === "class" ? [] : parseParams(params, language === "go" ? " " : ":"),
        symbolType === "class" ? "instance" : returns.trim() || "unknown",
        [], source, Boolean(pattern.exported || /^(?:pub|export|public)\b/.test(signature)),
      ));
    }
  }
  return symbols;
}

function dependencyMetadata(content: string, filePath: string): string[] {
  const found = new Set<string>();
  const language = languageFor(filePath);
  if (language === "python") {
    for (const match of content.matchAll(/^\s*(?:from\s+([A-Za-z0-9_.]+)\s+import|import\s+([A-Za-z0-9_., ]+))/gm)) {
      const value = match[1] || match[2] || "";
      value.split(",").forEach((item) => {
        const name = item.trim().split(/\s+as\s+/)[0].split(".")[0];
        if (name) found.add(name);
      });
    }
  } else if (language === "php") {
    for (const match of content.matchAll(/^\s*use\s+([A-Za-z0-9_\\]+)/gm)) found.add(match[1]);
  } else if (language === "go") {
    for (const match of content.matchAll(/^\s*import\s+(?:\w+\s+)?"([^"]+)"/gm)) found.add(match[1]);
  } else if (language === "rust") {
    for (const match of content.matchAll(/^\s*(?:pub\s+)?use\s+([^;]+);/gm)) found.add(match[1].trim());
  } else {
    for (const match of content.matchAll(/(?:from\s+|require\(|import\s+|require\s+)[\"']([^\"']+)[\"']/g)) found.add(match[1]);
  }
  return [...found].slice(0, 80);
}

export function extractSourceCodeSymbols(
  content: string,
  filePath: string,
  source: RepositoryCodeSymbol["source"],
): RepositoryCodeSymbol[] {
  const language = languageFor(filePath);
  if (language === "typescript" || language === "javascript") {
    const extracted = extractTypeScript(content, filePath, source);
    return extracted.map((symbol) => ({
      ...symbol,
      dependencies: [...new Set([...symbol.dependencies, ...dependencyMetadata(content, filePath)])].slice(0, 80),
    }));
  }
  return extractRegexLanguage(content, language, source).map((symbol) => ({
    ...symbol,
    dependencies: dependencyMetadata(content, filePath),
  }));
}

async function walkCode(root: string, maxFiles: number): Promise<{ files: string[]; truncated: boolean }> {
  const files: string[] = [];
  const queue = [root];
  let truncated = false;
  while (queue.length && files.length < maxFiles) {
    const current = queue.shift()!;
    const entries = await readdir(current, { withFileTypes: true }).catch(() => []);
    entries.sort((a, b) => a.name.localeCompare(b.name));
    for (const entry of entries) {
      if (SKIP_DIRS.has(entry.name) || entry.name.startsWith(".") && ![".agents", ".claude", ".cursor"].includes(entry.name)) continue;
      const full = path.join(current, entry.name);
      if (entry.isSymbolicLink()) continue;
      if (entry.isDirectory()) queue.push(full);
      else if (entry.isFile() && isCodeFile(full)) files.push(full);
      if (files.length >= maxFiles) { truncated = queue.length > 0; break; }
    }
  }
  return { files, truncated };
}

function mergeSymbols(...groups: RepositoryCodeSymbol[][]): RepositoryCodeSymbol[] {
  const byId = new Map<string, RepositoryCodeSymbol>();
  for (const group of groups) for (const symbol of group) byId.set(symbol.id, symbol);
  return [...byId.values()];
}

async function crawlLocal(): Promise<{
  symbols: RepositoryCodeSymbol[]; scannedFiles: number; truncated: boolean; errors: string[];
}> {
  const cwd = await realpath(process.cwd());
  const projectRoots = ["src", "app", "lib", "packages", "tools", "scripts", "tests"]
    .map((dir) => ({ id: "connect-workspace", root: path.join(cwd, dir) }));
  const roots = [
    ...projectRoots,
    ...ALL_SOURCE_REPOS.map((item) => ({ id: item.id, root: path.resolve(cwd, item.dir), source: item })),
  ];
  const symbols: RepositoryCodeSymbol[] = [];
  const errors: string[] = [];
  let scannedFiles = 0;
  let truncated = false;
  for (const item of roots) {
    if (!within(cwd, item.root)) continue;
    const info = await lstat(item.root).catch(() => null);
    if (!info?.isDirectory() || info.isSymbolicLink()) continue;
    const root = await realpath(item.root).catch(() => "");
    if (!root || !within(cwd, root)) continue;
    const remaining = Math.max(0, MAX_LOCAL_FILES - scannedFiles);
    if (!remaining) { truncated = true; break; }
    const walked = await walkCode(root, remaining);
    scannedFiles += walked.files.length;
    truncated ||= walked.truncated;
    for (const file of walked.files) {
      if (symbols.length >= MAX_LOCAL_SYMBOLS) { truncated = true; break; }
      const info = await lstat(file).catch(() => null);
      if (!info?.isFile() || info.isSymbolicLink() || info.size > MAX_FILE_BYTES) continue;
      const safe = await realpath(file).catch(() => "");
      if (!safe || !within(root, safe)) continue;
      const content = await readFile(safe, "utf8").catch(() => "");
      if (!content) continue;
      const relative = path.relative(root, safe).split(path.sep).join("/");
      const sourceInfo: RepositoryCodeSymbol["source"] = {
        sourceId: item.id,
        sourceType: "local",
        ...(item.source ? { repository: item.source.repo } : {}),
        sourcePath: relative,
        ...(process.env.GITHUB_SHA ? { revision: process.env.GITHUB_SHA } : {}),
        checksum: hash(content),
        importedAt: new Date().toISOString(),
      };
      symbols.push(...extractSourceCodeSymbols(content, safe, sourceInfo).slice(0, MAX_LOCAL_SYMBOLS - symbols.length));
    }
  }
  return { symbols, scannedFiles, truncated, errors };
}

async function githubFetch(url: string): Promise<Response> {
  const headers: Record<string, string> = { Accept: "application/vnd.github+json", "User-Agent": "Connect-Universal-Engine" };
  const token = process.env.CONNECT_GITHUB_TOKEN || process.env.GITHUB_TOKEN;
  if (token) headers.Authorization = "Bearer " + token;
  return fetch(url, { headers, signal: AbortSignal.timeout(9000), cache: "no-store" });
}

async function crawlRepository(source: SourceRepo, remaining: number): Promise<{
  symbols: RepositoryCodeSymbol[]; files: number; scanned: boolean; truncated: boolean; error?: string;
}> {
  if (!/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(source.repo)) {
    return { symbols: [], files: 0, scanned: false, truncated: false, error: "Invalid repository slug: " + source.id };
  }
  try {
    const metaResponse = await githubFetch("https://api.github.com/repos/" + source.repo);
    if (!metaResponse.ok) throw new Error("metadata HTTP " + metaResponse.status);
    const meta = await metaResponse.json() as { default_branch?: string; license?: { spdx_id?: string } | null };
    const branch = meta.default_branch || "main";
    const treeResponse = await githubFetch("https://api.github.com/repos/" + source.repo + "/git/trees/" + encodeURIComponent(branch) + "?recursive=1");
    if (!treeResponse.ok) throw new Error("tree HTTP " + treeResponse.status);
    const tree = await treeResponse.json() as { sha?: string; truncated?: boolean; tree?: Array<{ path?: string; type?: string }> };
    const paths = (tree.tree || [])
      .filter((entry) => entry.type === "blob" && typeof entry.path === "string" && isCodeFile(entry.path))
      .map((entry) => entry.path as string);
    const selected = paths.slice(0, Math.min(MAX_REMOTE_PER_REPO, remaining));
    const symbols: RepositoryCodeSymbol[] = [];
    let scannedFiles = 0;
    for (let offset = 0; offset < selected.length; offset += 6) {
      const batch = selected.slice(offset, offset + 6);
      const contents = await Promise.all(batch.map(async (filePath) => {
        const raw = "https://raw.githubusercontent.com/" + source.repo + "/" + encodeURIComponent(branch) + "/" +
          filePath.split("/").map(encodeURIComponent).join("/");
        const headers: Record<string, string> = { "User-Agent": "Connect-Universal-Engine" };
        const token = process.env.CONNECT_GITHUB_TOKEN || process.env.GITHUB_TOKEN;
        if (token) headers.Authorization = "Bearer " + token;
        const response = await fetch(raw, { headers, signal: AbortSignal.timeout(9000), cache: "no-store" });
        if (!response.ok) return null;
        const value = await response.text();
        return value.length <= MAX_FILE_BYTES ? { filePath, value } : null;
      }));
      for (const item of contents) {
        if (!item) continue;
        scannedFiles++;
        const sourceInfo: RepositoryCodeSymbol["source"] = {
          sourceId: source.id,
          sourceType: "github",
          repository: source.repo,
          sourcePath: item.filePath,
          branch,
          revision: tree.sha,
          license: meta.license?.spdx_id || "NOASSERTION",
          checksum: hash(item.value),
          importedAt: new Date().toISOString(),
        };
        symbols.push(...extractSourceCodeSymbols(item.value, item.filePath, sourceInfo));
      }
    }
    const truncated = Boolean(tree.truncated) || paths.length > selected.length;
    const error = truncated
      ? source.id + ": code extraction indexed " + selected.length + " of " + paths.length + " eligible files (tree or safety cap)."
      : undefined;
    return { symbols, files: scannedFiles, scanned: true, truncated, error };
  } catch (error) {
    return {
      symbols: [], files: 0, scanned: false, truncated: false,
      error: source.id + ": " + (error instanceof Error ? error.message : "source extraction failed"),
    };
  }
}

async function loadPersisted(): Promise<RepositoryCodeSymbol[]> {
  try {
    const rows = await db.memory.findMany({
      where: { scope: PERSIST_SCOPE },
      orderBy: { updatedAt: "desc" },
      take: MAX_PERSISTED,
    });
    const map = new Map<string, RepositoryCodeSymbol>();
    for (const row of rows) {
      try {
        const item = JSON.parse(row.body) as RepositoryCodeSymbol;
        if (item?.id && item.executionStatus === "not-executable" && !map.has(item.id)) map.set(item.id, item);
      } catch {
        // Ignore one invalid snapshot and preserve the remaining index.
      }
    }
    storageAvailable = true;
    persistedCache = [...map.values()];
    persistedCount = persistedCache.length;
    return persistedCache;
  } catch {
    storageAvailable = false;
    return [];
  }
}

async function persistSymbols(symbols: RepositoryCodeSymbol[]): Promise<void> {
  if (!symbols.length) return;
  try {
    for (let offset = 0; offset < symbols.length; offset += 20) {
      const batch = symbols.slice(offset, offset + 20);
      await Promise.all(batch.flatMap((symbol) => {
        const body = JSON.stringify(symbol);
        const key = symbol.id;
        return [
          db.memory.upsert({
            where: { scope_key: { scope: PERSIST_SCOPE, key } },
            create: { scope: PERSIST_SCOPE, key, body },
            update: { body },
          }),
          db.memory.upsert({
            where: { scope_key: { scope: HISTORY_SCOPE, key: symbol.id + ":" + symbol.source.checksum } },
            create: { scope: HISTORY_SCOPE, key: symbol.id + ":" + symbol.source.checksum, body },
            update: { body },
          }),
        ];
      }));
    }
    storageAvailable = true;
    persistedCache = mergeSymbols(persistedCache, symbols).slice(-MAX_PERSISTED);
    persistedCount = persistedCache.length;
  } catch {
    storageAvailable = false;
  }
}

export async function extractRepositoryFunctions(options: RepositoryExtractionOptions = {}): Promise<RepositoryExtractionResult> {
  if (inflight && !options.force) return inflight;
  const now = Date.now();
  const localFresh = Boolean(localCache && now - localCache.at < LOCAL_TTL);
  const includeRemote = options.includeRemote ?? process.env.CONNECT_UNIVERSAL_REMOTE_CRAWL !== "false";
  const remoteFresh = !includeRemote || Boolean(remoteCache && now - remoteCache.at < REMOTE_TTL);
  if (!options.force && localFresh && remoteFresh) {
    const symbols = mergeSymbols(localCache?.symbols || [], remoteCache?.symbols || [], persistedCache);
    return {
      symbols: symbols.slice(0, options.limit || 5000),
      status: {
        refreshedAt: new Date(Math.max(localCache?.at || 0, remoteCache?.at || 0)).toISOString(),
        localSymbols: localCache?.symbols.length || 0,
        remoteSymbols: remoteCache?.symbols.length || 0,
        sourceRepositories: ALL_SOURCE_REPOS.length,
        scannedRepositories: remoteCache?.scanned || 0,
        scannedFiles: (localCache?.scannedFiles || 0) + (remoteCache?.scannedFiles || 0),
        truncated: Boolean(localCache?.truncated || remoteCache?.truncated),
        cacheHit: true,
        errors: [...(localCache?.errors || []), ...(remoteCache?.errors || [])],
        persistedSymbols: persistedCount,
        persistentStorageAvailable: storageAvailable,
      },
    };
  }
  inflight = (async () => {
    const localPromise = !localFresh || options.force
      ? crawlLocal()
      : Promise.resolve({ symbols: localCache?.symbols || [], scannedFiles: localCache?.scannedFiles || 0, truncated: localCache?.truncated || false, errors: localCache?.errors || [] });
    const persistedPromise = loadPersisted();
    const remotePromise = includeRemote && (!remoteFresh || options.force)
      ? Promise.all(ALL_SOURCE_REPOS.map((source) => crawlRepository(source, MAX_REMOTE_PER_REPO))).then((results) => {
          const all = results.flatMap((result) => result.symbols);
          const unique = mergeSymbols(all);
          return {
            symbols: unique.slice(0, MAX_REMOTE_TOTAL),
            scannedFiles: results.reduce((sum, item) => sum + item.files, 0),
            scanned: results.filter((item) => item.scanned).length,
            truncated: results.some((item) => item.truncated) || unique.length > MAX_REMOTE_TOTAL,
            errors: results.flatMap((item) => item.error ? [item.error] : []),
          };
        })
      : Promise.resolve({
          symbols: remoteCache?.symbols || [], scannedFiles: remoteCache?.scannedFiles || 0,
          scanned: remoteCache?.scanned || 0, truncated: remoteCache?.truncated || false,
          errors: remoteCache?.errors || [],
        });
    const [local, persisted, remote] = await Promise.all([localPromise, persistedPromise, remotePromise]);
    if (!localFresh || options.force) localCache = { at: Date.now(), ...local };
    if (includeRemote && (!remoteFresh || options.force)) {
      const preservePrior = remote.errors.length > 0 && remoteCache;
      remoteCache = {
        at: preservePrior ? Date.now() - REMOTE_TTL + 15 * 60_000 : Date.now(),
        symbols: preservePrior ? mergeSymbols(remoteCache?.symbols || [], remote.symbols) : remote.symbols,
        scannedFiles: remote.scannedFiles,
        scanned: remote.scanned,
        truncated: remote.truncated,
        errors: remote.errors,
      };
    }
    const fresh = mergeSymbols(localCache?.symbols || [], remoteCache?.symbols || []);
    await persistSymbols(fresh);
    const symbols = mergeSymbols(persisted, persistedCache, fresh);
    return {
      symbols: symbols.slice(0, options.limit || 5000),
      status: {
        refreshedAt: new Date().toISOString(),
        localSymbols: symbols.filter((item) => item.source.sourceType === "local").length,
        remoteSymbols: symbols.filter((item) => item.source.sourceType === "github").length,
        sourceRepositories: ALL_SOURCE_REPOS.length,
        scannedRepositories: remote.scanned,
        scannedFiles: local.scannedFiles + remote.scannedFiles,
        truncated: Boolean(local.truncated || remote.truncated),
        cacheHit: false,
        errors: [...localCache?.errors || [], ...remoteCache?.errors || []],
        persistedSymbols: persistedCount,
        persistentStorageAvailable: storageAvailable,
      },
    };
  })();
  try { return await inflight; } finally { inflight = null; }
}

export function getRepositoryExtractionStatus() {
  return {
    refreshedAt: localCache || remoteCache
      ? new Date(Math.max(localCache?.at || 0, remoteCache?.at || 0)).toISOString()
      : null,
    localSymbols: localCache?.symbols.length || 0,
    remoteSymbols: remoteCache?.symbols.length || 0,
    sourceRepositories: ALL_SOURCE_REPOS.length,
    scannedRepositories: remoteCache?.scanned || 0,
    scannedFiles: (localCache?.scannedFiles || 0) + (remoteCache?.scannedFiles || 0),
    truncated: Boolean(localCache?.truncated || remoteCache?.truncated),
    errors: [...(localCache?.errors || []), ...(remoteCache?.errors || [])],
    persistedSymbols: persistedCount,
    persistentStorageAvailable: storageAvailable,
  };
}
