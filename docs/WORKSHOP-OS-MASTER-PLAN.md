# Connect Workshop OS — Master Product, Architecture and Delivery Plan

**Document status:** implementation reference and staged delivery plan  
**Target host:** gottogreatgod-cmyk/Connect  
**Working branch:** feat/workshop-terminal-foundation  
**Related PR:** https://github.com/gottogreatgod-cmyk/Connect/pull/3  
**License policy:** MIT-only third-party source reuse, complete notices, and a release-time dependency/assets audit

---

## 1. Product vision

Build one integrated workshop terminal for small and medium custom furniture, cabinetmaking and woodworking businesses. It should connect the full path from customer request to designed product, quotation, material plan, sheet optimization, CNC preparation, production tracking and final delivery.

The product is not intended to be a clone of a large enterprise CAD/CAM suite. Its commercial advantage is a coherent workflow, rapid quoting, accurate cut lists, material/offcut control and a practical route from parametric design to a validated production pack.

### Product promise

A workshop should be able to:

1. Create a customer, quote and furniture project.
2. Configure cabinets/modules and edit dimensions.
3. Produce a shared set of part records, hardware and edge-band requirements.
4. Calculate costs and generate a customer quote.
5. Optimize parts across available sheets and usable offcuts.
6. Generate cut lists, labels, DXF files and (for supported machines) CNC toolpaths.
7. Release validated work to a production queue.
8. Track material consumption, rework, quality checks, completion and actual costs.
9. Keep all data, history, files and decisions attached to one project and one organization.

### Explicit non-goals for the first release

- Competing with enterprise design systems on every parametric, rendering or manufacturing feature.
- Claiming generic G-code is safe for every CNC machine.
- Automatically sending machine instructions without operator validation.
- Building a full accounting/payroll/ERP replacement.
- Allowing AI-generated geometry or toolpaths to bypass deterministic validation.
- Installing every candidate framework merely because it has an MIT license.

---

## 2. Chosen host and system ownership

### Host application: Connect

