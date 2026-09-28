"use client";

import { useId } from "react";
import type { ChangelogEntry, CvChangeDecision } from "@/lib/types";
import { canReviewCvChange, CV_CHANGE_STATUS_MESSAGES } from "@/lib/cvDocument";

export default function ChangelogTable({ entries, decisions, onReview }: {
  entries: readonly ChangelogEntry[];
  decisions?: readonly CvChangeDecision[];
  onReview?: (proposalIndex: number, confirmed: boolean) => void;
}) {
  const reviewId = useId();
  if (entries.length === 0) return null;

  return (
    <section className="grid grid-cols-12 gap-6 border-t-2 border-ui-border-strong pt-12">
      <div className="col-span-12 md:col-span-3">
        <p className="text-[11px] font-semibold uppercase tracking-widest">
          {decisions ? "05 — Propuestas IA" : "05 — Changelog"}
        </p>
      </div>
      <div className="col-span-12 divide-y divide-ui-border border-y border-ui-border-strong md:col-span-9">
        {entries.map((e, i) => {
          const decision = decisions?.find((change) => change.proposalIndex === i);
          const applied = decision?.status === "user_applied";
          const reviewable = decision && canReviewCvChange(decision);
          const statusId = `${reviewId}-status-${i}`;
          const confirmationId = `${reviewId}-confirmation-${i}`;
          return (
            <article key={i} className="grid min-w-0 grid-cols-12 gap-6 break-words py-6 [overflow-wrap:anywhere]">
              <div className="col-span-12 md:col-span-5">
                <p className="text-[11px] font-semibold uppercase tracking-widest text-content-muted">
                  {decisions ? "Texto citado por IA" : "Antes"}
                </p>
                <p className={`mt-1 text-sm leading-relaxed text-content-muted ${!decisions || applied ? "line-through decoration-accent decoration-2" : ""}`}>
                  {e.original_phrase}
                </p>
              </div>
              <div className="col-span-12 border-l-2 border-accent pl-3 md:col-span-7">
                <p className="text-[11px] font-semibold uppercase tracking-widest text-accent">
                  {decisions ? "Propuesta IA (hechos no verificados automáticamente)" : "Después"}
                </p>
                <p className="mt-1 text-sm font-medium leading-relaxed">
                  {e.optimized_phrase}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-content-muted">
                  {e.reason}
                </p>
                {decision && <p id={statusId} role="status" aria-live="polite" aria-atomic="true" className="mt-2 text-xs font-semibold leading-relaxed">Propuesta {i + 1}. {CV_CHANGE_STATUS_MESSAGES[decision.status]}</p>}
                {reviewable && onReview && (
                  <div className="mt-3 space-y-3">
                    <p id={confirmationId} className="text-xs leading-relaxed text-content-muted">Al pulsar «Confirmar y aplicar», confirmas que esta reformulación conserva tus hechos, cifras, fechas, tecnologías y logros, sin añadir información. La IA no ha verificado esa conservación. Puedes retirarla para recuperar el texto fuente.</p>
                    <button
                      type="button"
                      aria-describedby={`${confirmationId} ${statusId}`}
                      onClick={() => onReview(i, !applied)}
                      className="min-h-11 max-w-full border border-ui-border-strong px-4 py-3 text-sm font-semibold transition-colors hover:bg-content hover:text-canvas focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2"
                    >
                      {applied ? "Retirar" : "Confirmar y aplicar"} propuesta {i + 1}
                    </button>
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
