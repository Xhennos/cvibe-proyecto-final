import { describe, expect, it, vi } from "vitest";
import { activeOfferIds, removeStaleOffers } from "../../../scripts/scrape/activeOffers.mjs";

describe("sincronización de ofertas activas", () => {
  it("conserva solo IDs válidos y únicos del catálogo publicado", () => {
    expect(activeOfferIds([{ id: "computrabajo:1" }, { id: "computrabajo:2" }])).toEqual(["computrabajo:1", "computrabajo:2"]);
    expect(() => activeOfferIds([{ id: "computrabajo:1" }, { id: "computrabajo:1" }])).toThrow("IDs únicos");
    expect(() => activeOfferIds([{ id: "" }])).toThrow("IDs únicos");
  });

  it("elimina de Neon solo las ofertas que no están en el catálogo activo", async () => {
    const query = vi.fn().mockResolvedValue({ rowCount: 2 });
    await expect(removeStaleOffers(query, ["computrabajo:1", "computrabajo:2"])).resolves.toBe(2);
    expect(query).toHaveBeenCalledWith("DELETE FROM ofertas WHERE NOT (id = ANY($1::text[]))", [["computrabajo:1", "computrabajo:2"]]);
  });

  it("no ejecuta una eliminación con un catálogo vacío", async () => {
    const query = vi.fn();
    await expect(removeStaleOffers(query, [])).rejects.toThrow("catálogo activo válido");
    expect(query).not.toHaveBeenCalled();
  });
});
