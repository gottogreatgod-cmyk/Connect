/**
 * Typed, trusted Connect capability adapter registry.
 *
 * Only version-controlled Connect code can register an executable handler.
 * Crawled source code and skill documents can suggest adapter candidates but
 * cannot register or execute themselves.
 */

export type JsonPrimitive = string | number | boolean | null;
export interface JsonSchema {
  type?: "object" | "array" | "string" | "number" | "integer" | "boolean" | "null";
  description?: string;
  properties?: Record<string, JsonSchema>;
  required?: string[];
  items?: JsonSchema;
  enum?: JsonPrimitive[];
  minimum?: number;
  maximum?: number;
  minLength?: number;
  maxLength?: number;
  additionalProperties?: boolean;
}

export type AdapterRisk = "read-only" | "external-cost" | "writes-data" | "publishes" | "destructive";
export type AdapterTrust = "first-party" | "reviewed";

export interface CapabilityContract {
  id: string;
  name: string;
  version: string;
  description: string;
  inputSchema: JsonSchema;
  outputSchema: JsonSchema;
  taskIntents: string[];
  capabilityIds: string[];
  aliases: string[];
  dependencies: string[];
  permissions: string[];
  risk: AdapterRisk;
  requiresApproval: boolean;
  idempotent: boolean;
  retryable: boolean;
  timeoutMs: number;
  estimatedCostUsd?: number;
}

export interface AdapterRuntimeContext {
  traceId: string;
  baseUrl?: string;
  grantedPermissions: string[];
  approvedAdapterIds: string[];
  signal: AbortSignal;
  metadata?: Record<string, unknown>;
}

export interface TrustedCapabilityAdapter {
  contract: CapabilityContract;
  trust: AdapterTrust;
  registeredAt: string;
  handler(input: Record<string, unknown>, context: AdapterRuntimeContext): Promise<unknown> | unknown;
}

export interface AdapterValidationIssue {
  path: string;
  message: string;
}

export interface AdapterExecutionResult {
  ok: boolean;
  adapterId: string;
  output?: unknown;
  issues?: AdapterValidationIssue[];
  error?: string;
  latencyMs: number;
}

const adapters = new Map<string, TrustedCapabilityAdapter>();
const ID_PATTERN = /^[a-z0-9][a-z0-9._-]{2,100}$/;

function inspectValue(value: unknown, schema: JsonSchema, path: string, issues: AdapterValidationIssue[]): void {
  if (schema.type) {
    const valid = schema.type === "null" ? value === null
      : schema.type === "array" ? Array.isArray(value)
      : schema.type === "object" ? Boolean(value && typeof value === "object" && !Array.isArray(value))
      : schema.type === "integer" ? typeof value === "number" && Number.isInteger(value)
      : schema.type === "number" ? typeof value === "number" && Number.isFinite(value)
      : typeof value === schema.type;
    if (!valid) {
      issues.push({ path, message: "Expected " + schema.type + "." });
      return;
    }
  }
  if (schema.enum && !schema.enum.some((item) => item === value)) {
    issues.push({ path, message: "Value is not one of the declared enum options." });
  }
  if (typeof value === "string") {
    if (schema.minLength !== undefined && value.length < schema.minLength) issues.push({ path, message: "String is shorter than minLength." });
    if (schema.maxLength !== undefined && value.length > schema.maxLength) issues.push({ path, message: "String exceeds maxLength." });
  }
  if (typeof value === "number") {
    if (schema.minimum !== undefined && value < schema.minimum) issues.push({ path, message: "Number is below minimum." });
    if (schema.maximum !== undefined && value > schema.maximum) issues.push({ path, message: "Number exceeds maximum." });
  }
  if (Array.isArray(value) && schema.items) {
    value.forEach((item, index) => inspectValue(item, schema.items!, path + "[" + index + "]", issues));
  }
  if (schema.type === "object" && value && typeof value === "object" && !Array.isArray(value)) {
    const record = value as Record<string, unknown>;
    for (const required of schema.required || []) {
      if (!(required in record) || record[required] === undefined) issues.push({ path: path + "." + required, message: "Required input is missing." });
    }
    for (const [key, child] of Object.entries(record)) {
      const property = schema.properties?.[key];
      if (property) inspectValue(child, property, path + "." + key, issues);
      else if (schema.additionalProperties === false) issues.push({ path: path + "." + key, message: "Unexpected property." });
    }
  }
}

export function validateCapabilityValue(value: unknown, schema: JsonSchema): AdapterValidationIssue[] {
  const issues: AdapterValidationIssue[] = [];
  inspectValue(value, schema, "$", issues);
  return issues;
}

