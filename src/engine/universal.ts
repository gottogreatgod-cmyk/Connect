/**
 * Connect Universal Engine — catalogue-wide capability discovery and
 * composition-level website quality gates.
 *
 * Discovery is deliberately broad and read-only. It scans every registered
 * skill, template and website module for each task, then ranks a bounded set
 * for the planner. It never blindly executes all discovered capabilities.
 */
import { ALL_SKILLS } from "@/engine/motion-skills";
import { TEMPLATES } from "@/engine/registry";
import { MODULE_CATALOG } from "@/data/module-catalog";
import { PLAYBOOK_CATALOG } from "@/data/playbook-catalog";
import { ALL_SOURCE_REPOS } from "@/engine/sources";

export type UniversalTaskHint = "website-build" | "website-audit" | "repository" | "general";
export type CapabilityAvailability = "available" | "advisory";

export interface CapabilityCandidate {
  id: string;
  uri: string;
  kind: "engine" | "skill" | "template" | "website-module" | "playbook-module" | "framework-target" | "source-repository";
  name: string;
  description: string;
  tags: string[];
  source: string;
  availability: CapabilityAvailability;
  reason?: string;
  score?: number;
}

export interface CapabilityDiscovery {
  version: "1.0";
  query: string;
  taskType: UniversalTaskHint;
  catalogueCount: number;
  candidatesScanned: number;
  selectedCount: number;
  selected: CapabilityCandidate[];
  discoveredDomains: string[];
  note: string;
}

export interface DiscoveryOptions {
  taskHint?: UniversalTaskHint;
  context?: Record<string, string | undefined>;
  limit?: number;
}


interface FrameworkTarget {
  id: string;
  name: string;
  domain: string;
  description: string;
  tags: string[];
}

/**
 * Framework targets informed by the uploaded workspace's framework registry
 * concept. These are discovery profiles, not claims that a runtime adapter
 * is installed. They remain advisory until a concrete adapter is registered.
 */
const FRAMEWORK_TARGETS: FrameworkTarget[] = [
  { id: "nextjs", name: "Next.js / React", domain: "web", description: "React full-stack framework used by the current Connect application; app routing, server components, route handlers and production build conventions.", tags: ["next", "nextjs", "react", "typescript", "app-router", "website"] },
  { id: "astro", name: "Astro", domain: "web", description: "Content-oriented web framework with component islands and static-first rendering.", tags: ["astro", "static", "content", "islands", "website"] },
  { id: "vue-nuxt", name: "Vue / Nuxt", domain: "web", description: "Vue application framework, routing, server rendering and composable ecosystem.", tags: ["vue", "nuxt", "javascript", "typescript", "website"] },
  { id: "svelte-kit", name: "Svelte / SvelteKit", domain: "web", description: "Svelte component framework with file-based routing and server endpoints.", tags: ["svelte", "sveltekit", "website"] },
  { id: "angular", name: "Angular", domain: "web", description: "TypeScript application framework with dependency injection, routing and forms.", tags: ["angular", "typescript", "frontend", "website"] },
  { id: "node", name: "Node.js", domain: "runtime", description: "JavaScript server runtime and package ecosystem.", tags: ["node", "nodejs", "javascript", "runtime", "backend"] },
  { id: "bun", name: "Bun", domain: "runtime", description: "JavaScript/TypeScript runtime, package manager and toolchain.", tags: ["bun", "typescript", "javascript", "runtime"] },
  { id: "express-nest", name: "Express / NestJS / Fastify", domain: "backend", description: "Node.js HTTP and API frameworks with routing, middleware and service composition.", tags: ["express", "nestjs", "nest", "fastify", "node", "api", "backend"] },
  { id: "python-fastapi", name: "Python / FastAPI / Django", domain: "backend", description: "Python application and API frameworks, validation and async service patterns.", tags: ["python", "fastapi", "django", "flask", "backend", "api"] },
  { id: "php-laravel", name: "PHP / Laravel / Symfony", domain: "backend", description: "PHP application frameworks, routing, ORM, queues and server-rendered applications.", tags: ["php", "laravel", "symfony", "backend"] },
  { id: "go-rust", name: "Go / Rust", domain: "runtime", description: "Compiled backend and systems-language targets for services, workers and performance-sensitive components.", tags: ["go", "golang", "rust", "systems", "backend"] },
  { id: "relational-data", name: "PostgreSQL / MySQL / SQLite", domain: "data", description: "Relational database targets, schema design, queries, migrations and access patterns.", tags: ["postgres", "postgresql", "mysql", "sqlite", "sql", "database", "data"] },
  { id: "document-data", name: "MongoDB", domain: "data", description: "Document database target for schema-flexible persistence and aggregation workflows.", tags: ["mongodb", "mongo", "document", "database", "data"] },
  { id: "api-protocols", name: "REST / OpenAPI / GraphQL", domain: "protocol", description: "API contract, schema, transport, compatibility and client-generation targets.", tags: ["rest", "openapi", "swagger", "graphql", "api", "protocol"] },
  { id: "mcp", name: "Model Context Protocol", domain: "protocol", description: "Tool, resource and prompt interoperability protocol for AI clients and external servers.", tags: ["mcp", "model-context-protocol", "tools", "agents", "protocol"] },
];