Use [Connect](https://github.com/gottogreatgod-cmyk/Connect) as the product host. It already has a Next.js App Router application, TypeScript, Prisma, a SQLite data layer, a central Growth OS shell and a documented Survibe gateway pattern.

Keep the existing Growth OS functions intact. Add Workshop OS as a first-class workspace/domain, using the same account, organisation context, navigation shell, command palette, event/audit conventions and MCP surface.

### Not part of this product: AMI

The separate [AMI](https://github.com/gottogreatgod-cmyk/AMI) repository is a quantitative research/backtesting workstation. It is not a woodworking subsystem and must not be merged into this product.

### Ownership rules

- **Connect owns business and production data:** customers, orders, projects, parts, materials, inventory, quotes, production jobs, machine profiles, files and audit events.
- **Survibe owns governed AI/provider execution:** provider credentials, model/provider routing, approval policy, budgets, usage and provider receipts.
- **Deterministic engineering engines own calculations only:** they accept normalized inputs and return versioned outputs; they do not become competing project databases.
- **The operator owns production release:** only a validated and approved job can produce a machine export; AI cannot approve its own machine output.
- **Upstream repositories remain upstream:** copy or adapt only reviewed MIT-licensed modules, not whole products with their own competing state models.

---

## 3. Target architecture

Connect Workshop OS — one terminal, one identity, one organisation.

Application shell:
- Workspace navigation, project context, global search and command palette.
- Home dashboard, notifications, job progress and audit history.
- Growth OS and Workshop OS coexist inside the Connect application shell.

Workshop domain and APIs:
- Customers, suppliers, quotes, orders and projects.
- Modules, assemblies, parts, materials, hardware and edge-banding.
- BOM, nesting, inventory, offcuts, CNC jobs and production.
- Documents, files, revisions, permissions and audit events.

Canonical data and revisions:
- Stable project, part, material and job IDs.
- Immutable project revisions.
- Engine provenance, inventory ledger and file references.

Specialist engines:
- WoodworkingShop: cabinet-specific logic, edge profiles, catalog concepts and selected nesting/export modules.
- Cut List Optimizer: alternative nesting engine for benchmark/comparison.
- Three.js: client-side 3D rendering.
- ezdxf: isolated DXF read/write and validation service.
- OneManLabs CAM: isolated toolpath/simulation/GRBL worker.

Platform:
- Existing Next.js route handlers first.
- Existing Prisma/SQLite first; assess libSQL for hosted scaling.
- Choose one authentication/session authority; Better Auth is a candidate.
- Hono only where a separate service boundary justifies it.
- Survibe remains the single AI/provider execution gateway.

### Primary architectural rule

**A part is a part everywhere.** The part created by the configurator must be the same canonical record used by the bill of materials, nesting engine, labels, DXF export, CNC job and production queue. Engines may use internal DTOs, but adapters must translate to and from the Connect domain model.

### Deployment shape

Start as a modular monolith in Connect with explicit domain boundaries. Separate only the heavy or runtime-incompatible engines into workers/services:

- Next.js/TypeScript for product UI and application APIs.
- Browser Web Workers for responsive preview, nesting experiments and CAM simulation when feasible.
- A durable server-side worker queue for reproducible production jobs and file generation.
- A Python service/worker for ezdxf if Python deployment is available in the target environment.
- Survibe for AI/provider tasks, not for core measurements, nesting or machine-safety decisions.

Do not start with eight microservices. That adds deployment, identity, data consistency and observability costs before the product has a working end-to-end workflow.

---

## 4. Repository integration reference

The following eight repositories were checked at repository level for MIT licensing on **8 December 2026**. The listed capability descriptions are integration targets, not a claim that the code has already been vendored or production-validated. Pin exact commits before source reuse and run a dependency, asset, font and generated-file audit.

| Repository | Intended role | Recommended integration | Important boundary |
|---|---|---|---|
| [WoodworkingShop](https://github.com/RajwanYair/WoodworkingShop) | Cabinet/furniture domain logic, per-edge profiles, catalog concepts, cut lists, nesting and export references | Primary feature donor for cabinet-specific capabilities; port selected engine modules behind Connect adapters | Do not adopt its application state as a second project database; inspect each export and validator before production use |
| [OneManLabs CAM](https://github.com/OneManLabs/cam) | DXF/SVG-to-toolpath workflow, contour/pocket/drill operations, depth passes, tool setup, simulation and GRBL output | Isolated CAM worker/module, with a Connect machine-profile and postprocessor contract | Experimental and GRBL-focused; not automatically compatible with Homag, Biesse, SCM or other industrial controllers |
| [Cut List Optimizer](https://github.com/bodyjarrocks/cut-list-optimiser) | Panel nesting and stock-edge constraints | Secondary algorithm candidate / comparison benchmark; select only if measurable performance or constraint advantage | Its edge constraints are not a complete per-edge banding bill of materials |
| [ezdxf](https://github.com/mozman/ezdxf) | DXF read, write, inspect and transformation | Python worker/service behind a stable DXF API | Validate units, layers, geometry and round-trip behavior; do not make Python a dependency of the browser UI |
| [Three.js](https://github.com/mrdoob/three.js) | 3D viewport, scene graph, part selection and preview | Reuse the current Three.js-based prototype renderer and migrate it into Connect | Existing prototype is on r128; preserve behavior first, upgrade only with visual and geometry regression coverage |
| [Better Auth](https://github.com/better-auth/better-auth) | Sign-in, sessions, account recovery, organization membership and authentication plugins | Candidate replacement for or deliberate evolution of the existing NextAuth setup | Never run two competing session authorities; implement identity/session bridging to Survibe before rollout |
| [Hono](https://github.com/honojs/hono) | Lightweight API framework for separately deployed services | Optional for Python/Node/edge-adjacent API services or a future dedicated service boundary | Next.js route handlers already exist; do not add a second router to the same core API without a concrete reason |
| [libSQL](https://github.com/tursodatabase/libsql) | SQLite-compatible hosted/replicated database infrastructure | Candidate production database after persistence, migration, concurrency and backup tests | Keep SQLite/Prisma initially; test the exact Prisma and libSQL adapter/version combination before switching |

### Recommended order of reuse

1. Reuse/adapt the existing cabinet configurator and Three.js prototype; establish parity before replacing it.
2. Port per-edge edge-banding and BOM concepts from WoodworkingShop.
3. Benchmark the WoodworkingShop and Cut List Optimizer nesting candidates against the same fixtures; choose one default.
4. Integrate ezdxf for reliable DXF exchange.
5. Add OneManLabs CAM in a separate worker; start with GRBL-capable test machines only.
6. Reassess Better Auth, libSQL and Hono based on the real deployment requirements.

### Avoid overlapping implementations

WoodworkingShop and Cut List Optimizer overlap on nesting. Do not have both independently mutate offcut inventory. A single Connect Nesting service should choose an engine implementation for each run, normalize its result, run common validation, and commit inventory movements only once after operator approval.

WoodworkingShop may have a useful G-code validator, but heuristic validation is not a substitute for parsing, simulation, controller compatibility checks or a machine-specific postprocessor.

### Official documentation to consult during implementation

- [Better Auth installation and database configuration](https://better-auth.com/docs/installation)
- [Better Auth Prisma adapter guidance](https://github.com/better-auth/better-auth/blob/main/docs/content/docs/adapters/prisma.mdx)
- [Prisma SQLite and SQLite-compatible database guidance](https://docs.prisma.io/docs/orm/core-concepts/supported-databases/sqlite)
- [Prisma/Turso guidance](https://www.prisma.io/docs/orm/v6/overview/databases/turso)
- [Hono documentation and supported runtimes](https://hono.dev/docs)
- [OneManLabs CAM README and machine safety workflow](https://github.com/OneManLabs/cam)
- [Three.js documentation](https://threejs.org/docs/)

---

## 5. Canonical domain model

Use stable IDs and project revisions. Do not make a UI component or upstream engine object the canonical record.

### Organisation and commercial records

- Organization: tenant/workshop/company.
- OrganizationMember: user, role, access status and audit metadata.
- User: account identity.
- Customer, CustomerContact: customer profile and contacts.
- Supplier: supplier identity, region and contact details.
- SupplierCatalog, CatalogItem, CatalogImport: catalog source, SKU, source version, import timestamp and provenance.
- Quote, QuoteLine, Order, OrderLine: commercial workflow and pricing snapshots.

### Design and engineering records

- Project, ProjectRevision: project identity, owner, customer, version, status and immutable revision snapshots.
- ModuleDefinition: reusable cabinet/module templates and parametric rules.
- Assembly, ModuleInstance: assembled structure and instantiated modules.
- Part: canonical individual component, dimensions, material, grain, quantity and source.
- PartEdge: top/right/bottom/left edge type, material, thickness and overhang.
- MachiningOperation: drill, pocket, profile, groove, hinge bore and geometry references.
- HardwareItem, HardwareAssignment: hinges, runners, legs, pulls, connectors and quantities.

### Material and production records

- Material: board, solid wood, veneer, laminate, sheet stock or other material.
- MaterialPrice: price, currency, unit, supplier, effective date and source.
- StockItem: material inventory lot and available quantity.
- SheetStock: usable dimensions, thickness, grain, trim and defect zones.
- Offcut: remnant dimensions, material, grain, provenance, location and status.
- NestingRun, NestingSheet, NestingPlacement: versioned optimization input/output.
- MachineProfile, MachineTool, PostProcessor: machine capabilities, work area, tool geometry and output dialect.
- CncJob, CncArtifact, SimulationReport: generated files, job status and validation evidence.
- ProductionJob, WorkStep, QualityCheck, ReworkRecord: shop-floor operations and completion evidence.

### Cross-cutting records

- FileAsset: drawings, PDFs, labels, DXF, G-code, images and attachments.
- EngineExecution: engine ID/version, input hash, output hash, actor, correlation ID, timing, warnings and validation state.
- InventoryTransaction: append-only movements for stock, sheet consumption and offcut creation/reservation.
- AuditEvent: actor, tenant, event, entity, before/after reference, time and correlation ID.
- WorkflowJob: durable asynchronous job state, progress, retry count and idempotency key.

### Canonical data rules

- Internal dimensions are millimetres; area is square millimetres. Convert only at the UI/export boundary.
- Monetary values use decimal-safe storage and an explicit currency on every quote, order and price record.
- Store source/provenance on imported catalogs; never silently overwrite an operator's local price or specification.
- Store grain direction, material thickness, edge profile and machining metadata on the part—not only in the nesting engine.
- Project revisions are immutable. Re-running an engine produces a new result linked to the exact revision and input hash.
- Inventory is changed through a transaction ledger, not by an untraceable field decrement.
- Every engine result has a version, warnings, validation report and correlation ID.

---

## 6. End-to-end workflow

### A. Customer request → quote

1. Create/select customer.
2. Capture room/site dimensions and brief.
3. Create a draft project and revision.
4. Add modules or furniture assemblies.
5. Generate parts and hardware requirements.
6. Attach materials, edge profiles and supplier prices.
7. Calculate material, hardware, labour, waste, overhead, margin and tax assumptions.
8. Generate a customer-facing quote and internal costing sheet.
9. Store the quote as a price snapshot; later supplier price changes must not rewrite a quote already sent.

### B. Quote → engineering approval

1. Customer approves quote.
2. Freeze the accepted scope into a project revision.
3. Validate module dimensions and assembly constraints.
4. Generate the canonical part list.
5. Calculate edge-band lengths by type/material and hardware counts.
6. Run geometry checks (positive dimensions, valid references, no unsupported operation, tolerance warnings).
7. Produce an engineering/production pack for review.

### C. Parts → sheet nesting

1. Select the material and sheet stock actually available.
2. Include usable remnants/offcuts before ordering new full sheets.
3. Respect kerf, trim, grain, rotation, edge constraints, defects and machine limits.
4. Run the selected nesting engine.
5. Normalize all placements into Connect's canonical nesting result.
6. Validate part coverage, overlap, bounds, grain and edge constraints.
7. Compare waste, sheet count, travel/cut complexity and remnant value.
8. Require operator approval before inventory is committed.
9. Create inventory transactions for consumed sheets and generated offcuts.

### D. Nesting → DXF and CAM

1. Export a clean 2D layout, part labels and machine-specific geometry.
2. Use ezdxf worker to create/inspect DXF; verify units and layers.
3. Pass selected geometry/operations to CAM.
4. Bind the CNC job to a machine profile, tool library and postprocessor.
5. Generate toolpaths and simulation.
6. Validate travel limits, work origin, units, tool diameters, depth passes, feeds, spindle values, safe heights, tabs, collisions and workholding assumptions.
7. Store the generated artifact and immutable input/output hashes.
8. Operator checks simulation and program; use spindle-off dry run before machining.
9. Release only after human approval.

### E. CNC → production completion

1. Create work steps for cutting, edge-banding, drilling, assembly, finishing and packing.
2. Assign work centre/operator and due date.
3. Record start/pause/complete, scrap and rework.
4. Run quality checks and attach evidence.
5. Reconcile planned vs actual stock, hardware and labour.
6. Update order status and produce delivery documentation.
7. Close project while preserving all revisions, files and audit history.

---

## 7. Staged implementation roadmap

The stages are ordered by dependency. A stage is complete only when its exit criteria and regression tests pass.

### Stage 0 — Product definition and baseline preservation

**Deliverables**
- Freeze a copy of the current single-file cabinet configurator and its known-good reference projects.
- Document existing behavior: module types, dimensions, sheet sizes, kerf, trim, grain, cut lists, nesting strategies, offcut tracking, JSON import/export and 3D preview.
- Create fixture projects and calibration cut lists from real workshop examples.
- Define first target customer type, first machine controller(s), standard sheet materials and units.

**Exit criteria**
- The current prototype still runs unchanged.
- At least 8 existing calibration examples are reproducible.
- Expected output and tolerances are documented.
- No upstream code has been copied before license/dependency review.

### Stage 1 — Platform foundation, identity and tenancy

**Deliverables**
- Organization and membership model, roles and permissions.
- Canonical Workshop domain schema and versioned migrations.
- Customer, supplier, project and file records.
- API/service layer separated from UI components.
- Request correlation IDs, audit events and durable job interface.
- Authentication plan and Survibe identity/session bridge design.

**Authentication recommendation**

Connect currently has NextAuth in its dependency set and the current Survibe gateway expects a verified bearer or HttpOnly Survibe access cookie. Do not install Better Auth alongside NextAuth and do not accept provider/session tokens from JSON or localStorage. First map existing sign-in, user IDs, cookies, account recovery, protected routes and Survibe token exchange. Then choose one session authority. Better Auth is a candidate if it can be integrated cleanly with the chosen database and Survibe identity bridge.

**Database recommendation**

Keep the current Prisma/SQLite arrangement while the domain model is being built. Move to libSQL/Turso only after a migration spike verifies current Prisma compatibility, transactions, indexes, backups/restore, connection behavior, concurrency and deployment. Prisma documents SQLite-compatible/Turso support, but exact adapter/ORM versions must be pinned and tested.

**Exit criteria**
- Tenant A cannot read or modify Tenant B data.
- Every project and file has organization ownership.
- Migrations work from an empty database and from the existing database.
- Login/session expiry and authorization tests pass.
- Existing Growth OS and Survibe gateway tests remain green.

### Stage 2 — Unified configurator and 3D project model

**Deliverables**
- Migrate the current configurator into a Connect workspace route.
- Convert local project JSON into the canonical Project/Revision/Module/Part records.
- Keep parametric module creation, 2D front/layout editing and 3D viewport.
- Preserve dimensions, materials, grain and hardware requirements.
- Add part selection, highlighting, assembly hierarchy and revision diff.
- Use Three.js as a renderer, not as the source of geometric truth.

**Exit criteria**
- A project can be created, saved, reopened and revised from Connect.
- Existing fixture models match the previous prototype within documented tolerances.
- 2D and 3D views use the same canonical part IDs and dimensions.
- Project revision export/import is deterministic.

### Stage 3 — Materials, hardware, edge-banding and costing

**Deliverables**
- Material catalogue with board dimensions, thickness, color, grain and SKU.
- Supplier catalog import with validation/preview/merge and provenance.
- Hardware catalog (hinges, runners, pulls, legs, connectors).
- Per-part, per-edge banding type/material/thickness and calculated linear metres.
- BOM for materials, edge banding, hardware and production operations.
- Cost estimator with editable labour, waste, overhead, margin and tax assumptions.
- Quote generation and internal production pack.

**Recommended source**

Use WoodworkingShop's edge-profile and manufacturer-catalog concepts as feature references, then adapt only the reviewed MIT modules required by the Connect domain. Do not assume a source code license also grants unrestricted rights to supplier logos, photography or price data.

**Exit criteria**
- Edge length totals reconcile against test parts.
- Hardware quantity calculations have fixture tests.
- Imported catalog previews before changing production data.
- Quote snapshots are stable when catalog prices subsequently change.
- Currency and units are explicit.

### Stage 4 — Cut lists, nesting and offcut inventory

**Deliverables**
- One NestingService adapter with interchangeable engine implementations.
- Benchmark WoodworkingShop and Cut List Optimizer on the same fixtures.
- Support kerf, trim, sheet dimensions, grain/rotation restrictions, edge constraints, stock defects and usable offcuts.
- Produce per-sheet layouts, part placements, labels, utilization, waste and unplaced-part diagnostics.
- Version every nesting run and preserve alternatives.
- Commit stock/offcut changes through inventory transactions only after approval.

**Recommendation**

Choose one default nesting engine after measurable fixture benchmarks. Keep the second as an optional strategy only if it provides a genuine benefit. A candidate engine must pass geometry and coverage validation before its results can be saved.

**Exit criteria**
- Every required part is placed exactly once or explicitly listed as unplaced.
- No placements overlap or exceed usable sheet bounds.
- Kerf, trim and grain constraints are honored.
- Offcuts are not double-counted or lost across retries.
- At least 100 randomized/fixture runs pass the geometric validator.
- Existing calibration examples remain within their expected cut-list results.

### Stage 5 — DXF, drawing and manufacturing interchange

**Deliverables**
- DXF and SVG import/export contracts.
- Python ezdxf worker for DXF parsing, generation and validation.
- Layer/name standards, units, line types and part-label convention.
- DXF round-trip fixtures and geometry comparison.
- Optional PDF cutting sheets and assembly documents.

**Exit criteria**
- No unit scaling errors.
- Closed profiles remain closed; open paths remain identified.
- Geometry is not silently discarded.
- Invalid/self-intersecting geometry is reported.
- Generated drawings open correctly in at least two independent CAD viewers.

### Stage 6 — CAM and CNC production preparation

**Deliverables**
- CAM worker adapter based on reviewed OneManLabs CAM modules.
- Machine profile registry: work area, axes, units, origin, controller, spindle and safety envelope.
- Tool library and validated material/tool presets.
- Operation planner for drill, pocket, contour, groove and hinge-bore operations.
- Postprocessor interface with versioned machine-specific dialects.
- Toolpath simulation, collision/travel checks and G-code parser/validator.
- CNC job approval, artifact storage and dry-run checklist.

**Important machine safety boundary**

OneManLabs CAM documents a GRBL-oriented workflow for DXF/SVG import, toolpaths, material-removal simulation and GRBL G-code. It is experimental software and its simulation is described as a visual aid, not a machine-safety system. It is suitable as a starting engine for supported GRBL-class workflows, not proof of compatibility with an industrial controller. Add other machine families only with documented controller syntax, postprocessor tests and a real machine acceptance process.

**Exit criteria**
- Every export identifies the exact machine profile, tool set, postprocessor and input revision.
- Output is blocked if required machine settings are missing.
- Dry-run checklist and human release are mandatory.
- G-code simulation and parser checks pass known fixtures.
- First production pilot is supervised with spindle off / safe test material, as appropriate.
- No automatic machine-start command exists in the AI or web API.

### Stage 7 — Orders, production planning and workshop operations

**Deliverables**
- Accepted quote to order conversion.
- Production planning board and task assignment.
- Work centres: panel saw, CNC, edgebander, drilling, assembly, finishing and packing.
- Job status, dependencies, due dates, operator notes and evidence.
- QC checklists, defect reporting, rework and scrap.
- Actual vs estimated material, hardware, time and margin.
- Delivery/installation records and customer sign-off.

**Exit criteria**
- One order can be tracked from approved quote to delivery.
- Planned and actual consumption can be reconciled.
- Rework and scrap do not erase original job history.
- Users can filter work by status, due date, work centre and assigned operator.

### Stage 8 — Unified terminal UI and command surface

**Deliverables**
- One workspace switcher and persistent organization/project context.
- Home dashboard: quotes, active projects, pending approvals, production queue and stock alerts.
- Project workspace tabs: Overview, Design, Parts, Materials, Nesting, CNC, Production, Documents, History.
- Global search and command palette.
- Notification centre and job progress.
- Clear error, warning, blocked and approval-needed states.
- Responsive tablet/desktop workshop layout.

**Exit criteria**
- All feature areas open within the same authenticated terminal.
- No repeated project creation or manual ID copying between modules.
- Users can trace each generated file to its input revision and engine run.
- Core tasks are usable on a workshop tablet.

### Stage 9 — AI copilot and MCP integration through Survibe

**Deliverables**
- Add workshop-specific MCP tools to Connect's existing single MCP server.
- Allow AI to read project context, explain warnings, draft quotes, propose module changes, compare nesting runs and generate documentation.
- Use Survibe for all AI/provider calls, receipts, budgets and approvals.
- Keep deterministic calculations in local/domain engines.
- Add explicit permissions and confirmation for writes.

**Suggested tool family**
- workshop.project.get, workshop.project.create
- workshop.module.suggest, workshop.parts.generate
- workshop.materials.search, workshop.bom.calculate
- workshop.nesting.optimize, workshop.nesting.validate
- workshop.dxf.inspect, workshop.dxf.export
- workshop.cnc.prepare, workshop.cnc.simulate, workshop.cnc.validate
- workshop.quote.draft, workshop.production.status

**Permissions**

AI may draft or recommend. It may not approve a quote, write off inventory, release CNC files or start machinery without the correct human role and confirmation. Any tool call capable of changing business data must be tenant-scoped, permission-checked, idempotent and audited.

### Stage 10 — Production hardening, licensing and release operations

**Deliverables**
- End-to-end tests, load tests, backups, restore drills and disaster recovery.
- SBOM for each release and dependency license scan.
- Exact upstream commit pinning and THIRD_PARTY_NOTICES.md completion.
- Security review for tenant isolation, sessions, file uploads, secrets and machine exports.
- Engine execution logs and alerting.
- Versioned database migrations and rollback plan.
- Pilot installation, operator documentation and support process.
- Commercial packaging, subscription/seat/device policy and customer data export.

**Exit criteria**
- A clean install can create an organization and complete a full sample order.
- A restore drill recovers project revisions and files.
- CI rejects unapproved licenses and known vulnerable dependencies according to policy.
- No supplier asset/catalog data is included without documented permission.
- A workshop pilot completes the full workflow with recorded operator feedback.

---

## 8. Platform decisions: what to integrate and when

### Better Auth

**Recommendation: conditional adoption, not immediate parallel installation.**

Connect already has NextAuth in its dependency set and the current Survibe gateway expects a verified Survibe bearer. Better Auth is a valid MIT candidate for sign-in/session management, but this needs a planned migration:

1. Map current sign-in, protected routes, user IDs and session behavior.
2. Define whether Survibe or Connect is the identity authority.
3. Implement secure account linking/token exchange at the Survibe HostPort.
4. Design organization membership and role mapping.
5. Migrate users/sessions and test logout, expiry, revocation and account recovery.
6. Remove old auth code only after parity and rollback tests.

Do not store raw bearer tokens in localStorage or request JSON. Use secure HttpOnly cookies and short-lived scoped tokens.

### Hono

**Recommendation: keep Next.js route handlers for now.**

Hono is an MIT, multi-runtime framework suitable for separate API services and worker-facing HTTP boundaries. It is not needed to make the Next.js app modular. Add it only if a service is deployed independently (for example a long-running engine API, edge API or machine-site gateway). If added, it should own that service's routes—not shadow the Next.js API with duplicate endpoints.

### libSQL

**Recommendation: design for it, but do not switch until Stage 1 migration tests.**

The current app uses Prisma/SQLite. Local SQLite is sufficient for the first domain build and local workshop testing. libSQL/Turso becomes attractive when hosted multi-tenant access, remote deployment, replication or regional access are required. Validate the selected Prisma version/driver adapter, migration workflow, transaction behavior, backup/restore and concurrent writes before changing production.

### Survibe

**Recommendation: keep it the sole AI/provider gateway.**

The Workshop Copilot, catalog research, document assistant and MCP agent tools should call Survibe. Nesting, costs, edge lengths, geometry, material quantities and CNC validation remain deterministic functions with reproducible tests. Do not place supplier/API keys or provider SDK fallbacks inside Workshop code.

---

## 9. API and event contracts

Keep the public API stable and versionable. Suggested route groups:

| Route | Purpose |
|---|---|
| /api/workshop/manifest | Capabilities, version and supported formats |
| /api/workshop/health | Service and engine health |
| /api/workshop/organizations | Organisation and membership |
| /api/workshop/customers | Customer/contact records |
| /api/workshop/suppliers | Suppliers and catalog sources |
| /api/workshop/projects | Project CRUD and revisions |
| /api/workshop/projects/:id/modules | Parametric modules |
| /api/workshop/projects/:id/parts | Canonical parts and edges |
| /api/workshop/materials | Material, sheet and hardware catalogs |
| /api/workshop/bom/:projectId | Material/hardware/edge BOM |
| /api/workshop/nesting-runs | Create/list nesting runs |
| /api/workshop/nesting-runs/:id/validate | Validate layout |
| /api/workshop/nesting-runs/:id/commit | Commit stock/offcut ledger after approval |
| /api/workshop/dxf/import and /export | DXF interchange |
| /api/workshop/cnc-jobs | CNC job creation/status |
| /api/workshop/cnc-jobs/:id/simulate | Toolpath simulation |
| /api/workshop/cnc-jobs/:id/validate | Machine and geometry validation |
| /api/workshop/cnc-jobs/:id/release | Human-approved export release |
| /api/workshop/production | Job queues, tasks and QC |
| /api/workshop/files | Authenticated project files |
| /api/workshop/audit | Audit history |

Long operations should return a durable job ID and progress endpoint; retries must use idempotency keys. Events may include project.revision.created, parts.generated, nesting.completed, inventory.committed, cnc.validation.failed, cnc.export.released, production.step.completed and quality_check.failed.

---

## 10. Engine adapter contract

Every engine adapter must:

1. Accept canonical Connect DTOs, not arbitrary client objects.
2. Declare engine ID, exact version/commit and license notice reference.
3. Validate inputs before work starts.
4. Return canonical output DTOs.
5. Include errors, warnings, elapsed time and correlation ID.
6. Be deterministic where the task allows it.
7. Avoid mutating inventory, project status or orders directly.
8. Store input/output hashes and execution provenance.
9. Fail visibly when the engine is unavailable; no silent fallback to a different engine.
10. Have fixture tests and adversarial geometry tests.

The adapter boundary is the main protection against upstream code changing its schemas or being replaced later.

---

## 11. Security, permission and safety model

### Roles (initial proposal)

- **Owner:** billing, organization settings, role grants, machine and release policy.
- **Administrator:** users, catalogs, suppliers, prices and workflow configuration.
- **Designer/Estimator:** customer projects, design revisions, BOM and quotes.
- **Production planner:** nesting approval, stock allocation and job planning.
- **Machine operator:** assigned CNC jobs, simulation, dry-run evidence and release actions within assigned machine scope.
- **Viewer/Customer:** read-only access to permitted projects/documents.

### Mandatory safeguards

- Tenant isolation in every query and file access.
- Server-side authorization on every mutating route.
- Secure HttpOnly cookies, CSRF/origin protection where applicable, short-lived sessions and revocation.
- Upload allowlists, size limits, MIME/content validation and malware scanning strategy.
- Secrets remain in server vault/environment, never in the browser or repository.
- Audit events for price, inventory, quote, order, nesting commit, CNC export and permission changes.
- CNC release is a separate permission from CNC preparation.
- Machine profiles and postprocessors are versioned and operator-visible.
- Simulation is a visual aid, not proof of safety.
- No API or MCP tool should issue an unattended machine-start command.

---

## 12. MIT-only commercial reuse policy

### What MIT permits

The repository-level MIT licenses checked here grant broad permission to use, modify, distribute, sublicense and sell the software, subject to retaining the copyright and permission notice in copies or substantial portions. This lets Connect keep its own original product code proprietary, while the copied MIT component remains subject to its MIT notice.

### What MIT does not establish

- That every dependency inside the repository is MIT.
- That all fonts, icons, images, example files, CAD drawings or bundled models can be redistributed.
- That manufacturer names, trademarks, logos, SKU data, product photographs or price feeds can be used without separate rights.
- That a CNC output is safe or compatible with a machine.
- That the user can re-license third-party MIT code under a different exclusive license and remove the original notice.

### Required release controls

1. Pin each source repository to an exact commit SHA.
2. Record the upstream LICENSE text at that commit.
3. Scan direct and transitive dependencies for every runtime/build package.
4. Scan assets, fonts, bundled files, test fixtures and generated examples separately.
5. Maintain an allowlist for approved third-party licenses.
6. Preserve notices in the shipped package and in THIRD_PARTY_NOTICES.md.
7. Generate an SBOM for each release.
8. Fail CI on GPL, AGPL, unlicensed or otherwise unapproved dependencies under the strict MIT-only policy.
9. Re-run license and vulnerability checks when any dependency changes.
10. Keep supplier catalog agreements and data provenance separate from source-code licensing.

**Important:** this is a repository-level MIT review, not a complete legal or supply-chain certification. Complete the source, dependency and asset audit before selling a build that contains copied upstream files.

---

## 13. Testing and quality strategy

### Domain tests
- Part and material validation.
- Edge-band length and cost calculation.
- Hardware quantity and compatibility.
- Quote math, currency and tax assumptions.
- Project revision immutability and serialization.

### Geometry and nesting tests
- No overlap, out-of-bounds placements or duplicated/missing parts.
- Correct kerf, trim, rotation and grain behavior.
- Correct edge constraints and label mapping.
- Stable output for deterministic inputs.
- Offcut creation and consumption ledger invariants.
- Property-based and randomized tests for unusual dimensions.

### DXF tests
- Unit and scale round-trips.
- Layer and entity preservation.
- Open/closed contour classification.
- Degenerate/self-intersecting geometry warnings.
- Import/export against known files and independent viewers.

### CAM tests
- Machine profile limits and missing parameter checks.
- Tool diameter, feed, speed, depth and safe-height boundaries.
- G-code parse and postprocessor fixtures.
- Simulation, travel limits, work origin and collision warnings.
- No export/release when required validation fails.
- Human approval/audit path.

### Platform tests
- Tenant isolation.
- Permission matrix.
- Session expiry/revocation.
- File access and upload validation.
- Durable job retry/idempotency.
- Database migration and backup restore.
- End-to-end sample order from quote to production completion.

### CI gates

Every pull request should run typecheck, lint, unit tests, domain regression fixtures and license checks. Engine-specific pipelines should run their own tests and the Connect adapter contract tests. Release builds additionally require a full SBOM, migration verification, restore drill and pilot approval.

---

## 14. Delivery milestones and demo gates

### Milestone A — Connected project MVP
A user can sign in, create an organisation, customer, project, configure modules, save revisions and view the project in 2D/3D.

### Milestone B — Cost and materials MVP
A project produces a validated BOM with material, hardware and per-edge banding totals, plus a customer quote and internal pack.

### Milestone C — Optimisation MVP
A project produces validated nesting sheets, cut lists, labels and offcuts from actual material stock.

### Milestone D — Drawing/CNC beta
A nesting run exports validated DXF. A supported machine profile produces a simulated and reviewed CAM output. No unsupported controller is marketed as compatible.

### Milestone E — Workshop pilot
A real order can be tracked through work queue, stock consumption, quality checks and completion.

### Milestone F — Commercial SaaS
Multi-tenant operation, support/backup workflows, monitoring, data export, subscription controls, licensing/SBOM and customer onboarding are complete.

---

## 15. Key recommendations and decisions

1. **Start from Connect, not from a new repository.** Preserve Growth OS and Survibe while adding Workshop OS as a domain/workspace.
2. **Do not import all eight repositories wholesale.** Use them as focused engine sources; keep one domain model and one application shell.
3. **Do not run two nesting systems as authorities.** Benchmark both, select one default and normalize results.
4. **Do not equate GRBL with industrial CNC compatibility.** Start with a defined machine profile and prove each postprocessor.
5. **Do not add Hono to the core Next.js app yet.** Add only for a separately deployed service.
6. **Do not replace SQLite with libSQL before persistence tests.** Design the database layer for migration and measure real multi-tenant needs.
7. **Do not add Better Auth on top of NextAuth.** Decide on a single identity authority and Survibe token bridge, then migrate.
8. **Keep AI assistive and governed.** Survibe may propose, explain and draft; deterministic code calculates; authorized humans approve machine work.
9. **Use append-only ledgers for inventory and audit.** That makes material reconciliation and traceability reliable.
10. **Protect proprietary value in your own domain layer.** Keep Connect's original product/application code under your chosen commercial license while preserving every third-party MIT notice.
11. **Build one complete vertical slice early.** Finish one real cabinet order from design through nesting and a supervised production pack before broadening features.
12. **Sell the time-saving workflow, not an unrealistic feature checklist.** Start with quoting, cut lists, nesting, offcuts and reliable production documentation; expand CAM support as machine validation matures.

---

## 16. Immediate next implementation sequence

After the current foundation PR is reviewed:

1. Correct the engine registry so Three.js is not shown as already integrated into the Connect terminal merely because it exists in the separate local prototype.
2. Extend Prisma with the first persistent records: Organization, OrganizationMember, Customer, Supplier, Project, ProjectRevision, Material, Part, PartEdge and FileAsset.
3. Add migration fixtures and tenant-isolation tests.
4. Add authenticated project/material/part CRUD and a project revision service.
5. Migrate the current cabinet configurator into the Connect shell and prove parity with reference projects.
6. Add BOM and edge-band calculation with fixture tests.
7. Benchmark nesting engines and select the first production candidate.
8. Integrate DXF exchange.
9. Add a controlled CNC beta for a specifically identified machine/controller.
10. Finish orders, production tracking, audit, AI/MCP tool exposure and commercial release controls.

**The first true end-to-end acceptance test should be:** create a customer → configure a cabinet → produce a part/BOM list → generate a quote → optimize against sheet and offcut stock → export a dimensionally validated cutting plan → create a supervised CNC job for a supported test machine → complete a production checklist → reconcile actual materials and close the order.

That is the point at which the system becomes a unified workshop product rather than a collection of connected demos.
