import { describe, expect, it } from "vitest";
import { parseChatMessages, CHAT_MAX_HISTORY, CHAT_MAX_LENGTH } from "../chat";
import { buildChatUserPrompt } from "../prompt";
import { consumeRateLimit } from "../rateLimit";

describe("parseChatMessages", () => {
  it("accepts a valid messages array and trims content", () => {
    const msgs = parseChatMessages([
      { role: "user", content: "  hola  " },
      { role: "assistant", content: "¿En qué te ayudo?" },
    ]);
    expect(msgs).toEqual([
      { role: "user", content: "hola" },
      { role: "assistant", content: "¿En qué te ayudo?" },
    ]);
  });

  it("rejects null, empty and non-array payloads", () => {
    expect(parseChatMessages(null)).toBeNull();
    expect(parseChatMessages([])).toBeNull();
    expect(parseChatMessages("texto")).toBeNull();
    expect(parseChatMessages(42)).toBeNull();
    expect(parseChatMessages({})).toBeNull();
  });

  it("rejects invalid roles", () => {
    expect(parseChatMessages([{ role: "system", content: "x" }])).toBeNull();
    expect(parseChatMessages([{ role: "bot", content: "x" }])).toBeNull();
  });

  it("rejects missing or non-string content", () => {
    expect(parseChatMessages([{ role: "user" }])).toBeNull();
    expect(parseChatMessages([{ role: "user", content: "" }])).toBeNull();
    expect(parseChatMessages([{ role: "user", content: "   " }])).toBeNull();
    expect(parseChatMessages([{ role: "user", content: 123 }])).toBeNull();
  });

  it("rejects content over the max length", () => {
    expect(
      parseChatMessages([{ role: "user", content: "x".repeat(CHAT_MAX_LENGTH + 1) }])
    ).toBeNull();
  });

  it("caps history to the last CHAT_MAX_HISTORY messages", () => {
    const many = Array.from({ length: CHAT_MAX_HISTORY + 4 }, (_, i) => ({
      role: "user" as const,
      content: `m${i}`,
    }));
    const msgs = parseChatMessages(many);
    expect(msgs).toHaveLength(CHAT_MAX_HISTORY);
    expect(msgs![msgs!.length - 1].content).toBe(`m${CHAT_MAX_HISTORY + 3}`);
  });
});

describe("buildChatUserPrompt", () => {
  it("labels turns by role", () => {
    const prompt = buildChatUserPrompt([
      { role: "user", content: "Hola" },
      { role: "assistant", content: "Hola, ¿en qué te ayudo?" },
    ]);
    expect(prompt).toContain("Usuario: Hola");
    expect(prompt).toContain("Asistente: Hola, ¿en qué te ayudo?");
  });
});

describe("consumeRateLimit", () => {
  it("returns remaining on first request", () => {
    const key = `chat-lim-${Date.now()}`;
    const r = consumeRateLimit(key, 20);
    expect(r.allowed).toBe(true);
    expect(r.remaining).toBe(19);
  });

  it("decrements remaining and blocks at zero", () => {
    const key = `chat-block-${Date.now()}`;
    for (let i = 0; i < 20; i++) {
      expect(consumeRateLimit(key, 20).remaining).toBe(19 - i);
    }
    const blocked = consumeRateLimit(key, 20);
    expect(blocked.allowed).toBe(false);
    expect(blocked.remaining).toBe(0);
    expect(typeof blocked.retryAfterSec).toBe("number");
  });
});