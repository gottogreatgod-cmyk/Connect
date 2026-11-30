import { describe, expect, test } from "bun:test";
import {
  auditModuleComposition,
  discoverCapabilities,
  CAPABILITY_SCORE_WEIGHTS,
} from "../src/engine/universal";
import { parseSkillMarkdown } from "../src/engine/universal/skill-crawler";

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
    const result = discoverCapabilities("Migrate an application to Django with Python and FastAPI", {
      taskHint: "repository",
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
