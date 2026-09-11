import type { Metadata } from "next";
import Link from "next/link";
import VacantesClient from "@/components/VacantesClient";
import { getAllOfertas } from "@/lib/data";

export const metadata: Metadata = {
  title: "Buscar vacantes para tu CV",
  description:
    "La IA compara tu CV con las ofertas activas en Panamá y te muestra las más afines con un score de compatibilidad. Busca vacantes gratis y guárdalas para darles seguimiento.",
  robots: { index: true, follow: true },
};

export default function VacantesPage() {
  const ofertas = getAllOfertas().slice(0, 12);
  return (
    <>
      <VacantesClient />
      <section className="mx-auto w-full max-w-6xl px-6 pb-24">
        <div className="mt-20 border-t-2 border-black pt-12 dark:border-[#333]">
          <h2 className="text-[11px] font-semibold uppercase tracking-widest text-[#e30613]">
            Ofertas de empleo activas en Panamá
          </h2>
          <ul className="mt-8 grid grid-cols-12 gap-px border border-black bg-black dark:border-neutral-800 dark:bg-neutral-800">
            {ofertas.map((o) => (
              <li
                key={o.slug}
                className="col-span-12 bg-white md:col-span-6 dark:bg-neutral-900"
              >
                <Link
                  href={`/ofertas/${o.slug}`}
                  className="block px-6 py-5 transition-colors hover:bg-neutral-50 dark:hover:bg-neutral-900"
                >
                  <span className="block text-sm font-bold tracking-tight">
                    {o.titulo}
                  </span>
                  <span className="mt-1 block text-xs text-neutral-600 dark:text-neutral-400">
                    {o.empresa} · {o.ubicacion}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <Link
            href="/#optimizador"
            className="mt-8 inline-block bg-black px-8 py-3 text-sm font-semibold uppercase tracking-widest text-white transition-colors hover:bg-[#e30613] dark:bg-[#f5f5f5] dark:text-[#0a0a0a]"
          >
            Optimiza tu CV →
          </Link>
        </div>
      </section>
    </>
  );
}
