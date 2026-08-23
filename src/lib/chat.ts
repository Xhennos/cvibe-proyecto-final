import type { ChatMessage } from "@/lib/prompt";

export const CHAT_MAX_HISTORY = 8;
export const CHAT_MAX_LENGTH = 2000;
export const CHAT_MAX_MESSAGES = 60;
export const CHAT_FREE_PER_HOUR = 20;

export function parseChatMessages(raw: unknown): ChatMessage[] | null {
  if (!Array.isArray(raw) || raw.length === 0) return null;
  if (raw.length > CHAT_MAX_MESSAGES) return null;
  const out: ChatMessage[] = [];
  for (const m of raw) {
    if (!m || typeof m !== "object") return null;
    const o = m as Record<string, unknown>;
    if (o.role !== "user" && o.role !== "assistant") return null;
    if (typeof o.content !== "string" || !o.content.trim()) return null;
    if (o.content.length > CHAT_MAX_LENGTH) return null;
    out.push({ role: o.role, content: o.content.trim() });
  }
  return out.slice(-CHAT_MAX_HISTORY);
}