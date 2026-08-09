import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { getAllOfertas, getOfertaBySlug } from "@/lib/data";
import SaveOfferButton from "@/components/SaveOfferButton";
import { getSiteUrl } from "@/lib/site";
import { jobPostingJsonLd } from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllOfertas().map((o) => ({ slug: o.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const oferta = getOfertaBySlug(slug);
  if (!oferta) return {};
  const description = `Optimiza tu CV para la vacante de ${oferta.titulo} en ${oferta.empresa} (${oferta.ubicacion}). Requisitos: ${oferta.requisitos.join(", ")}.`;
  return {
    title: `CV para ${oferta.titulo} en ${oferta.empresa}`,
    description,
    alternates: { canonical: `${getSiteUrl()}/ofertas/${oferta.slug}` },
    openGraph: {
      type: "website",
      locale: "es_ES",
      url: `${getSiteUrl()}/ofertas/${oferta.slug}`,
      title: `Optimiza tu CV para ${oferta.titulo} en ${oferta.empresa}`,
      description,
    },
    twitter: {
      card: "summary",
      title: `CV para ${oferta.titulo} en ${oferta.empresa}`,
      description,
    },
  };
}

export default async function OfertaPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const oferta = getOfertaBySlug(slug);
  if (!oferta) notFound();

  const restantes = getAllOfertas().filter((o) => o.slug !== slug).slice(0, 8);

  return (
    <main className="mx-auto w-full max-w-6xl px-6 pb-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jobPostingJsonLd(oferta)),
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
          <span className="text-neutral-500 dark:text-neutral-400">Ofertas de ejemplo</span>
        </div>
      </div>

      <header className="grid grid-cols-12 gap-6 py-16">
        <div className="col-span-12 md:col-span-8">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-[#e30613]">
            {oferta.empresa} · {oferta.ubicacion} · {oferta.seniority}
          </p>
          <h1 className="mt-4 text-4xl font-bold leading-[0.95] tracking-tighter md:text-6xl text-balance">
            {oferta.titulo}
          </h1>
          <p className="mt-4 text-sm text-neutral-600 dark:text-neutral-400">
            {[oferta.salario, oferta.contrato, oferta.publicada].filter(Boolean).join(" · ")}
            {oferta.url && (
              <>
                {" · "}
                <a
                  href={oferta.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[#e30613] underline"
                >
                  Ver oferta original
                </a>
              </>
            )}
          </p>
        </div>
        <p className="col-span-12 text-sm leading-relaxed text-neutral-600 md:col-span-3 md:col-start-10 md:self-end dark:text-neutral-400">
          {oferta.resumen}
        </p>
      </header>

      <section className="grid grid-cols-12 gap-6 border-t-2 border-black pt-12 dark:border-[#333]">
        <div className="col-span-12 md:col-span-7">
          {oferta.empresa_url && (
            <div className="mb-8 border border-black p-6 dark:border-[#333]">
              <p className="text-[11px] font-semibold uppercase tracking-widest text-[#e30613]">
                Empresa
              </p>
              <div className="mt-2 flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-xl font-bold tracking-tight">{oferta.empresa}</h2>
                <a
                  href={oferta.empresa_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[11px] font-semibold uppercase tracking-widest text-[#e30613] underline decoration-2 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-[#e30613]"
                >
                  Ver perfil en Computrabajo →
                </a>
              </div>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
                Conoce el perfil de la empresa y sus otras ofertas activas en el portal de origen.
              </p>
            </div>
          )}
          <h2 className="text-[11px] font-semibold uppercase tracking-widest">
            Requisitos clave
          </h2>
          <ul className="mt-4 grid grid-cols-12 gap-px border border-black bg-black dark:border-neutral-800 dark:bg-neutral-800">
            {oferta.requisitos.map((r) => (
              <li key={r} className="col-span-6 bg-white px-4 py-3 text-sm font-medium md:col-span-4 dark:bg-neutral-900">
                {r}
              </li>
            ))}
          </ul>
        </div>
        <aside className="col-span-12 flex flex-col justify-between border border-black p-6 md:col-span-5 dark:border-[#333]">
          <div>
            <h2 className="text-[11px] font-semibold uppercase tracking-widest text-[#e30613]">
              Tu CV compite contra un ATS
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
              Si tu currículum no incluye las palabras clave exactas de esta vacante, un
              Applicant Tracking System lo descarta antes de que un humano lo lea. Optimiza tu
              CV con IA: sin inventar experiencia.
            </p>
          </div>
          <Link
            href={`/?oferta=${oferta.slug}`}
            className="mt-8 inline-block self-start bg-black px-8 py-3 text-sm font-semibold uppercase tracking-widest text-white transition-colors hover:bg-[#e30613] active:translate-y-px dark:bg-[#f5f5f5] dark:text-[#0a0a0a]"
          >
            Optimiza tu CV para esta vacante →
          </Link>
          <SaveOfferButton
            titulo={oferta.titulo}
            empresa={oferta.empresa}
            slug={oferta.slug}
          />
        </aside>
      </section>

      <section className="mt-16 border-t-2 border-black pt-12 dark:border-[#333]">
        <h2 className="text-[11px] font-semibold uppercase tracking-widest">
          Más vacantes en Panamá
        </h2>
        <div className="mt-4 grid grid-cols-12 gap-px border border-black bg-black dark:border-neutral-800 dark:bg-neutral-800">
          {restantes.map((o) => (
            <Link
              key={o.slug}
              href={`/ofertas/${o.slug}`}
              className="col-span-12 bg-white px-4 py-3 text-sm font-semibold hover:bg-neutral-50 md:col-span-6 dark:bg-neutral-900 dark:hover:bg-neutral-900"
            >
              {o.titulo} — {o.empresa}
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
