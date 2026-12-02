import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import { startVideo, type VideoQuality } from "@/lib/media/sdk"
import { getSurvibeAuthorization, scopeKeyForAuthorization, SurvibeGatewayError } from "@/lib/survibe-gateway"
import { bindMediaToScope, bindMediaVideoProvider } from "@/lib/media/scope"

export const maxDuration = 120
export const dynamic = "force-dynamic"

/** POST { prompt, quality? } → { taskId, mediaId } — starts an async render. */
export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null)
  let scopeKey: string
  try { scopeKey = scopeKeyForAuthorization(getSurvibeAuthorization(req)) }
  catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Unauthorized." }, { status: 401 }) }
  const prompt = typeof body?.prompt === "string" ? body.prompt : ""
  const quality: VideoQuality = body?.quality === "quality" ? "quality" : "speed"

  if (!prompt.trim()) {
    return NextResponse.json({ error: "prompt is required" }, { status: 400 })
  }

  try {
    const task = await startVideo(prompt, quality, true, getSurvibeAuthorization(req))
    const row = await db.media.create({
      data: {
        kind: "video",
        prompt: prompt.slice(0, 500),
        ref: task.taskId,
        url: null,
        mimeType: "video/mp4",
        status: "rendering",
      },
    })
    await bindMediaToScope(row.id, scopeKey)
    await bindMediaVideoProvider(row.id, task.providerId)
    return NextResponse.json({ taskId: task.taskId, mediaId: row.id })
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    console.error("[media/video]", message)
    return NextResponse.json({ error: message, ...(err instanceof SurvibeGatewayError && err.approvalId ? { approvalRequired: true, approvalId: err.approvalId } : {}) }, { status: err instanceof SurvibeGatewayError ? err.status : 503 })
  }
}
