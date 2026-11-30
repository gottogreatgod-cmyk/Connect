/**
 * Privacy-minimizing invocation telemetry and bounded adaptive score weights.
 * The system stores numeric outcomes and capability IDs, never raw prompts or
 * generated payloads.
 */
import { randomUUID } from "node:crypto";
import { db } from "@/lib/db";

export interface ScoreFeatureVector {
  relevance: number;
  intentFit: number;
  schemaFit: number;
  readiness: number;
  provenance: number;
  reliability: number;
  efficiency: number;
}
export interface InvocationTelemetryInput {
  adapterId: string;
  capabilityId?: string;
  success: boolean;
  latencyMs: number;
  costUsd?: number;
  usefulnessScore?: number;
  scoreBreakdown?: ScoreFeatureVector;
  errorClass?: string;
  traceId?: string;
}
export interface InvocationTelemetryEvent extends InvocationTelemetryInput {
  id: string;
  createdAt: string;
}
export interface AdapterTelemetrySummary {
  adapterId: string;
  invocations: number;
  successes: number;
  failures: number;
  reliabilityScore: number;
  averageLatencyMs: number;
  averageCostUsd?: number;
  averageUsefulness?: number;
  efficiencyScore?: number;
  lastInvokedAt: string;
}

export const BASE_SCORE_WEIGHTS: ScoreFeatureVector = {
  relevance: 0.30,
  intentFit: 0.20,
  schemaFit: 0.10,
  readiness: 0.15,
  provenance: 0.10,
  reliability: 0.10,
  efficiency: 0.05,
};
const EVENT_SCOPE = "connect-universal-invocations";
const WEIGHT_SCOPE = "connect-universal-score-weights";
const PROFILE_KEY = "profile";
const MAX_EVENTS = 1200;
const clamp = (value: number, min = 0, max = 1) => Math.max(min, Math.min(max, value));

function validFeatureVector(value: unknown): value is ScoreFeatureVector {
  if (!value || typeof value !== "object") return false;
  const item = value as Record<string, unknown>;
  return Object.keys(BASE_SCORE_WEIGHTS).every((key) => typeof item[key] === "number" && Number.isFinite(item[key]));
}
function sanitizeInput(input: InvocationTelemetryInput): InvocationTelemetryInput {
  return {
    adapterId: input.adapterId.slice(0, 120),
    ...(input.capabilityId ? { capabilityId: input.capabilityId.slice(0, 160) } : {}),
    success: Boolean(input.success),
    latencyMs: Math.max(0, Math.min(120_000, Math.floor(input.latencyMs || 0))),
    ...(typeof input.costUsd === "number" && Number.isFinite(input.costUsd) && input.costUsd >= 0
      ? { costUsd: Math.min(1_000_000, input.costUsd) } : {}),
    ...(typeof input.usefulnessScore === "number" && input.usefulnessScore >= 1 && input.usefulnessScore <= 5
      ? { usefulnessScore: input.usefulnessScore } : {}),
    ...(validFeatureVector(input.scoreBreakdown) ? { scoreBreakdown: input.scoreBreakdown } : {}),
    ...(input.errorClass ? { errorClass: input.errorClass.replace(/[^A-Za-z0-9_.-]/g, "").slice(0, 80) } : {}),
    ...(input.traceId ? { traceId: input.traceId.slice(0, 100) } : {}),
  };
}

export async function recordInvocationTelemetry(input: InvocationTelemetryInput): Promise<InvocationTelemetryEvent | null> {
  const clean = sanitizeInput(input);
  const event: InvocationTelemetryEvent = {
    ...clean,
    id: randomUUID(),
    createdAt: new Date().toISOString(),
  };
  try {
    await db.memory.create({
      data: {
        scope: EVENT_SCOPE,
        key: event.id,
        body: JSON.stringify(event),
      },
    });
    return event;
  } catch {
    // Runtime behavior must not fail because analytics persistence is down.
    return null;
  }
}

export async function recordUsefulnessFeedback(eventId: string, usefulnessScore: number): Promise<{ ok: boolean; error?: string }> {
  if (!eventId || eventId.length > 100) return { ok: false, error: "A valid telemetry event id is required." };
  if (!Number.isFinite(usefulnessScore) || usefulnessScore < 1 || usefulnessScore > 5) {
    return { ok: false, error: "usefulnessScore must be a number from 1 to 5." };
  }
  try {
    const row = await db.memory.findUnique({
      where: { scope_key: { scope: EVENT_SCOPE, key: eventId } },
    });
    if (!row) return { ok: false, error: "Telemetry event was not found." };
    const event = JSON.parse(row.body) as InvocationTelemetryEvent;
    event.usefulnessScore = usefulnessScore;
    await db.memory.update({
      where: { scope_key: { scope: EVENT_SCOPE, key: eventId } },
      data: { body: JSON.stringify(event) },
    });
    return { ok: true };
  } catch {
    return { ok: false, error: "Telemetry feedback could not be saved." };
  }
}

async function loadEvents(limit = MAX_EVENTS): Promise<InvocationTelemetryEvent[]> {
  try {
    const rows = await db.memory.findMany({
      where: { scope: EVENT_SCOPE },
      orderBy: { updatedAt: "desc" },
      take: Math.max(1, Math.min(MAX_EVENTS, limit)),
    });
    const output: InvocationTelemetryEvent[] = [];
    for (const row of rows) {
      try {
        const value = JSON.parse(row.body) as InvocationTelemetryEvent;
        if (value?.adapterId && typeof value.success === "boolean" && typeof value.latencyMs === "number") output.push(value);
      } catch {
        // Skip malformed records; do not make a telemetry read fail.
      }
    }
    return output;
  } catch {
    return [];
  }
}

