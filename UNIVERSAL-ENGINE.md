# Connect Universal Engine

This integration keeps the existing Growth OS / Connect shell, template registry,
module catalogue, skill registry, Builder, Agent Chat, APIs and MCP endpoint.
The Universal Engine is a shared intelligence layer, not a replacement UI.

## Task discovery

Every Agent Engine request scans the complete local capability catalogue:
registered skills, website templates, live module catalogue, the 344-entry
module playbook, source-ledger repositories, framework target profiles and
cross-cutting engine domains. In addition, the source crawler reads approved
SKILL.md / AGENTS.md files and relevant Markdown skill, persona, prompt and
workflow documents from the nine repositories in the Source Ledger and from
local skills/extensions directories. It extracts the functions described,
headings, declared tool names, inferred task intents, source revision, licence,
checksum and import timestamp. The active index is persisted under a dedicated namespace in Connect's
existing Memory table, keyed by stable skill identity. Historical content
versions are retained separately by identity plus SHA-256 checksum. A
transient source failure does not erase the last indexed copy.

The discovery and catalogue surfaces are:

- GET /api/universal?q=... — ranked task discovery.
- GET /api/universal?catalogue=1&limit=100&offset=0 — paginated unified capability catalogue.
- Add `kind`, `taskIntent`, `integration` and `q` parameters to filter the catalogue.
- GET /api/universal?status=1 — crawl and persistence status.
- POST /api/universal with `{ "query": "...", "taskHint": "website-build" }` — ranked task discovery.
- POST `{ "refresh": true }` with `Authorization: Bearer $CONNECT_UNIVERSAL_REFRESH_TOKEN` — force a crawl.
- MCP tool `universal_discover` on the existing `/api/mcp` server uses the same async discovery path.


## Automatic skill ingestion and weighting

The crawler works from the existing Source Ledger; it does not scan arbitrary
user-supplied URLs or run code from imported repositories.

Default refresh behavior:
- Local `skills/`, `extensions/` and present Source Ledger clone directories:
  refresh after a 5-minute process cache window (default cap: 2,000 documents / 20,000 files).
- Approved public GitHub repositories listed in `ALL_SOURCE_REPOS`:
  refresh after a 6-hour cache window (default caps: 300 documents per repository / 1,500 documents total).
- GitHub Actions can trigger an additional refresh every six hours after
  deployment, when both `CONNECT_UNIVERSAL_REFRESH_URL` and
  `CONNECT_UNIVERSAL_REFRESH_TOKEN` are configured as repository secrets.
- The deployed app uses `CONNECT_GITHUB_TOKEN` (or `GITHUB_TOKEN`) for higher
  GitHub API rate limits. Remote crawling can be disabled with
  `CONNECT_UNIVERSAL_REMOTE_CRAWL=false`.

The parser extracts markdown frontmatter, names, descriptions, headings,
instruction bullets/functions, declared tool names, inferred tags and task
intents (website build/audit, repository analysis, research, content, media,
automation, integration and data processing). Every document has a SHA-256 checksum and provenance. The existing
Memory table stores a versioned snapshot keyed by skill identity plus checksum,
so the latest indexed skill can survive a process restart and old content
versions remain addressable in the index store.

**Weighted selection** exposes a score and breakdown for every selected
candidate:

| Signal | Weight |
|---|---:|
| Request relevance | 30% |
| Task-intent fit | 20% |
| Input-schema fit | 10% |
| Runtime readiness | 15% |
| Provenance / source quality | 10% |
| Historical reliability | 10% |
| Cost / latency efficiency | 5% |

Unknown input schemas, invocation success rates, cost and latency are scored
neutral (50%) rather than invented. Candidates can contribute measured schema,
reliability and efficiency values when those signals become available from
trusted adapters and invocation telemetry. Mandatory workflow coverage entries
are included as explicit coverage constraints, but their scores are not falsified.

**Integration decision is separate from discovery:**
- `execute`: an existing, trusted Connect capability with a real handler/route.
- `inject-guidance`: a discovered instruction document that can guide planning.
- `adapter-candidate`: a document declares tool use or a reusable function
  that should be mapped to a typed Connect capability, schema and tested adapter.
- `manual-review`: insufficient metadata or unclear provenance.

