import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { authMock, userMock } = vi.hoisted(() => ({ authMock: vi.fn(), userMock: vi.fn() }));
vi.mock("@clerk/nextjs/server", () => ({ auth: authMock, currentUser: userMock }));
import { getClerkIdentity } from "../clerk";

beforeEach(() => {
  vi.resetAllMocks();
  vi.stubEnv("NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY", "synthetic");
  vi.stubEnv("CLERK_SECRET_KEY", "synthetic");
  authMock.mockResolvedValue({ userId: "account-a" });
});
afterEach(() => vi.unstubAllEnvs());

describe("verified coherent Clerk identity", () => {
  it("uses only the verified primary email, not the first address", async () => {
    userMock.mockResolvedValue({ id: "account-a", primaryEmailAddressId: "primary", emailAddresses: [
      { id: "other", emailAddress: "other@example.test", verification: { status: "verified" } },
      { id: "primary", emailAddress: "primary@example.test", verification: { status: "verified" } },
    ] });
    expect(await getClerkIdentity()).toEqual({ id: "account-a", email: "primary@example.test" });
  });
  it.each(["unverified", "failed", undefined])("does not recover by a %s email", async (status) => {
    userMock.mockResolvedValue({ id: "account-a", primaryEmailAddressId: "primary", emailAddresses: [
      { id: "primary", emailAddress: "primary@example.test", verification: { status } },
    ] });
    expect(await getClerkIdentity()).toEqual({ id: "account-a", email: "" });
  });
  it("preserves identity without an email", async () => {
    userMock.mockResolvedValue({ id: "account-a", primaryEmailAddressId: null, emailAddresses: [] });
    expect(await getClerkIdentity()).toEqual({ id: "account-a", email: "" });
  });
  it.each([null, { id: "account-b", emailAddresses: [] }])("rejects absent or mismatched currentUser", async (user) => {
    userMock.mockResolvedValue(user);
    await expect(getClerkIdentity()).rejects.toThrow("Identidad no disponible");
  });
  it("does not degrade authentication failures to anonymous", async () => {
    authMock.mockRejectedValue(new Error("synthetic private SDK error"));
    await expect(getClerkIdentity()).rejects.toThrow("Identidad no disponible");
  });
  it("allows a genuine signed-out state", async () => {
    authMock.mockResolvedValue({ userId: null });
    expect(await getClerkIdentity()).toBeNull();
    expect(userMock).not.toHaveBeenCalled();
  });
  it("allows disabled auth but rejects partial configuration", async () => {
    vi.stubEnv("NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY", "");
    vi.stubEnv("CLERK_SECRET_KEY", "");
    expect(await getClerkIdentity()).toBeNull();
    vi.stubEnv("CLERK_SECRET_KEY", "synthetic");
    await expect(getClerkIdentity()).rejects.toThrow("Identidad no disponible");
  });
});
