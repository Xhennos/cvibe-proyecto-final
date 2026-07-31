export default function AtsScore({ score }: { score: number }) {
  return (
    <section className="grid grid-cols-12 gap-6 border-t-2 border-black pt-10">
      <div className="col-span-12 md:col-span-3">
        <p className="text-[11px] font-semibold uppercase tracking-widest">
          03 — Índice de Afinidad ATS
        </p>
      </div>
      <div className="col-span-12 md:col-span-9">
        <div className="flex items-baseline gap-3">
          <span className="text-8xl font-bold leading-none tracking-tighter tabular-nums">
            {score}
          </span>
          <span className="text-2xl text-neutral-400">/100</span>
        </div>
        <div className="mt-8 h-2 w-full max-w-md bg-neutral-200">
          <div
            className="h-full bg-[#e30613] transition-all duration-700"
            style={{ width: `${score}%` }}
          />
        </div>
        <p className="mt-4 max-w-md text-sm leading-relaxed text-neutral-600">
          Cobertura de palabras clave técnicas must-have de la vacante presentes
          en tu CV optimizado.
        </p>
      </div>
    </section>
  );
}
