# Connect Universal Engine

The Universal Engine is a shared capability and orchestration layer inside the existing Connect / Growth OS application. It retains the current UI, Builder, Agent, templates, module catalogue, skill registry, route handlers and MCP server. It does not replace the product with a new shell.

## Architecture

Approved Source Ledger repositories and local Connect workspace
- Skill Markdown crawler: SKILL.md, AGENTS.md, prompts, personas, workflows and rules.
- Source-code extractor: TypeScript/JavaScript AST plus static signature parsers for Python, PHP, Go, Rust, Java, C# and Ruby.
- Provenance index: repository/path, revision, licence, checksum and content version.
- Compatibility mapper: compare discovered code against existing Connect capabilities and registered adapters.
- Typed adapter registry: trusted handler, input/output schema, dependencies, permissions, risk and approval.
- Weighted selector: relevance, task intent, schema fit, runtime readiness, provenance, reliability and efficiency.
- Workflow orchestrator: dependency graph, guarded execution, output checks, retries and verification evidence.
- Telemetry feedback: success, latency, supplied cost, usefulness ratings and bounded weight adaptation.

All repository source is treated as untrusted data. Discovery and parsing are read-only. A scanned function is not importable, callable or executable merely because it has a name, signature, docstring or source path.

## 1. Repository function and class extraction

The source-extractor performs bounded static source inspection. It reads:
- Local Connect folders: src, app, lib, packages, tools, scripts and tests.
- Existing local clones declared in ALL_SOURCE_REPOS.
- Approved public GitHub repositories already declared in the Source Ledger.

The extractor recognizes TypeScript, TSX, JavaScript, JSX, Python, PHP, Go, Rust, Java, C# and Ruby file extensions. TypeScript and JavaScript declarations are parsed through the TypeScript compiler API. The other language parsers use static signature patterns; they do not execute interpreters or compilers.

A source record can include:
- Function, method, constructor or class name and kind.
- Source language, file path, branch/revision, repository and licence.
- Static declaration signature.
- Declared parameter names, annotations, optional/default markers and return annotation when present.
- Import/dependency references where the parser can identify them.
- SHA-256 checksum, stable identity, content version and import timestamp.
- Exported marker and metadata-completeness score.
- Explicit staticOnly=true and executionStatus=not-executable.

The index is versioned in the existing Prisma Memory model:
- Current symbols: connect-universal-code-symbol-index.
- Historical snapshots: connect-universal-code-symbol-versions.

Default extraction controls:
- Local cache: 5 minutes.
- Approved GitHub source cache: 6 hours.
- Default local scan cap: 12,000 code files / 5,000 extracted symbols.
- Default remote cap: 250 files per Source Ledger repository / 2,000 files total.
- File-size cap: 320 KB.
- Environment controls: CONNECT_UNIVERSAL_MAX_PERSISTED_SYMBOLS, CONNECT_UNIVERSAL_MAX_CODE_LOCAL_FILES, CONNECT_UNIVERSAL_MAX_CODE_LOCAL_SYMBOLS, CONNECT_UNIVERSAL_MAX_CODE_REMOTE_PER_REPO and CONNECT_UNIVERSAL_MAX_CODE_REMOTE_TOTAL.
- Remote crawling can be disabled with CONNECT_UNIVERSAL_REMOTE_CRAWL=false.
- GitHub authentication uses CONNECT_GITHUB_TOKEN or GITHUB_TOKEN when supplied.

The extraction status reports scanned files, repositories, truncation and source errors. A truncated scan is not presented as a complete repository census.

Static-analysis limits: Python/PHP/Go/Rust/Java/C# and Ruby signatures are best-effort pattern extraction, not full compiler-grade semantic analysis. The system does not currently resolve dynamic dispatch, overload resolution, generic instantiation, runtime types, reflection, call graphs, transitive dependency graphs or concrete runtime behavior. An omitted annotation is stored as unknown rather than guessed. Local files are scoped to the listed workspace directories and Source Ledger clone directories, not every file on the host machine.

## 2. Universal Adapter Registry

The adapter registry defines the typed capability contract:
- Stable adapter id, name, version and description.
- JSON-schema subset for input and output.
- Task intents, capability IDs, aliases and dependency declarations.
- Required permissions, risk level and explicit-approval requirement.
- Idempotency, retry eligibility, timeout and optional estimated cost.

