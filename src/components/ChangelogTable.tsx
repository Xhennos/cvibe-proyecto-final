import { ChangelogEntry } from "@/lib/types";

export default function ChangelogTable({ entries }: { entries: ChangelogEntry[] }) {
  if (entries.length === 0) return null;

  return (
    <section className="grid grid-cols-12 gap-6 border-t-2 border-ui-border-strong pt-12">
      <div className="col-span-12 md:col-span-3">
        <p className="text-[11px] font-semibold uppercase tracking-widest">
          05 — Changelog
        </p>
      </div>
      <div className="col-span-12 divide-y divide-ui-border border-y border-ui-border-strong md:col-span-9">
        {entries.map((e, i) => (
          <article key={i} className="grid grid-cols-12 gap-6 py-6">
            <div className="col-span-12 md:col-span-5">
              <p className="text-[11px] font-semibold uppercase tracking-widest text-content-muted">
                Antes
              </p>
              <p className="mt-1 text-sm leading-relaxed text-content-muted line-through decoration-accent decoration-2">
                {e.original_phrase}
              </p>
            </div>
            <div className="col-span-12 border-l-2 border-accent pl-3 md:col-span-7">
              <p className="text-[11px] font-semibold uppercase tracking-widest text-accent">
                Después
              </p>
              <p className="mt-1 text-sm font-medium leading-relaxed">
                {e.optimized_phrase}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-content-muted">
                {e.reason}
              </p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
