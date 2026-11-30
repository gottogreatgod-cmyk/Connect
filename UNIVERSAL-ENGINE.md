# Connect Universal Engine

This integration keeps the existing Growth OS / Connect shell, template registry,
module catalogue, skill registry, Builder, Agent Chat, APIs and MCP endpoint.
The Universal Engine is a shared intelligence layer, not a replacement UI.

## Task discovery

Every Agent Engine request scans the complete local capability catalogue:
registered skills, website templates, live module catalogue, the 344-entry
module playbook, source-ledger repositories, framework target profiles and
cross-cutting engine domains. It ranks relevant matches and injects the selected
capability context into the existing planner. Discovery is broad; execution
remains selective and policy bounded. The trace reports catalogue size and
selected candidates. Framework/source entries are advisory profiles, not claims
that a runnable adapter is installed.

The read-only discovery surface is:

- GET /api/universal?q=...
- POST /api/universal with {"query":"...", "taskHint":"website-build"}
- MCP tool universal_discover on the existing /api/mcp server.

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