export async function getAdapterTelemetrySummaries(): Promise<AdapterTelemetrySummary[]> {
  const events = await loadEvents();
  const grouped = new Map<string, InvocationTelemetryEvent[]>();
  for (const event of events) grouped.set(event.adapterId, [...(grouped.get(event.adapterId) || []), event]);
  const raw = [...grouped.entries()].map(([adapterId, items]) => {
    const successes = items.filter((item) => item.success).length;
    const costValues = items.flatMap((item) => typeof item.costUsd === "number" ? [item.costUsd] : []);
    const usefulness = items.flatMap((item) => typeof item.usefulnessScore === "number" ? [item.usefulnessScore] : []);
    return {
      adapterId,
      invocations: items.length,
      successes,
      failures: items.length - successes,
      reliabilityScore: clamp((successes + 2) / (items.length + 4)),
      averageLatencyMs: Math.round(items.reduce((sum, item) => sum + item.latencyMs, 0) / Math.max(1, items.length)),
      averageCostUsd: costValues.length ? costValues.reduce((sum, value) => sum + value, 0) / costValues.length : undefined,
      averageUsefulness: usefulness.length ? usefulness.reduce((sum, value) => sum + value, 0) / usefulness.length : undefined,
      lastInvokedAt: items.map((item) => item.createdAt).sort().at(-1) || new Date(0).toISOString(),
    };
  });
  const latencyValues = raw.map((item) => item.averageLatencyMs);
  const costValues = raw.flatMap((item) => typeof item.averageCostUsd === "number" ? [item.averageCostUsd] : []);
  const minLatency = Math.min(...latencyValues, 0);
  const maxLatency = Math.max(...latencyValues, 1);
  const minCost = Math.min(...costValues, 0);
  const maxCost = Math.max(...costValues, 1);
  return raw.map((item) => {
    const latencyEfficiency = maxLatency === minLatency ? 0.5 : 1 - (item.averageLatencyMs - minLatency) / (maxLatency - minLatency);
    const costEfficiency = typeof item.averageCostUsd !== "number" || maxCost === minCost
      ? undefined
      : 1 - (item.averageCostUsd - minCost) / (maxCost - minCost);
    return {
      ...item,
      ...(costEfficiency === undefined
        ? { efficiencyScore: clamp(latencyEfficiency) }
        : { efficiencyScore: clamp((latencyEfficiency + costEfficiency) / 2) }),
    };
  });
}

function normalizedWeights(value: ScoreFeatureVector): ScoreFeatureVector {
  const entries = Object.entries(value) as Array<[keyof ScoreFeatureVector, number]>;
  const safe = Object.fromEntries(entries.map(([key, weight]) => [key, clamp(weight, 0.001, 0.8)])) as ScoreFeatureVector;
  const total = Object.values(safe).reduce((sum, weight) => sum + weight, 0);
  return Object.fromEntries(entries.map(([key]) => [key, safe[key] / total])) as ScoreFeatureVector;
}

export async function getAdaptiveScoreWeights(): Promise<{
  weights: ScoreFeatureVector;
  learned: boolean;
  feedbackSamples: number;
  updatedAt?: string;
}> {
  const events = (await loadEvents()).filter((event) => typeof event.usefulnessScore === "number" && validFeatureVector(event.scoreBreakdown));
  if (events.length < 12) return { weights: { ...BASE_SCORE_WEIGHTS }, learned: false, feedbackSamples: events.length };
  let weights = { ...BASE_SCORE_WEIGHTS };
  // Online gradient descent against explicit 1–5 usefulness feedback.
  // Weights stay within ±50% of their base allocation, then are normalized.
  const lower = Object.fromEntries(Object.entries(BASE_SCORE_WEIGHTS).map(([key, value]) => [key, value * 0.5])) as ScoreFeatureVector;
  const upper = Object.fromEntries(Object.entries(BASE_SCORE_WEIGHTS).map(([key, value]) => [key, Math.min(0.8, value * 1.5)])) as ScoreFeatureVector;
  const learningRate = 0.035;
  for (const event of events.slice(0, 500).reverse()) {
    const feature = event.scoreBreakdown!;
    const prediction = Object.keys(weights).reduce((sum, key) => {
      const field = key as keyof ScoreFeatureVector;
      return sum + weights[field] * clamp(feature[field]);
    }, 0);
    const target = clamp((event.usefulnessScore! - 1) / 4);
    const error = target - prediction;
    for (const key of Object.keys(weights) as Array<keyof ScoreFeatureVector>) {
      const next = weights[key] + learningRate * error * clamp(feature[key]);
      weights[key] = clamp(next, lower[key], upper[key]);
    }
    weights = normalizedWeights(weights);
  }
  const learned = normalizedWeights(weights);
  const result = { weights: learned, learned: true, feedbackSamples: events.length, updatedAt: new Date().toISOString() };
  try {
    await db.memory.upsert({
      where: { scope_key: { scope: WEIGHT_SCOPE, key: PROFILE_KEY } },
      create: { scope: WEIGHT_SCOPE, key: PROFILE_KEY, body: JSON.stringify(result) },
      update: { body: JSON.stringify(result) },
    });
  } catch {
    // Calculated weights still apply for this request; persistence is optional.
  }
  return result;
}

export async function getUniversalTelemetryStatus() {
  const [events, summaries, weights] = await Promise.all([
    loadEvents(1),
    getAdapterTelemetrySummaries(),
    getAdaptiveScoreWeights(),
  ]);
  return {
    storedEventsAvailable: events.length > 0,
    adaptersObserved: summaries.length,
    adapters: summaries,
    adaptiveWeights: weights,
  };
}
