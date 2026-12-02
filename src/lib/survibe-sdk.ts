import { executeSurvibeGatewayCommand, type SurvibeCommandId } from "@/lib/survibe-gateway";

type JsonRecord = Record<string, unknown>;
type ChatMessage = { role: "user" | "assistant" | "system"; content: string };

function record(value: unknown): JsonRecord {
  return value && typeof value === "object" && !Array.isArray(value) ? value as JsonRecord : {};
}
function text(value: unknown): string { return typeof value === "string" ? value : ""; }
function dataUrlParts(value: string): { mime: string; base64: string } | null {
  const match = /^data:([^;,]+);base64,([A-Za-z0-9+/=\r\n]+)$/i.exec(value.trim());
  return match ? { mime: match[1], base64: match[2].replace(/\s/g, "") } : null;
}
function htmlFromText(value: string): string {
  return value.split(/\n+/).map((line) => line.trim()).filter(Boolean)
    .map((line) => "<p>" + line.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;") + "</p>").join("\n");
}
function resultArray(value: unknown): JsonRecord[] {
  return Array.isArray(value) ? value.map(record) : [];
}

/**
 * Compatibility facade for the legacy Connect ZAI SDK call shapes.
 * The facade contains no provider SDK or direct provider fallback: every
 * operation is translated to an allowlisted Survibe command and forwards
 * the caller's verified bearer unchanged.
 */
export interface SurvibeSdkClient {
  chat: { completions: {
    create(input: JsonRecord): Promise<JsonRecord>;
    createVision(input: JsonRecord): Promise<JsonRecord>;
  } };
  functions: { invoke(name: string, input: JsonRecord): Promise<unknown> };
  images: {
    generations: { create(input: JsonRecord): Promise<JsonRecord> };
    search: { create(input: JsonRecord): Promise<JsonRecord> };
  };
  video: { generations: { create(input: JsonRecord): Promise<JsonRecord> } };
  async: { result: { query(taskId: string, providerId?: string): Promise<JsonRecord> } };
  audio: {
    tts: { create(input: JsonRecord): Promise<{ arrayBuffer(): Promise<ArrayBuffer>; mimeType: string }> };
    asr: { create(input: JsonRecord): Promise<JsonRecord> };
  };
}

export async function createSurvibeClient(authorization: string | null | undefined): Promise<SurvibeSdkClient> {
  const videoProviders = new Map<string, string>();
  const run = async (id: SurvibeCommandId, objective: string, input: JsonRecord) => {
    const result = await executeSurvibeGatewayCommand(id, objective, input, authorization);
    return result.output;
  };

  return {
    chat: {
      completions: {
        async create(input) {
          const output = await run("connect.ai.chat", "Complete a Connect conversation through the Survibe provider gateway.", {
            messages: Array.isArray(input.messages) ? input.messages : [],
            ...(typeof input.system === "string" ? { system: input.system } : {}),
            ...(typeof input.temperature === "number" ? { temperature: input.temperature } : {}),
            ...(typeof input.max_tokens === "number" ? { maxTokens: input.max_tokens } : {}),
          });
          return { choices: [{ message: { content: text(output.reply) } }], ...(output.usage ? { usage: output.usage } : {}) };
        },
        async createVision(input) {
          const messages = Array.isArray(input.messages) ? input.messages : [];
          const first = record(messages.find((item) => record(item).role === "user"));
          const content = Array.isArray(first.content) ? first.content.map(record) : [];
          const prompt = content.map((part) => text(part.text)).filter(Boolean).join("\n") || "Describe this image in detail.";
          const imagePart = content.find((part) => part.type === "image_url");
          const imageUrl = text(record(imagePart?.image_url).url);
          const data = imageUrl ? dataUrlParts(imageUrl) : null;
          const output = await run("connect.ai.vlm", "Analyze an image through the Survibe-governed Connect vision capability.", {
            prompt,
            ...(data ? { imageBase64: data.base64, mime: data.mime } : imageUrl ? { imageUrl } : {}),
          });
          return { choices: [{ message: { content: text(output.reply) } }] };
        },
      },
    },
    functions: {
      async invoke(name, input) {
        if (name === "page_reader") {
          const output = await run("connect.ai.reader", "Read a public page through the Survibe-governed Connect page reader.", { url: text(input.url) });
          return { data: { title: text(output.title), url: text(output.url), html: htmlFromText(text(output.text)) } };
        }
        if (name === "web_search") {
          const output = await run("connect.ai.search", "Search the web through the Survibe-governed Connect search capability.", {
            query: text(input.query), num: typeof input.num === "number" ? input.num : 8, engine: "web",
          });
          return resultArray(output.results).map((item) => ({
            name: text(item.title) || text(item.name),
            url: text(item.url),
            snippet: text(item.snippet),
          }));
        }
        throw new Error("Unsupported legacy function; only page_reader and web_search are mapped to Survibe.");
      },
    },
    images: {
      generations: {
        async create(input) {
          const output = await run("connect.ai.image", "Generate an image through the Survibe-governed Connect image capability.", {
            prompt: text(input.prompt), size: text(input.size) || "1024x1024",
          });
          const image = text(output.image);
          const data = dataUrlParts(image);
          return { data: [{ ...(data ? { base64: data.base64 } : {}), ...(image && !data ? { url: image } : {}) }] };
        },
      },
      search: {
        async create(input) {
          const output = await run("connect.ai.search", "Find images through the Survibe-governed Connect image-search capability.", {
            query: text(input.query), num: typeof input.count === "number" ? input.count : 4, engine: "image", providerId: process.env.SURVIBE_BRAVE_PROVIDER_ID?.trim() || "brave",
          });
          return {
            success: true,
            results: resultArray(output.results).map((item) => ({
              original_url: text(item.url),
              caption: text(item.name) || text(item.snippet),
              source: text(item.host_name),
              original_width: typeof item.width === "number" ? item.width : undefined,
              original_height: typeof item.height === "number" ? item.height : undefined,
            })),
          };
        },
      },
    },
    video: {
      generations: {
        async create(input) {
          const output = await run("connect.ai.video.submit", "Submit video generation through the Survibe-governed Connect video capability.", {
            prompt: text(input.prompt), quality: input.quality === "quality" ? "quality" : "speed",
            withAudio: input.with_audio !== false,
            ...(typeof input.duration === "number" ? { duration: input.duration } : {}),
          });
          const jobId = text(output.jobId);
          const providerId = text(output.providerId) || "primary";
          if (jobId) videoProviders.set(jobId, providerId);
          return { id: jobId, status: text(output.status) || "queued", providerId };
        },
      },
    },
    async: {
      result: {
        async query(taskId, requestedProviderId) {
          const output = await run("connect.ai.video.poll", "Poll an existing Survibe-governed Connect video job.", {
            jobId: taskId, providerId: videoProviders.get(taskId) || requestedProviderId || "primary",
          });
          const status = text(output.status);
          return {
            task_status: status === "done" ? "SUCCESS" : status === "error" ? "FAIL" : "PROCESSING",
            video_url: text(output.video),
            error: text(output.error),
          };
        },
      },
    },
    audio: {
      tts: {
        async create(input) {
          const output = await run("connect.ai.tts", "Synthesize speech through the Survibe-governed Connect TTS capability.", {
            text: text(input.input), voice: text(input.voice) || "alloy",
            speed: typeof input.speed === "number" ? input.speed : 1,
          });
          const parts = Array.isArray(output.parts) ? output.parts : [];
          const decoded = parts.map((part) => dataUrlParts(text(part)));
          if (!decoded.length || decoded.some((part) => !part)) {
            throw new Error("Survibe TTS returned no supported audio data URLs.");
          }
          const validParts = decoded as Array<{ mime: string; base64: string }>;
          const mime = validParts[0].mime;
          if (validParts.some((part) => part.mime !== mime)) {
            throw new Error("Survibe TTS returned mixed audio formats that cannot be safely concatenated.");
          }
          const joined = Buffer.concat(validParts.map((part) => Buffer.from(part.base64, "base64")));
          if (!joined.length) throw new Error("Survibe TTS returned an empty audio track.");
          return {
            mimeType: mime,
            arrayBuffer: async () => joined.buffer.slice(joined.byteOffset, joined.byteOffset + joined.byteLength),
          };
        },
      },
      asr: {
        async create(input) {
          return run("connect.ai.asr", "Transcribe audio through the Survibe-governed Connect ASR capability.", {
            audioBase64: text(input.file_base64), mime: "audio/wav",
          });
        },
      },
    },
  };
}

const SurvibeGateway = { create: createSurvibeClient };
export default SurvibeGateway;
