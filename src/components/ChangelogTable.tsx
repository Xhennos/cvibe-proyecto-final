import { ChangelogEntry } from "@/lib/types";

export default function ChangelogTable({ entries }: { entries: ChangelogEntry[] }) {
  if (entries.length === 0) return null;

  return (
    <section className="grid grid-cols-12 gap-6 border-t-2 border-black pt-12 dark:border-[#333]">
      <div className="col-span-12 md:col-span-3">
        <p className="text-[11px] font-semibold uppercase tracking-widest">
          05 — Changelog
        </p>
      </div>
      <div className="col-span-12 md:col-span-9 divide-y divide-neutral-200 border-y border-black dark:divide-neutral-800 dark:border-[#333]">
        {entries.map((e, i) => (
          <article key={i} className="grid grid-cols-12 gap-6 py-6">
            <div className="col-span-12 md:col-span-5">
              <p className="text-[11px] font-semibold uppercase tracking-widest text-neutral-500 dark:text-neutral-400">
                Antes
              </p>
              <p className="mt-1 text-sm leading-relaxed text-neutral-500 line-through decoration-[#e30613] decoration-2 dark:text-neutral-400">
                {e.original_phrase}
              </p>
            </div>
            <div className="col-span-12 md:col-span-7 pl-3 border-l-2 border-[#e30613]">
              <p className="text-[11px] font-semibold uppercase tracking-widest text-[#e30613]">
                Después
              </p>
              <p className="mt-1 text-sm font-medium leading-relaxed">
                {e.optimized_phrase}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-neutral-500 dark:text-neutral-400">
                {e.reason}
              </p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
