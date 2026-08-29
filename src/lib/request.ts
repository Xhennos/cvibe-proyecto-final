import type { NextRequest } from "next/server";

export function isBodyTooLarge(request: NextRequest, maxBytes: number): boolean {
  const length = request.headers.get("content-length");
  return length !== null && (!/^\d+$/.test(length) || Number(length) > maxBytes);
}
