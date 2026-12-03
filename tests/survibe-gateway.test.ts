import { afterEach, describe, expect, test } from "bun:test";
import {
  executeSurvibeGatewayCommand,
  getSurvibeAuthorization,
  scopeKeyForAuthorization,
  SurvibeGatewayError,
} from "../src/lib/survibe-gateway";
import { createSurvibeClient } from "../src/lib/survibe-sdk";

const previousUrl = process.env.SURVIBE_GATEWAY_URL;
const originalFetch = globalThis.fetch;

afterEach(() => {
  if (previousUrl === undefined) delete process.env.SURVIBE_GATEWAY_URL;
  else process.env.SURVIBE_GATEWAY_URL = previousUrl;
  globalThis.fetch = originalFetch;
});

describe("Connect Survibe gateway", () => {
  test("fails closed when the gateway URL or caller bearer is missing", async () => {
    delete process.env.SURVIBE_GATEWAY_URL;
    await expect(executeSurvibeGatewayCommand(
      "connect.ai.chat", "Test chat", { messages: [{ role: "user", content: "hello" }] }, "Bearer user-token",
    )).rejects.toMatchObject({ status: 503 });

    process.env.SURVIBE_GATEWAY_URL = "https://survibe.example.test";
    await expect(executeSurvibeGatewayCommand(
      "connect.ai.chat", "Test chat", { messages: [{ role: "user", content: "hello" }] }, null,
    )).rejects.toMatchObject({ status: 401 });
  });

  test("resolves same-origin HttpOnly session cookie into the caller bearer", () => {
    const request = new Request("https://connect.example.test/api/ai/chat", {
      headers: { cookie: "theme=dark; survibe_access_token=verified.jwt.token; locale=en" },
    });
    const authorization = getSurvibeAuthorization(request);
    expect(authorization).toBe("Bearer verified.jwt.token");
    expect(scopeKeyForAuthorization(authorization)).toHaveLength(40);

    const encoded = new Request("https://connect.example.test/api/ai/chat", {
      headers: { cookie: "survibe_access_token=opaque%2Etoken" },
    });
    expect(getSurvibeAuthorization(encoded)).toBe("Bearer opaque.token");

    const absent = new Request("https://connect.example.test/api/ai/chat", {
      headers: { cookie: "theme=dark" },
    });
    expect(getSurvibeAuthorization(absent)).toBeNull();

    const explicit = new Request("https://connect.example.test/api/ai/chat", {
      headers: {
        authorization: "Bearer header-token",
        cookie: "survibe_access_token=cookie-token",
      },
    });
    expect(getSurvibeAuthorization(explicit)).toBe("Bearer header-token");
  });

  test("rejects URL overrides and unallowlisted command ids before network access", async () => {
    process.env.SURVIBE_GATEWAY_URL = "https://survibe.example.test/path?override=true";
    let calls = 0;
    globalThis.fetch = async () => { calls++; return new Response("{}"); };
    await expect(executeSurvibeGatewayCommand(
      "connect.ai.chat", "Test chat", {}, "Bearer user-token",
    )).rejects.toBeInstanceOf(SurvibeGatewayError);

    process.env.SURVIBE_GATEWAY_URL = "https://survibe.example.test";
    await expect(executeSurvibeGatewayCommand(
      "arbitrary.command" as never, "Test", {}, "Bearer user-token",
    )).rejects.toMatchObject({ status: 403 });
    expect(calls).toBe(0);
  });

  test("forwards the authenticated caller to the fixed Survibe endpoint and returns its receipt", async () => {
    process.env.SURVIBE_GATEWAY_URL = "https://survibe.example.test";
    let capturedUrl = "";
    let capturedAuthorization = "";
    let capturedBody: Record<string, unknown> = {};
    globalThis.fetch = async (input, init = {}) => {
      capturedUrl = String(input);
      capturedAuthorization = new Headers(init.headers).get("authorization") || "";
      capturedBody = JSON.parse(String(init.body || "{}")) as Record<string, unknown>;
      return new Response(JSON.stringify({
        ok: true,
        gateway: "survibe",
        output: { reply: "A governed reply" },
        receipt: { runId: "run-123", status: "passed" },
      }), { status: 200, headers: { "content-type": "application/json" } });
    };
    const result = await executeSurvibeGatewayCommand(
      "connect.ai.chat",
      "Answer the user",
      { messages: [{ role: "user", content: "hello" }] },
      "Bearer verified-user-token",
      { idempotencyKey: "chat-test-1" },
    );
    expect(capturedUrl).toBe("https://survibe.example.test/api/survibe/execute");
    expect(capturedAuthorization).toBe("Bearer verified-user-token");
    expect(capturedBody.commandId).toBe("connect.ai.chat");
    expect(capturedBody.idempotencyKey).toBe("chat-test-1");
    expect(result.output.reply).toBe("A governed reply");
    expect(result.receipt).toEqual({ runId: "run-123", status: "passed" });
  });

  test("legacy Connect chat SDK facade resolves through the same command gateway", async () => {
    process.env.SURVIBE_GATEWAY_URL = "https://survibe.example.test";
    let capturedCommand = "";
    globalThis.fetch = async (_input, init = {}) => {
      capturedCommand = String(JSON.parse(String(init.body || "{}")).commandId);
      return new Response(JSON.stringify({
        ok: true,
        output: { reply: "Compat reply", usage: { totalTokens: 7 } },
        receipt: { runId: "run-compat", status: "passed" },
      }), { status: 200, headers: { "content-type": "application/json" } });
    };
    const client = await createSurvibeClient("Bearer verified-user-token");
    const completion = await client.chat.completions.create({
      messages: [{ role: "user", content: "hello" }],
    });
    expect(capturedCommand).toBe("connect.ai.chat");
    expect((completion.choices as Array<{ message: { content: string } }>)[0]?.message.content).toBe("Compat reply");
  });


  test("legacy Connect TTS facade concatenates every Survibe speech chunk", async () => {
    process.env.SURVIBE_GATEWAY_URL = "https://survibe.example.test";
    globalThis.fetch = async () => new Response(JSON.stringify({
      ok: true,
      output: {
        parts: [
          "data:audio/wav;base64," + Buffer.from([1, 2, 3]).toString("base64"),
          "data:audio/wav;base64," + Buffer.from([4, 5, 6]).toString("base64"),
        ],
      },
      receipt: { runId: "run-tts", status: "passed" },
    }), { status: 200, headers: { "content-type": "application/json" } });
    const client = await createSurvibeClient("Bearer verified-user-token");
    const audio = await client.audio.tts.create({ input: "A longer sentence split into chunks." });
    const bytes = Buffer.from(await audio.arrayBuffer());
    expect([...bytes]).toEqual([1, 2, 3, 4, 5, 6]);
  });

  test("returns approval-required without executing a local provider fallback", async () => {
    process.env.SURVIBE_GATEWAY_URL = "https://survibe.example.test";
    globalThis.fetch = async () => new Response(JSON.stringify({
      ok: false,
      approvalRequired: true,
      approvalId: "approval-123",
      error: "Owner approval is required.",
      receipt: { runId: "run-pending", status: "needs_input" },
    }), { status: 202, headers: { "content-type": "application/json" } });
    await expect(executeSurvibeGatewayCommand(
      "connect.ai.image", "Generate an image", { prompt: "A landscape" }, "Bearer verified-user-token",
    )).rejects.toMatchObject({ status: 202, approvalRequired: true, approvalId: "approval-123" });
  });
});
