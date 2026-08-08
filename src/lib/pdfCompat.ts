export function installPdfCompat(): void {
  if (typeof globalThis === "undefined") return;

  const Ctor = globalThis.Promise as unknown as {
    withResolvers?: <T>() => {
      promise: Promise<T>;
      resolve: (value: T | PromiseLike<T>) => void;
      reject: (reason?: unknown) => void;
    };
  };
  if (Ctor && typeof Ctor.withResolvers !== "function") {
    Ctor.withResolvers = function withResolvers<T>() {
      let resolve!: (value: T | PromiseLike<T>) => void;
      let reject!: (reason?: unknown) => void;
      const promise = new Promise<T>((res, rej) => {
        resolve = res;
        reject = rej;
      });
      return { promise, resolve, reject };
    };
  }

  const Bytes = globalThis.Uint8Array;
  if (!Bytes) return;
  (Bytes as unknown as { fromBase64?: (text: string) => Uint8Array }).fromBase64 ??= function fromBase64(text: string) {
    const clean = text.replace(/\s+/g, "");
    const padded = clean + "=".repeat((4 - (clean.length % 4)) % 4);
    const bin = globalThis.atob(padded);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  };

  const proto = Bytes.prototype as unknown as {
    toBase64?: (this: Uint8Array) => string;
    length?: number;
  };
  if (typeof proto.toBase64 !== "function") {
    proto.toBase64 = function toBase64() {
      let bin = "";
      for (let i = 0; i < this.length; i++) bin += String.fromCharCode(this[i]);
      return globalThis.btoa(bin);
    };
  }
  return;
}