/**
 * First-party Connect adapters.
 *
 * Every handler below delegates to an existing Connect engine or API route.
 * The registry contains no generated code and accepts no remote registration.
 */
import { discoverCapabilitiesAsync, listCapabilitiesAsync, auditModuleComposition } from "@/engine/universal";
import { extractRepositoryFunctions } from "@/engine/universal/source-extractor";
import { registerTrustedAdapter, type AdapterRuntimeContext, type JsonSchema } from "@/engine/universal/adapter-registry";
import { POST as chatPost } from "@/app/api/ai/chat/route";
import { POST as searchPost } from "@/app/api/ai/search/route";
import { POST as readerPost } from "@/app/api/ai/reader/route";
import { POST as imagePost } from "@/app/api/ai/image/route";
import { POST as videoPost } from "@/app/api/ai/video/route";
import { POST as ttsPost } from "@/app/api/ai/tts/route";
import { POST as asrPost } from "@/app/api/ai/asr/route";
import { POST as vlmPost } from "@/app/api/ai/vlm/route";
import { POST as agentPost } from "@/app/api/ai/agent/route";

const objectOutput: JsonSchema = { type: "object", description: "Structured result returned by the existing Connect capability." };
const string = (description: string, extra: Partial<JsonSchema> = {}): JsonSchema => ({ type: "string", description, ...extra });
const number = (description: string, extra: Partial<JsonSchema> = {}): JsonSchema => ({ type: "number", description, ...extra });
const array = (description: string, items: JsonSchema = { type: "object" }): JsonSchema => ({ type: "array", description, items });

async function routeJson(
  handler: (request: Request) => Promise<Response>,
  pathname: string,
  input: Record<string, unknown>,
  context: AdapterRuntimeContext,
): Promise<unknown> {
  const base = context.baseUrl || process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const request = new Request(new URL(pathname, base), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
    signal: context.signal,
  });
  const response = await handler(request);
  const payload = await response.json().catch(() => ({ error: "Connect route returned a non-JSON response." }));
  if (!response.ok) {
    const message = payload && typeof payload === "object" && "error" in payload
      ? String((payload as { error: unknown }).error)
      : "Connect route failed with HTTP " + response.status;
    throw new Error(message);
  }
  return payload;
}

registerTrustedAdapter({
  trust: "first-party",
  contract: {
    id: "connect.universal.discover",
    name: "Universal capability discovery",
    version: "1.0.0",
    description: "Rank existing Connect capabilities and imported guidance for a task. This is read-only discovery, not execution.",
    inputSchema: { type: "object", properties: { query: string("Task description.", { minLength: 1, maxLength: 4000 }), taskHint: string("Optional Connect task family.") }, required: ["query"], additionalProperties: false },
    outputSchema: objectOutput,
    taskIntents: ["website-build", "website-audit", "repository-analysis", "research", "content-production", "media-production", "automation", "data-processing", "integration"],
    capabilityIds: ["engine.task-intake"],
    aliases: ["universal_discover", "discover_capabilities"],
    dependencies: [],
    permissions: [],
    risk: "read-only",
    requiresApproval: false,
    idempotent: true,
    retryable: true,
    timeoutMs: 120000,
  },
  async handler(input) {
    return discoverCapabilitiesAsync(String(input.query), { taskHint: typeof input.taskHint === "string" ? input.taskHint as never : undefined });
  },
});

registerTrustedAdapter({
  trust: "first-party",
  contract: {
    id: "connect.universal.catalogue",
    name: "Universal capability catalogue",
    version: "1.0.0",
    description: "List and filter the unified Connect skill, template, module, source-symbol and trusted-adapter catalogue.",
    inputSchema: {
      type: "object",
      properties: { query: string("Optional search query."), kind: string("Optional capability kind."), taskIntent: string("Optional task intent."), integration: string("Optional integration status."), limit: number("Page size.", { minimum: 1, maximum: 200 }), offset: number("Page offset.", { minimum: 0 }) },
      additionalProperties: false,
    },
    outputSchema: objectOutput,
    taskIntents: ["repository-analysis", "integration", "research", "automation"],
    capabilityIds: [],
    aliases: ["universal_catalogue", "capability_catalogue"],
    dependencies: [],
    permissions: [],
    risk: "read-only",
    requiresApproval: false,
    idempotent: true,
    retryable: true,
    timeoutMs: 120000,
  },
  async handler(input) {
    return listCapabilitiesAsync({
      query: typeof input.query === "string" ? input.query : undefined,
      kind: typeof input.kind === "string" ? input.kind as never : undefined,
      taskIntent: typeof input.taskIntent === "string" ? input.taskIntent : undefined,
      integration: typeof input.integration === "string" ? input.integration as never : undefined,
      limit: typeof input.limit === "number" ? input.limit : 50,
      offset: typeof input.offset === "number" ? input.offset : 0,
    });
  },
});

