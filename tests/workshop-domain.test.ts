import { describe, expect, test } from "bun:test";
import { getWorkshopCapability, WORKSHOP_ENGINE_CATALOG } from "../src/lib/workshop/engines";
import { validateMaterial, validatePart } from "../src/lib/workshop/validation";
import type { MaterialReference, WorkshopPart } from "../src/lib/workshop/types";

const material: MaterialReference = {
  id: "mat-mdf-18",
  sku: "MDF-18",
  name: "MDF 18 mm",
  category: "board",
  thicknessMm: 18,
  sheet: { widthMm: 2800, heightMm: 2070 },
  grain: "none",
  currency: "EUR",
  source: "manual",
};

const part: WorkshopPart = {
  id: "part-side-left",
  projectId: "project-kitchen-001",
  name: "Left side panel",
  quantity: 1,
  widthMm: 720,
  heightMm: 560,
  thicknessMm: 18,
  materialId: material.id,
  grain: "none",
  edges: {
    top: { type: "iron-on", materialId: "edge-1" },
    right: { type: "iron-on", materialId: "edge-1" },
    bottom: { type: "none" },
    left: { type: "none" },
  },
  source: "configurator",
};

describe("Workshop domain foundation", () => {
  test("catalogues all requested MIT candidates without claiming unimplemented execution", () => {
    expect(WORKSHOP_ENGINE_CATALOG).toHaveLength(8);
    expect(WORKSHOP_ENGINE_CATALOG.every((engine) => engine.license === "MIT")).toBe(true);
    expect(getWorkshopCapability("three")?.status).toBe("integrated");
    expect(getWorkshopCapability("better-auth")?.status).toBe("planned");
  });

  test("accepts valid project parts and per-edge banding", () => {
    expect(validatePart(part)).toEqual([]);
  });

  test("rejects unsafe dimensions and missing references", () => {
    expect(validatePart({ ...part, widthMm: 0, quantity: 0, materialId: "" })).toContain("widthMm must be a positive finite number.");
  });

  test("validates sheet stock and non-negative price", () => {
    expect(validateMaterial(material)).toEqual([]);
    expect(validateMaterial({ ...material, unitCost: -1 })).toContain("Material unit cost cannot be negative.");
    expect(validateMaterial({ ...material, sheet: { widthMm: 0, heightMm: 1000 } })).toContain("Sheet dimensions must be positive finite numbers.");
  });
});
