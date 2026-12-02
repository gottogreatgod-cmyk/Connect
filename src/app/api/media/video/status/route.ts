import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import { pollVideo } from "@/lib/media/sdk"
import { scopeKeyForAuthorization, SurvibeGatewayError } from "@/lib/survibe-gateway"
import { bindMediaToScope, getMediaVideoProvider, mediaBelongsToScope } from "@/lib/media/scope"

export const maxDuration = 60
export const dynamic = "force-dynamic"

/**
 * GET ?taskId=… → { status, url, mediaId }
 * Completes the persisted Media row the first time the task reports SUCCESS.
 */
export async function GET(req: NextRequest) {
  let scopeKey: string
  try { scopeKey = scopeKeyForAuthorization(req.headers.get("authorization")) }
  catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Unauthorized." }, { status: 401 }) }
  const taskId = req.nextUrl.searchParams.get("taskId")
  if (!taskId) {
    return NextResponse.json({ error: "taskId is required" }, { status: 400 })
  }

  try {
    const existing = await db.media.findUnique({ where: { ref: taskId } })
    if (existing && !(await mediaBelongsToScope(existing.id, scopeKey))) {
      return NextResponse.json({ error: "Unknown video task." }, { status: 404 })
    }
    const providerId = existing ? await getMediaVideoProvider(existing.id) : undefined
    const result = await pollVideo(taskId, req.headers.get("authorization"), providerId)
    let mediaId: string | null = existing?.id ?? null

    if (result.status === "SUCCESS" && result.url) {
      if (existing) {
        mediaId = existing.id
        if (existing.status !== "done" || existing.url !== result.url) {
          await db.media.update({
            where: { id: existing.id },
            data: { url: result.url, status: "done" },
          })
        }
      } else {
        const row = await db.media.create({
          data: {
            kind: "video",
            prompt: "",
            ref: taskId,
            url: result.url,
            mimeType: "video/mp4",
            status: "done",
          },
        })
        await bindMediaToScope(row.id, scopeKey)
        mediaId = row.id
      }
    } else {
      if (result.status === "FAIL" && existing) {
        await db.media.update({ where: { id: existing.id }, data: { status: "failed" } })
      }
    }

    return NextResponse.json({ status: result.status, url: result.url, mediaId })
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    console.error("[media/video/status]", message)
    return NextResponse.json({ error: message, ...(err instanceof SurvibeGatewayError && err.approvalId ? { approvalRequired: true, approvalId: err.approvalId } : {}) }, { status: err instanceof SurvibeGatewayError ? err.status : 503 })
  }
}
