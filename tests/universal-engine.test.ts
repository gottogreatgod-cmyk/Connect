import { describe, expect, test } from "bun:test";
import {
  auditModuleComposition,
  discoverCapabilities,
  CAPABILITY_SCORE_WEIGHTS,
} from "../src/engine/universal";
import { parseSkillMarkdown } from "../src/engine/universal/skill-crawler";
import { extractSourceCodeSymbols } from "../src/engine/universal/source-extractor";
import { mapRepositorySymbolsToCapabilities } from "../src/engine/universal/compatibility";
import { validateCapabilityValue, registerTrustedAdapter } from "../src/engine/universal/adapter-registry";

describe("Connect Universal Engine discovery", () => {
  test("scans the full catalogue for every task", () => {
    const result = discoverCapabilities("Create a new website for a local bakery", {
      taskHint: "website-build",
    });

    expect(result.candidatesScanned).toBeGreaterThan(350);
    expect(result.candidatesScanned).toBe(result.catalogueCount);
    expect(result.taskType).toBe("website-build");
    expect(result.selectedCount).toBeGreaterThan(0);
  });

  test("exposes a weighted score breakdown instead of an opaque keyword rank", () => {
    const result = discoverCapabilities("Audit SEO, accessibility and performance for an existing website", {
      taskHint: "website-audit",
    });
    const candidate = result.selected.find((item) => item.id === "website.seo-audit");

    expect(candidate?.score).toBeGreaterThan(0);
    expect(candidate?.scoreBreakdown?.relevance).toBeGreaterThan(0);
    expect(candidate?.scoreBreakdown?.intentFit).toBe(1);
    expect(candidate?.scoreBreakdown?.schemaFit).toBe(0.5);
    expect(candidate?.scoreBreakdown?.reliability).toBe(0.5);
    expect(candidate?.scoreBreakdown?.efficiency).toBe(0.5);
    expect(Object.values(CAPABILITY_SCORE_WEIGHTS).reduce((sum, weight) => sum + weight, 0)).toBeCloseTo(1);
  });

  test("keeps a stable skill identity while versioning content by checksum", () => {
    const source = {
      sourceId: "test-source",
      sourceType: "github" as const,
      repository: "example/skills",
      sourcePath: "skills/seo-audit/SKILL.md",
      branch: "main",
      revision: "same-revision",
      license: "MIT",
    };
    const first = parseSkillMarkdown(`# SEO audit

Inspect metadata, title tags and internal link quality for each approved page.
- Find missing metadata and duplicate titles.
- Provide evidence-backed recommendations.
`, source);
    const second = parseSkillMarkdown(`# SEO audit

Inspect metadata, title tags, internal links and canonicalization for each approved page.
- Find missing metadata and duplicate titles.
- Provide evidence-backed recommendations.
`, source);

    expect(first?.id).toBe(second?.id);
    expect(first?.version).not.toBe(second?.version);
    expect(first?.provenance.checksum).not.toBe(second?.provenance.checksum);
  });

  test("normalizes imported skill markdown with provenance and no execution authority", () => {
    const parsed = parseSkillMarkdown(`---
name: "SEO audit workflow"
description: "Inspect website metadata, search intent and internal links."
tags: [seo, audit, website]
allowed-tools: [search, page-reader]
---
# SEO audit workflow

Inspect a site using the approved URL scope. Gather page titles and metadata.
- Detect duplicate titles and missing descriptions.
- Review internal links and canonical declarations.
- Produce evidence-backed findings and suggested remediations.
`, {
      sourceId: "test-source",
      sourceType: "github",
      repository: "example/skills",
      sourcePath: "skills/seo-audit/SKILL.md",
      branch: "main",
      revision: "deadbeef",
      license: "MIT",
    });

    expect(parsed?.name).toBe("SEO audit workflow");
    expect(parsed?.taskIntents).toContain("website-audit");
    expect(parsed?.functions.length).toBeGreaterThan(0);
    expect(parsed?.provenance.checksum).toHaveLength(64);
    expect(parsed?.version).toBe(parsed?.provenance.checksum.slice(0, 12));
    expect(parsed?.provenance.revision).toBe("deadbeef");
    expect(parsed?.recommendedIntegration).toBe("adapter-candidate");
    expect(parsed?.integrationMode).toBe("prompt-guidance");
    expect(parsed?.executionStatus).toBe("not-executable");
  });

  test("includes cross-layer website quality domains in the selected candidates", () => {
    const result = discoverCapabilities("Build a website", {
      taskHint: "website-build",
    });
    const ids = new Set(result.selected.map((candidate) => candidate.id));

    expect(ids.has("website.seo-audit")).toBe(true);
    expect(ids.has("website.security-audit")).toBe(true);
    expect(ids.has("website.accessibility-audit")).toBe(true);
    expect(ids.has("website.performance-audit")).toBe(true);
    expect(ids.has("website.test")).toBe(true);
    expect(ids.has("website.improve")).toBe(true);
  });

  test("marks framework targets as advisory until an executable adapter exists", () => {
    const result = discoverCapabilities("FastAPI", {
      taskHint: "general",
      limit: 40,
    });
    const target = result.selected.find((candidate) => candidate.id === "framework:python-fastapi");

    expect(target?.availability).toBe("advisory");
    expect(target?.reason).toContain("adapter");
  });
});

