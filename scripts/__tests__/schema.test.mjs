import { describe, expect, it } from "vitest";
import { validateOfertas } from "../scrape/schema.mjs";

const valid = {
  id: "computrabajo:AAAA",
  portal: "computrabajo",
  url: "https://www.computrabajo.com.pa/x",
  titulo: "Ingeniero",
  empresa: "Empresa",
  ubicacion: "Panamá",
  resumen: "Descripción",
  requisitos: ["Python"],
  slug: "ingeniero-aaaa",
  missingCount: 0,
  actualizada: new Date().toISOString(),
};

describe("validateOfertas", () => {
  it("accepts a valid offer list", () => {
    expect(validateOfertas([valid])).toEqual([]);
  });

  it("rejects missing required fields", () => {
    expect(validateOfertas([{ ...valid, titulo: "" }]).length).toBe(1);
    expect(validateOfertas([{ ...valid, url: undefined }]).length).toBe(1);
    expect(validateOfertas([{ ...valid, requisitos: "Python" }]).length).toBe(1);
  });

  it("rejects invalid missingCount and actualizada", () => {
    expect(validateOfertas([{ ...valid, missingCount: "1" }]).length).toBe(1);
    expect(validateOfertas([{ ...valid, actualizada: "ayer" }]).length).toBe(1);
  });

  it("rejects duplicate ids", () => {
    const dup = { ...valid, titulo: "Otra" };
    expect(validateOfertas([valid, dup]).some((e) => e.startsWith("duplicado"))).toBe(true);
  });
});
