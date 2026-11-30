/**
 * Approved-source skill crawler. It indexes skill instructions and provenance
 * without importing or executing code from a repository.
 */
import { createHash } from "node:crypto";
import { lstat, readFile, readdir, realpath } from "node:fs/promises";
import path from "node:path";
import { ALL_SOURCE_REPOS, type SourceRepo } from "@/engine/sources";
import { db } from "@/lib/db";

export interface SkillProvenance {
  sourceId: string; sourceType: "local" | "github"; repository?: string;
  sourcePath: string; branch?: string; revision?: string; license?: string;
  checksum: string; importedAt: string;
}
export interface DiscoveredSkillDocument {
  id: string; name: string; description: string; tags: string[]; taskIntents: string[];
  headings: string[]; functions: string[]; allowedTools: string[]; instructions: string;
  version: string; provenance: SkillProvenance; metadataCompleteness: number;
  integrationMode: "prompt-guidance"; recommendedIntegration: "inject-guidance" | "adapter-candidate" | "manual-review"; executionStatus: "not-executable";
}
export interface SkillCrawlStatus {
  refreshedAt: string | null; localDocuments: number; remoteDocuments: number;
  sourceRepositories: number; scannedRepositories: number; errors: string[]; cacheHit: boolean;
  persistedDocuments?: number; persistentStorageAvailable?: boolean;
}
export interface SkillCrawlResult { documents: DiscoveredSkillDocument[]; status: SkillCrawlStatus }

const SKIP = new Set([".git", "node_modules", ".next", "dist", "build", "coverage", "vendor", ".venv", "__pycache__", "target", "out"]);
const MAX_FILE_BYTES = 48_000;
const LOCAL_TTL = 5 * 60_000;
const REMOTE_TTL = 6 * 60 * 60_000;
function configuredLimit(name: string, fallback: number, ceiling: number): number {
  const value = Number(process.env[name]);
  return Number.isFinite(value) && value >= 1 ? Math.min(ceiling, Math.floor(value)) : fallback;
}
const MAX_LOCAL_FILES = configuredLimit("CONNECT_UNIVERSAL_MAX_LOCAL_FILES", 20_000, 100_000);
const MAX_LOCAL_DOCS = configuredLimit("CONNECT_UNIVERSAL_MAX_LOCAL_SKILLS", 2_000, 10_000);
const MAX_REMOTE_PER_REPO = configuredLimit("CONNECT_UNIVERSAL_MAX_REMOTE_SKILLS_PER_REPO", 300, 2_000);
const MAX_REMOTE_TOTAL = configuredLimit("CONNECT_UNIVERSAL_MAX_REMOTE_SKILLS_TOTAL", 1_500, 10_000);
const PERSISTED_SCOPE = "connect-universal-skill-index";
const PERSISTED_HISTORY_SCOPE = "connect-universal-skill-versions";
const MAX_PERSISTED_DOCUMENTS = configuredLimit("CONNECT_UNIVERSAL_MAX_PERSISTED_SKILLS", 5_000, 20_000);
const REMOTE_ERROR_RETRY_MS = 15 * 60 * 1000;
let persistedDocumentCount = 0;
let persistentStorageAvailable = false;
let persistedSkillCache: DiscoveredSkillDocument[] = [];
let localCache: { at: number; docs: DiscoveredSkillDocument[]; errors: string[] } | null = null;
let remoteCache: { at: number; docs: DiscoveredSkillDocument[]; errors: string[]; scanned: number } | null = null;
let inflight: Promise<SkillCrawlResult> | null = null;

const within = (root: string, candidate: string) => {
  const relative = path.relative(root, candidate);
  return relative === "" || (!relative.startsWith(".." + path.sep) && relative !== ".." && !path.isAbsolute(relative));
};
const slug = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 100) || "skill";

