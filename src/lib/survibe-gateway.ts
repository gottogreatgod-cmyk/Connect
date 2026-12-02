import { createHash } from "node:crypto";

export const SURVIBE_COMMANDS = [
  "connect.ai.chat",
  "connect.ai.search",
  "connect.ai.reader",
  "connect.ai.image",
  "connect.ai.video.submit",
  "connect.ai.video.poll",
  "connect.ai.tts",
  "connect.ai.asr",
  "connect.ai.vlm",
] as const;

export type SurvibeCommandId = (typeof SURVIBE_COMMANDS)[number];

export class SurvibeGatewayError extends Error {
  constructor(
    message: string,
    readonly status = 502,
    readonly approvalRequired = false,
    readonly approvalId?: string,
    readonly receipt?: unknown,
  ) {
    super(message);
    this.name = "SurvibeGatewayError";
  }
}

function gatewayUrl(): string {
  const configured = process.env.SURVIBE_GATEWAY_URL?.trim();
  if (!configured) {
    throw new SurvibeGatewayError("SURVIBE_GATEWAY_URL is not configured; Connect provider execution is disabled.", 503);
  }
  let url: URL;
  try { url = new URL(configured); }
  catch { throw new SurvibeGatewayError("SURVIBE_GATEWAY_URL must be an absolute HTTPS origin.", 503); }
  const localHttp = process.env.NODE_ENV !== "production"
    && url.protocol === "http:"
    && ["localhost", "127.0.0.1", "::1"].includes(url.hostname);
  if (url.protocol !== "https:" && !localHttp) {
    throw new SurvibeGatewayError("The Survibe gateway must use HTTPS outside local development.", 503);
  }
  if (url.username || url.password || url.search || url.hash || (url.pathname !== "/" && url.pathname !== "")) {
    throw new SurvibeGatewayError("SURVIBE_GATEWAY_URL must be a clean origin without credentials, path, query or fragment.", 503);
  }
  return url.origin;
}

export function requireSurvibeAuthorization(value: string | null | undefined): string {
  const authorization = value?.trim() || "";
  if (!/^Bearer\s+[^\s]+$/i.test(authorization)) {
    throw new SurvibeGatewayError("An authenticated Survibe bearer is required for provider execution.", 401);
  }
  return authorization;
}

/** Opaque local job partition. The bearer itself is never persisted. */

/**
 * Resolve the caller's Survibe bearer from an explicit Authorization header
 * or a same-origin HttpOnly session cookie. The cookie contains a short-lived
 * Survibe access token, not a provider credential or service token.
 *
 * The Survibe HostPort remains responsible for validating signature, issuer,
 * audience, expiry, tenant and permissions. This adapter does not trust
 * identity claims supplied in JSON or unverified headers.
 */
export function getSurvibeAuthorization(request: Request): string | null {
  const header = request.headers.get("authorization")?.trim();
  if (header && /^Bearer\\s+[^\\s]+$/i.test(header)) return header;

  const cookieHeader = request.headers.get("cookie") || "";
  const cookie = cookieHeader.split(";").map((part) => part.trim())
    .find((part) => part.startsWith("survibe_access_token="));
  if (!cookie) return null;

  const raw = cookie.slice("survibe_access_token=".length);
  let token = raw;
  try { token = decodeURIComponent(raw); } catch { return null; }
  if (!token || /[\\s;,]/.test(token)) return null;
  return /^Bearer\\s+/i.test(token) ? token : "Bearer " + token;
}

export function scopeKeyForAuthorization(value: string | null | undefined): string {
  const authorization = requireSurvibeAuthorization(value);
  return createHash("sha256").update(authorization).digest("hex").slice(0, 40);
}

export async function executeSurvibeGatewayCommand(
  commandId: SurvibeCommandId,
  objective: string,
  input: Record<string, unknown>,
  authorizationValue: string | null | undefined,
  options: { idempotencyKey?: string; timeoutMs?: number } = {},
): Promise<{ output: Record<string, unknown>; receipt: unknown }> {
  if (!SURVIBE_COMMANDS.includes(commandId)) {
    throw new SurvibeGatewayError("The requested command is not in Connect's Survibe allow-list.", 403);
  }
  const authorization = requireSurvibeAuthorization(authorizationValue);
  const maxInputBytes = commandId === "connect.ai.asr" ? 45 * 1024 * 1024
    : commandId === "connect.ai.vlm" ? 16 * 1024 * 1024 : 2 * 1024 * 1024;
  const body = JSON.stringify({
    commandId,
    objective: objective.slice(0, 4000),
    input,
    ...(options.idempotencyKey ? { idempotencyKey: options.idempotencyKey.slice(0, 200) } : {}),
  });
  if (Buffer.byteLength(body, "utf8") > maxInputBytes) {
    throw new SurvibeGatewayError("The command input exceeds the Survibe gateway size limit.", 413);
  }
  let response: Response;
  try {
    response = await fetch(new URL("/api/survibe/execute", gatewayUrl()), {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: authorization, Accept: "application/json" },
      body,
      redirect: "error",
      signal: AbortSignal.timeout(options.timeoutMs ?? 120_000),
    });
  } catch (error) {
    throw new SurvibeGatewayError(
      "The Survibe gateway is unavailable: " + (error instanceof Error ? error.message : "network request failed"),
      503,
    );
  }
  const text = await response.text();
  if (Buffer.byteLength(text, "utf8") > 32 * 1024 * 1024) {
    throw new SurvibeGatewayError("The Survibe gateway response exceeded the size limit.", 502);
  }
  let payload: Record<string, unknown>;
  try {
    const parsed: unknown = text ? JSON.parse(text) : {};
    payload = parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed as Record<string, unknown> : {};
  } catch {
    throw new SurvibeGatewayError("The Survibe gateway returned invalid JSON.", 502);
  }
  const receipt = payload.receipt;
  const approvalId = typeof payload.approvalId === "string" ? payload.approvalId : undefined;
  if (response.status === 202 || payload.approvalRequired === true) {
    throw new SurvibeGatewayError(
      typeof payload.error === "string" ? payload.error : "Survibe approval is required before this provider action can execute.",
      202,
      true,
      approvalId,
      receipt,
    );
  }
  if (!response.ok || payload.ok !== true) {
    throw new SurvibeGatewayError(
      typeof payload.error === "string" ? payload.error : "The Survibe command failed with HTTP " + response.status + ".",
      response.status >= 400 && response.status < 600 ? response.status : 502,
      false,
      undefined,
      receipt,
    );
  }
  const output = payload.output;
  if (!output || typeof output !== "object" || Array.isArray(output)) {
    throw new SurvibeGatewayError("The Survibe command returned no structured output.", 502, false, undefined, receipt);
  }
  return { output: output as Record<string, unknown>, receipt };
}
