import { NextResponse } from "next/server";
import {
  discoverCapabilitiesAsync,
  listCapabilitiesAsync,
  type CapabilityCandidate,
  type UniversalTaskHint,
} from "@/engine/universal";
import { getDiscoveredSkillDocuments, getSkillCrawlerStatus } from "@/engine/universal/skill-crawler";
import { extractRepositoryFunctions, getRepositoryExtractionStatus } from "@/engine/universal/source-extractor";
import { getUniversalTelemetryStatus, recordUsefulnessFeedback } from "@/engine/universal/telemetry";
import { runUniversalOrchestration } from "@/engine/universal/orchestrator";
import { listTrustedAdapters } from "@/engine/universal/adapter-registry";
import "@/engine/universal/connect-adapters";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 120;

const hints: UniversalTaskHint[] = ["website-build", "website-audit", "repository", "coding", "research", "content", "media", "automation", "integration", "data", "general"];

function parseHint(value: unknown): UniversalTaskHint | undefined {
  return typeof value === "string" && hints.includes(value as UniversalTaskHint)
    ? value as UniversalTaskHint
    : undefined;
}
function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === "object" && !Array.isArray(value));
}
function bearerMatches(request: Request, variable: string): boolean {
  const expected = process.env[variable];
  const supplied = (request.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  return Boolean(expected && supplied.length === expected.length && supplied === expected);
}
function statusPayload() {
  return {
    ok: true,
    endpoint: "/api/universal",
    methods: ["GET", "POST"],
    taskHints: hints,
    crawler: getSkillCrawlerStatus(),
    sourceExtraction: getRepositoryExtractionStatus(),
    registeredAdapters: listTrustedAdapters().length,
    description: "Unified Connect capability index: approved skill documents, static repository symbols, typed first-party adapters, compatibility matches and telemetry. Imported code remains non-executable until reviewed and registered.",
    actions: ["discover", "extract", "adapters", "telemetry", "orchestrate", "feedback", "refresh"],
  };
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  if (url.searchParams.get("adapters") === "1") {
    return NextResponse.json({ ok: true, adapters: listTrustedAdapters() }, { headers: { "Cache-Control": "no-store" } });
  }
  if (url.searchParams.get("telemetry") === "1") {
    return NextResponse.json({ ok: true, telemetry: await getUniversalTelemetryStatus() }, { headers: { "Cache-Control": "no-store" } });
  }
  if (url.searchParams.get("extract") === "1") {
    const extraction = await extractRepositoryFunctions({
      includeRemote: url.searchParams.get("remote") !== "false",
      limit: Number(url.searchParams.get("limit")) || 500,
    });
    const limit = Math.max(1, Math.min(500, Number(url.searchParams.get("limit")) || 100));
    return NextResponse.json({
      ok: true,
      status: extraction.status,
      symbols: extraction.symbols.slice(0, limit),
      note: "Static code metadata only. No repository code was imported or executed.",
    }, { headers: { "Cache-Control": "no-store" } });
  }
  if (url.searchParams.get("catalogue") === "1") {
    const kind = url.searchParams.get("kind") as CapabilityCandidate["kind"] | null;
    const integration = url.searchParams.get("integration") as CapabilityCandidate["integrationMode"] | null;
    const page = await listCapabilitiesAsync({
      query: url.searchParams.get("q") || undefined,
      kind: kind || undefined,
      taskIntent: url.searchParams.get("taskIntent") || undefined,
      integration: integration || undefined,
      limit: Number(url.searchParams.get("limit")) || 50,
      offset: Number(url.searchParams.get("offset")) || 0,
    });
    return NextResponse.json({ ok: true, catalogue: page }, { headers: { "Cache-Control": "no-store" } });
  }
  if (url.searchParams.get("status") === "1" || !url.searchParams.has("q")) {
    return NextResponse.json(statusPayload(), { headers: { "Cache-Control": "no-store" } });
  }
  const query = (url.searchParams.get("q") || "").trim();
  if (!query) return NextResponse.json({ ok: false, error: "q is required" }, { status: 400 });
  const discovery = await discoverCapabilitiesAsync(query, {
    taskHint: parseHint(url.searchParams.get("taskHint")),
    limit: Number(url.searchParams.get("limit")) || undefined,
  });
  return NextResponse.json({ ok: true, discovery }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null) as Record<string, unknown> | null;
  const action = typeof body?.action === "string" ? body.action : "discover";
  const query = typeof body?.query === "string" ? body.query.trim() : "";

  if (action === "feedback") {
    const eventId = typeof body?.eventId === "string" ? body.eventId : "";
    const usefulnessScore = typeof body?.usefulnessScore === "number" ? body.usefulnessScore : NaN;
    const result = await recordUsefulnessFeedback(eventId, usefulnessScore);
    return NextResponse.json(result, { status: result.ok ? 200 : 400, headers: { "Cache-Control": "no-store" } });
  }

  if (action === "adapters") {
    return NextResponse.json({ ok: true, adapters: listTrustedAdapters() }, { headers: { "Cache-Control": "no-store" } });
  }

  if (action === "telemetry") {
    return NextResponse.json({ ok: true, telemetry: await getUniversalTelemetryStatus() }, { headers: { "Cache-Control": "no-store" } });
  }

  if (action === "extract") {
    const authorizedRefresh = body?.force === true && bearerMatches(request, "CONNECT_UNIVERSAL_REFRESH_TOKEN");
    const extraction = await extractRepositoryFunctions({
      force: authorizedRefresh,
      includeRemote: body?.includeRemote !== false,
      limit: typeof body?.limit === "number" ? Math.max(1, Math.min(10000, body.limit)) : 5000,
    });
    const includeSymbols = body?.includeSymbols === true;
    return NextResponse.json({
      ok: true,
      status: extraction.status,
      ...(includeSymbols ? { symbols: extraction.symbols.slice(0, 1000) } : {}),
      note: "Static code extraction does not execute source code. Symbols remain non-executable until a trusted adapter is reviewed and registered.",
    }, { headers: { "Cache-Control": "no-store" } });
  }

  if (action === "orchestrate") {
    if (!query) return NextResponse.json({ ok: false, error: "query is required for orchestration." }, { status: 400 });
    const authorized = body?.confirmExecution === true && bearerMatches(request, "CONNECT_UNIVERSAL_EXECUTION_TOKEN");
    const requestedIds = Array.isArray(body?.approvedAdapterIds)
      ? body!.approvedAdapterIds.filter((item): item is string => typeof item === "string").slice(0, 20)
      : [];
    const approvedAdapterIds = authorized ? requestedIds : [];
    const grantedPermissions = authorized
      ? [...new Set(listTrustedAdapters()
          .filter((adapter) => approvedAdapterIds.includes(adapter.contract.id))
          .flatMap((adapter) => adapter.contract.permissions))]
      : [];
    const context = isRecord(body?.context) ? body!.context as Record<string, unknown> : {};
    const graph = await runUniversalOrchestration(query, {
      taskHint: parseHint(body?.taskHint),
      context,
      baseUrl: new URL(request.url).origin,
      execute: body?.execute !== false,
      approvedAdapterIds,
      grantedPermissions,
    });
    return NextResponse.json({
      ok: graph.status !== "failed",
      orchestration: graph,
      executionAuthorized: authorized,
      note: authorized
        ? "Only explicitly listed, registered adapters with declared permissions were authorized."
        : "Read-only adapters may run. Costed or side-effectful adapters remain pending approval; execution requires CONNECT_UNIVERSAL_EXECUTION_TOKEN and an explicit adapter allow-list.",
    }, { headers: { "Cache-Control": "no-store" } });
  }

  if (body?.refresh === true || action === "refresh") {
    if (!bearerMatches(request, "CONNECT_UNIVERSAL_REFRESH_TOKEN")) {
      return NextResponse.json({ ok: false, error: "A valid refresh token is required." }, { status: 403 });
    }
    const [crawl, code] = await Promise.all([
      getDiscoveredSkillDocuments({ force: true }),
      extractRepositoryFunctions({ force: true }),
    ]);
    if (!query) return NextResponse.json({ ok: true, crawler: crawl.status, sourceExtraction: code.status }, { headers: { "Cache-Control": "no-store" } });
  }

  if (!query) {
    return NextResponse.json({ ok: false, error: "query is required unless performing an authorized refresh or another named action." }, { status: 400 });
  }
  const context = isRecord(body?.context)
    ? Object.fromEntries(Object.entries(body!.context as Record<string, unknown>)
        .filter(([, value]) => typeof value === "string")
        .map(([key, value]) => [key, String(value)]))
    : undefined;
  const discovery = await discoverCapabilitiesAsync(query, { taskHint: parseHint(body?.taskHint), context });
  return NextResponse.json({ ok: true, discovery }, { headers: { "Cache-Control": "no-store" } });
}
