const MAX_LEN = 15_000;

export function normalizeText(t: unknown, maxLen = MAX_LEN): string {
  if (typeof t !== "string") return "";
  return t
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, "")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .slice(0, maxLen);
}