const ENGINE_CAPABILITIES: CapabilityCandidate[] = [
  { id: "engine.task-intake", uri: "connect://engine/task-intake", kind: "engine", name: "Task intake and acceptance criteria", description: "Normalize a request, identify its target, constraints, context, assumptions and measurable acceptance criteria.", tags: ["task", "request", "intent", "requirements", "planning"], source: "Connect Universal Engine", availability: "available" },
  { id: "engine.policy", uri: "connect://engine/policy", kind: "engine", name: "Policy and permission checks", description: "Classify risk, permissions, side effects, approvals and safe execution boundaries before an action.", tags: ["security", "permissions", "approval", "risk", "policy", "safe"], source: "Connect Universal Engine", availability: "available" },
  { id: "engine.verification", uri: "connect://engine/verification", kind: "engine", name: "Evidence-based verification", description: "Validate outputs with deterministic checks and report what was tested, blocked or not run.", tags: ["test", "verify", "validation", "quality", "evidence"], source: "Connect Universal Engine", availability: "available" },
  { id: "engine.improvement", uri: "connect://engine/improvement", kind: "engine", name: "Improvement planning", description: "Turn observed findings into prioritized improvements with impact, effort, dependencies and approval requirements.", tags: ["improve", "optimization", "roadmap", "recommendation", "iteration"], source: "Connect Universal Engine", availability: "available" },
  { id: "website.strategy", uri: "connect://website/strategy", kind: "engine", name: "Website strategy and information architecture", description: "Map business goals, audiences, user journeys, conversion paths, page types, competitors and content clusters.", tags: ["website", "site", "strategy", "audience", "journey", "conversion", "sitemap", "architecture"], source: "Connect Universal Engine", availability: "advisory" },
  { id: "website.design", uri: "connect://website/design", kind: "engine", name: "Website design system and UX", description: "Select compatible templates, modules, visual systems, responsive layouts, interaction and accessibility patterns.", tags: ["website", "site", "design", "ui", "ux", "responsive", "brand", "motion"], source: "Connect Universal Engine", availability: "available" },
  { id: "website.build", uri: "connect://website/build", kind: "engine", name: "Website composition and build", description: "Compose a website from the existing template and module catalogues, preserving project conventions and reusable components.", tags: ["website", "site", "build", "create", "generate", "frontend", "modules", "template"], source: "Connect Universal Engine", availability: "available" },
  { id: "website.seo-audit", uri: "connect://website/seo-audit", kind: "engine", name: "SEO and discoverability audit", description: "Review titles, descriptions, heading structure, crawlability, canonical and robots directives, internal links, content intent and structured data readiness.", tags: ["website", "site", "seo", "search", "google", "metadata", "indexing", "crawl", "content"], source: "Connect Universal Engine", availability: "advisory" },
  { id: "website.security-audit", uri: "connect://website/security-audit", kind: "engine", name: "Website security review", description: "Review untrusted content, unsafe URL patterns, injection risks, dependencies, secrets, authentication, authorization, headers and deployment configuration.", tags: ["website", "site", "security", "vulnerability", "xss", "csrf", "ssrf", "injection", "secrets", "headers"], source: "Connect Universal Engine", availability: "advisory" },
  { id: "website.accessibility-audit", uri: "connect://website/accessibility-audit", kind: "engine", name: "Accessibility and inclusive UX review", description: "Review semantic structure, keyboard flows, labels, image alternatives, contrast and reduced-motion behavior.", tags: ["website", "site", "accessibility", "a11y", "wcag", "keyboard", "alt", "contrast"], source: "Connect Universal Engine", availability: "advisory" },
  { id: "website.performance-audit", uri: "connect://website/performance-audit", kind: "engine", name: "Website performance review", description: "Review asset weight, image strategy, scripts, caching, responsiveness and Core Web Vitals-oriented risks.", tags: ["website", "site", "performance", "speed", "lighthouse", "core", "vitals", "images", "bundle"], source: "Connect Universal Engine", availability: "advisory" },
  { id: "website.test", uri: "connect://website/test", kind: "engine", name: "Website quality and regression testing", description: "Plan unit, integration, browser, responsive and critical-journey checks against the generated site.", tags: ["website", "site", "test", "testing", "qa", "regression", "browser", "smoke"], source: "Connect Universal Engine", availability: "advisory" },
  { id: "website.improve", uri: "connect://website/improve", kind: "engine", name: "Website improvement and alternative-version planning", description: "Recommend better page structures, stronger content and SEO coverage, improved conversion paths and technical remediations based on findings.", tags: ["website", "site", "improve", "seo", "conversion", "content", "version", "roadmap", "optimization"], source: "Connect Universal Engine", availability: "advisory" },
  { id: "repository.inspect", uri: "connect://repository/inspect", kind: "engine", name: "Repository and project inspection", description: "Inspect an authorized project structure, detect languages and frameworks, map dependencies and identify reusable components.", tags: ["repository", "repo", "github", "filesystem", "code", "project", "framework", "dependency"], source: "Connect Universal Engine", availability: "advisory" },
];

