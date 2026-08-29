import { describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { isBodyTooLarge } from "@/lib/request";

describe("isBodyTooLarge", () => {
  it("rechaza content-length superior al límite", () => {
    const request = new NextRequest("http://localhost", {
      headers: { "content-length": "1001" },
    });
    expect(isBodyTooLarge(request, 1000)).toBe(true);
  });

  it("acepta content-length dentro del límite o ausente", () => {
    const small = new NextRequest("http://localhost", {
      headers: { "content-length": "1000" },
    });
    const unknown = new NextRequest("http://localhost");
    expect(isBodyTooLarge(small, 1000)).toBe(false);
    expect(isBodyTooLarge(unknown, 1000)).toBe(false);
  });
});
