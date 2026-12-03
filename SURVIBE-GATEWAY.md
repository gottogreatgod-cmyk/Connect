# Survibe Gateway integration

Connect keeps its existing specialist Studio, Builder, Agent, Copilot, catalogue, templates, module library and MCP tool names. Provider execution is delegated to the Survibe control plane.

## Authority boundary

- Survibe is the single execution gateway and command registry.
- Connect may plan specialist workflows and render the existing UI, but it does not own provider credentials, an independent provider registry, an approval ledger, a budget ledger or a second model router.
- Connect forwards the authenticated request's existing `Authorization: Bearer …` header unchanged to Survibe. It does not derive identity from request JSON, user-controlled headers or a server-side fallback token.
- The gateway accepts only a fixed command allow-list. Connect callers cannot choose a provider URL, credential, permission grant or alternate host.
- If the gateway URL, caller bearer or upstream HostPort authorization is unavailable, the request fails closed. There is no local SDK fallback.

## Configuration

Set the server-side environment variable:

```sh
SURVIBE_GATEWAY_URL=https://<your-survibe-origin>
```

The value must be an HTTPS origin without a path, query, fragment, username or password. HTTP is accepted only for localhost during non-production development.

The bearer received by the Connect API must be verifiable by the configured Survibe host. Routes accept either an explicit `Authorization: Bearer …` header or the same-origin `survibe_access_token` cookie. For browser use, the Survibe sign-in/session issuer must set that cookie as `HttpOnly; Secure; SameSite=Lax; Path=/` (and rotate/expire it according to the Survibe session policy). Connect only reads the cookie server-side and forwards its value as the bearer; JavaScript cannot read it. This repository branch does not yet include a sign-in issuer or a Connect-to-Survibe account-linking screen, so that deployment integration remains required. Do not accept a token from request JSON or place it in localStorage/sessionStorage. Do not copy a provider API key into Connect environment variables. Provider profiles and provider credentials belong in Survibe's HostPort-backed provider vault.

## Command allow-list

| Legacy Connect surface | Survibe command |
|---|---|
| Chat completion / Copilot planning / agent model call | `connect.ai.chat` |
| Web search | `connect.ai.search` |
| Image search | `connect.ai.search` with `engine: image` and the Brave provider profile |
| Public page reader | `connect.ai.reader` |
| Image generation | `connect.ai.image` |
| Video submission | `connect.ai.video.submit` |
| Video polling | `connect.ai.video.poll` |
| Text-to-speech | `connect.ai.tts` |
| Speech recognition | `connect.ai.asr` |
| Vision analysis | `connect.ai.vlm` |

The compatibility facade in `src/lib/survibe-sdk.ts` maps historic Connect SDK call shapes to these command IDs. It is an API-shape adapter only; it is not an independent provider runtime.

## MCP, agent and Copilot routing

- REST AI/media endpoints call the compatibility facade and retain the existing Connect response shapes.
- The Growth OS agent loop and legacy `/api/orchestrator` pipeline create request-scoped Survibe clients and forward the original bearer. The legacy page-analyze tool uses Survibe's page-reader command rather than performing its own URL fetch.
- Copilot planner, reader, search and image actions use the same request-scoped Survibe client. Copilot job IDs are partitioned by a SHA-256 digest of the caller bearer; the bearer itself is not stored.
- MCP tool calls forward the MCP request's Authorization header into every internal REST route call. The MCP CORS contract explicitly permits Authorization.
- Image and video job polling also uses the bearer digest as its scope key. A job ID alone cannot read another caller's result.

## Approval, budgets and receipts

The Connect proxy returns Survibe approval-required status and approval ID when a synchronous command is pending approval. Async image/video and Copilot jobs surface the same approval-required state in their job status. The approval is performed by Survibe, never in Connect.

Provider keys are resolved by Survibe HostPort only. Provider usage and actual/configured/unpriced cost are reported and settled by Survibe. Connect never records provider credentials or makes a local spending decision.

## Transitional limits

This migration removes the direct provider SDK path from the migrated REST, Copilot, agent-loop, shared LLM helper and MCP call paths. It does not make the entire Connect application production-ready by itself:

- Connect async job records remain process-local. Their reads are caller-scoped, but restart recovery, durable cancellation and automatic approval resume require Survibe's durable workflow HostPort.
- The compatibility chat streaming surface currently yields a completed verified answer, not native token deltas. Streaming transport belongs to a later HostPort increment.
- Connect can execute provider calls only when the configured Survibe deployment has an active production HostPort, provider profiles, identity/permission mapping, approvals and budget settlement.
- Image/video provider support still depends on the selected Survibe provider profile having the required model and video endpoint configuration.

## Required verification

Run:

```sh
bun test tests/survibe-gateway.test.ts
```

The test suite verifies fixed-origin routing, caller bearer forwarding, allow-list enforcement, approval-required propagation and the legacy SDK compatibility facade. Production certification additionally requires staging tests against the persistent Survibe HostPort and real provider sandboxes.
