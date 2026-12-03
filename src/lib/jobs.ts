/**
 * Generic in-memory job store for long-running AI pipelines. The Next.js dev
 * server is a long-lived process, so module-level state persists across
 * requests. Long work must never block the HTTP response — the gateway in
 * front of this app times out long requests and returns HTML error pages, so
 * every slow pipeline (image generation, copilot builds, video) runs through
 * this store: POST starts a job and returns an id instantly, GET polls.
 */

export type JobStatus = 'pending' | 'done' | 'error' | 'approval_required'

export interface Job<T = unknown> {
  /** Opaque SHA-256 partition of an authenticated Survibe bearer. */
  scopeKey: string
  status: JobStatus
  result?: T
  error?: string
  approvalId?: string
  createdAt: number
}

export type SkillId =
  | 'llm'
  | 'search'
  | 'page-reader'
  | 'vlm'
  | 'asr'
  | 'tts'
  | 'image-gen'
  | 'image-search'
  | 'video'

export interface PipelineStep {
  skill: SkillId
  label: string
  status: 'pending' | 'running' | 'done' | 'error'
  detail?: string
}

export interface PipelineJob extends Job {
  steps: PipelineStep[]
}

const JOB_TTL_MS = 20 * 60 * 1000

const jobs = new Map<string, PipelineJob>()

function pruneJobs() {
  const now = Date.now()
  for (const [id, job] of jobs) {
    if (now - job.createdAt > JOB_TTL_MS) jobs.delete(id)
  }
}

export function createPipelineJob(steps: PipelineStep[], scopeKey: string): string {
  pruneJobs()
  const id = crypto.randomUUID()
  jobs.set(id, { status: 'pending', steps, scopeKey, createdAt: Date.now() })
  return id
}

export function getPipelineJob(id: string): PipelineJob | undefined {
  pruneJobs()
  return jobs.get(id)
}

/** Request-facing read: a job id alone is never sufficient to read another caller's output. */
export function getPipelineJobForScope(id: string, scopeKey: string): PipelineJob | undefined {
  pruneJobs()
  const job = jobs.get(id)
  return job && job.scopeKey === scopeKey ? job : undefined
}

export function updateStep(jobId: string, index: number, patch: Partial<PipelineStep>) {
  const job = jobs.get(jobId)
  if (!job) return
  const step = job.steps[index]
  if (!step) return
  job.steps[index] = { ...step, ...patch }
}

export function finishJob(jobId: string, result: unknown) {
  const job = jobs.get(jobId)
  if (!job) return
  job.status = 'done'
  job.result = result
}

export function requirePipelineApproval(jobId: string, approvalId: string | undefined, error: string) {
  const job = jobs.get(jobId)
  if (!job) return
  job.status = 'approval_required'
  job.error = error
  if (approvalId) job.approvalId = approvalId
}

export function failJob(jobId: string, error: string) {
  const job = jobs.get(jobId)
  if (!job) return
  job.status = 'error'
  job.error = error
}