Registration is by version-controlled Connect code only. Current first-party adapters are declared in connect-adapters.ts and reuse existing Connect code/routes instead of copying functionality:

| Adapter | Reused Connect capability |
|---|---|
| connect.universal.discover | Existing weighted capability discovery |
| connect.universal.catalogue | Existing capability catalogue |
| connect.repository.extract | Static source extractor |
| connect.website.composition.audit | Existing module composition audit |
| connect.ai.search | Existing AI search route |
| connect.ai.reader | Existing page reader route |
| connect.ai.chat | Existing chat route |
| connect.website.builder | Existing Growth OS Agent / Builder route |
| connect.ai.image | Existing image-generation route |
| connect.ai.video | Existing video-generation route |
| connect.ai.tts | Existing TTS route |
| connect.ai.asr | Existing ASR route |
| connect.ai.vlm | Existing vision route |

The registry validates both inputs and returned output against the adapter contract. It also checks permissions, explicit adapter approval and timeout. Non-read-only adapters must declare approval. Retryable adapters must be idempotent. No remote repository can add a handler to the registry.

Adapter discovery is available through GET /api/universal?adapters=1, REST POST action=adapters and MCP universal_adapters.

## 3. Automatic compatibility mapping

compatibility.ts compares extracted symbols against:
1. Already registered trusted Connect adapters and their aliases.
2. Existing catalogue capabilities, including their descriptions and tags.

It emits one of these decisions:
- reuse-existing-adapter
- reuse-existing-capability
- extend-existing-capability
- new-adapter-candidate
- manual-review

The mapper records confidence, matched IDs, whether execution is backed by an existing trusted adapter and its rationale. A strong existing match is preferred over a duplicate adapter suggestion. Partial matches recommend extending an existing Connect capability before creating a second feature.

This mapping is deliberately advisory. Name/token similarity is a candidate-generation heuristic, not proof of semantic equivalence. Uncertain matches, untyped signatures, unknown licences or missing handlers require review. A code symbol that matches an existing capability is still not executable unless the corresponding trusted handler exists.

## 4. Invocation telemetry and adaptive scoring

telemetry.ts stores small, structured invocation events in Prisma Memory under connect-universal-invocations. Events include:
- Adapter and capability IDs.
- Success/failure and latency.
- Explicit cost in USD only when an adapter supplies a real value.
- Optional 1–5 usefulness feedback.
- Numeric scoring features and a trace ID.
- A bounded error classification.

Raw user prompts and generated response bodies are not stored in telemetry. The adapter summary reports invocation counts, success/failure, smoothed reliability, average latency, cost when present, usefulness when present and an efficiency score derived from measurable latency/cost values.

The initial score weights are:

| Signal | Starting weight |
|---|---:|
| Request relevance | 30% |
| Task-intent fit | 20% |
| Input-schema fit | 10% |
| Runtime readiness | 15% |
| Provenance / source quality | 10% |
| Historical reliability | 10% |
| Cost / latency efficiency | 5% |

When at least 12 explicit usefulness ratings with stored score feature vectors exist, a bounded online gradient update adjusts the weights. Each weight is kept within ±50% of its starting allocation before normalization. Until enough feedback exists, the engine uses the starting weights. Missing cost data is not fabricated; currently it may make efficiency latency-based until an adapter supplies cost evidence.

An orchestration response returns the telemetry event ID for each attempt. Submit a usefulness rating via REST POST /api/universal with action=feedback, eventId and usefulnessScore from 1 to 5, or through MCP universal_feedback.

Telemetry can be inspected with GET /api/universal?telemetry=1 or MCP universal_telemetry.

## 5. Autonomous orchestration and verification

orchestrator.ts converts supported task families into a dependency graph. It selects only capabilities for which an actual trusted adapter handler is registered. Examples of supported compositions:
- Repository/codebase analysis: source extraction, then optional evidence synthesis.
- Research: search, then optional synthesis.
- Website build: existing Builder route.
- Website composition audit: existing deterministic composition quality gate when context.modules is supplied.
- Content: existing chat route.
- Media: existing image, video or speech route.

The execution graph includes nodes, dependencies, edges, adapter approval requirements, permissions, attempt counts, results, errors and verification evidence. Nodes are run in dependency order. Inputs and outputs are validated against the adapter contract. The current repair loop allows one retry only for adapters declared both idempotent and retryable; the chat adapter receives the verification failure as a repair instruction. Non-idempotent media and write operations are not automatically retried.

