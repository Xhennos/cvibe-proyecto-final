import { ScanResponse } from "@/lib/types";
import ChangelogTable from "@/components/ChangelogTable";

export default function ScanResult({ result }: { result: ScanResponse }) {
  const scoreLabel = result.ats_score >= 75 ? "Alta" : result.ats_score >= 50 ? "Media" : "Baja";

  return (
    <>
      <section className="grid grid-cols-12 gap-6 border-t-2 border-ui-border-strong pt-12">
        <div className="col-span-12 md:col-span-3">
          <p className="text-[11px] font-semibold uppercase tracking-widest">
            01 — Score ATS
          </p>
        </div>
        <div className="col-span-12 md:col-span-9">
          <div
            role="progressbar"
            aria-label="Compatibilidad ATS del CV"
            aria-valuetext={`${result.ats_score} de 100, compatibilidad ${scoreLabel.toLowerCase()}`}
            aria-valuenow={result.ats_score}
            aria-valuemin={0}
            aria-valuemax={100}
            className="flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-1"
          >
            <span className="text-8xl font-black leading-none tracking-tighter tabular-nums motion-safe:animate-[score-in_450ms_ease-out]">
              {result.ats_score}
            </span>
            <span className="text-2xl text-content-muted">/100</span>
            <span className="basis-full text-sm font-semibold uppercase tracking-widest text-accent sm:basis-auto">
              Compatibilidad {scoreLabel}
            </span>
          </div>
          <div className="mt-8 h-2.5 w-full max-w-md bg-surface-raised">
            <div
              className="h-full bg-accent motion-safe:transition-all motion-safe:duration-700"
              style={{ width: `${result.ats_score}%` }}
            />
          </div>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-content-muted">
            {result.scan_summary}
          </p>
        </div>
      </section>

      {result.structure_issues.length > 0 && (
        <section className="grid grid-cols-12 gap-6 border-t-2 border-ui-border-strong pt-12">
          <div className="col-span-12 md:col-span-3">
            <p className="text-[11px] font-semibold uppercase tracking-widest">
              02 — Estructura
            </p>
          </div>
          <div className="col-span-12 md:col-span-9 flex flex-col gap-3">
            {result.structure_issues.map((issue) => (
              <p key={issue} className="flex items-start gap-3 text-sm leading-relaxed">
                <span aria-hidden="true" className="mt-0.5 size-2 shrink-0 bg-accent" />
                {issue}
              </p>
            ))}
          </div>
        </section>
      )}

      {result.parse_warnings.length > 0 && (
        <section className="grid grid-cols-12 gap-6 border-t-2 border-ui-border-strong pt-12">
          <div className="col-span-12 md:col-span-3">
            <p className="text-[11px] font-semibold uppercase tracking-widest">
              Avisos del parser
            </p>
          </div>
          <div className="col-span-12 md:col-span-9 flex flex-col gap-3">
            {result.parse_warnings.map((w) => (
              <p key={w} className="flex items-start gap-3 text-sm leading-relaxed text-content-muted">
                <span aria-hidden="true" className="mt-0.5 size-2 shrink-0 border border-ui-border-strong" />
                {w}
              </p>
            ))}
          </div>
        </section>
      )}

      {result.keyword_suggestions.length > 0 && (
        <section className="grid grid-cols-12 gap-6 border-t-2 border-ui-border-strong pt-12">
          <div className="col-span-12 md:col-span-3">
            <p className="text-[11px] font-semibold uppercase tracking-widest">
              Palabras clave
            </p>
          </div>
          <div className="col-span-12 md:col-span-9">
            <p className="mb-4 text-sm text-content-muted">
              Especifica estas palabras clave en tu CV (sin inventar experiencia):
            </p>
            <div className="flex flex-wrap gap-2">
              {result.keyword_suggestions.map((kw) => (
                <span key={kw} className="border border-ui-border-strong px-3 py-1 text-sm font-medium">
                  {kw}
                </span>
              ))}
            </div>
          </div>
        </section>
      )}

      {result.strengths.length > 0 && (
        <section className="grid grid-cols-12 gap-6 border-t-2 border-ui-border-strong pt-12">
          <div className="col-span-12 md:col-span-3">
            <p className="text-[11px] font-semibold uppercase tracking-widest">
              Puntos fuertes
            </p>
          </div>
          <div className="col-span-12 md:col-span-9 flex flex-col gap-3">
            {result.strengths.map((s) => (
              <p key={s} className="flex items-start gap-3 text-sm leading-relaxed">
                <span aria-hidden="true" className="mt-0.5 size-2 shrink-0 bg-success" />
                {s}
              </p>
            ))}
          </div>
        </section>
      )}

      <ChangelogTable entries={result.changelog} />
    </>
  );
}