A discovered skill document is never executable merely because its Markdown
contains shell commands, code or an `allowed-tools` declaration. It is passed
to the planner as bounded, untrusted guidance only. A trusted, version-controlled
adapter must supply the actual implementation; the shared runtime will then
check its schema, dependencies, permissions and approvals.

Crawl safety limits prevent oversized repositories from blocking requests.
The defaults can be raised through `CONNECT_UNIVERSAL_MAX_LOCAL_FILES`,
`CONNECT_UNIVERSAL_MAX_LOCAL_SKILLS`,
`CONNECT_UNIVERSAL_MAX_REMOTE_SKILLS_PER_REPO`,
`CONNECT_UNIVERSAL_MAX_REMOTE_SKILLS_TOTAL`, and
`CONNECT_UNIVERSAL_MAX_PERSISTED_SKILLS` (each has a hard ceiling in code).
Truncation and fetch failures are returned in crawler status; they are never
reported as a complete crawl.


## Website quality gate

The Copilot module-building pipeline now records discovery, composition audit
and improvement-plan stages. Its deterministic audit checks module/variant
catalogue integrity, buyer-journey section coverage, header/footer presence,
composition size, placeholder content, unsafe script/URL patterns in module
props, image-alt readiness and whether page-level SEO metadata is represented.

The audit is intentionally labelled module-composition. It does NOT claim to
have tested final HTML, browser behavior, live crawlability, dependency
vulnerabilities, TLS, headers, Lighthouse, Core Web Vitals or penetration
testing. Those checks require a rendered site, concrete adapters and, for
dynamic security work, an authorized staging target.

## Local-first model configuration

The Agent Engine and Copilot text-planning calls use an Ollama-compatible local
provider when configured:

CONNECT_LOCAL_LLM_URL=http://127.0.0.1:11434
CONNECT_LOCAL_LLM_MODEL=qwen2.5:7b

Remote fallback is off by default when a local endpoint is configured.
To explicitly permit fallback to the existing Z.ai provider:

CONNECT_ALLOW_REMOTE_MODEL_FALLBACK=true

When no local endpoint is configured, Connect retains the existing Z.ai model
behavior for compatibility. Media generation and other pre-existing AI
endpoints retain their own provider behavior in this first integration pass.

## Safety and evidence

- Discovery itself is read-only.
- The planner receives ranked candidates, not arbitrary execution authority.
- The existing UI and action routing remain unchanged.
- The Copilot quality result separates passed, warning, failed and not-run checks.
- Production security testing, publishing and destructive operations are not
  automated by this change.


## Uploaded workspace compatibility

The uploaded workspace supplied the addressable `connect://` capability
concept, the framework registry taxonomy (web, backend, protocol, runtime and
data), and an earlier MCP catalog. This integration carries those concepts
forward as framework target profiles and source/capability metadata inside the
current GitHub product.

The old workspace's runtime included illustrative/mock outputs for several
web-search, image, HTTP, code-run and MCP handlers, including generic echo
fallbacks. Those responses were not transplanted into the live application.
A framework target is marked advisory until a concrete, tested runtime adapter
exists; a source repository is a provenance/reference record, not an executable
tool. The separate older workspace UI is intentionally not copied because the
latest GitHub Connect UI remains the product core.

## First integration milestone boundaries

This commit connects catalogue-wide discovery to the Agent Engine, ordinary
AI chat, Website Copilot and the existing inbound MCP server. It does not yet
implement outbound MCP server connection management, a generic executable
framework-adapter SDK, autonomous DAG scheduling across every existing API
route, live rendered-page crawling, external SEO data providers, Lighthouse,
browser E2E, dependency scanning or dynamic penetration testing. Those require
real adapters and explicit runtime/policy boundaries; the new discovery
catalogue must not represent them as already executed.


The MCP surface exposes both `universal_discover` (task-ranked selection) and
`universal_catalogue` (filtered, paginated inventory). The REST catalogue
endpoint is `GET /api/universal?catalogue=1&limit=100&offset=0`; supported
filters are `q`, `kind`, `taskIntent` and `integration`. Catalogue pages
omit long raw instruction bodies; task discovery injects a bounded excerpt from
selected documents into the existing planner.
