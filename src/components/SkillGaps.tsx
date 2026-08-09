export default function SkillGaps({ gaps }: { gaps: string[] }) {
  if (gaps.length === 0) return null;

  return (
    <section className="grid grid-cols-12 gap-6 border-t-2 border-black pt-12 dark:border-[#333]">
      <div className="col-span-12 md:col-span-3">
        <p className="text-[11px] font-semibold uppercase tracking-widest">
          04 — Brechas Técnicas
        </p>
      </div>
      <div className="col-span-12 md:col-span-9">
        <p className="mb-4 text-sm text-neutral-600 dark:text-neutral-400">
          La vacante exige estas tecnologías y no están demostradas en tu CV:
        </p>
        <div className="flex flex-wrap gap-2">
          {gaps.map((g) => (
            <span key={g} className="border border-black px-3 py-1 text-sm font-medium dark:border-[#333]">
              {g}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