function tokenize(value: string): string[] {
  return value.toLowerCase().replace(/[^a-z0-9+#.-]+/g, " ").split(/\s+/).filter((token) => token.length > 1);
}

function catalogue(): CapabilityCandidate[] {
  const sourceItems: CapabilityCandidate[] = ALL_SOURCE_REPOS.map((repo) => ({
    id: "source:" + repo.id,
    uri: "connect://source/" + repo.id,
    kind: "source-repository",
    name: repo.name,
    description: [repo.tagline, repo.whatItIs, repo.howWeUseIt, ...repo.counts.map((rule) => rule.label + ": " + rule.match)].join(" "),
    tags: [repo.repo, repo.id, ...repo.counts.map((rule) => rule.id), ...repo.counts.map((rule) => rule.match)],
    source: repo.url,
    availability: "advisory",
    reason: "Source repository and provenance reference; not an executable runtime adapter.",
  }));
  const frameworkItems: CapabilityCandidate[] = FRAMEWORK_TARGETS.map((framework) => ({
    id: "framework:" + framework.id,
    uri: "connect://framework/" + framework.id,
    kind: "framework-target",
    name: framework.name,
    description: framework.description,
    tags: [framework.domain, ...framework.tags],
    source: "Connect framework target profiles (from workspace framework-registry concept)",
    availability: "advisory",
    reason: "Framework target metadata only; a compatible executable adapter must be registered before this can run tools.",
  }));
  const skillItems: CapabilityCandidate[] = ALL_SKILLS.map((skill) => ({
    id: "skill:" + skill.id,
    uri: "connect://skill/" + skill.id,
    kind: "skill",
    name: skill.name,
    description: skill.blurb,
    tags: [skill.kind, skill.category, skill.runtime, skill.id],
    source: skill.source.label + (skill.source.url ? " · " + skill.source.url : ""),
    availability: skill.endpoint || (skill.recipes && skill.recipes.length > 0) ? "available" : "advisory",
  }));
  const templateItems: CapabilityCandidate[] = TEMPLATES.map((template) => ({
    id: "template:" + template.slug,
    uri: "connect://template/" + template.slug,
    kind: "template",
    name: template.name,
    description: [template.kind, template.positioning, template.conversion, template.industry, template.city].join(" · "),
    tags: [template.industry, template.tier, template.family, template.kind, ...template.modules],
    source: "Connect template registry",
    availability: "available",
  }));
  const moduleItems: CapabilityCandidate[] = MODULE_CATALOG.map((module) => ({
    id: "module:" + module.id,
    uri: "connect://module/" + module.id,
    kind: "website-module",
    name: module.name,
    description: [module.purpose, module.rule || ""].filter(Boolean).join(" "),
    tags: [module.section, module.tier, module.id, ...module.variants.map((variant) => variant.label)],
    source: "Connect website module catalogue",
    availability: "available",
  }));
  const playbookItems: CapabilityCandidate[] = PLAYBOOK_CATALOG.map((entry) => ({
    id: "playbook:" + entry.id,
    uri: "connect://playbook/" + entry.id,
    kind: "playbook-module",
    name: entry.name,
    description: [entry.features, entry.purpose, entry.rule || "", entry.accessibility || ""].filter(Boolean).join(" "),
    tags: [entry.sectionId, entry.tier, entry.id, entry.name],
    source: "Connect 344-entry module playbook",
    availability: "advisory",
    reason: "Design and implementation guidance; it is not an executable module by itself.",
  }));
  return [...ENGINE_CAPABILITIES, ...frameworkItems, ...sourceItems, ...skillItems, ...templateItems, ...moduleItems, ...playbookItems];
}

function taskTypeFor(query: string, hint?: UniversalTaskHint): UniversalTaskHint {
  if (hint) return hint;
  if (/\b(website|web site|webpage|web app|landing page|site|homepage|redesign|seo|search engine)\b/i.test(query)) {
    return /\b(audit|security|vulnerab|seo audit|review|inspect|improve|optimi[sz])\b/i.test(query) ? "website-audit" : "website-build";
  }
  if (/\b(repository|repo|github|codebase|filesystem|project files)\b/i.test(query)) return "repository";
  return "general";
}

function mandatoryIds(taskType: UniversalTaskHint): string[] {
  const core = ["engine.task-intake", "engine.policy", "engine.verification", "engine.improvement"];
  if (taskType === "website-build" || taskType === "website-audit") {
    return core.concat([
      "website.strategy",
      "website.design",
      "website.build",
      "website.seo-audit",
      "website.security-audit",
      "website.accessibility-audit",
      "website.performance-audit",
      "website.test",
      "website.improve",
    ]);
  }
  if (taskType === "repository") return core.concat(["repository.inspect"]);
  return core;
}

export function discoverCapabilities(query: string, options: DiscoveryOptions = {}): CapabilityDiscovery {
  const normalizedQuery = query.trim().slice(0, 4000);
  const taskType = taskTypeFor(normalizedQuery, options.taskHint);
  const all = catalogue();
  const queryTokens = new Set(tokenize(normalizedQuery + " " + Object.values(options.context || {}).filter(Boolean).join(" ")));
  const mustInclude = new Set(mandatoryIds(taskType));
  const ranked = all.map((candidate) => {
    const haystack = tokenize(candidate.name + " " + candidate.description + " " + candidate.tags.join(" "));
    const unique = new Set(haystack);
    let matches = 0;
    for (const token of queryTokens) if (unique.has(token)) matches += 1;
    let score = matches;
    if (candidate.kind === "skill") score += candidate.tags.some((tag) => queryTokens.has(tag.toLowerCase())) ? 2 : 0;
    if (candidate.kind === "template" && taskType.startsWith("website")) score += 1;
    if (candidate.kind === "website-module" && taskType.startsWith("website")) score += 1;
    if (mustInclude.has(candidate.id)) score = Math.max(score, 20);
    const matchReason = mustInclude.has(candidate.id)
      ? "Included as a required cross-layer capability for this task type."
      : matches > 0
        ? matches + " request/context terms matched its name, description or tags."
        : "Scanned; no strong lexical match.";
    const reason = [matchReason, candidate.reason].filter(Boolean).join(" ");
    return { ...candidate, score, reason };
  }).sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));

  const limit = Math.max(8, Math.min(40, options.limit ?? 24));
  const selected = ranked.filter((candidate) => candidate.score > 0).slice(0, limit);
  const domains = Array.from(new Set(selected.flatMap((candidate) => candidate.tags))).slice(0, 40);
  return {
    version: "1.0",
    query: normalizedQuery,
    taskType,
    catalogueCount: all.length,
    candidatesScanned: all.length,
    selectedCount: selected.length,
    selected,
    discoveredDomains: domains,
    note: "The complete local catalogue was scanned. Results are ranked candidates, not an instruction to execute every skill. Advisory capabilities require a real adapter or an explicitly reported limitation.",
  };
}

