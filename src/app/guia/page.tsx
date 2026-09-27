import type { Metadata } from "next";
import Link from "next/link";
import { GUIAS } from "@/lib/guia";
import { getSiteUrl } from "@/lib/site";
import { breadcrumbJsonLd } from "@/lib/seo";
import SiteHeader from "@/components/SiteHeader";

export const metadata: Metadata = {
  title: "Guías para adaptar tu CV a cada oferta y conseguir entrevistas",
  description:
    "Aprende a adaptar tu hoja de vida a cada vacante, las palabras clave que buscan los reclutadores y los errores que descartan tu currículum antes de llegar a un humano.",
  alternates: { canonical: "/guia" },
  openGraph: {
    type: "website",
    locale: "es_ES",
    url: "/guia",
    title: "Guías para adaptar tu CV a cada puesto",
    description:
      "Adapta tu CV a cada oferta: palabras clave, errores de descarte y casos reales.",
  },
  twitter: {
    card: "summary",
    title: "Guías para adaptar tu CV a cada puesto",
    description:
      "Adapta tu CV a cada oferta, evita los descartes y consigue más entrevistas.",
  },
};

export default function GuiaIndex() {
  const url = `${getSiteUrl()}/guia`;

  return (
    <main className="min-h-screen bg-canvas text-content">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            breadcrumbJsonLd([
              { name: "Inicio", url: getSiteUrl() },
              { name: "Guías", url },
            ])
          ),
        }}
      />
      <SiteHeader active="guia" />

      <section className="border-b-2 border-ui-border-strong bg-surface">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-10 lg:py-16">
          <div className="flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.15em] text-content-muted sm:text-[11px]">
            <span className="size-2 bg-accent" aria-hidden="true" />
            <span>Guías ATS</span>
          </div>
          <div className="mt-5 grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-8">
            <div className="lg:col-span-8">
              <h1 className="max-w-3xl text-4xl font-extrabold leading-[1.08] tracking-[-0.045em] text-balance sm:text-5xl lg:text-7xl">
                Un CV para cada oferta.
              </h1>
            </div>
            <p className="max-w-xl text-base leading-relaxed text-content-muted lg:col-span-4 lg:pb-1">
              Aprende a adaptar tu experiencia, usar las palabras clave de cada
              vacante y presentar un CV claro para los sistemas ATS y las
              personas que reclutan.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-10 lg:py-16" aria-labelledby="guides-heading">
        <div className="flex items-center justify-between border-b border-ui-border-strong pb-3">
          <h2 id="guides-heading" className="font-mono text-[10px] font-bold uppercase tracking-[0.15em] sm:text-[11px]">
            Biblioteca de guías
          </h2>
          <span className="font-mono text-[10px] uppercase tracking-wider text-content-subtle">
            Lectura libre
          </span>
        </div>

        <div className="grid gap-4 pt-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6 lg:pt-6">
          {GUIAS.map((guia, index) => (
            <article key={guia.slug} className={`group flex min-h-64 flex-col border border-ui-border-strong bg-surface p-4 transition-colors hover:border-accent sm:p-5 ${index === 0 ? "sm:col-span-2" : ""}`}>
              <div className="flex items-center justify-between border-b border-ui-border pb-3 text-xs font-semibold">
                <span className="flex items-center gap-2 text-content-muted">
                  <span className="size-1.5 bg-accent" aria-hidden="true" />
                  {index === 0 ? "Empieza aquí · Adaptar tu CV" : guia.slug.includes("ia") ? "Escribir con IA" : guia.slug.includes("palabras") ? "Palabras clave" : "Formato y sistemas ATS"}
                </span>
                <span className="text-content-subtle">{String(index + 1).padStart(2, "0")}</span>
              </div>
              <h3 className="mt-4 text-lg font-bold leading-tight tracking-[-0.02em] text-balance group-hover:text-accent">
                {guia.titulo}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-content-muted">
                {guia.descripcion}
              </p>
              <Link
                href={`/guia/${guia.slug}`}
                className="mt-5 flex min-h-11 items-center justify-between border-t border-ui-border pt-4 text-sm font-bold transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-4"
              >
                Leer guía
                <span aria-hidden="true">→</span>
              </Link>
            </article>
          ))}
        </div>
      </section>

      <section className="border-y-2 border-ui-border-strong bg-content text-canvas">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:items-center lg:px-10 lg:py-14">
          <div className="lg:col-span-8">
            <p className="text-xs font-bold uppercase tracking-[0.15em] text-canvas">
              Siguiente paso
            </p>
            <h2 className="mt-3 text-3xl font-bold leading-tight tracking-[-0.035em] text-balance sm:text-4xl">
              Aplica la guía a tu próxima vacante.
            </h2>
            <p className="mt-3 max-w-2xl text-base leading-relaxed text-canvas">
              Pega tu CV y la oferta para revisar la afinidad y los cambios
              propuestos. Tu perfil se guarda automáticamente y puedes
              eliminarlo desde tu cuenta cuando quieras.
            </p>
          </div>
          <div className="lg:col-span-4 lg:justify-self-end">
            <Link
              href="/"
              className="flex min-h-12 items-center justify-center bg-surface px-6 font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-content transition-colors hover:bg-accent hover:text-on-accent focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-4"
            >
              Optimizar mi CV
            </Link>
          </div>
        </div>
      </section>

      <footer className="mx-auto max-w-7xl px-4 py-6 font-mono text-[10px] uppercase tracking-[0.12em] text-content-subtle sm:px-6 lg:px-10">
        CVibe · Guías para preparar cada postulación
      </footer>
    </main>
  );
}
