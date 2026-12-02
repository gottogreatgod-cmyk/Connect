// Shared LLM helper — provider execution is delegated to the Survibe gateway.
import { createSurvibeClient } from "@/lib/survibe-sdk";

type ChatMessage = { role: "user" | "assistant" | "system"; content: string };

export interface ChatOptions {
  retries?: number;
  timeoutMs?: number;
}

/**
 * A request-scoped Survibe client. No module-level provider singleton is kept:
 * authorization is supplied by the calling request and never persisted.
 */
export async function getClient(authorization?: string | null) {
  return createSurvibeClient(authorization);
}

export async function chat(
  messages: ChatMessage[],
  opts: ChatOptions = {},
  authorization?: string | null,
): Promise<string> {
  const retries = opts.retries ?? 2;
  let lastError: Error | null = null;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const client = await getClient(authorization);
      const completion = await client.chat.completions.create({ messages });
      const content = (completion.choices as Array<{ message?: { content?: string } }> | undefined)?.[0]?.message?.content;
      if (!content || !content.trim()) throw new Error("Empty response from Survibe chat.");
      return content;
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));
      if (attempt < retries) await new Promise((resolve) => setTimeout(resolve, 800 * (attempt + 1)));
    }
  }
  throw lastError ?? new Error("Survibe chat failed.");
}

/**
 * Compatibility generator for callers that previously consumed provider
 * token deltas. The current Survibe command contract returns a verified
 * complete response, so this yields the completed text once. True token
 * streaming requires the future durable/streaming HostPort transport.
 */
export async function* chatStream(
  messages: ChatMessage[],
  opts: ChatOptions = {},
  authorization?: string | null,
): AsyncGenerator<string> {
  const content = await chat(messages, opts, authorization);
  if (content) yield content;
}
