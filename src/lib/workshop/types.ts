/**
 * Canonical workshop domain contracts.
 *
 * All specialist engines exchange these application-owned records.
 * Keep engine-specific DTOs inside their adapter; never leak their schema
 * into project, order, or inventory records.
 */

export type LengthUnit = "mm";
export type AreaUnit = "mm2";
export type CurrencyCode = "EUR" | "SEK" | "DKK" | "USD";
export type GrainDirection = "none" | "length" | "width";
export type EdgeSide = "top" | "right" | "bottom" | "left";
export type EdgeBandType = "none" | "iron-on" | "glue-on" | "solid-wood" | "t-mold" | "post-form";
export type WorkshopJobStatus =
  | "draft"
  | "quoted"
  | "approved"
  | "planned"
  | "in_production"
  | "quality_check"
  | "completed"
  | "cancelled";

export interface Dimensions2D {
  widthMm: number;
  heightMm: number;
}

export interface MaterialReference {
  id: string;
  sku?: string;
  name: string;
  category: "board" | "solid-wood" | "veneer" | "laminate" | "hardware" | "other";
  thicknessMm?: number;
  sheet?: Dimensions2D;
  grain: GrainDirection;
  colorHex?: string;
  supplierId?: string;
  unitCost?: number;
  currency: CurrencyCode;
  source: "manual" | "imported" | "supplier-api";
  sourceVersion?: string;
}

export interface PartEdgeSpec {
  type: EdgeBandType;
  materialId?: string;
  thicknessMm?: number;
  overhangMm?: number;
}

export interface WorkshopPart {
  id: string;
  projectId: string;
  moduleId?: string;
  name: string;
  quantity: number;
  widthMm: number;
  heightMm: number;
  thicknessMm: number;
  materialId: string;
  grain: GrainDirection;
  edges: Record<EdgeSide, PartEdgeSpec>;
  machining?: {
    operations: Array<"drill" | "pocket" | "profile" | "groove" | "hinge-bore">;
    notes?: string;
  };
  source: "configurator" | "manual" | "import";
}

export interface WorkshopProject {
  id: string;
  organizationId: string;
  customerId?: string;
  orderId?: string;
  name: string;
  status: WorkshopJobStatus;
  currency: CurrencyCode;
  materialIds: string[];
  partIds: string[];
  createdAt: string;
  updatedAt: string;
}

export interface NestingPlacement {
  partId: string;
  sheetIndex: number;
  xMm: number;
  yMm: number;
  widthMm: number;
  heightMm: number;
  rotated: boolean;
}

export interface NestingSheet {
  index: number;
  materialId: string;
  widthMm: number;
  heightMm: number;
  placements: NestingPlacement[];
  wasteAreaMm2: number;
  usedAreaMm2: number;
}

export interface NestingResult {
  algorithm: string;
  sheets: NestingSheet[];
  unplacedPartIds: string[];
  totalWasteAreaMm2: number;
  utilizationRatio: number;
  generatedAt: string;
  warnings: string[];
}

export interface CncOperation {
  id: string;
  partId: string;
  kind: "drill" | "pocket" | "profile" | "groove" | "hinge-bore";
  toolId?: string;
  xMm?: number;
  yMm?: number;
  depthMm?: number;
  feedRateMmMin?: number;
}

export interface CncJob {
  id: string;
  projectId: string;
  nestingResultId: string;
  machineProfileId: string;
  postProcessorId: string;
  status: "draft" | "validated" | "exported" | "blocked";
  operations: CncOperation[];
  outputFormat: "grbl" | "dxf" | "svg" | "generic";
  validationMessages: string[];
}

export interface EngineCapability {
  id: string;
  name: string;
  version: string;
  license: "MIT";
  status: "planned" | "adapter-ready" | "integrated" | "validated";
  capabilities: string[];
  upstream?: string;
  integrationMode: "native-adapter" | "worker" | "service";
}

export interface EngineExecutionContext {
  projectId: string;
  actorId: string;
  organizationId: string;
  correlationId: string;
}

export interface EngineResult<T> {
  ok: boolean;
  data?: T;
  errors: string[];
  warnings: string[];
  engineId: string;
  engineVersion: string;
  elapsedMs?: number;
}
