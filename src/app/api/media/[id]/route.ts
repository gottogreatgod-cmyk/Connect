import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import { getSurvibeAuthorization, scopeKeyForAuthorization } from "@/lib/survibe-gateway"
import { mediaBelongsToScope, releaseMediaScope } from "@/lib/media/scope"

export const dynamic = "force-dynamic"

/**
 * GET /api/media/:id
 *  ?raw=1  → binary payload (image/audio) or redirect to the video url
 *  default → JSON metadata
 */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  let scopeKey: string
  try { scopeKey = scopeKeyForAuthorization(getSurvibeAuthorization(req)) }
  catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Unauthorized." }, { status: 401 }) }
  const { id } = await params
  const media = await db.media.findUnique({ where: { id } }).catch(() => null)
  if (!media || !(await mediaBelongsToScope(id, scopeKey))) {
    return NextResponse.json({ error: "not found" }, { status: 404 })
  }

  if (req.nextUrl.searchParams.get("raw") === "1") {
    if (media.kind === "video") {
      if (!media.url) {
        return NextResponse.json({ error: "still rendering" }, { status: 425 })
      }
      return NextResponse.redirect(media.url, { status: 302, headers: { "Cache-Control": "private, no-store", "Vary": "Authorization" } })
    }
    if (!media.data) {
      return NextResponse.json({ error: "no payload" }, { status: 404 })
    }
    const buffer = Buffer.from(media.data, "base64")
    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type": media.mimeType,
        "Content-Length": String(buffer.length),
        "Cache-Control": "private, no-store",
        "Vary": "Authorization",
      },
    })
  }

  return NextResponse.json({
    id: media.id,
    kind: media.kind,
    prompt: media.prompt,
    mimeType: media.mimeType,
    url: media.url,
    status: media.status,
    pending: media.status === "rendering",
    conversationId: media.conversationId,
    createdAt: media.createdAt.toISOString(),
  }, { headers: { "Cache-Control": "private, no-store", "Vary": "Authorization" } })
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  let scopeKey: string
  try { scopeKey = scopeKeyForAuthorization(getSurvibeAuthorization(req)) }
  catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Unauthorized." }, { status: 401 }) }
  const { id } = await params
  try {
    if (!(await mediaBelongsToScope(id, scopeKey))) return NextResponse.json({ error: "not found" }, { status: 404 })
    await db.media.delete({ where: { id } })
    await releaseMediaScope(id)
    return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "private, no-store", "Vary": "Authorization" } })
  } catch {
    return NextResponse.json({ error: "not found" }, { status: 404 })
  }
}