export function renderDiscoveryContext(discovery: CapabilityDiscovery): string {
  const lines = [
    "CONNECT UNIVERSAL DISCOVERY",
    "Task type: " + discovery.taskType,
    "Catalogue scan: " + discovery.candidatesScanned + " of " + discovery.catalogueCount + " capabilities.",
    "Select only capabilities relevant to the request and permitted by policy. Do not claim advisory capabilities were executed.",
  ];
  for (const candidate of discovery.selected) {
    lines.push("- " + candidate.id + " [" + candidate.kind + "; " + candidate.availability + "] " + candidate.name + ": " + candidate.description + " Reason: " + candidate.reason);
  }
  return lines.join("\n");
}

export interface CompositionModule {
  moduleId: string;
  variantId: string;
  props: Record<string, unknown>;
}

export interface QualityCheck {
  id: string;
  label: string;
  status: "pass" | "warning" | "fail" | "not_run";
  evidence: string;
}

export interface QualityFinding {
  id: string;
  severity: "critical" | "high" | "medium" | "low" | "info";
  title: string;
  detail: string;
  affected: string[];
}

export interface ImprovementRecommendation {
  priority: number;
  title: string;
  action: string;
  rationale: string;
  effort: "small" | "medium" | "large";
  approvalRequired: boolean;
}