describe("Website composition quality gates", () => {
  test("flags unknown module variants instead of treating them as valid", () => {
    const report = auditModuleComposition([
      { moduleId: "not-a-real-module", variantId: "a", props: {} },
    ]);

    expect(report.checks.find((check) => check.id === "catalogue-integrity")?.status).toBe("fail");
    expect(report.findings.some((finding) => finding.id === "unknown-module")).toBe(true);
  });

  test("flags script-like content and marks remediation as requiring approval", () => {
    const report = auditModuleComposition([
      { moduleId: "site-header", variantId: "a", props: { href: "javascript:alert(1)" } },
    ]);

    expect(report.findings.some((finding) => finding.id === "unsafe-content")).toBe(true);
    expect(report.recommendations.some((recommendation) => recommendation.approvalRequired)).toBe(true);
  });

  test("states that final rendered-page checks have not been performed", () => {
    const report = auditModuleComposition([]);
    expect(report.scope).toBe("module-composition");
    expect(report.limitations.some((limitation) => limitation.includes("final rendered HTML"))).toBe(true);
    expect(report.checks.find((check) => check.id === "seo-metadata")?.status).toBe("not_run");
  });
});


describe("Repository extraction, compatibility and adapter contracts", () => {
  const source = {
    sourceId: "test-source",
    sourceType: "github" as const,
    repository: "example/toolkit",
    sourcePath: "src/normalizer.ts",
    branch: "main",
    revision: "deadbeef",
    license: "MIT",
    checksum: "a".repeat(64),
    importedAt: "2026-11-30T00:00:00.000Z",
  };

  test("extracts TypeScript functions, classes, parameters and declared return types without execution", () => {
    const code = "/** Normalize a project name. */\n" +
      "export function normalizeProjectName(name: string, strict: boolean = true): string {\n" +
      "  return strict ? name.trim().toLowerCase() : name;\n}\n" +
      "export class RepositoryScanner {\n" +
      "  scan(root: string): Promise<string[]> { return Promise.resolve([root]); }\n" +
      "}\n";
    const symbols = extractSourceCodeSymbols(code, "src/normalizer.ts", source);
    const fn = symbols.find((symbol) => symbol.name === "normalizeProjectName");
    const cls = symbols.find((symbol) => symbol.name === "RepositoryScanner");
    const method = symbols.find((symbol) => symbol.name === "scan");

    expect(fn?.symbolType).toBe("function");
    expect(fn?.exported).toBe(true);
    expect(fn?.inputs.map((input) => input.name)).toEqual(["name", "strict"]);
    expect(fn?.inputs[0]?.type).toBe("string");
    expect(fn?.outputType).toBe("string");
    expect(fn?.description).toContain("Normalize a project name");
    expect(cls?.symbolType).toBe("class");
    expect(method?.symbolType).toBe("method");
    expect(method?.outputType).toBe("Promise<string[]>");
    expect(fn?.executionStatus).toBe("not-executable");
  });

  test("extracts Python function signatures and class declarations statically", () => {
    const code = "class VectorStore:\n" +
      "    def clear(self) -> None:\n" +
      "        pass\n\n" +
      "def search_vectors(query: str, limit: int = 10) -> list[str]:\n" +
      "    return []\n";
    const symbols = extractSourceCodeSymbols(code, "src/search.py", source);
    const fn = symbols.find((symbol) => symbol.name === "search_vectors");
    expect(symbols.some((symbol) => symbol.name === "VectorStore" && symbol.symbolType === "class")).toBe(true);
    expect(fn?.language).toBe("python");
    expect(fn?.inputs.map((input) => input.name)).toEqual(["query", "limit"]);
    expect(fn?.outputType).toBe("list[str]");
    expect(fn?.executionStatus).toBe("not-executable");
    expect(symbols.some((symbol) => symbol.name === "clear" && symbol.symbolType === "method")).toBe(true);
  });

  test("reuses a matching existing Connect capability before proposing a new adapter", () => {
    const codeSymbol = extractSourceCodeSymbols(
      "export function search(query: string): string { return query; }",
      "src/search.ts",
      source,
    )[0];
    const matches = mapRepositorySymbolsToCapabilities([codeSymbol], [{
      id: "skill:ai.search",
      name: "search",
      description: "Search the web and return relevant sources.",
      integrationMode: "execute",
      availability: "available",
    }]);
    expect(matches[0]?.decision).toBe("reuse-existing-capability");
    expect(matches[0]?.matchedCapabilityId).toBe("skill:ai.search");
    expect(matches[0]?.executable).toBe(false);
  });

  test("validates a typed adapter input contract and rejects missing required inputs", () => {
    const schema = {
      type: "object" as const,
      properties: { query: { type: "string" as const, minLength: 1 } },
      required: ["query"],
      additionalProperties: false,
    };
    expect(validateCapabilityValue({ query: "find a matching tool" }, schema)).toHaveLength(0);
    expect(validateCapabilityValue({}, schema).some((issue) => issue.path === "$.query")).toBe(true);
    expect(validateCapabilityValue({ query: "ok", unexpected: true }, schema).some((issue) => issue.path === "$.unexpected")).toBe(true);
  });

  test("holds remote symbols with unknown licences for manual review", () => {
    const symbol = extractSourceCodeSymbols(
      "export function normalize(input: string): string { return input; }",
      "src/normalize.ts",
      { ...source, license: "NOASSERTION" },
    )[0];
    const [match] = mapRepositorySymbolsToCapabilities([symbol], []);
    expect(match?.decision).toBe("manual-review");
    expect(match?.executable).toBe(false);
  });

  test("refuses a costed adapter contract without explicit approval", () => {
    expect(() => registerTrustedAdapter({
      trust: "reviewed",
      contract: {
        id: "test.costed-adapter",
        name: "Costed test adapter",
        version: "1.0.0",
        description: "Test-only contract used to assert the approval invariant.",
        inputSchema: { type: "object" },
        outputSchema: { type: "object" },
        taskIntents: ["research"],
        capabilityIds: [],
        aliases: [],
        dependencies: [],
        permissions: ["network:search"],
        risk: "external-cost",
        requiresApproval: false,
        idempotent: true,
        retryable: false,
        timeoutMs: 1000,
      },
      handler: () => ({ ok: true }),
    })).toThrow("Every non-read-only adapter must require explicit approval.");
  });

});
