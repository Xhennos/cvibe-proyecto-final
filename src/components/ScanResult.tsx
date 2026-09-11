import { ScanResponse } from "@/lib/types";
import ChangelogTable from "@/components/ChangelogTable";

export default function ScanResult({ result }: { result: ScanResponse }) {
  const scoreLabel = result.ats_score >= 75 ? "Alta" : result.ats_score >= 50 ? "Media" : "Baja";

  return (
    <>
      <section className="grid grid-cols-12 gap-6 border-t-2 border-black pt-12 dark:border-[#333]">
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
            <span className="text-2xl text-neutral-500 dark:text-neutral-400">/100</span>
            <span className="basis-full text-sm font-semibold uppercase tracking-widest text-[#b0000a] dark:text-[#ff3b30] sm:basis-auto">
              Compatibilidad {scoreLabel}
            </span>
          </div>
          <div className="mt-8 h-2.5 w-full max-w-md bg-neutral-200 dark:bg-neutral-800">
            <div
              className="h-full bg-[#e30613] motion-safe:transition-all motion-safe:duration-700"
              style={{ width: `${result.ats_score}%` }}
            />
          </div>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
            {result.scan_summary}
          </p>
        </div>
      </section>

      {result.structure_issues.length > 0 && (
        <section className="grid grid-cols-12 gap-6 border-t-2 border-black pt-12 dark:border-[#333]">
          <div className="col-span-12 md:col-span-3">
            <p className="text-[11px] font-semibold uppercase tracking-widest">
              02 — Estructura
            </p>
          </div>
          <div className="col-span-12 md:col-span-9 flex flex-col gap-3">
            {result.structure_issues.map((issue) => (
              <p key={issue} className="flex items-start gap-3 text-sm leading-relaxed">
                <span aria-hidden="true" className="mt-0.5 size-2 shrink-0 bg-[#e30613]" />
                {issue}
              </p>
            ))}
          </div>
        </section>
      )}

      {result.parse_warnings.length > 0 && (
        <section className="grid grid-cols-12 gap-6 border-t-2 border-black pt-12 dark:border-[#333]">
          <div className="col-span-12 md:col-span-3">
            <p className="text-[11px] font-semibold uppercase tracking-widest">
              Avisos del parser
            </p>
          </div>
          <div className="col-span-12 md:col-span-9 flex flex-col gap-3">
            {result.parse_warnings.map((w) => (
              <p key={w} className="flex items-start gap-3 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
                <span aria-hidden="true" className="mt-0.5 size-2 shrink-0 border border-black dark:border-[#999]" />
                {w}
              </p>
            ))}
          </div>
        </section>
      )}

      {result.keyword_suggestions.length > 0 && (
        <section className="grid grid-cols-12 gap-6 border-t-2 border-black pt-12 dark:border-[#333]">
          <div className="col-span-12 md:col-span-3">
            <p className="text-[11px] font-semibold uppercase tracking-widest">
              Palabras clave
            </p>
          </div>
          <div className="col-span-12 md:col-span-9">
            <p className="mb-4 text-sm text-neutral-600 dark:text-neutral-400">
              Especifica estas palabras clave en tu CV (sin inventar experiencia):
            </p>
            <div className="flex flex-wrap gap-2">
              {result.keyword_suggestions.map((kw) => (
                <span key={kw} className="border border-black px-3 py-1 text-sm font-medium dark:border-[#333]">
                  {kw}
                </span>
              ))}
            </div>
          </div>
        </section>
      )}

      {result.strengths.length > 0 && (
        <section className="grid grid-cols-12 gap-6 border-t-2 border-black pt-12 dark:border-[#333]">
          <div className="col-span-12 md:col-span-3">
            <p className="text-[11px] font-semibold uppercase tracking-widest">
              Puntos fuertes
            </p>
          </div>
          <div className="col-span-12 md:col-span-9 flex flex-col gap-3">
            {result.strengths.map((s) => (
              <p key={s} className="flex items-start gap-3 text-sm leading-relaxed">
                <span aria-hidden="true" className="mt-0.5 size-2 shrink-0 bg-black dark:bg-[#f5f5f5]" />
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
