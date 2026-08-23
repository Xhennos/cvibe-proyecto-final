import { TailoredCv } from "@/lib/types";
import { buildCvProfile } from "@/lib/cvProfile";

export default function CvPreview({ cv, sourceText = "" }: { cv: TailoredCv; sourceText?: string }) {
  const preservedSections = sourceText
    ? buildCvProfile(sourceText).sections.filter(
        (section) => !["Perfil", "Experiencia laboral"].includes(section.title) && section.body.length > 0
      )
    : [];

  return (
    <section className="grid grid-cols-12 gap-6 border-t-2 border-black pt-12 dark:border-[#333]">
      <div className="col-span-12 md:col-span-3">
        <p className="text-[11px] font-semibold uppercase tracking-widest">
          06 — CV Optimizado
        </p>
      </div>
      <div className="col-span-12 md:col-span-9 max-w-2xl space-y-12">
        <div>
          <h3 className="border-b border-black pb-2 text-xs font-semibold uppercase tracking-widest dark:border-[#333]">
            Resumen Profesional
          </h3>
          <p className="mt-4 text-sm leading-relaxed text-pretty">{cv.professional_summary}</p>
        </div>
        <div>
          <h3 className="border-b border-black pb-2 text-xs font-semibold uppercase tracking-widest dark:border-[#333]">
            Experiencia
          </h3>
          {cv.optimized_experience.map((exp, i) => (
            <div key={i} className="mt-8">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h4 className="text-base font-bold tracking-tight">{exp.role}</h4>
                <span className="text-xs uppercase tracking-widest text-neutral-500 dark:text-neutral-400">
                  {exp.company}
                </span>
              </div>
              <ul className="mt-3 space-y-2">
                {exp.bullet_points.map((b, j) => (
                  <li key={j} className="grid grid-cols-[20px_1fr] text-sm leading-relaxed">
                    <span aria-hidden>—</span>
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        {preservedSections.map((section) => (
          <div key={section.title}>
            <h3 className="border-b border-black pb-2 text-xs font-semibold uppercase tracking-widest dark:border-[#333]">
              {section.title}
            </h3>
            <div className="mt-4 space-y-2 text-sm leading-relaxed">
              {section.body.map((line, i) => <p key={`${section.title}-${i}`}>{line}</p>)}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
