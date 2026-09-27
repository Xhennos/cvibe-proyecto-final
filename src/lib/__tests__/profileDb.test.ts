import { beforeEach, describe, expect, it, vi } from "vitest";

const { queryMock } = vi.hoisted(() => ({ queryMock: vi.fn() }));

vi.mock("@/lib/db", () => ({
  getPool: () => ({ query: queryMock }),
}));

import { buildCvProfile } from "../cvProfile";
import { _resetForTesting, deleteProfile, getProfile, saveProfile } from "../profileDb";

describe("profileDb", () => {
  beforeEach(() => {
    queryMock.mockReset();
    _resetForTesting();
  });

  it("returns null when the profile does not exist", async () => {
    queryMock.mockResolvedValue({ rows: [] });
    await expect(getProfile("uid-x")).resolves.toBeNull();
  });

  it("reports unavailable storage rather than an absent profile and retries initialization", async () => {
    queryMock.mockRejectedValueOnce(new Error("Connection unavailable"));
    await expect(getProfile("uid-x")).rejects.toThrow("DB no disponible");
    queryMock.mockResolvedValue({ rows: [] });
    await expect(getProfile("uid-x")).resolves.toBeNull();
    expect(queryMock).toHaveBeenCalledTimes(3);
  });

  it("reads a stored source and structured profile", async () => {
    const profile = buildCvProfile("Ingeniero con experiencia en Node.js");
    queryMock.mockResolvedValueOnce({ rows: [] }).mockResolvedValueOnce({
      rows: [{ source_text: "CV original", profile }],
    });
    await expect(getProfile("uid-x")).resolves.toEqual({ sourceText: "CV original", profile });
  });

  it("saves the source and profile as JSON", async () => {
    const profile = buildCvProfile("Ingeniero con experiencia en Node.js");
    queryMock.mockResolvedValue({ rows: [] });
    await expect(saveProfile("uid-x", "CV original", profile)).resolves.toBeUndefined();
    expect(queryMock).toHaveBeenCalledTimes(2);
    expect(queryMock.mock.calls[1][1]).toEqual(["uid-x", "CV original", JSON.stringify(profile), null]);
  });

  it("deletes the profile", async () => {
    queryMock.mockResolvedValue({ rows: [] });
    await expect(deleteProfile("uid-x")).resolves.toBeUndefined();
    expect(queryMock.mock.calls[1][0]).toContain("DELETE FROM user_profiles");
  });
});
