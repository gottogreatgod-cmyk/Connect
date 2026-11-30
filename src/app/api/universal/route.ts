import { NextResponse } from "next/server";
import { discoverCapabilities, type UniversalTaskHint } from "@/engine/universal";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const hints: UniversalTaskHint[] = ["website-build", "website-audit", "repository", "general"];

export async function GET(request: Request) {
  const url = new URL(request.url);
  const query = (url.searchParams.get("q") || "").trim();
  if (!query) {
    return NextResponse.json({
      ok: true,
      endpoint: "/api/universal",
      methods: ["GET", "POST"],
      taskHints: hints,
      description: "Read-only catalogue-wide Connect capability discovery. Pass ?q=... to retrieve ranked matches.",
    });
  }
  const rawHint = url.searchParams.get("taskHint") as UniversalTaskHint | null;
  const taskHint = rawHint && hints.includes(rawHint) ? rawHint : undefined;
  return NextResponse.json({ ok: true, discovery: discoverCapabilities(query, { taskHint }) }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null) as { query?: unknown; taskHint?: unknown; context?: unknown } | null;
  const query = typeof body?.query === "string" ? body.query.trim() : "";
  if (!query) return NextResponse.json({ ok: false, error: "query is required" }, { status: 400 });
  const taskHint = typeof body?.taskHint === "string" && hints.includes(body.taskHint as UniversalTaskHint) ? body.taskHint as UniversalTaskHint : undefined;
  const context = body?.context && typeof body.context === "object" ? body.context as Record<string, string> : undefined;
  return NextResponse.json({ ok: true, discovery: discoverCapabilities(query, { taskHint, context }) }, { headers: { "Cache-Control": "no-store" } });
}
