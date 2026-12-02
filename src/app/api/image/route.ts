import { NextResponse } from "next/server";
import { createSurvibeClient } from "@/lib/survibe-sdk";
import { getSurvibeAuthorization, SurvibeGatewayError, scopeKeyForAuthorization } from "@/lib/survibe-gateway";
import { createJob, failJob, finishJob, getJob, jobView, requireJobApproval } from "@/lib/ai-jobs";

export const dynamic = "force-dynamic";

const SUPPORTED_SIZES = new Set([
  "1024x1024", "768x1344", "864x1152", "1344x768", "1152x864", "1440x720", "720x1440",
]);
const MAX_PROMPT_LENGTH = 1000;

function record(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};
}

/** Legacy /api/image alias. Provider execution and approvals remain in Survibe. */
export async function POST(request: Request) {
  let scopeKey: string;
  try {
    scopeKey = scopeKeyForAuthorization(getSurvibeAuthorization(request));
    const body = await request.json() as { prompt?: string; size?: string };
    const prompt = typeof body.prompt === "string" ? body.prompt.trim() : "";
    if (!prompt) return NextResponse.json({ error: "A prompt is required." }, { status: 400 });
    if (prompt.length > MAX_PROMPT_LENGTH) return NextResponse.json({ error: "Prompt is too long." }, { status: 400 });
    const size = body.size && SUPPORTED_SIZES.has(body.size) ? body.size : "1024x1024";
    const job = createJob("image", scopeKey);
    const authorization = getSurvibeAuthorization(request);

    void (async () => {
      try {
        const client = await createSurvibeClient(authorization);
        const response = await client.images.generations.create({ prompt, size });
        const data = record(Array.isArray(response.data) ? response.data[0] : undefined);
        const base64 = typeof data.base64 === "string" ? data.base64 : "";
        const url = typeof data.url === "string" ? data.url : "";
        if (!base64 && !url) throw new Error("Survibe returned no image output.");
        finishJob(job.id, {
          image: base64 ? "data:image/png;base64," + base64 : url,
          mimeType: "image/png",
        });
      } catch (error) {
        if (error instanceof SurvibeGatewayError && error.approvalRequired) {
          requireJobApproval(job.id, error.approvalId, error.message);
          return;
        }
        failJob(job.id, error instanceof Error ? error.message : "Image generation failed.");
      }
    })();

    return NextResponse.json({ jobId: job.id }, { status: 202 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Could not start image generation." },
      { status: error instanceof SurvibeGatewayError ? error.status : 503 },
    );
  }
}

/** Scope-bound polling; a job id alone cannot read another caller's image. */
export async function GET(request: Request) {
  let scopeKey: string;
  try { scopeKey = scopeKeyForAuthorization(getSurvibeAuthorization(request)); }
  catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unauthorized." }, { status: 401 });
  }
  const jobId = new URL(request.url).searchParams.get("jobId") || "";
  const job = getJob(jobId, scopeKey);
  if (!job) return NextResponse.json({ status: "error", error: "Job not found or expired." }, { status: 404 });
  const view = jobView(job);
  if (job.status === "approval_required") {
    return NextResponse.json({ ...view, status: job.status, approvalRequired: true, approvalId: job.approvalId });
  }
  const result = record(job.result);
  return NextResponse.json({
    ...view,
    status: job.status,
    image: job.status === "done" ? result.image ?? null : null,
    error: job.status === "error" ? job.error ?? null : null,
  });
}