function validateContract(contract: CapabilityContract): void {
  if (!ID_PATTERN.test(contract.id)) throw new Error("Invalid capability id: " + contract.id);
  if (!contract.name.trim() || !contract.version.trim()) throw new Error("Capability name and version are required.");
  if (!contract.inputSchema || contract.inputSchema.type !== "object") throw new Error("Capability inputSchema must be an object schema.");
  if (!contract.outputSchema) throw new Error("Capability outputSchema is required.");
  if (!Number.isFinite(contract.timeoutMs) || contract.timeoutMs < 100 || contract.timeoutMs > 120_000) {
    throw new Error("Capability timeoutMs must be between 100 and 120000.");
  }
  if (contract.risk !== "read-only" && !contract.requiresApproval) {
    throw new Error("Every non-read-only adapter must require explicit approval.");
  }
  if (contract.retryable && !contract.idempotent) {
    throw new Error("Retryable adapters must be idempotent.");
  }
  const missingDependencies = contract.dependencies.filter((dependency) => !adapters.has(dependency));
  if (missingDependencies.length) {
    throw new Error("Adapter dependencies must be registered first: " + missingDependencies.join(", "));
  }
}

export function registerTrustedAdapter(adapter: Omit<TrustedCapabilityAdapter, "registeredAt">): void {
  validateContract(adapter.contract);
  if (adapters.has(adapter.contract.id)) throw new Error("Adapter already registered: " + adapter.contract.id);
  adapters.set(adapter.contract.id, { ...adapter, registeredAt: new Date().toISOString() });
}

export function getTrustedAdapter(id: string): TrustedCapabilityAdapter | undefined {
  return adapters.get(id);
}

export function listTrustedAdapters(): Array<{
  contract: CapabilityContract;
  trust: AdapterTrust;
  registeredAt: string;
}> {
  return [...adapters.values()].map(({ contract, trust, registeredAt }) => ({ contract, trust, registeredAt }));
}

export async function invokeTrustedAdapter(
  adapterId: string,
  input: Record<string, unknown>,
  context: Omit<AdapterRuntimeContext, "signal"> & { signal?: AbortSignal },
): Promise<AdapterExecutionResult> {
  const adapter = adapters.get(adapterId);
  if (!adapter) return { ok: false, adapterId, error: "No trusted adapter is registered for this capability.", latencyMs: 0 };
  const inputIssues = validateCapabilityValue(input, adapter.contract.inputSchema);
  if (inputIssues.length) return { ok: false, adapterId, issues: inputIssues, error: "Input does not satisfy the registered capability contract.", latencyMs: 0 };
  const missingPermissions = adapter.contract.permissions.filter((permission) => !context.grantedPermissions.includes(permission));
  if (missingPermissions.length) return { ok: false, adapterId, error: "Missing permissions: " + missingPermissions.join(", "), latencyMs: 0 };
  if (adapter.contract.requiresApproval && !context.approvedAdapterIds.includes(adapterId)) {
    return { ok: false, adapterId, error: "Explicit approval is required for this adapter.", latencyMs: 0 };
  }
  const controller = new AbortController();
  const externalSignal = context.signal;
  if (externalSignal?.aborted) controller.abort(externalSignal.reason);
  else externalSignal?.addEventListener("abort", () => controller.abort(externalSignal.reason), { once: true });
  const runtimeContext: AdapterRuntimeContext = { ...context, signal: controller.signal };
  const started = Date.now();
  let timeout: ReturnType<typeof setTimeout> | undefined;
  try {
    const result = await Promise.race([
      Promise.resolve(adapter.handler(input, runtimeContext)),
      new Promise<never>((_, reject) => {
        timeout = setTimeout(() => {
          controller.abort(new Error("Adapter timeout"));
          reject(new Error("Adapter timed out after " + adapter.contract.timeoutMs + "ms."));
        }, adapter.contract.timeoutMs);
      }),
    ]);
    const outputIssues = validateCapabilityValue(result, adapter.contract.outputSchema);
    if (outputIssues.length) return {
      ok: false, adapterId, issues: outputIssues,
      error: "Adapter output failed its registered contract.",
      latencyMs: Date.now() - started,
    };
    return { ok: true, adapterId, output: result, latencyMs: Date.now() - started };
  } catch (error) {
    return {
      ok: false, adapterId,
      error: error instanceof Error ? error.message : "Adapter execution failed.",
      latencyMs: Date.now() - started,
    };
  } finally {
    if (timeout) clearTimeout(timeout);
  }
}
