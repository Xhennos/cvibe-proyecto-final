export default function AtsScore({ score }: { score: number }) {
  const label = score >= 75 ? "Alta" : score >= 50 ? "Media" : "Baja";

  return (
    <section className="grid grid-cols-12 gap-6 border-t-2 border-ui-border-strong pt-12">
      <div className="col-span-12 md:col-span-3">
        <p className="text-[11px] font-semibold uppercase tracking-widest">
          03 — Índice de Afinidad ATS
        </p>
      </div>
      <div className="col-span-12 md:col-span-9">
        <div
          role="progressbar"
          aria-label="Índice de afinidad ATS"
          aria-valuetext={`${score} de 100, afinidad ${label.toLowerCase()}`}
          aria-valuenow={score}
          aria-valuemin={0}
          aria-valuemax={100}
            className="flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-1"
        >
          <span className="text-8xl font-black leading-none tracking-tighter tabular-nums motion-safe:animate-[score-in_450ms_ease-out]">
            {score}
          </span>
          <span className="text-2xl text-content-muted">/100</span>
          <span className="basis-full text-sm font-semibold uppercase tracking-widest text-accent sm:basis-auto">
            Afinidad {label}
          </span>
        </div>
        <div className="mt-8 h-2.5 w-full max-w-md bg-surface-raised">
          <div
            className="h-full bg-accent motion-safe:transition-all motion-safe:duration-700"
            style={{ width: `${score}%` }}
          />
        </div>
        <p className="mt-4 max-w-md text-sm leading-relaxed text-content-muted">
          Cobertura de palabras clave técnicas must-have de la vacante presentes
          en tu CV optimizado.
        </p>
      </div>
    </section>
  );
}
