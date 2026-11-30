import { NextResponse } from "next/server";
import {
  discoverCapabilitiesAsync,
  listCapabilitiesAsync,
  type CapabilityCandidate,
  type UniversalTaskHint,
} from "@/engine/universal";
import { getDiscoveredSkillDocuments, getSkillCrawlerStatus } from "@/engine/universal/skill-crawler";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 120;

const hints: UniversalTaskHint[] = ["website-build", "website-audit", "repository", "coding", "research", "content", "media", "automation", "integration", "data", "general"];

function parseHint(value: unknown): UniversalTaskHint | undefined {
  return typeof value === "string" && hints.includes(value as UniversalTaskHint)
    ? value as UniversalTaskHint
    : undefined;
}

function statusPayload() {
  return {
    ok: true,
    endpoint: "/api/universal",
    methods: ["GET", "POST"],
    taskHints: hints,
    crawler: getSkillCrawlerStatus(),
    description: "Universal discovery indexes skill documents from approved Source Ledger repositories and local skill directories. Refresh is demand-driven with local and remote cache windows.",
  };
}

export async function GET(request: Request) {
  const url = new URL(request.url);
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
  const body = await request.json().catch(() => null) as {
    query?: unknown;
    taskHint?: unknown;
    context?: unknown;
    refresh?: unknown;
  } | null;
  const query = typeof body?.query === "string" ? body.query.trim() : "";
  if (!query && body?.refresh !== true) {
    return NextResponse.json({ ok: false, error: "query is required unless performing an authorized refresh" }, { status: 400 });
  }

  let force = false;
  if (body?.refresh === true) {
    const expected = process.env.CONNECT_UNIVERSAL_REFRESH_TOKEN;
    const supplied = (request.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
    if (!expected || supplied.length !== expected.length || supplied !== expected) {
      return NextResponse.json({ ok: false, error: "A valid refresh token is required." }, { status: 403 });
    }
    force = true;
  }

  if (force) {
    const crawl = await getDiscoveredSkillDocuments({ force: true });
    if (!query) return NextResponse.json({ ok: true, crawler: crawl.status }, { headers: { "Cache-Control": "no-store" } });
  }
  const context = body?.context && typeof body.context === "object"
    ? body.context as Record<string, string>
    : undefined;
  const discovery = await discoverCapabilitiesAsync(query, { taskHint: parseHint(body?.taskHint), context });
  return NextResponse.json({ ok: true, discovery }, { headers: { "Cache-Control": "no-store" } });
}
