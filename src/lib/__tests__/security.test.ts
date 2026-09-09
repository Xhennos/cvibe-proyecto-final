import { describe, expect, it } from "vitest";
import { isUrlAllowed, BLOCKED_HOSTS, isPrivateIp } from "../security";

describe("isUrlAllowed", () => {
  it("accepts public https/http URLs", () => {
    expect(isUrlAllowed("https://www.linkedin.com/jobs/view/4446946378/")).toBe(true);
    expect(isUrlAllowed("http://example.com/oferta")).toBe(true);
    expect(isUrlAllowed("https://sub.dominio.co/path?q=1")).toBe(true);
  });

  it("rejects invalid URLs and non-http(s) protocols", () => {
    expect(isUrlAllowed("")).toBe(false);
    expect(isUrlAllowed("not-a-url")).toBe(false);
    expect(isUrlAllowed("ftp://example.com")).toBe(false);
    expect(isUrlAllowed("file:///etc/passwd")).toBe(false);
  });

  it("rejects loopback and internal hosts (SSRF)", () => {
    const blocked = [
      "http://localhost:3000",
      "http://localhost",
      "http://127.0.0.1:8080",
      "http://127.0.0.2",
      "http://10.0.0.1",
      "http://10.255.255.255",
      "http://192.168.1.1",
      "http://172.16.0.1",
      "http://172.31.255.255",
      "http://169.254.169.254/latest/meta-data/",
      "http://0.0.0.0",
      "http://[::1]:3000",
    ];
    for (const url of blocked) {
      expect(isUrlAllowed(url), url).toBe(false);
    }
  });

  it("rejects hostnames starting with blocked prefixes", () => {
    // e.g. "localhost.evil.com" is a public hostname but matches the literal prefix — reject conservatively
    expect(isUrlAllowed("http://localhost.evil.com")).toBe(false);
    expect(BLOCKED_HOSTS.test("192.168.1.1")).toBe(true);
    expect(BLOCKED_HOSTS.test("10.1.2.3")).toBe(true);
  });

  it("does not block public 172.x/192.x-like domains", () => {
    expect(isUrlAllowed("http://172.32.0.1")).toBe(true);
    expect(isUrlAllowed("http://192.169.1.1")).toBe(true);
  });

  it("blocks private IPv6 and IPv4 representations", () => {
    expect(isUrlAllowed("http://[fd00::1]/")).toBe(false);
    expect(isPrivateIp("::1")).toBe(true);
    expect(isPrivateIp("fc00::1")).toBe(true);
    expect(isUrlAllowed("http://2130706433/")).toBe(false);
    expect(isPrivateIp("::ffff:127.0.0.1")).toBe(true);
    expect(isPrivateIp("::ffff:169.254.169.254")).toBe(true);
    expect(isUrlAllowed("http://[::ffff:127.0.0.1]/")).toBe(false);
  });
});