registerTrustedAdapter({
  trust: "first-party",
  contract: {
    id: "connect.repository.extract",
    name: "Repository symbol and dependency extraction",
    version: "1.0.0",
    description: "Statically inspect approved Source Ledger repositories and local Connect code for functions, methods, classes, input/output signatures and dependencies.",
    inputSchema: { type: "object", properties: { includeRemote: { type: "boolean", description: "Include approved public Source Ledger GitHub repositories." }, force: { type: "boolean", description: "Bypass source-index cache." }, limit: number("Maximum symbols in response.", { minimum: 1, maximum: 10000 }) }, additionalProperties: false },
    outputSchema: objectOutput,
    taskIntents: ["repository-analysis", "integration", "coding"],
    capabilityIds: ["repository.inspect"],
    aliases: ["extract_repository_functions", "source_code_extraction", "repository_inspect"],
    dependencies: [],
    permissions: [],
    risk: "read-only",
    requiresApproval: false,
    idempotent: true,
    retryable: true,
    timeoutMs: 120000,
  },
  async handler(input) {
    return extractRepositoryFunctions({
      includeRemote: input.includeRemote !== false,
      force: input.force === true,
      limit: typeof input.limit === "number" ? input.limit : 5000,
    });
  },
});

registerTrustedAdapter({
  trust: "first-party",
  contract: {
    id: "connect.website.composition.audit",
    name: "Website module composition audit",
    version: "1.0.0",
    description: "Run the existing deterministic module-composition quality gate. This is not a rendered-page, live-site, Lighthouse or full security audit.",
    inputSchema: {
      type: "object",
      properties: { modules: array("Module composition entries."), acceptanceCriteria: array("Optional acceptance criteria.", { type: "string" }) },
      required: ["modules"],
      additionalProperties: false,
    },
    outputSchema: objectOutput,
    taskIntents: ["website-audit", "website-build"],
    capabilityIds: ["website.test"],
    aliases: ["audit_module_composition", "website_quality_gate"],
    dependencies: [],
    permissions: [],
    risk: "read-only",
    requiresApproval: false,
    idempotent: true,
    retryable: true,
    timeoutMs: 30000,
  },
  async handler(input) {
    return auditModuleComposition(input.modules as never[]);
  },
});

registerTrustedAdapter({
  trust: "first-party",
  contract: {
    id: "connect.ai.search",
    name: "Connect live web search",
    version: "1.0.0",
    description: "Use Connect's existing search endpoint to retrieve live web results for a user-approved research task.",
    inputSchema: { type: "object", properties: { query: string("Focused search query.", { minLength: 1, maxLength: 1000 }), num: number("Number of results.", { minimum: 3, maximum: 12 }), engine: string("Search type.", { enum: ["web", "image"] }) }, required: ["query"], additionalProperties: false },
    outputSchema: objectOutput,
    taskIntents: ["research", "content-production", "website-audit"],
    capabilityIds: ["skill:ai.search"],
    aliases: ["ai_search", "web_search"],
    dependencies: [],
    permissions: ["network:search", "ai:use"],
    risk: "external-cost",
    requiresApproval: true,
    idempotent: true,
    retryable: true,
    timeoutMs: 60000,
  },
  handler(input, context) {
    return routeJson(searchPost, "/api/ai/search", input, context);
  },
});

registerTrustedAdapter({
  trust: "first-party",
  contract: {
    id: "connect.ai.reader",
    name: "Connect page reader",
    version: "1.0.0",
    description: "Read a user-specified public page through Connect's existing reader route.",
    inputSchema: { type: "object", properties: { url: string("Page URL.", { minLength: 8, maxLength: 2048 }), mode: string("Reader mode.", { enum: ["extract", "audit"] }) }, required: ["url"], additionalProperties: false },
    outputSchema: objectOutput,
    taskIntents: ["research", "website-audit", "repository-analysis"],
    capabilityIds: ["skill:ai.reader"],
    aliases: ["ai_reader", "page_reader"],
    dependencies: [],
    permissions: ["network:read"],
    risk: "external-cost",
    requiresApproval: true,
    idempotent: true,
    retryable: true,
    timeoutMs: 60000,
  },
  handler(input, context) {
    return routeJson(readerPost, "/api/ai/reader", input, context);
  },
});

