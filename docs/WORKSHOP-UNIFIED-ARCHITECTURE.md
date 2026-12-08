# Connect Workshop OS — unified architecture foundation

## Goal

Add a complete cabinetmaking and woodworking workflow to Connect without creating separate project silos or disturbing Growth OS and the existing Survibe gateway.

## Current host

The selected host is `gottogreatgod-cmyk/Connect`. It already uses Next.js 16, TypeScript, Prisma and SQLite, provides one Growth OS page shell, and documents Survibe as the single provider/agent execution gateway.

The AMI repository is a separate quant research workstation and is not part of this woodworking product.

## Single source of truth

Connect Workshop owns canonical business records:

- Organization, membership, customer, supplier and order
- Project, module, part, material and hardware
- Edge-banding requirements and material consumption
- Nesting run, sheet placement, remnant/offcut and cut list
- CNC job, machine profile, post-processor and validation report
- Production task, quality check, quote, invoice reference, attachment and audit event

Specialist engines receive normalized inputs and return normalized results. Their internal data models must not become canonical application entities.

All dimensions are millimetres. Currency is stored on the individual financial record. Every imported catalog item records its upstream, SKU, source version, import timestamp and provenance.

## Engine boundaries

| Capability | Candidate | Integration boundary |
|---|---|---|
| Parametric cabinet configuration, edge-band requirements, hardware/material catalogs | WoodworkingShop | Domain adapter |
| Sheet nesting and stock-edge constraints | Cut List Optimizer + audited WoodworkingShop optimizer | Nesting adapter; one selected canonical algorithm per job |
| CNC toolpaths and GRBL post-processing | OneManLabs CAM | Isolated worker; simulation and machine profile validation |
| DXF read/write and validation | ezdxf | Isolated Python service |
| 3D scene and existing viewport | Three.js | Client renderer |
| Authentication | Better Auth candidate | Replace/bridge only after current session model and all protected routes are mapped |
| API runtime | Existing Next.js routes; Hono only where a separately deployed edge/service API is justified | Avoid two competing HTTP stacks |
| Database | Existing Prisma/SQLite first; libSQL only after schema and migration tests | Single database adapter |

The listed upstream repositories were previously checked at repository-level for MIT licenses. That is not a full dependency, asset, font, or generated-binary audit. Vendor exact commit SHAs, scan transitive dependencies, inspect bundled assets, and retain every required MIT notice before shipping copied source. No source may be relabelled MIT if its actual license differs.

## Workflow

1. Quote: customer brief -> modules -> parts -> material/hardware estimate -> customer quote.
2. Engineering: approved quote -> project -> parametric parts -> edge-band + hardware operations.
3. Optimization: parts -> material-compatible nesting -> sheet placements -> validated cut list -> offcut inventory update.
4. CNC: approved placements -> machine-specific toolpath -> simulation -> post-processor -> validation -> operator approval -> export.
5. Production: released jobs -> work queue -> progress -> QC -> completion -> actual material/cost reconciliation.

Do not automatically convert an arbitrary generated G-code file into machine-ready production. Every machine requires a known controller, work origin, tool library, units, safe heights, spindle/feed limits, post processor, and operator validation.

## First implementation slice

This branch establishes the canonical TypeScript contracts, domain validation, engine capability catalogue, and read-only manifest/health endpoints. It deliberately does not pretend that external engines, database persistence, Better Auth, libSQL, Hono, nesting, DXF, or CNC export are already operational.

## Next implementation stages

1. Add Prisma domain models and migration tests for organization, customer, project, module, part, material, edge spec, nesting run, sheet, placement, offcut and production job.
2. Add authenticated project/material/part CRUD routes and organization-level access checks.
3. Port the simplest edge-band/cut-list BOM logic behind a stable adapter and add fixture-based regression tests.
4. Integrate and benchmark one nesting engine; prevent duplicate optimization paths from producing conflicting results.
5. Integrate the Three.js viewport with canonical part IDs and project revision state.
6. Add DXF import/export through ezdxf service with fixture round-trips and geometry validation.
7. Integrate CAM worker with simulation, machine profiles, post-processors and explicit operator approval.
8. Add supplier catalog importer with source provenance and price freshness.
9. Reassess Better Auth and libSQL against the host app's actual session and SQLite deployment model; Hono is optional, not a requirement.
10. Add SBOM, MIT allowlist enforcement and third-party notices to CI before release.

## Definition of done for the unified terminal

- A single login and organization context reaches all modules.
- One project ID and revision feeds design, parts, nesting, CNC and production.
- Each job records engine name/version, inputs, outputs, warnings, execution time and correlation ID.
- No silent fallback when an engine is unavailable.
- CNC release is blocked on failed geometry, simulation or machine-profile checks.
- Every state change is auditable.
- The full system has reproducible tests and deployment instructions.
