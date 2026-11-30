import { describe, expect, test } from "bun:test";
import {
  auditModuleComposition,
  discoverCapabilities,
} from "../src/engine/universal";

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