registerTrustedAdapter({
  trust: "first-party",
  contract: {
    id: "connect.ai.chat",
    name: "Connect AI chat and synthesis",
    version: "1.0.0",
    description: "Use the existing Connect chat engine to synthesize approved workflow outputs or produce a structured response.",
    inputSchema: {
      type: "object",
      properties: {
        messages: { type: "array", items: { type: "object", properties: { role: string("Message role.", { enum: ["user", "assistant", "system"] }), content: string("Message content.", { maxLength: 30000 }) }, required: ["role", "content"], additionalProperties: false } },
        system: string("Optional system prompt.", { maxLength: 12000 }),
      },
      required: ["messages"],
      additionalProperties: false,
    },
    outputSchema: objectOutput,
    taskIntents: ["repository-analysis", "research", "content-production", "website-audit", "automation", "integration"],
    capabilityIds: ["skill:ai.chat"],
    aliases: ["ai_chat", "llm_synthesis"],
    dependencies: [],
    permissions: ["ai:use"],
    risk: "external-cost",
    requiresApproval: true,
    idempotent: true,
    retryable: true,
    timeoutMs: 120000,
  },
  async handler(input, context) {
    const payload = { ...input } as Record<string, unknown>;
    const metadata = context.metadata || {};
    const retryDirective = typeof metadata.retryDirective === "string" ? metadata.retryDirective : "";
    if (retryDirective && Array.isArray(payload.messages)) {
      payload.messages = [
        ...payload.messages,
        { role: "system", content: "The previous output did not meet verification. Improve it according to this exact repair instruction: " + retryDirective },
      ];
    }
    return routeJson(chatPost, "/api/ai/chat", payload, context);
  },
});

registerTrustedAdapter({
  trust: "first-party",
  contract: {
    id: "connect.website.builder",
    name: "Growth OS website builder",
    version: "1.0.0",
    description: "Run the existing Growth OS agent website-generation route and return its verified staged site action.",
    inputSchema: {
      type: "object",
      properties: { brief: string("What the business does and what visitors should do.", { minLength: 5, maxLength: 800 }), business: string("Optional business name.", { maxLength: 80 }), city: string("Optional city.", { maxLength: 60 }) },
      required: ["brief"],
      additionalProperties: false,
    },
    outputSchema: objectOutput,
    taskIntents: ["website-build"],
    capabilityIds: ["website.build", "website.design", "website.strategy"],
    aliases: ["builder_pick", "generate_website", "website_generation"],
    dependencies: ["connect.universal.discover"],
    permissions: ["ai:use", "site:write"],
    risk: "writes-data",
    requiresApproval: true,
    idempotent: false,
    retryable: false,
    timeoutMs: 120000,
  },
  async handler(input, context) {
    const payload = {
      messages: [{ role: "user", content: String(input.brief) }],
      context: {
        ...(typeof input.business === "string" ? { business: input.business } : {}),
        ...(typeof input.city === "string" ? { city: input.city } : {}),
      },
      hint: "site",
    };
    return routeJson(agentPost, "/api/ai/agent?stream=0", payload, context);
  },
});

registerTrustedAdapter({
  trust: "first-party",
  contract: {
    id: "connect.ai.image",
    name: "Connect image generation",
    version: "1.0.0",
    description: "Generate an image through Connect's existing asynchronous image job endpoint.",
    inputSchema: { type: "object", properties: { prompt: string("Image prompt.", { minLength: 5, maxLength: 2000 }), size: string("Image size.") }, required: ["prompt"], additionalProperties: false },
    outputSchema: objectOutput,
    taskIntents: ["media-production", "website-build", "content-production"],
    capabilityIds: ["skill:ai.image"],
    aliases: ["ai_image", "image_generation"],
    dependencies: [],
    permissions: ["ai:use", "media:generate"],
    risk: "external-cost",
    requiresApproval: true,
    idempotent: false,
    retryable: false,
    timeoutMs: 120000,
  },
  handler(input, context) {
    return routeJson(imagePost, "/api/ai/image", input, context);
  },
});

