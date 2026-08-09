import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { GUIAS, getGuiaBySlug, type GuiaBlock } from "@/lib/guia";
import { getSiteUrl } from "@/lib/site";
import { articleJsonLd, breadcrumbJsonLd } from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return GUIAS.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const guia = getGuiaBySlug(slug);
  if (!guia) return {};
  const url = `${getSiteUrl()}/guia/${guia.slug}`;
  return {
    title: guia.titulo,
    description: guia.descripcion,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      locale: "es_ES",
      url,
      title: guia.titulo,
      description: guia.descripcion,
      publishedTime: guia.fecha,
    },
    twitter: {
      card: "summary",
      title: guia.titulo,
      description: guia.descripcion,
    },
  };
}

function renderBlock(block: GuiaBlock, i: number) {
  switch (block.type) {
    case "h2":
      return (
        <h2 key={i} className="mt-10 text-2xl font-bold tracking-tight md:text-3xl text-balance">
          {block.text}
        </h2>
      );
    case "p":
      return (
        <p key={i} className="mt-4 text-sm leading-relaxed text-neutral-600 text-pretty dark:text-neutral-400">
          {block.text}
        </p>
      );
    case "ul":
      return (
        <ul key={i} className="mt-4 space-y-3">
          {block.items.map((item, j) => (
            <li key={j} className="flex gap-3 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
              <span className="mt-2 size-1.5 shrink-0 bg-[#e30613]" aria-hidden="true" />
              {item}
            </li>
          ))}
        </ul>
      );
    case "cta":
      return (
        <div key={i} className="mt-10 bg-black px-6 py-10 md:px-12 dark:bg-[#f5f5f5]">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-[#e30613]">
            Optimiza tu CV ahora
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-white dark:text-[#0a0a0a]">
            {block.title}
          </h2>
          <Link
            href="/"
            className="mt-6 inline-block bg-white px-8 py-3 text-sm font-semibold uppercase tracking-widest text-black transition-colors hover:bg-[#e30613] hover:text-white focus-visible:outline-2 focus-visible:outline-[#e30613] focus-visible:outline-offset-2 dark:bg-[#0a0a0a] dark:text-white"
          >
            Empezar gratis →
          </Link>
        </div>
      );
  }
}

export default async function GuiaPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const guia = getGuiaBySlug(slug);
  if (!guia) notFound();

  const url = `${getSiteUrl()}/guia/${guia.slug}`;
  const relacionadas = GUIAS.filter((g) => g.slug !== slug).slice(0, 2);

  return (
    <main className="mx-auto w-full max-w-6xl px-6 pb-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd(guia)) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            breadcrumbJsonLd([
              { name: "Inicio", url: getSiteUrl() },
              { name: "Guías", url: `${getSiteUrl()}/guia` },
              { name: guia.titulo, url },
            ])
          ),
        }}
      />
      <div className="sticky top-0 z-40 flex flex-wrap items-baseline justify-between gap-6 border-b border-black bg-[var(--background)] py-3 text-[11px] font-semibold uppercase tracking-widest dark:border-[#333]">
        <Link href="/" className="-mx-2 inline-flex min-h-11 items-center px-2 hover:text-[#e30613] focus-visible:underline focus-visible:decoration-2">
          ATS CV Optimizer
        </Link>
        <div className="flex gap-6">
          <Link href="/guia" className="-mx-2 inline-flex min-h-11 items-center px-2 hover:text-[#e30613] focus-visible:underline focus-visible:decoration-2">
            Guías
          </Link>
          <Link href="/vacantes" className="-mx-2 inline-flex min-h-11 items-center px-2 hover:text-[#e30613] focus-visible:underline focus-visible:decoration-2">
            Buscar vacantes
          </Link>
          <Link href="/planes" className="-mx-2 inline-flex min-h-11 items-center px-2 hover:text-[#e30613] focus-visible:underline focus-visible:decoration-2">
            Planes
          </Link>
        </div>
      </div>

      <header className="py-16 md:py-24">
        <Link
          href="/guia"
          className="text-[11px] font-semibold uppercase tracking-widest text-[#e30613] hover:underline"
        >
          ← Guías
        </Link>
        <h1 className="mt-6 max-w-3xl text-4xl font-bold leading-[0.95] tracking-tighter text-balance md:text-6xl">
          {guia.titulo}
        </h1>
        <p className="mt-6 max-w-xl text-sm leading-relaxed text-neutral-600 text-pretty dark:text-neutral-400">
          {guia.descripcion}
        </p>
        <p className="mt-4 text-[11px] font-semibold uppercase tracking-widest text-neutral-500 dark:text-neutral-400">
          Actualizado el {guia.updated}
        </p>
      </header>

      <article className="max-w-3xl border-t-2 border-black pt-12 dark:border-[#333]">
        {guia.bloques.map((block, i) => renderBlock(block, i))}
      </article>

      {relacionadas.length > 0 && (
        <section className="mt-20 border-t-2 border-black pt-12 dark:border-[#333]">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-[#e30613]">
            Sigue leyendo
          </p>
          <div className="mt-8 grid grid-cols-12 gap-6">
            {relacionadas.map((g) => (
              <Link
                key={g.slug}
                href={`/guia/${g.slug}`}
                className="group col-span-12 border border-black p-6 transition-colors hover:bg-black hover:text-white md:col-span-6 dark:border-[#333] dark:hover:bg-[#f5f5f5] dark:hover:text-[#0a0a0a]"
              >
                <h2 className="text-xl font-bold tracking-tight">{g.titulo}</h2>
                <p className="mt-2 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400 group-hover:text-neutral-300 dark:group-hover:text-[#0a0a0a]">
                  {g.descripcion}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}

      <footer className="mt-24 flex flex-col gap-1 border-t-2 border-black py-6 text-[11px] font-semibold uppercase tracking-widest md:flex-row md:items-baseline md:justify-between dark:border-[#333]">
        <span>ATS CV Optimizer</span>
        <span className="text-neutral-500 dark:text-neutral-400">Hecho con IA · Sin datos personales almacenados</span>
      </footer>
    </main>
  );
}