import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import { getSurvibeAuthorization, scopeKeyForAuthorization } from "@/lib/survibe-gateway"
import { listMediaIdsForScope } from "@/lib/media/scope"

export const dynamic = "force-dynamic"

/** GET ?kind=image|audio|video&take=8 → recent generated media. */
export async function GET(req: NextRequest) {
  let scopeKey: string
  try { scopeKey = scopeKeyForAuthorization(getSurvibeAuthorization(req)) }
  catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Unauthorized." }, { status: 401 }) }
  const kind = req.nextUrl.searchParams.get("kind")
  const take = Math.min(24, Math.max(1, Number(req.nextUrl.searchParams.get("take") ?? 8)))

  const ids = await listMediaIdsForScope(scopeKey)
  if (ids.length === 0) {
    return NextResponse.json({ media: [] }, { headers: { "Cache-Control": "private, no-store", "Vary": "Authorization" } })
  }
  const media = await db.media.findMany({
    where: { id: { in: ids }, ...(kind ? { kind } : {}) },
    orderBy: { createdAt: "desc" },
    take,
    select: {
      id: true,
      kind: true,
      prompt: true,
      mimeType: true,
      url: true,
      status: true,
      createdAt: true,
    },
  })

  return NextResponse.json({
    media: media.map((m) => ({
      id: m.id,
      kind: m.kind,
      prompt: m.prompt,
      mimeType: m.mimeType,
      url: m.url,
      status: m.status,
      pending: m.status === "rendering",
      createdAt: m.createdAt.toISOString(),
    })),
  }, { headers: { "Cache-Control": "private, no-store", "Vary": "Authorization" } })
}
