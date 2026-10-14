import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { parse } from "node-html-parser";
import CvTailoringStatus from "@/components/CvTailoringStatus";
import type { CvChangeStatus, CvDocument } from "../types";

function documentWithStatuses(statuses: readonly CvChangeStatus[]): CvDocument {
  return {
    source: { version: 1, text: "CV sintético", sections: [], warnings: [] },
    sections: [],
    changes: statuses.map((status, proposalIndex) => ({
      proposalIndex,
      sourceLineId: `line-${proposalIndex}`,
      status,
    })),
    pdfUnavailableReason: null,
  };
}

function renderStatus(statuses: readonly CvChangeStatus[]) {
  return parse(renderToStaticMarkup(<CvTailoringStatus document={documentWithStatuses(statuses)} />));
}

describe("estado de adaptación derivado del documento ensamblado", () => {
  it("muestra análisis sin adaptación cuando no hay propuestas", () => {
    const markup = renderStatus([]);
    expect(markup.querySelector("h2")?.textContent).toBe("Análisis disponible: ninguna adaptación aplicada.");
    expect(markup.textContent).toContain("conservan el texto del CV enviado, sin adaptaciones aplicadas");
    expect(markup.textContent).not.toContain("optimizado");
    expect(markup.textContent).not.toContain("incorporado");
  });

  it("no cuenta propuestas bloqueadas o sin cambios como adaptaciones", () => {
    const markup = renderStatus(["unmatched", "ambiguous", "conflict", "protected", "invalid", "unchanged"]);
    expect(markup.querySelector("h2")?.textContent).toBe("Análisis disponible: ninguna adaptación aplicada.");
    expect(markup.textContent).toContain("No hay propuestas pendientes que puedas confirmar.");
    expect(markup.textContent).not.toContain("incorporado");
  });

  it("distingue propuestas pendientes de cambios incorporados", () => {
    const markup = renderStatus(["verified", "unverified"]);
    expect(markup.querySelector("h2")?.textContent).toBe("Análisis disponible: cambios pendientes de revisión.");
    expect(markup.textContent).toContain("2 propuestas pendientes de tu confirmación.");
    expect(markup.textContent).toContain("Ninguna adaptación aplicada");
    expect(markup.textContent).toContain("aún conservan el texto del CV enviado");
    expect(markup.textContent).not.toContain("incorporado");
  });

  it("atribuye un cambio aplicado a la confirmación humana", () => {
    const markup = renderStatus(["user_applied"]);
    expect(markup.querySelector("h2")?.textContent).toBe("1 cambio incorporado por tu confirmación.");
    expect(markup.textContent).toContain("incorporan solo las propuestas que has confirmado");
    expect(markup.textContent).not.toContain("pendiente");
    expect(markup.textContent).not.toContain("verificado");
  });

  it("cuenta solo las aplicadas y separa pendientes de las bloqueadas", () => {
    const markup = renderStatus(["user_applied", "unmatched", "verified", "user_applied", "protected"]);
    expect(markup.querySelector("h2")?.textContent).toBe("2 cambios incorporados por tu confirmación.");
    expect(markup.textContent).toContain("1 propuesta pendiente de tu confirmación.");
    expect(markup.textContent).not.toContain("5 cambios");
    expect(markup.textContent).not.toContain("Ninguna adaptación aplicada");
  });

  it("vuelve al estado sin adaptación al retirar todos los cambios", () => {
    const applied = renderStatus(["user_applied", "user_applied"]);
    const withdrawn = renderStatus(["unverified", "verified"]);
    expect(applied.textContent).toContain("2 cambios incorporados");
    expect(withdrawn.textContent).toContain("Ninguna adaptación aplicada");
    expect(withdrawn.textContent).toContain("2 propuestas pendientes de tu confirmación.");
    expect(withdrawn.textContent).not.toContain("incorporado");
  });

  it("expone el resumen sin otro anuncio live ni controles que muevan el foco", () => {
    const markup = renderStatus(["user_applied", "unverified"]);
    expect(markup.querySelectorAll('[role="status"]')).toHaveLength(1);
    expect(markup.querySelector('[role="status"]')?.getAttribute("aria-live")).toBe("off");
    expect(markup.querySelector("h2")?.getAttribute("id")).toBe("cv-tailoring-status");
    expect(markup.querySelectorAll("button, a, [tabindex], [autofocus]")).toHaveLength(0);
  });
});
