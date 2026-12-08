import type { MaterialReference, WorkshopPart } from "./types";

export function validatePart(part: WorkshopPart): string[] {
  const errors: string[] = [];
  if (!part.id.trim()) errors.push("Part id is required.");
  if (!part.projectId.trim()) errors.push("Part must belong to a project.");
  if (!part.name.trim()) errors.push("Part name is required.");
  if (!Number.isInteger(part.quantity) || part.quantity < 1) errors.push("Quantity must be a positive integer.");
  for (const [label, value] of Object.entries({
    widthMm: part.widthMm,
    heightMm: part.heightMm,
    thicknessMm: part.thicknessMm,
  })) {
    if (!Number.isFinite(value) || value <= 0) errors.push(`${label} must be a positive finite number.`);
  }
  if (!part.materialId.trim()) errors.push("A material reference is required.");
  return errors;
}

export function validateMaterial(material: MaterialReference): string[] {
  const errors: string[] = [];
  if (!material.id.trim()) errors.push("Material id is required.");
  if (!material.name.trim()) errors.push("Material name is required.");
  if (material.thicknessMm !== undefined && (!Number.isFinite(material.thicknessMm) || material.thicknessMm <= 0)) {
    errors.push("Material thickness must be positive.");
  }
  if (material.sheet && (
    !Number.isFinite(material.sheet.widthMm) || material.sheet.widthMm <= 0 ||
    !Number.isFinite(material.sheet.heightMm) || material.sheet.heightMm <= 0
  )) errors.push("Sheet dimensions must be positive finite numbers.");
  if (material.unitCost !== undefined && (!Number.isFinite(material.unitCost) || material.unitCost < 0)) {
    errors.push("Material unit cost cannot be negative.");
  }
  return errors;
}