function listValue(value: string): string[] {
  return value.trim().replace(/^\[/, "").replace(/\]$/, "").split(",")
    .map((item) => item.trim().replace(/^["']|["']$/g, "")).filter(Boolean);
}
function frontmatter(markdown: string) {
  const match = markdown.match(/^---\s*\r?\n([\s\S]*?)\r?\n---\s*(?:\r?\n|$)/);
  const values: Record<string, string> = {};
  if (match) for (const line of match[1].split(/\r?\n/)) {
    const pair = line.match(/^([A-Za-z][A-Za-z0-9_-]*)\s*:\s*(.*?)\s*$/);
    if (pair) values[pair[1].toLowerCase()] = pair[2].replace(/^["']|["']$/g, "");
  }
  return { values, body: match ? markdown.slice(match[0].length) : markdown };
}
function firstParagraph(body: string): string {
  const parts: string[] = [];
  for (const line of body.split(/\r?\n/)) {
    const value = line.trim();
    if (!value || /^#{1,6}\s/.test(value) || value.startsWith(String.fromCharCode(96).repeat(3)) || value.startsWith("|")) {
      if (parts.length) break;
      continue;
    }
    if (/^[-*+]\s/.test(value) || /^\d+[.)]\s/.test(value)) continue;
    parts.push(value);
    if (parts.join(" ").length > 700) break;
  }
  return parts.join(" ").replace(/\s+/g, " ").slice(0, 700);
}
function inferTags(pathHint: string, name: string, description: string, body: string, declared: string[]) {
  const tokens = new Set([pathHint, name, description, body.slice(0, 7000)].join(" ").toLowerCase().split(/[^a-z0-9]+/).filter(Boolean));
  const vocabulary = ["ai","agent","automation","backend","brand","code","content","data","database","design","documentation","frontend","framework","image","integration","motion","mcp","performance","research","repository","security","seo","testing","video","accessibility","workflow","typescript","react","python","php","rust","go","javascript","api","deployment"];
  return [...new Set([...declared, ...vocabulary.filter((tag) => tokens.has(tag))].map((tag) => tag.toLowerCase().replace(/[^a-z0-9._-]/g, "")).filter(Boolean))].slice(0, 40);
}
function inferIntents(text: string): string[] {
  const rules: Array<[string, RegExp]> = [
    ["website-build", /\b(website|webpage|frontend|landing page|ui|ux|design system)\b/],
    ["website-audit", /\b(audit|seo|accessibility|performance|security|quality assurance|qa)\b/],
    ["repository-analysis", /\b(repository|codebase|filesystem|dependency|architecture|refactor)\b/],
    ["research", /\b(research|search|competitor|market|reference)\b/],
    ["content-production", /\b(content|copywriting|documentation|article|blog|editorial)\b/],
    ["media-production", /\b(image|video|audio|motion|animation|voice|render)\b/],
    ["automation", /\b(automation|workflow|orchestration|agent|pipeline)\b/],
    ["data-processing", /\b(data|database|transform|analytics|sql|etl)\b/],
    ["integration", /\b(integration|api|mcp|adapter|provider|connector)\b/],
  ];
  return rules.filter(([, pattern]) => pattern.test(text)).map(([intent]) => intent);
}

export function parseSkillMarkdown(markdown: string, source: {
  sourceId: string; sourceType: "local" | "github"; sourcePath: string;
  repository?: string; branch?: string; revision?: string; license?: string;
}): DiscoveredSkillDocument | null {
  const content = markdown.slice(0, MAX_FILE_BYTES).replace(/^\uFEFF/, "");
  const parsed = frontmatter(content);
  const body = parsed.body.trim();
  if (body.length < 80) return null;
  const h1 = body.match(/^#\s+(.+)$/m)?.[1]?.trim();
  const base = path.posix.basename(source.sourcePath, path.posix.extname(source.sourcePath));
  const parent = path.posix.basename(path.posix.dirname(source.sourcePath));
  const name = parsed.values.name?.trim() || h1 || (["skill", "agents"].includes(base.toLowerCase()) ? parent : base);
  const description = parsed.values.description?.trim() || firstParagraph(body) || name;
  const headings = [...body.matchAll(/^#{1,4}\s+(.+)$/gm)].map((item) => item[1].trim()).slice(0, 24);
  const functions = body.split(/\r?\n/).map((line) => line.trim())
    .filter((line) => /^[-*+]\s/.test(line) || /^\d+[.)]\s/.test(line))
    .map((line) => line.replace(/^[-*+]\s+|^\d+[.)]\s+/, "").replace(/\*\*/g, "").trim())
    .filter((line) => line.length > 12).slice(0, 32);
  const declared = listValue(parsed.values.tags || parsed.values.category || "");
  const tags = inferTags(source.sourcePath, name, description, body, declared);
  const allowedTools = listValue(parsed.values["allowed-tools"] || parsed.values.tools || "");
  const completeness = [Boolean(parsed.values.name || h1), Boolean(parsed.values.description || firstParagraph(body)), Boolean(declared.length || tags.length), Boolean(allowedTools.length), Boolean(headings.length)].filter(Boolean).length / 5;
  const checksum = createHash("sha256").update(content).digest("hex");
  const importedAt = new Date().toISOString();
  const identity = [source.sourceId, source.repository || "local", source.sourcePath.replace(/\.md$/i, "")].join("|");
  const id = slug(identity).slice(0, 84) + "-" + createHash("sha256").update(identity).digest("hex").slice(0, 12);
  const version = checksum.slice(0, 12);
  return {
    id, version, name: name.slice(0, 160), description: description.slice(0, 900), tags,
    taskIntents: inferIntents([source.sourcePath, name, description, ...tags].join(" ").toLowerCase()),
    headings, functions, allowedTools, instructions: body.slice(0, 12000),
    provenance: { ...source, checksum, importedAt },
    metadataCompleteness: completeness,
    integrationMode: "prompt-guidance",
    recommendedIntegration: allowedTools.length > 0 ? "adapter-candidate" : (completeness >= 0.6 ? "inject-guidance" : "manual-review"),
    executionStatus: "not-executable",
  };
}

function isStoredSkillDocument(value: unknown): value is DiscoveredSkillDocument {
  if (!value || typeof value !== "object") return false;
  const item = value as Partial<DiscoveredSkillDocument>;
  return typeof item.id === "string"
    && typeof item.name === "string"
    && typeof item.description === "string"
    && Array.isArray(item.tags)
    && Array.isArray(item.taskIntents)
    && typeof item.instructions === "string"
    && typeof item.version === "string"
    && Boolean(item.provenance && typeof item.provenance.checksum === "string")
    && item.executionStatus === "not-executable";
}

async function loadPersistedSkillIndex(): Promise<DiscoveredSkillDocument[]> {
  try {
    const rows = await db.memory.findMany({
      where: { scope: PERSISTED_SCOPE },
      orderBy: { updatedAt: "desc" },
      take: MAX_PERSISTED_DOCUMENTS,
    });
    const byId = new Map<string, DiscoveredSkillDocument>();
    for (const row of rows) {
      try {
        const parsed: unknown = JSON.parse(row.body);
        if (isStoredSkillDocument(parsed) && !byId.has(parsed.id)) byId.set(parsed.id, parsed);
      } catch {
        // Ignore an invalid/corrupt snapshot; the live crawler can rebuild it.
      }
    }
    persistentStorageAvailable = true;
    persistedDocumentCount = byId.size;
    persistedSkillCache = [...byId.values()];
    return persistedSkillCache;
  } catch {
    persistentStorageAvailable = false;
    return [];
  }
}

async function persistSkillIndex(documents: DiscoveredSkillDocument[]): Promise<void> {
  if (!documents.length) return;
  try {
    for (let offset = 0; offset < documents.length; offset += 10) {
      const batch = documents.slice(offset, offset + 10);
      await Promise.all(batch.flatMap((document) => {
        const body = JSON.stringify(document);
        return [
          db.memory.upsert({
            where: { scope_key: { scope: PERSISTED_SCOPE, key: document.id } },
            create: { scope: PERSISTED_SCOPE, key: document.id, body },
            update: { body },
          }),
          db.memory.upsert({
            where: { scope_key: { scope: PERSISTED_HISTORY_SCOPE, key: document.id + ":" + document.provenance.checksum } },
            create: { scope: PERSISTED_HISTORY_SCOPE, key: document.id + ":" + document.provenance.checksum, body },
            update: { body },
          }),
        ];
      }));
    }
    persistentStorageAvailable = true;
    persistedSkillCache = mergeDocuments(persistedSkillCache, documents);
    persistedDocumentCount = persistedSkillCache.length;
  } catch {
    // The crawler remains usable in memory if the database is unavailable.
    persistentStorageAvailable = false;
  }
}

function mergeDocuments(...groups: DiscoveredSkillDocument[][]): DiscoveredSkillDocument[] {
  const byId = new Map<string, DiscoveredSkillDocument>();
  for (const group of groups) {
    for (const document of group) byId.set(document.id, document);
  }
  return [...byId.values()];
}

function isSkillDocument(filePath: string, source?: SourceRepo): boolean {
  const normalized = filePath.replace(/\\/g, "/");
  const name = path.posix.basename(normalized).toLowerCase();
  if (name === "skill.md" || name === "agents.md") return true;
  if (!normalized.toLowerCase().endsWith(".md")) return false;
  const parts = normalized.toLowerCase().split("/");
  if (parts.some((part) => ["skills", "agents", "personas", "prompts", "workflows", "rules", "packs", "recipes", "capabilities"].includes(part))) return true;
  return Boolean(source?.counts.some((rule) => rule.match === "mdindirs") && parts.length > 1 && !["readme.md", "license.md", "contributing.md"].includes(name));
}
async function walk(root: string, limit: number): Promise<string[]> {
  const files: string[] = [];
  const queue = [root];
  while (queue.length && files.length < limit) {
    const current = queue.shift()!;
    const entries = await readdir(current, { withFileTypes: true }).catch(() => []);
    entries.sort((a, b) => a.name.localeCompare(b.name));
    for (const entry of entries) {
      if (SKIP.has(entry.name) || (entry.name.startsWith(".") && ![".agents", ".claude", ".cursor"].includes(entry.name))) continue;
      const full = path.join(current, entry.name);
      if (entry.isSymbolicLink()) continue;
      if (entry.isDirectory()) queue.push(full);
      else if (entry.isFile()) files.push(full);
      if (files.length >= limit) break;
    }
  }
  return files;
}
async function crawlLocal(): Promise<{ docs: DiscoveredSkillDocument[]; errors: string[] }> {
  const cwd = await realpath(process.cwd());
  const roots: Array<{ id: string; root: string; source?: SourceRepo }> = [
    { id: "local-skills", root: path.join(cwd, "skills") },
    { id: "local-extensions", root: path.join(cwd, "extensions") },
    ...ALL_SOURCE_REPOS.map((source) => ({ id: source.id, root: path.resolve(cwd, source.dir), source })),
  ];
  const docs: DiscoveredSkillDocument[] = [];
  const errors: string[] = [];
  const seen = new Set<string>();
  let total = 0;
  for (const item of roots) {
    if (!within(cwd, item.root)) continue;
    const info = await lstat(item.root).catch(() => null);
    if (!info?.isDirectory() || info.isSymbolicLink()) continue;
    const root = await realpath(item.root).catch(() => "");
    if (!root || !within(cwd, root)) continue;
    const files = await walk(root, Math.max(0, MAX_LOCAL_FILES - total));
    total += files.length;
    for (const file of files) {
      const relative = path.relative(root, file).split(path.sep).join("/");
      if (docs.length >= MAX_LOCAL_DOCS || !isSkillDocument(relative, item.source)) continue;
      const fileInfo = await lstat(file).catch(() => null);
      if (!fileInfo?.isFile() || fileInfo.isSymbolicLink() || fileInfo.size > MAX_FILE_BYTES) continue;
      const realFile = await realpath(file).catch(() => "");
      if (!realFile || !within(root, realFile) || seen.has(item.id + ":" + relative)) continue;
      seen.add(item.id + ":" + relative);
      const markdown = await readFile(realFile, "utf8").catch(() => "");
      const doc = parseSkillMarkdown(markdown, { sourceId: item.id, sourceType: "local", sourcePath: relative });
      if (doc) docs.push(doc);
    }
    if (docs.length >= MAX_LOCAL_DOCS) errors.push("Local skill crawl reached the " + MAX_LOCAL_DOCS + " document limit; additional local documents may remain.");
    if (total >= MAX_LOCAL_FILES) { errors.push("Local crawl reached the " + MAX_LOCAL_FILES + " file limit."); break; }
  }
  return { docs, errors };
}
async function githubFetch(url: string, accept = "application/vnd.github+json"): Promise<Response> {
  const headers: Record<string, string> = { Accept: accept, "User-Agent": "Connect-Universal-Engine" };
  const token = process.env.CONNECT_GITHUB_TOKEN || process.env.GITHUB_TOKEN;
  if (token) headers.Authorization = "Bearer " + token;
  return fetch(url, { headers, signal: AbortSignal.timeout(7000), cache: "no-store" });
}
async function crawlRepo(source: SourceRepo): Promise<{ docs: DiscoveredSkillDocument[]; error?: string; scanned: boolean }> {
  if (!/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(source.repo)) return { docs: [], error: "Invalid repository slug: " + source.id, scanned: false };
  try {
    const metaResponse = await githubFetch("https://api.github.com/repos/" + source.repo);
    if (!metaResponse.ok) throw new Error("metadata HTTP " + metaResponse.status);
    const meta = await metaResponse.json() as { default_branch?: string; license?: { spdx_id?: string } | null };
    const branch = meta.default_branch || "main";
    const treeResponse = await githubFetch("https://api.github.com/repos/" + source.repo + "/git/trees/" + encodeURIComponent(branch) + "?recursive=1");
    if (!treeResponse.ok) throw new Error("tree HTTP " + treeResponse.status);
    const tree = await treeResponse.json() as { sha?: string; truncated?: boolean; tree?: Array<{ path?: string; type?: string }> };
    const eligiblePaths = (tree.tree || []).filter((entry) => entry.type === "blob" && typeof entry.path === "string" && isSkillDocument(entry.path, source))
      .map((entry) => entry.path as string);
    const paths = eligiblePaths.slice(0, MAX_REMOTE_PER_REPO);
    const docs: DiscoveredSkillDocument[] = [];
    for (let i = 0; i < paths.length; i += 8) {
      const batch = paths.slice(i, i + 8);
      const found = await Promise.all(batch.map(async (filePath) => {
        const raw = "https://raw.githubusercontent.com/" + source.repo + "/" + encodeURIComponent(branch) + "/" + filePath.split("/").map(encodeURIComponent).join("/");
        const response = await githubFetch(raw, "text/plain");
        if (!response.ok) return null;
        return parseSkillMarkdown((await response.text()).slice(0, MAX_FILE_BYTES), {
          sourceId: source.id, sourceType: "github", repository: source.repo,
          sourcePath: filePath, branch, revision: tree.sha, license: meta.license?.spdx_id || "NOASSERTION",
        });
      }));
      for (const item of found) if (item) docs.push(item);
    }
    const capWarning = eligiblePaths.length > paths.length
      ? source.id + ": indexed " + paths.length + " of " + eligiblePaths.length + " eligible skill documents (per-repository safety cap)."
      : tree.truncated ? source.id + ": GitHub marked the recursive repository tree as truncated; the crawl may be incomplete." : undefined;
    return { docs, scanned: true, error: capWarning };
  } catch (error) {
    return { docs: [], error: source.id + ": " + (error instanceof Error ? error.message : "crawl failed"), scanned: false };
  }
}
async function crawlRemote(): Promise<{ docs: DiscoveredSkillDocument[]; errors: string[]; scanned: number }> {
  const results: Array<{ docs: DiscoveredSkillDocument[]; error?: string; scanned: boolean }> = [];
  results.push(...await Promise.all(ALL_SOURCE_REPOS.map(crawlRepo)));
  const unique = new Map<string, DiscoveredSkillDocument>();
  for (const result of results) for (const item of result.docs) {
    const key = item.provenance.repository + ":" + item.provenance.sourcePath;
    if (!unique.has(key)) unique.set(key, item);
  }
  const deduplicated = [...unique.values()];
  const globalCapWarning = deduplicated.length > MAX_REMOTE_TOTAL
    ? ["Remote skill crawl indexed " + MAX_REMOTE_TOTAL + " of " + deduplicated.length + " documents (global safety cap)."]
    : [];
  return {
    docs: deduplicated.slice(0, MAX_REMOTE_TOTAL),
    errors: [...results.flatMap((result) => result.error ? [result.error] : []), ...globalCapWarning],
    scanned: results.filter((result) => result.scanned).length,
  };
}

export async function getDiscoveredSkillDocuments(options: { force?: boolean; includeRemote?: boolean } = {}): Promise<SkillCrawlResult> {
  if (inflight && !options.force) return inflight;
  const now = Date.now();
  const localFresh = Boolean(localCache && now - localCache.at < LOCAL_TTL);
  const remoteEnabled = options.includeRemote ?? process.env.CONNECT_UNIVERSAL_REMOTE_CRAWL !== "false";
  const remoteFresh = !remoteEnabled || Boolean(remoteCache && now - remoteCache.at < REMOTE_TTL);
  if (!options.force && localFresh && remoteFresh) return {
    documents: mergeDocuments(localCache?.docs || [], remoteCache?.docs || [], persistedSkillCache),
    status: {
      refreshedAt: new Date(Math.max(localCache?.at || 0, remoteCache?.at || 0)).toISOString(),
      localDocuments: localCache?.docs.length || 0, remoteDocuments: remoteCache?.docs.length || 0,
      sourceRepositories: ALL_SOURCE_REPOS.length, scannedRepositories: remoteCache?.scanned || 0,
      errors: [...(localCache?.errors || []), ...(remoteCache?.errors || [])], cacheHit: true,
      persistedDocuments: persistedDocumentCount, persistentStorageAvailable,
    },
  };
  inflight = (async () => {
    const localPromise = !localFresh || options.force ? crawlLocal() : Promise.resolve({ docs: localCache?.docs || [], errors: localCache?.errors || [] });
    const remotePromise = remoteEnabled && (!remoteFresh || options.force) ? crawlRemote() : Promise.resolve({ docs: remoteCache?.docs || [], errors: remoteCache?.errors || [], scanned: remoteCache?.scanned || 0 });
    const persistedPromise = loadPersistedSkillIndex();
    const [local, remote, persisted] = await Promise.all([localPromise, remotePromise, persistedPromise]);
    if (!localFresh || options.force) localCache = { at: Date.now(), docs: local.docs, errors: local.errors };
    if (remoteEnabled && (!remoteFresh || options.force)) {
      const hasWarnings = remote.errors.length > 0;
      const cacheAt = hasWarnings
        ? Date.now() - REMOTE_TTL + REMOTE_ERROR_RETRY_MS
        : Date.now();
      const remoteDocuments = hasWarnings && remoteCache
        ? mergeDocuments(remoteCache.docs, remote.docs)
        : remote.docs;
      remoteCache = {
        at: cacheAt,
        docs: remoteDocuments,
        errors: remote.errors,
        scanned: remote.scanned,
      };
    }
    const freshDocuments = mergeDocuments(localCache?.docs || [], remoteCache?.docs || []);
    await persistSkillIndex(freshDocuments);
    const documents = mergeDocuments(persisted, persistedSkillCache, freshDocuments);
    return {
      documents,
      status: {
        refreshedAt: new Date().toISOString(),
        localDocuments: documents.filter((document) => document.provenance.sourceType === "local").length,
        remoteDocuments: documents.filter((document) => document.provenance.sourceType === "github").length,
        sourceRepositories: ALL_SOURCE_REPOS.length,
        scannedRepositories: remote.scanned,
        errors: [...(localCache?.errors || []), ...(remoteCache?.errors || [])],
        cacheHit: false,
        persistedDocuments: persistedDocumentCount,
        persistentStorageAvailable,
      },
    };
  })();
  try { return await inflight; } finally { inflight = null; }
}

export function getSkillCrawlerStatus() {
  return {
    refreshedAt: localCache || remoteCache ? new Date(Math.max(localCache?.at || 0, remoteCache?.at || 0)).toISOString() : null,
    localDocuments: localCache?.docs.length || 0, remoteDocuments: remoteCache?.docs.length || 0,
    sourceRepositories: ALL_SOURCE_REPOS.length, scannedRepositories: remoteCache?.scanned || 0,
    errors: [...(localCache?.errors || []), ...(remoteCache?.errors || [])],
    cached: Boolean(localCache || remoteCache),
    persistedDocuments: persistedDocumentCount,
    persistentStorageAvailable,
  };
}
