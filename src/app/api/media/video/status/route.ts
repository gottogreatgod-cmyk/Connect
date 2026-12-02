import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import { pollVideo } from "@/lib/media/sdk"
import { getSurvibeAuthorization, scopeKeyForAuthorization, SurvibeGatewayError } from "@/lib/survibe-gateway"
import { getMediaVideoProvider, mediaBelongsToScope } from "@/lib/media/scope"

export const maxDuration = 60
export const dynamic = "force-dynamic"

/**
 * GET ?taskId=… → { status, url, mediaId }
 * A task must already have a Survibe-scoped Media row created by this caller.
 * An arbitrary provider task id is never enough to invoke a poll operation.
 */
export async function GET(req: NextRequest) {
  let scopeKey: string
  try { scopeKey = scopeKeyForAuthorization(getSurvibeAuthorization(req)) }
  catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unauthorized." }, { status: 401 })
  }
  const taskId = req.nextUrl.searchParams.get("taskId")
  if (!taskId) return NextResponse.json({ error: "taskId is required" }, { status: 400 })

  try {
    const existing = await db.media.findUnique({ where: { ref: taskId } })
    if (!existing || !(await mediaBelongsToScope(existing.id, scopeKey))) {
      return NextResponse.json({ error: "Unknown video task." }, { status: 404 })
    }
    const providerId = await getMediaVideoProvider(existing.id)
    const result = await pollVideo(taskId, getSurvibeAuthorization(req), providerId)
    if (result.status === "SUCCESS" && result.url) {
      if (existing.status !== "done" || existing.url !== result.url) {
        await db.media.update({
          where: { id: existing.id },
          data: { url: result.url, status: "done" },
        })
      }
    } else if (result.status === "FAIL" && existing.status !== "failed") {
      await db.media.update({ where: { id: existing.id }, data: { status: "failed" } })
    }

    return NextResponse.json(
      { status: result.status, url: result.url, mediaId: existing.id },
      { headers: { "Cache-Control": "private, no-store", "Vary": "Authorization" } },
    )
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    console.error("[media/video/status]", message)
    return NextResponse.json({
      error: message,
      ...(err instanceof SurvibeGatewayError && err.approvalRequired
        ? { approvalRequired: true, ...(err.approvalId ? { approvalId: err.approvalId } : {}) }
        : {}),
    }, { status: err instanceof SurvibeGatewayError ? err.status : 503 })
  }
}
