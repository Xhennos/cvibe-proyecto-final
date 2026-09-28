import type { CvDocument } from "@/lib/types";

export default function CvPreview({ document }: { document: CvDocument }) {
  return (
    <section className="grid grid-cols-12 gap-6 border-t-2 border-ui-border-strong pt-12">
      <div className="col-span-12 md:col-span-3">
        <p className="text-[11px] font-semibold uppercase tracking-widest">
          06 — CV para revisar
        </p>
      </div>
      <article aria-label="Contenido del CV" className="col-span-12 min-w-0 max-w-2xl space-y-8 break-words [overflow-wrap:anywhere] md:col-span-9">
        {document.sections.map((section) => (
          <div key={section.id}>
            {section.heading && (
              <h3 className="mb-4 border-b border-ui-border-strong pb-2 text-xs font-semibold tracking-widest">
                {section.heading.text}
              </h3>
            )}
            {section.lines.map((line) => (
              <p key={line.id} className="min-h-4 whitespace-pre-wrap text-sm leading-relaxed">{line.text}</p>
            ))}
          </div>
        ))}
        {document.sections.length === 0 && <p role="status" className="text-sm text-content-muted">No hay texto fuente para mostrar. Pega el contenido completo de tu CV.</p>}
      </article>
    </section>
  );
}
