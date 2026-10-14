import type { CvDocument } from "@/lib/types";

export default function CvTailoringStatus({ document }: { document: CvDocument }) {
  const appliedCount = document.changes.filter((change) => change.status === "user_applied").length;
  const pendingCount = document.changes.filter((change) => change.status === "verified" || change.status === "unverified").length;
  const pendingText = `${pendingCount} ${pendingCount === 1 ? "propuesta pendiente" : "propuestas pendientes"} de tu confirmación.`;
  const title = appliedCount > 0
    ? `${appliedCount} ${appliedCount === 1 ? "cambio incorporado" : "cambios incorporados"} por tu confirmación.`
    : pendingCount > 0
      ? "Análisis disponible: cambios pendientes de revisión."
      : "Análisis disponible: ninguna adaptación aplicada.";

  return (
    <div role="status" aria-live="off" className="min-w-0 break-words">
      <h2 id="cv-tailoring-status" className="text-base font-semibold leading-relaxed text-content">{title}</h2>
      <p className="mt-2 text-sm leading-relaxed text-content-muted">
        {appliedCount > 0
          ? `La vista previa y el PDF incorporan solo las propuestas que has confirmado.${pendingCount > 0 ? ` ${pendingText}` : ""}`
          : pendingCount > 0
            ? `${pendingText} Ninguna adaptación aplicada: la vista previa y el PDF aún conservan el texto del CV enviado.`
            : "No hay propuestas pendientes que puedas confirmar. La vista previa y el PDF conservan el texto del CV enviado, sin adaptaciones aplicadas."}
      </p>
    </div>
  );
}
