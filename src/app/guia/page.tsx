import type { Metadata } from "next";
import Link from "next/link";
import { GUIAS } from "@/lib/guia";
import { getSiteUrl } from "@/lib/site";
import { breadcrumbJsonLd } from "@/lib/seo";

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
    <main className="mx-auto w-full max-w-6xl px-6 pb-24">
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
      <div className="sticky top-0 z-40 flex flex-wrap items-baseline justify-between gap-6 border-b border-black bg-[var(--background)] py-3 text-[11px] font-semibold uppercase tracking-widest dark:border-[#333]">
        <Link href="/" className="-mx-2 inline-flex min-h-11 items-center px-2 hover:text-[#e30613] focus-visible:underline focus-visible:decoration-2">
          ATS CV Optimizer
        </Link>
        <div className="flex gap-6">
          <Link href="/vacantes" className="-mx-2 inline-flex min-h-11 items-center px-2 hover:text-[#e30613] focus-visible:underline focus-visible:decoration-2">
            Buscar vacantes
          </Link>
          <Link href="/planes" className="-mx-2 inline-flex min-h-11 items-center px-2 hover:text-[#e30613] focus-visible:underline focus-visible:decoration-2">
            Planes
          </Link>
        </div>
      </div>

      <header className="py-16 md:py-24">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-[#e30613]">
          Guías
        </p>
        <h1 className="mt-4 max-w-3xl text-4xl font-bold leading-[0.95] tracking-tighter text-balance md:text-6xl">
          Un CV para cada oferta: deja de enviar el mismo a todas partes.
        </h1>
        <p className="mt-6 max-w-xl text-sm leading-relaxed text-neutral-600 text-pretty dark:text-neutral-400">
          Las empresas buscan perfiles concretos y muchas usan filtros que
          comparan tu CV con la vacante. Estas guías te enseñan a adaptar tu
          hoja de vida a cada postulación.
        </p>
      </header>

      <section className="border-t-2 border-black pt-12 dark:border-[#333]">
        <div className="grid grid-cols-12 gap-6">
          {GUIAS.map((g, i) => (
            <Link
              key={g.slug}
              href={`/guia/${g.slug}`}
              className="group col-span-12 border border-black p-6 transition-colors hover:bg-black hover:text-white md:col-span-6 dark:border-[#333] dark:hover:bg-[#f5f5f5] dark:hover:text-[#0a0a0a]"
            >
              <span className="text-2xl font-black leading-none tabular-nums text-[#e30613]">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h2 className="mt-3 text-xl font-bold tracking-tight">{g.titulo}</h2>
              <p className="mt-2 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400 group-hover:text-neutral-300 dark:group-hover:text-[#0a0a0a]">
                {g.descripcion}
              </p>
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-20 border-t-2 border-black pt-12 dark:border-[#333]">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-[#e30613]">
          Optimiza tu CV ahora
        </p>
        <div className="mt-6 bg-black px-6 py-10 md:px-12 dark:bg-[#f5f5f5]">
          <h2 className="text-2xl font-bold tracking-tight text-white md:text-3xl dark:text-[#0a0a0a]">
            Pasa de teorías a resultados.
          </h2>
          <p className="mt-2 max-w-lg text-sm leading-relaxed text-neutral-300 dark:text-neutral-600">
            Pega tu CV y la vacante: obtén un score de afinidad y un changelog con cada
            cambio. Gratis, sin cuenta ni tarjeta.
          </p>
          <Link
            href="/"
            className="mt-6 inline-block bg-white px-8 py-3 text-sm font-semibold uppercase tracking-widest text-black transition-colors hover:bg-[#e30613] hover:text-white focus-visible:outline-2 focus-visible:outline-[#e30613] focus-visible:outline-offset-2 dark:bg-[#0a0a0a] dark:text-white"
          >
            Optimizar mi CV →
          </Link>
        </div>
      </section>

      <footer className="mt-24 flex flex-col gap-1 border-t-2 border-black py-6 text-[11px] font-semibold uppercase tracking-widest md:flex-row md:items-baseline md:justify-between dark:border-[#333]">
        <span>ATS CV Optimizer</span>
        <span className="text-neutral-500 dark:text-neutral-400">Hecho con IA · Sin datos personales almacenados</span>
      </footer>
    </main>
  );
}