A response-shape verification pass confirms that a structured non-error result was returned and records capability-specific evidence when available. It is not a substitute for factual review, unit/integration tests, browser tests or domain validation. Missing task inputs produce a needs_input graph rather than a false success. Tasks with no current trusted adapter are blocked and reported rather than silently substituted.

### Execution permissions

- Discovery and static extraction are read-only.
- Read-only trusted adapters can run during orchestration.
- AI/network-costing and side-effectful adapters are blocked until explicitly approved.
- REST orchestration requires confirmExecution=true, a valid bearer CONNECT_UNIVERSAL_EXECUTION_TOKEN and an explicit adapter ID allow-list. The server derives only the permissions declared by those allowed adapters.
- MCP universal_orchestrate only invokes read-only adapters; it does not provide the execution secret or approvals.
- The builder writes/stages site data and is approval-gated.
- Publishing, destructive actions and arbitrary shell/code execution are not enabled by this layer.

REST orchestration example:

    {
      "action": "orchestrate",
      "query": "Inspect this repository and explain the main reusable API functions",
      "taskHint": "repository",
      "context": { "includeRemote": false },
      "execute": true
    }

Without the execution-token header, the source extractor can run, while the paid AI synthesis node remains pending approval.

## 6. REST and MCP surface

REST:
- GET /api/universal?q=... — weighted discovery.
- GET /api/universal?catalogue=1&limit=100&offset=0 — paginated catalogue.
- Catalogue filters: q, kind, taskIntent and integration.
- GET /api/universal?status=1 — skill and source index status.
- GET /api/universal?extract=1&limit=100 — source symbols.
- GET /api/universal?adapters=1 — typed adapter inventory.
- GET /api/universal?telemetry=1 — telemetry and learned weight status.
- POST /api/universal actions: discover, extract, adapters, telemetry, feedback, orchestrate and refresh.

MCP tools on the existing /api/mcp:
- universal_discover
- universal_catalogue
- universal_extract
- universal_adapters
- universal_telemetry
- universal_feedback
- universal_orchestrate

## 7. Existing website quality checks

The Copilot module-building pipeline retains its composition-level audit and prioritized recommendations. It checks catalogue integrity, buyer-journey section coverage, shell modules, placeholder content, unsafe prop patterns and image-alt readiness. It does not claim to audit final rendered HTML, browser behavior, live crawlability, Lighthouse, browser accessibility or dynamic security.

## 8. Operational environment

Existing local model configuration remains:
- CONNECT_LOCAL_LLM_URL=http://127.0.0.1:11434
- CONNECT_LOCAL_LLM_MODEL=qwen2.5:7b
- CONNECT_ALLOW_REMOTE_MODEL_FALLBACK=true only when remote fallback is intentionally permitted.

Source refresh environment:
- CONNECT_GITHUB_TOKEN or GITHUB_TOKEN
- CONNECT_UNIVERSAL_REMOTE_CRAWL=false to disable remote scans
- CONNECT_UNIVERSAL_REFRESH_TOKEN for forced skill/code index refresh
- CONNECT_UNIVERSAL_EXECUTION_TOKEN for approved REST orchestration

The six-hour scheduled workflow can trigger the deployed refresh route when CONNECT_UNIVERSAL_REFRESH_URL and CONNECT_UNIVERSAL_REFRESH_TOKEN are configured as GitHub repository secrets.

## 9. Current implementation boundary

This layer now extracts source declarations from the approved Source Ledger and local Connect roots, registers existing Connect handlers, maps duplicates, records invocation outcomes and runs guarded dependency graphs for supported tasks. It does not yet:
- Perform full semantic/compiler analysis for every language.
- Import/execute arbitrary repository functions or synthesize and trust new executable adapters automatically.
- Provide a generic outbound MCP connector for every external MCP server.
- Instrument every provider's underlying token-level or billing cost.
- Run a fully general-purpose arbitrary task DAG across every endpoint.
- Execute remote or local shell commands, publish sites or perform destructive operations without a separately designed, scoped approval system.
- Replace human or domain-specific verification with a generic success flag.

The safe extension path is: inspect source, map existing functionality, review provenance/licence and typed inputs/outputs, write a version-controlled Connect adapter, test it, register permissions/risk and observe telemetry.
