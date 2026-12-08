/**
 * Stable adapters around specialist woodworking engines.
 *
 * Adapters are deliberately declared before upstream code is imported:
 * this lets the core domain be tested independently and prevents different
 * upstream project models from becoming competing sources of truth.
 */

import type {
  EngineCapability,
  EngineExecutionContext,
  EngineResult,
  MaterialReference,
  NestingResult,
  WorkshopPart,
} from "./types";

export interface NestingOptions {
  sheetWidthMm: number;
  sheetHeightMm: number;
  kerfMm: number;
  trimMm: number;
  allowRotation: boolean;
  strategy: "guillotine" | "free" | "best-fit";
}

export interface NestingEngine {
  readonly capability: EngineCapability;
  optimize(
    parts: WorkshopPart[],
    materials: MaterialReference[],
    options: NestingOptions,
    context: EngineExecutionContext,
  ): Promise<EngineResult<NestingResult>>;
}

export interface CncExportRequest {
  projectId: string;
  nesting: NestingResult;
  parts: WorkshopPart[];
  machineProfileId: string;
  postProcessorId: string;
  outputFormat: "grbl" | "dxf" | "svg" | "generic";
}

export interface CncEngine {
  readonly capability: EngineCapability;
  export(
    request: CncExportRequest,
    context: EngineExecutionContext,
  ): Promise<EngineResult<{ fileName: string; mimeType: string; content: string }>>;
}

export interface DrawingEngine {
  readonly capability: EngineCapability;
  renderProject(
    projectId: string,
    parts: WorkshopPart[],
    context: EngineExecutionContext,
  ): Promise<EngineResult<{ format: "dxf" | "svg"; content: string }>>;
}

export interface ModelViewerEngine {
  readonly capability: EngineCapability;
  createScene(
    projectId: string,
    parts: WorkshopPart[],
    context: EngineExecutionContext,
  ): Promise<EngineResult<{ scene: unknown; bounds: { widthMm: number; heightMm: number; depthMm: number } }>>;
}

export const WORKSHOP_ENGINE_CATALOG: EngineCapability[] = [
  {
    id: "woodworkingshop",
    name: "WoodworkingShop",
    version: "upstream-pinned-after-vendor-audit",
    license: "MIT",
    status: "adapter-ready",
    capabilities: ["edge-banding", "manufacturer-catalogs", "nesting", "cnc-export", "cut-list"],
    upstream: "https://github.com/RajwanYair/WoodworkingShop",
    integrationMode: "native-adapter",
  },
  {
    id: "onemanlabs-cam",
    name: "OneManLabs CAM",
    version: "upstream-pinned-after-vendor-audit",
    license: "MIT",
    status: "adapter-ready",
    capabilities: ["dxf-svg-import", "toolpaths", "drilling", "pocketing", "grbl-gcode", "simulation"],
    upstream: "https://github.com/OneManLabs/cam",
    integrationMode: "worker",
  },
  {
    id: "cut-list-optimiser",
    name: "Cut List Optimizer",
    version: "upstream-pinned-after-vendor-audit",
    license: "MIT",
    status: "adapter-ready",
    capabilities: ["sheet-nesting", "edge-constraints"],
    upstream: "https://github.com/bodyjarrocks/cut-list-optimiser",
    integrationMode: "native-adapter",
  },
  {
    id: "ezdxf",
    name: "ezdxf",
    version: "upstream-pinned-after-vendor-audit",
    license: "MIT",
    status: "adapter-ready",
    capabilities: ["dxf-read", "dxf-write", "dxf-validation"],
    upstream: "https://github.com/mozman/ezdxf",
    integrationMode: "service",
  },
  {
    id: "three",
    name: "Three.js",
    version: "0.128.0-existing-prototype-baseline",
    license: "MIT",
    status: "adapter-ready",
    capabilities: ["3d-preview", "scene-graph"],
    upstream: "https://github.com/mrdoob/three.js",
    integrationMode: "native-adapter",
  },
  {
    id: "better-auth",
    name: "Better Auth",
    version: "not-installed",
    license: "MIT",
    status: "planned",
    capabilities: ["authentication", "sessions", "organization-membership"],
    upstream: "https://github.com/better-auth/better-auth",
    integrationMode: "native-adapter",
  },
  {
    id: "hono",
    name: "Hono",
    version: "not-installed",
    license: "MIT",
    status: "planned",
    capabilities: ["backend-api", "edge-runtime"],
    upstream: "https://github.com/honojs/hono",
    integrationMode: "service",
  },
  {
    id: "libsql",
    name: "libSQL",
    version: "not-installed",
    license: "MIT",
    status: "planned",
    capabilities: ["database", "replication", "remote-sqlite"],
    upstream: "https://github.com/tursodatabase/libsql",
    integrationMode: "service",
  },
];

export function getWorkshopCapability(id: string): EngineCapability | undefined {
  return WORKSHOP_ENGINE_CATALOG.find((item) => item.id === id);
}