export interface CompositionQualityReport {
  scope: "module-composition";
  score: number;
  checks: QualityCheck[];
  findings: QualityFinding[];
  recommendations: ImprovementRecommendation[];
  limitations: string[];
}

function collectStrings(value: unknown, output: string[] = []): string[] {
  if (typeof value === "string") output.push(value);
  else if (Array.isArray(value)) value.forEach((item) => collectStrings(item, output));
  else if (value && typeof value === "object") Object.values(value as Record<string, unknown>).forEach((item) => collectStrings(item, output));
  return output;
}

export function auditModuleComposition(composition: CompositionModule[]): CompositionQualityReport {
  const checks: QualityCheck[] = [];
  const findings: QualityFinding[] = [];
  const recommendations: ImprovementRecommendation[] = [];
  const modules = composition.map((instance) => {
    const definition = MODULE_CATALOG.find((item) => item.id === instance.moduleId);
    const variant = definition?.variants.find((item) => item.id === instance.variantId);
    return { instance, definition, variant };
  });

  const addCheck = (id: string, label: string, status: QualityCheck["status"], evidence: string) => checks.push({ id, label, status, evidence });
  const addFinding = (id: string, severity: QualityFinding["severity"], title: string, detail: string, affected: string[] = []) => findings.push({ id, severity, title, detail, affected });

  const unknown = modules.filter((item) => !item.definition || !item.variant);
  addCheck("catalogue-integrity", "Every module and variant exists", unknown.length === 0 ? "pass" : "fail", unknown.length === 0 ? modules.length + " known module variants." : unknown.length + " unknown module or variant entries.");
  if (unknown.length) {
    addFinding("unknown-module", "high", "Unknown module or variant", "The composition contains items not present in the generated server-side module catalogue.", unknown.map((item) => item.instance.moduleId));
    recommendations.push({ priority: 1, title: "Replace unknown modules", action: "Choose only modules and variants from the current Connect module catalogue.", rationale: "Unregistered components can fail during rendering.", effort: "small", approvalRequired: false });
  }

  const sections = new Set(modules.flatMap((item) => item.definition ? [item.definition.section] : []));
  const requiredSections = ["hero", "value", "proof", "conversion"];
  const missingSections = requiredSections.filter((section) => !sections.has(section as "hero" | "value" | "proof" | "conversion"));
  addCheck("journey-coverage", "Hero, value, proof and conversion sections", missingSections.length === 0 ? "pass" : "warning", missingSections.length ? "Missing sections: " + missingSections.join(", ") : "All four buyer-journey section types are represented.");
  if (missingSections.length) {
    addFinding("journey-gaps", "medium", "Incomplete buyer journey", "The composition is missing " + missingSections.join(", ") + " section coverage.", []);
    recommendations.push({ priority: 2, title: "Complete the buyer journey", action: "Add the missing " + missingSections.join(", ") + " module sections.", rationale: "A balanced page should communicate value, establish proof and give visitors a clear next action.", effort: "medium", approvalRequired: false });
  }

  const hasHeader = modules.some((item) => item.definition && /header/i.test(item.definition.id + " " + item.definition.name));
  const hasFooter = modules.some((item) => item.definition && /footer/i.test(item.definition.id + " " + item.definition.name));
  addCheck("site-shell", "Header and footer modules", hasHeader && hasFooter ? "pass" : "warning", "Header: " + (hasHeader ? "present" : "missing") + "; footer: " + (hasFooter ? "present" : "missing") + ".");
  if (!hasHeader || !hasFooter) recommendations.push({ priority: 3, title: "Complete site navigation", action: "Add a persistent site header and footer.", rationale: "Visitors need consistent navigation and clear contact or legal destinations.", effort: "small", approvalRequired: false });

  addCheck("composition-size", "Composition contains 8–12 modules", composition.length >= 8 && composition.length <= 12 ? "pass" : "warning", composition.length + " modules selected.");
  if (composition.length < 8 || composition.length > 12) recommendations.push({ priority: 5, title: "Review page depth", action: "Review section count and remove redundant or add missing sections as appropriate.", rationale: "The current builder brief targets 8–12 modules; this is a heuristic, not a universal design rule.", effort: "medium", approvalRequired: false });

  const strings = composition.flatMap((item) => collectStrings(item.props));
  const placeholderMatches = strings.filter((value) => /lorem ipsum|your text here|insert your|placeholder text|todo:/i.test(value));
  addCheck("placeholder-content", "No obvious placeholder copy", placeholderMatches.length === 0 ? "pass" : "warning", placeholderMatches.length ? placeholderMatches.length + " possible placeholder values detected." : "No common placeholder markers detected.");
  if (placeholderMatches.length) {
    addFinding("placeholder-copy", "medium", "Placeholder copy remains", "Replace generic placeholder text with verified business-specific content.", []);
    recommendations.push({ priority: 4, title: "Replace placeholder content", action: "Rewrite flagged copy using verified business facts and remove TODO markers.", rationale: "Placeholder content weakens trust, usability and search relevance.", effort: "small", approvalRequired: false });
  }

  const unsafePatterns = strings.filter((value) => /javascript\s*:|<script\b|on(error|load|click)\s*=|data\s*:\s*text\/html|eval\s*\(/i.test(value));
  addCheck("unsafe-content-patterns", "No obvious unsafe script or URL patterns in props", unsafePatterns.length === 0 ? "pass" : "fail", unsafePatterns.length ? unsafePatterns.length + " potentially unsafe values found." : "No common unsafe patterns detected in module props.");
  if (unsafePatterns.length) {
    addFinding("unsafe-content", "critical", "Potentially unsafe content in module props", "Review these values before rendering. This pattern scan is not a substitute for application security testing.", []);
    recommendations.push({ priority: 1, title: "Quarantine unsafe values", action: "Remove or safely encode the flagged values, then run static analysis and browser security tests.", rationale: "Untrusted script or URL content can lead to injection vulnerabilities if rendered unsafely.", effort: "medium", approvalRequired: true });
  }

  const imageModules = modules.filter((item) => item.definition && item.variant && item.variant.imageProps.some((key) => Boolean(item.instance.props[key])));
  const missingAlt = imageModules.filter((item) => {
    const props = item.instance.props;
    const hasAlt = Object.entries(props).some(([key, value]) => /(^alt$|alttext|imagealt|alt)$/i.test(key) && typeof value === "string" && value.trim().length > 0);
    return !hasAlt;
  });
  addCheck("image-alt-readiness", "Alternative text supplied for configured imagery", missingAlt.length === 0 ? "pass" : "warning", missingAlt.length ? missingAlt.length + " image-bearing modules have no obvious alt-text prop." : "No missing alt-text props detected in configured image modules.");
  if (missingAlt.length) recommendations.push({ priority: 3, title: "Add meaningful image alternatives", action: "Add concise, contextual alt text to image-bearing modules; use empty alt only for decorative images.", rationale: "Alternative text supports screen-reader users and image understanding.", effort: "small", approvalRequired: false });

  const seoKeys = new Set(["metatitle", "metadescription", "seotitle", "seodescription", "canonicalurl"]);
  const hasSeoMetadata = composition.some((item) => Object.keys(item.props).some((key) => seoKeys.has(key.toLowerCase())));
  addCheck("seo-metadata", "Page-level SEO metadata", hasSeoMetadata ? "pass" : "not_run", hasSeoMetadata ? "Metadata-like props exist; final rendered head still requires inspection." : "Module composition does not expose final HTML head metadata; title, description, canonical, robots and sitemap were not verified.");
  if (!hasSeoMetadata) {
    addFinding("seo-metadata-not-verified", "medium", "SEO metadata not yet verified", "This pipeline output is a module composition, not the final rendered document. Page title, meta description, canonical URL, robots directives and sitemap must be checked after rendering.", []);
    recommendations.push({ priority: 2, title: "Run the rendered-page SEO audit", action: "After rendering, inspect title, description, canonical, robots, sitemap, headings, links, structured data and indexability for every route.", rationale: "A module plan alone cannot prove that search engines can crawl or index the final pages.", effort: "medium", approvalRequired: false });
  }

  const evaluated = checks.filter((check) => check.status !== "not_run");
  const passed = evaluated.filter((check) => check.status === "pass").length;
  const score = evaluated.length ? Math.round((passed / evaluated.length) * 100) : 0;
  recommendations.sort((a, b) => a.priority - b.priority);
  return {
    scope: "module-composition",
    score,
    checks,
    findings,
    recommendations,
    limitations: [
      "This audit evaluates the planned module composition and its props, not the final rendered HTML or browser DOM.",
      "No live URL crawl, third-party dependency scan, authenticated security test, TLS/header probe, browser test, Lighthouse run or Core Web Vitals measurement is claimed.",
      "Dynamic or intrusive security testing requires an explicitly authorized staging target and a separate scoped test run.",
    ],
  };
}
