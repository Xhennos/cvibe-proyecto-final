import { describe, expect, it } from "vitest";
import { installPdfCompat } from "../pdfCompat";

const originalWrapper = {
  withResolvers: Promise.withResolvers,
  fromBase64: Uint8Array.fromBase64,
  toBase64: Uint8Array.prototype.toBase64,
};

function stripModernApis(): void {
  delete (Promise as { withResolvers?: typeof Promise["withResolvers"] }).withResolvers;
  delete (Uint8Array as { fromBase64?: typeof Uint8Array.fromBase64 }).fromBase64;
  delete (Uint8Array.prototype as { toBase64?: typeof Uint8Array.prototype.toBase64 }).toBase64;
}

describe("installPdfCompat", () => {
  it("polyfills Promise.withResolvers", () => {
    stripModernApis();
    installPdfCompat();
    expect(typeof Promise.withResolvers).toBe("function");
    const { promise, resolve, reject } = Promise.withResolvers<number>();
    expect(!!reject).toBe(true);
    resolve(42);
    expect(promise).resolves.toBe(42);
  });

  it("polyfills Uint8Array.fromBase64", () => {
    stripModernApis();
    installPdfCompat();
    const bytes = Uint8Array.fromBase64("SG9sYQ==");
    expect([...bytes]).toEqual([72, 111, 108, 97]);
  });

  it("polyfills Uint8Array.prototype.toBase64", () => {
    stripModernApis();
    installPdfCompat();
    const bytes = new Uint8Array([72, 111, 108, 97]);
    expect(bytes.toBase64()).toBe("SG9sYQ==");
  });

  it("round-trips bytes through both base64 helpers", () => {
    stripModernApis();
    installPdfCompat();
    const input = new Uint8Array(256).map((_, i) => i);
    expect(Uint8Array.fromBase64(globalThis.btoa(String.fromCharCode(...input)))).toEqual(input);
  });
});