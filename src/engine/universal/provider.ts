/**
 * Local-first text completion adapter for the Connect planning engine.
 *
 * Set CONNECT_LOCAL_LLM_URL to an Ollama-compatible base URL (for example
 * http://127.0.0.1:11434) and CONNECT_LOCAL_LLM_MODEL to the installed model.
 * Remote fallback is disabled unless CONNECT_ALLOW_REMOTE_MODEL_FALLBACK=true.
 */
export type UniversalMessage = { role: "user" | "assistant"; content: string };

export async function completeTextLocalFirst(
  messages: UniversalMessage[],
  remoteFallback: () => Promise<string>,
): Promise<{ content: string; provider: "local" | "remote" }> {
  const configuredUrl = process.env.CONNECT_LOCAL_LLM_URL?.trim();
  if (!configuredUrl) {
    return { content: await remoteFallback(), provider: "remote" };
  }

  const base = configuredUrl.replace(/\/+$/, "");
  const endpoint = base.endsWith("/api/chat") ? base : base + "/api/chat";
  const requestMessages = messages.map((message, index) => ({
    role: index === 0 && message.role === "assistant" ? "system" : message.role,
    content: message.content,
  }));

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        model: process.env.CONNECT_LOCAL_LLM_MODEL || "qwen2.5:7b",
        messages: requestMessages,
        stream: false,
      }),
      signal: AbortSignal.timeout(120000),
    });
    if (!response.ok) throw new Error("Local model returned HTTP " + response.status);
    const payload = await response.json() as { message?: { content?: string }; error?: string };
    const content = payload.message?.content?.trim();
    if (!content) throw new Error(payload.error || "Local model returned an empty response.");
    return { content, provider: "local" };
  } catch (error) {
    if (process.env.CONNECT_ALLOW_REMOTE_MODEL_FALLBACK !== "true") {
      throw new Error("Configured local model failed; remote fallback is disabled. " + (error instanceof Error ? error.message : String(error)));
    }
    return { content: await remoteFallback(), provider: "remote" };
  }
}