registerTrustedAdapter({
  trust: "first-party",
  contract: {
    id: "connect.ai.video",
    name: "Connect video generation",
    version: "1.0.0",
    description: "Generate an asynchronous video job through Connect's existing video endpoint.",
    inputSchema: { type: "object", properties: { prompt: string("Video prompt.", { minLength: 5, maxLength: 2000 }), quality: string("Render priority.", { enum: ["speed", "quality"] }) }, required: ["prompt"], additionalProperties: false },
    outputSchema: objectOutput,
    taskIntents: ["media-production", "content-production"],
    capabilityIds: ["skill:ai.video"],
    aliases: ["ai_video", "video_generation"],
    dependencies: [],
    permissions: ["ai:use", "media:generate"],
    risk: "external-cost",
    requiresApproval: true,
    idempotent: false,
    retryable: false,
    timeoutMs: 120000,
  },
  handler(input, context) {
    return routeJson(videoPost, "/api/ai/video", input, context);
  },
});

registerTrustedAdapter({
  trust: "first-party",
  contract: {
    id: "connect.ai.tts",
    name: "Connect text to speech",
    version: "1.0.0",
    description: "Convert approved text to speech using Connect's existing TTS endpoint.",
    inputSchema: { type: "object", properties: { text: string("Text to speak.", { minLength: 1, maxLength: 20000 }), voice: string("Voice id."), speed: number("Speech speed.", { minimum: 0.5, maximum: 2 }) }, required: ["text"], additionalProperties: false },
    outputSchema: objectOutput,
    taskIntents: ["media-production", "content-production"],
    capabilityIds: ["skill:ai.tts"],
    aliases: ["ai_tts", "text_to_speech"],
    dependencies: [],
    permissions: ["ai:use", "media:generate"],
    risk: "external-cost",
    requiresApproval: true,
    idempotent: false,
    retryable: false,
    timeoutMs: 120000,
  },
  handler(input, context) {
    return routeJson(ttsPost, "/api/ai/tts", input, context);
  },
});

registerTrustedAdapter({
  trust: "first-party",
  contract: {
    id: "connect.ai.asr",
    name: "Connect speech recognition",
    version: "1.0.0",
    description: "Transcribe approved audio input through Connect's existing ASR endpoint.",
    inputSchema: { type: "object", properties: { audioBase64: string("Base64 audio data.", { minLength: 8, maxLength: 15000000 }) }, required: ["audioBase64"], additionalProperties: false },
    outputSchema: objectOutput,
    taskIntents: ["media-production", "data-processing"],
    capabilityIds: ["skill:ai.asr"],
    aliases: ["ai_asr", "speech_recognition", "transcription"],
    dependencies: [],
    permissions: ["ai:use", "media:read"],
    risk: "external-cost",
    requiresApproval: true,
    idempotent: false,
    retryable: false,
    timeoutMs: 120000,
  },
  handler(input, context) {
    return routeJson(asrPost, "/api/ai/asr", input, context);
  },
});

registerTrustedAdapter({
  trust: "first-party",
  contract: {
    id: "connect.ai.vlm",
    name: "Connect vision analysis",
    version: "1.0.0",
    description: "Analyze a user-supplied image with Connect's existing vision-language endpoint.",
    inputSchema: {
      type: "object",
      properties: { prompt: string("What to inspect.", { minLength: 1, maxLength: 2000 }), imageUrl: string("Optional public image URL.", { maxLength: 2048 }), imageBase64: string("Optional image data.", { maxLength: 15000000 }) },
      required: ["prompt"],
      additionalProperties: false,
    },
    outputSchema: objectOutput,
    taskIntents: ["media-production", "data-processing", "website-audit"],
    capabilityIds: ["skill:ai.vlm"],
    aliases: ["ai_vlm", "vision_analysis"],
    dependencies: [],
    permissions: ["ai:use", "media:read"],
    risk: "external-cost",
    requiresApproval: true,
    idempotent: false,
    retryable: false,
    timeoutMs: 120000,
  },
  handler(input, context) {
    return routeJson(vlmPost, "/api/ai/vlm", input, context);
  },
});

export const CONNECT_ADAPTERS_LOADED = true;
