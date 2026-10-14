import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { getAllOfertas, getOfertaBySlug } from "@/lib/data";
import SaveOfferButton from "@/components/SaveOfferButton";
import { getSiteUrl } from "@/lib/site";
import { jobPostingJsonLd } from "@/lib/seo";
import SiteHeader from "@/components/SiteHeader";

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
  const detalles = [oferta.salario, oferta.contrato, oferta.publicada].filter(Boolean);

  return (
    <main className="min-h-screen bg-canvas text-content">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jobPostingJsonLd(oferta)),
        }}
      />
      <SiteHeader active="vacantes" />

      <div className="mx-auto w-full max-w-[1440px] px-4 pb-16 sm:px-6 lg:px-10 lg:pb-20">
        <header className="border-b border-ui-border py-8 sm:py-10 lg:py-12">
          <Link href="/vacantes" className="inline-flex min-h-11 items-center text-sm font-semibold text-accent underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent">
            ← Buscar vacantes
          </Link>
          <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-content-muted">
            <span className="font-semibold text-content">{oferta.empresa}</span>
            {oferta.ubicacion && <span>{oferta.ubicacion}</span>}
            {oferta.seniority && <span>{oferta.seniority}</span>}
          </div>
          <h1 className="mt-4 max-w-5xl break-words text-3xl font-extrabold leading-tight tracking-[-0.04em] text-balance sm:text-5xl lg:text-6xl">
            {oferta.titulo}
          </h1>
          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-content-muted">
            {detalles.map((detalle) => <span key={detalle}>{detalle}</span>)}
            {oferta.url && (
              <a href={oferta.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center font-semibold text-accent underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent">
                Ver oferta original ↗
              </a>
            )}
          </div>
        </header>

        <div className="grid gap-8 py-8 lg:grid-cols-12 lg:gap-10 lg:py-10">
          <div className="min-w-0 space-y-8 lg:col-span-8">
            <section aria-labelledby="descripcion-oferta" className="border border-ui-border bg-surface p-5 sm:p-8">
              <h2 id="descripcion-oferta" className="border-b border-ui-border pb-4 text-xl font-bold tracking-tight">Descripción de la oferta</h2>
              <p className="mt-5 max-w-[72ch] whitespace-pre-line break-words text-base leading-7 text-content-muted">{oferta.resumen}</p>
            </section>

            {oferta.requisitos.length > 0 && (
              <section aria-labelledby="requisitos-oferta" className="border border-ui-border bg-surface p-5 sm:p-8">
                <h2 id="requisitos-oferta" className="text-xl font-bold tracking-tight">Requisitos identificados</h2>
                <ul className="mt-5 flex flex-wrap gap-2">
                  {oferta.requisitos.map((requisito) => (
                    <li key={requisito} className="max-w-full break-words border border-ui-border bg-surface-raised px-3 py-2 text-sm font-medium">{requisito}</li>
                  ))}
                </ul>
              </section>
            )}

            {oferta.empresa_url && (
              <section aria-labelledby="empresa-oferta" className="border border-ui-border bg-surface p-5 sm:p-8">
                <h2 id="empresa-oferta" className="text-xl font-bold tracking-tight">Empresa</h2>
                <p className="mt-3 break-words text-base font-semibold">{oferta.empresa}</p>
                <a href={oferta.empresa_url} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold text-accent underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent">
                  Ver perfil de la empresa ↗
                </a>
              </section>
            )}
          </div>

          <aside className="min-w-0 self-start border border-ui-border bg-surface p-5 sm:p-6 lg:sticky lg:top-24 lg:col-span-4">
            <p className="text-sm font-semibold text-accent">Prepara tu postulación</p>
            <h2 className="mt-2 text-xl font-bold tracking-tight">Adapta tu CV a esta oferta</h2>
            <p className="mt-3 text-sm leading-6 text-content-muted">Compara tu experiencia con la vacante y revisa los cambios propuestos antes de usar tu CV. No añadas experiencia que no tengas.</p>
            <Link href={`/?oferta=${oferta.slug}`} className="mt-6 flex min-h-12 w-full items-center justify-center bg-accent px-4 py-3 text-center text-sm font-bold text-on-accent transition-colors hover:bg-content hover:text-surface focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent">
              Optimizar mi CV para esta oferta →
            </Link>
            <SaveOfferButton titulo={oferta.titulo} empresa={oferta.empresa} slug={oferta.slug} />
          </aside>
        </div>

        {restantes.length > 0 && (
          <section aria-labelledby="mas-vacantes" className="border-t border-ui-border pt-8 sm:pt-10">
            <h2 id="mas-vacantes" className="text-xl font-bold tracking-tight">Más vacantes en Panamá</h2>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {restantes.map((o) => (
                <Link key={o.slug} href={`/ofertas/${o.slug}`} className="min-w-0 border border-ui-border bg-surface p-4 transition-colors hover:border-ui-border-strong hover:bg-surface-raised focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:p-5">
                  <span className="block break-words text-base font-semibold">{o.titulo}</span>
                  <span className="mt-2 block break-words text-sm text-content-muted">{o.empresa}</span>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
