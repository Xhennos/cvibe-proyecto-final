import { describe, expect, it } from "vitest";
import {
  KANBAN_STATUS_ORDER,
  STATUS_LABELS,
  isKanbanStatus,
  loadItems,
  makeItem,
  nextStatus,
  normalizeItem,
  prevStatus,
  statusIndex,
  serializeItems,
} from "../kanban";

const order = KANBAN_STATUS_ORDER;

describe("isKanbanStatus", () => {
  it("acepta los 5 estados del embudo", () => {
    for (const s of KANBAN_STATUS_ORDER) {
      expect(isKanbanStatus(s)).toBe(true);
    }
  });

  it("rechaza valores ajenos al embudo y tipos no-string", () => {
    expect(isKanbanStatus("pendiente")).toBe(false);
    expect(isKanbanStatus("")).toBe(false);
    expect(isKanbanStatus(null)).toBe(false);
    expect(isKanbanStatus(42)).toBe(false);
  });
});

describe("nextStatus / prevStatus", () => {
  it("avanza en orden de embudo", () => {
    for (let i = 0; i < order.length - 1; i++) {
      expect(nextStatus(order[i])).toBe(order[i + 1]);
    }
  });

  it("no avanza desde el último estado (terminal)", () => {
    expect(nextStatus("rechazado")).toBeNull();
  });

  it("retrocede en orden de embudo", () => {
    for (let i = 1; i < order.length; i++) {
      expect(prevStatus(order[i])).toBe(order[i - 1]);
    }
  });

  it("no retrocede desde el primer estado", () => {
    expect(prevStatus("guardado")).toBeNull();
  });

  it("statusIndex coincide con el orden declarado", () => {
    order.forEach((s, i) => expect(statusIndex(s)).toBe(i));
  });
});

describe("STATUS_LABELS", () => {
  it("expone etiqueta legible por estado", () => {
    expect(STATUS_LABELS.guardado).toBe("Guardado");
    expect(STATUS_LABELS.rechazado).toBe("Rechazado");
    order.forEach((s) => expect(STATUS_LABELS[s].length).toBeGreaterThan(0));
  });
});

describe("makeItem", () => {
  it("crea un item en estado 'guardado' con ids y timestamps", () => {
    const a = makeItem({ titulo: "Backend", empresa: "Acme" });
    const b = makeItem({ titulo: "Backend", empresa: "Acme" });
    expect(a).not.toBeNull();
    expect(b).not.toBeNull();
    expect(a!.id).not.toBe(b!.id);
    expect(a!.status).toBe("guardado");
    expect(a!.addedAt).toBe(a!.updatedAt);
  });

  it("descarta items sin titulo o empresa", () => {
    expect(makeItem({ titulo: "  ", empresa: "Acme" })).toBeNull();
    expect(makeItem({ titulo: "Backend", empresa: "" })).toBeNull();
  });

  it("respeta estado inicial válido y rechaza estado inválido", () => {
    expect(makeItem({ titulo: "B", empresa: "C", status: "postulado" })!.status).toBe(
      "postulado"
    );
    expect(makeItem({ titulo: "B", empresa: "C", status: "rarito" as never })!.status).toBe(
      "guardado"
    );
  });

  it("clampa affinity al rango [0,100] y elimina NaN", () => {
    expect(makeItem({ titulo: "B", empresa: "C", affinity: 150 })!.affinity).toBe(100);
    expect(makeItem({ titulo: "B", empresa: "C", affinity: -5 })!.affinity).toBe(0);
    expect(makeItem({ titulo: "B", empresa: "C", affinity: NaN })!.affinity).toBeUndefined();
  });

  it("limpia campos optativos vacíos", () => {
    const item = makeItem({ titulo: "B", empresa: "C", slug: "  ", notas: "  " });
    expect(item!.slug).toBeUndefined();
    expect(item!.notas).toBeUndefined();
  });
});

describe("normalizeItem", () => {
  const base = {
    id: "abc",
    titulo: "Backend",
    empresa: "Acme",
    status: "guardado",
    addedAt: "2026-08-01T00:00:00.000Z",
    updatedAt: "2026-08-01T00:00:00.000Z",
  };

  it("acepta un item completo sin alterarlo", () => {
    const item = normalizeItem(base);
    expect(item).toEqual(base);
  });

  it("rellena timestamps ausentes con la fecha actual", () => {
    const before = Date.now();
    const item = normalizeItem({
      id: "x",
      titulo: "B",
      empresa: "C",
      status: "postulado",
    });
    expect(item).not.toBeNull();
    expect(Date.parse(item!.addedAt)).toBeGreaterThanOrEqual(before);
    expect(item!.updatedAt).toBe(item!.addedAt);
  });

  it("rechaza items malformados", () => {
    expect(normalizeItem(null)).toBeNull();
    expect(normalizeItem(undefined)).toBeNull();
    expect(normalizeItem("cadena")).toBeNull();
    expect(normalizeItem({ ...base, id: "" })).toBeNull();
    expect(normalizeItem({ ...base, titulo: "  " })).toBeNull();
    expect(normalizeItem({ ...base, empresa: "" })).toBeNull();
    expect(normalizeItem({ ...base, status: "pausa" })).toBeNull();
  });

  it("descarta affinity no finito y deja optativos vacíos como undefined", () => {
    const item = normalizeItem({
      ...base,
      affinity: Infinity,
      atsScore: "alto" as unknown,
      slug: "  ",
      notas: "",
      url: undefined,
    });
    expect(item).not.toBeNull();
    expect(item!.affinity).toBeUndefined();
    expect(item!.atsScore).toBeUndefined();
    expect(item!.slug).toBeUndefined();
    expect(item!.notas).toBeUndefined();
  });
});

describe("loadItems", () => {
  const valid = {
    id: "a",
    titulo: "Backend",
    empresa: "Acme",
    status: "guardado",
    addedAt: "2026-08-01T00:00:00.000Z",
    updatedAt: "2026-08-01T00:00:00.000Z",
  };
  const invalid = { id: "b", titulo: "", empresa: "x", status: "guardado" };

  it("filtra items inválidos y conserva válidos", () => {
    expect(loadItems([valid, invalid, null, "x"])).toHaveLength(1);
  });

  it("devuelve [] ante entradas no-array", () => {
    expect(loadItems(null)).toEqual([]);
    expect(loadItems({})).toEqual([]);
    expect(loadItems(undefined)).toEqual([]);
  });
});

describe("serializeItems", () => {
  it("produce JSON parseable con la lista dada", () => {
    const item = makeItem({ titulo: "B", empresa: "C" })!;
    const json = serializeItems([item]);
    expect(JSON.parse(json)).toEqual([{ ...item }]);
  });
});