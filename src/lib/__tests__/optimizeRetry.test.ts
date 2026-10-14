import { afterEach, expect, it, vi } from "vitest";
import { proposedResponse, singleColumnCv } from "./fixtures/cvFidelity";
import { createCvSourceSnapshot } from "../cvProfile";
import { buildCvSourcePrompt } from "../prompt";
import { administrativeJob, inlineAdministrativeCv, originalAdministrativeDuties, syntheticAdministrativeResponse } from "./fixtures/cvTailoring";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.resetModules();
});

it("conserva el CV y la vacante en el reintento de JSON inválido sin llamadas reales", async () => {
  vi.resetModules();
  vi.stubEnv("GEMINI_API_KEY", "synthetic-test-key");
  const reply = (text: string) => Response.json({ candidates: [{ content: { parts: [{ text }] } }] });
  const fetchMock = vi.fn().mockResolvedValueOnce(reply("not json")).mockResolvedValueOnce(reply(JSON.stringify(proposedResponse())));
  vi.stubGlobal("fetch", fetchMock);
  const { optimizeCv } = await import("../gemini");
  const response = await optimizeCv(singleColumnCv, "Oferta sintética única");
  expect(response).toEqual(proposedResponse());
  expect(fetchMock).toHaveBeenCalledTimes(2);
  for (const call of fetchMock.mock.calls) {
    const body = JSON.parse(call[1].body);
    expect(body.contents[0].parts[0].text).toContain(singleColumnCv);
    expect(body.contents[0].parts[0].text).toContain("Oferta sintética única");
  }
});

it("el reintento conserva las unidades inline literales de la ruta sin reconstruir originales ni añadir llamadas", async () => {
  vi.resetModules();
  vi.stubEnv("GEMINI_API_KEY", "synthetic-test-key");
  const reply = (text: string) => Response.json({ candidates: [{ content: { parts: [{ text }] } }] });
  const fetchMock = vi.fn().mockResolvedValueOnce(reply("not json")).mockResolvedValueOnce(reply(JSON.stringify(syntheticAdministrativeResponse())));
  vi.stubGlobal("fetch", fetchMock);
  const { optimizeCv } = await import("../gemini");
  const response = await optimizeCv(buildCvSourcePrompt(createCvSourceSnapshot(inlineAdministrativeCv)), administrativeJob);
  expect(response.changelog[0].original_phrase).toBe(originalAdministrativeDuties);
  expect(fetchMock).toHaveBeenCalledTimes(2);
  for (const call of fetchMock.mock.calls) {
    const body = JSON.parse(call[1].body);
    const prompt = body.contents[0].parts[0].text;
    expect(prompt).toContain(inlineAdministrativeCv);
    expect(prompt).toContain(administrativeJob);
    expect(prompt).toContain(JSON.stringify([originalAdministrativeDuties]));
    expect(body.system_instruction.parts[0].text).toContain("El CV fuente es la única evidencia");
  }
});
