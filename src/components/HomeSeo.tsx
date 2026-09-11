import Link from "next/link";
import { FREE_LIMIT } from "@/lib/usage";

export default function HomeSeo() {
  return (
    <>
      <section className="mt-16 border-t-2 border-black pt-12 dark:border-[#333]">
        <div className="flex flex-col items-start gap-8 md:flex-row md:items-baseline md:justify-between">
          <div className="max-w-xl">
            <p className="text-[11px] font-semibold uppercase tracking-widest text-[#e30613]">
              Planes
            </p>
            <h2 className="mt-4 text-2xl font-bold tracking-tight md:text-3xl text-balance">
              Empieza gratis. Paga solo cuando lo necesites.
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-neutral-600 text-pretty dark:text-neutral-400">
              {FREE_LIMIT} optimizaciones gratis, sin cuenta ni tarjeta. Cuando las agotes,
              los planes te dan créditos permanentes, PDF desbloqueado y carta de
              presentación. Conoce los beneficios y precios.
            </p>
          </div>
          <Link
            href="/planes"
            className="shrink-0 bg-black px-8 py-3 text-sm font-semibold uppercase tracking-widest text-white transition-colors hover:bg-[#e30613] focus-visible:outline-2 focus-visible:outline-[#e30613] focus-visible:outline-offset-2 active:translate-y-px dark:bg-[#f5f5f5] dark:text-[#0a0a0a]"
          >
            Ver planes y beneficios →
          </Link>
        </div>
      </section>

      <section className="mt-24 border-t-2 border-black pt-12 dark:border-[#333]">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-[#e30613]">
          Cómo funciona
        </p>
        <div className="mt-8 grid grid-cols-12 gap-6">
          {[
            ["01", "Pega tu CV", "Texto, PDF o la URL de tu perfil: la IA lee tu experiencia real."],
            ["02", "Pega la vacante", "Incluye el link de LinkedIn o pega la descripción del puesto."],
            ["03", "Optimiza y descarga", "CV adaptado a las palabras clave de ESA vacante, con changelog y score de afinidad."],
          ].map(([num, title, text]) => (
            <div key={num} className="col-span-12 border border-black p-6 md:col-span-4 dark:border-[#333]">
              <span className="text-2xl font-black leading-none tabular-nums text-[#e30613]">{num}</span>
              <h2 className="mt-3 text-xl font-bold tracking-tight">{title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-20 border-t-2 border-black pt-12 dark:border-[#333]">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-[#e30613]">
          Para qué sirve
        </p>
        <div className="mt-8 grid grid-cols-12 gap-x-6 gap-y-8">
          {[
            ["Un CV para cada vacante", "Dejas de buscar el mismo CV para todas partes: cada postulación recibe la versión que esa empresa busca."],
            ["Sin experiencia inventada", "La IA reescribe sobre tu historial real: no añade tecnologías que no tienes."],
            ["Cada cambio, explicado", "Un changelog te dice qué cambió y por qué: total transparencia."],
            ["Gratis para empezar", `${FREE_LIMIT} CVs adaptados gratis sin cuentas ni tarjetas.`],
          ].map(([title, text]) => (
            <div key={title} className="col-span-12 md:col-span-6">
              <h2 className="text-base font-bold tracking-tight">{title}</h2>
              <p className="mt-1 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-20 border-t-2 border-black pt-12 dark:border-[#333]">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-[#e30613]">
          Más herramientas
        </p>
        <div className="mt-8 grid grid-cols-12 gap-6">
          <Link
            href="/vacantes"
            className="group col-span-12 border border-black p-6 transition-colors hover:bg-black hover:text-white focus-visible:outline-2 focus-visible:outline-[#e30613] focus-visible:outline-offset-2 md:col-span-6 dark:border-[#333] dark:hover:bg-[#f5f5f5] dark:hover:text-[#0a0a0a]"
          >
            <h2 className="text-xl font-bold tracking-tight">Buscar vacantes →</h2>
            <p className="mt-2 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400 group-hover:text-neutral-300 dark:group-hover:text-[#0a0a0a]">
              La IA compara tu perfil con las ofertas activas en Panamá y te muestra las más
              afines con un score de compatibilidad.
            </p>
          </Link>
          <Link
            href="/tablero"
            className="group col-span-12 border border-black p-6 transition-colors hover:bg-black hover:text-white focus-visible:outline-2 focus-visible:outline-[#e30613] focus-visible:outline-offset-2 md:col-span-6 dark:border-[#333] dark:hover:bg-[#f5f5f5] dark:hover:text-[#0a0a0a]"
          >
            <h2 className="text-xl font-bold tracking-tight">Mis postulaciones →</h2>
            <p className="mt-2 text-sm leading-relaxed text-neutral-600 group-hover:text-neutral-300 dark:text-neutral-400 dark:group-hover:text-[#0a0a0a]">
              Guarda cada oferta y muévela por las etapas de tu búsqueda: Guardado, CV
              Optimizado, Postulado, Entrevista y Rechazado.
            </p>
          </Link>
          <Link
            href="/guia"
            className="group col-span-12 border border-black p-6 transition-colors hover:bg-black hover:text-white focus-visible:outline-2 focus-visible:outline-[#e30613] focus-visible:outline-offset-2 md:col-span-6 dark:border-[#333] dark:hover:bg-[#f5f5f5] dark:hover:text-[#0a0a0a]"
          >
            <h2 className="text-xl font-bold tracking-tight">Guías de CV →</h2>
            <p className="mt-2 text-sm leading-relaxed text-neutral-600 group-hover:text-neutral-300 dark:text-neutral-400 dark:group-hover:text-[#0a0a0a]">
              Cómo adaptar tu CV a cada oferta, palabras clave que buscan los
              reclutadores y errores que te descartan antes de una entrevista.
            </p>
          </Link>
        </div>
      </section>

      <section className="mt-20 border-t-2 border-black pt-12 dark:border-[#333]">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-[#e30613]">
          Preguntas frecuentes
        </p>
        <div className="mt-8 grid grid-cols-12 gap-6">
          {([
            ["¿Por qué no vale un solo CV para todas las ofertas?", "Cada vacante pide un perfil distinto: las palabras clave, el orden de la experiencia y el énfasis cambian según el puesto. Enviar el mismo CV a todas partes hace que el tuyo no se parezca a lo que cada empresa busca."],
            ["¿Adaptar mi CV cambia mi experiencia real?", "No. La IA reformula tus logros existentes con el lenguaje y las palabras clave de cada vacante. Nunca inventa experiencia, tecnologías o puestos que no estén en tu CV."],
            ["¿Es gratis?", <span key="faq-gratis">Sí: {FREE_LIMIT} CVs adaptados gratis sin cuentas ni tarjetas. Para más, <a href="/planes" className="underline decoration-2 hover:text-[#e30613] focus-visible:outline-2 focus-visible:outline-[#e30613]">elige un plan desde $5</a>.</span>],
            ["¿De verdad ayuda el filtro de las empresas?", "Muchas empresas usan un filtro ATS que lee tu CV antes que una persona. Adaptarlo a las palabras clave de la oferta es lo que evita que ese filtro te descarte automáticamente."],
            ["¿Funciona para LinkedIn?", "Sí: puedes pegar la URL de una vacante de LinkedIn y la herramienta extrae la descripción automáticamente."],
          ] as const).map(([q, a]) => (
            <details key={q as string} className="group col-span-12 border border-black transition-colors md:col-span-6 dark:border-[#333]">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 bg-white px-6 py-4 text-sm font-semibold uppercase tracking-widest transition-colors hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-inset [&::-webkit-details-marker]:hidden dark:bg-black dark:hover:bg-neutral-900 dark:focus-visible:ring-[#f5f5f5]">
                <span>{q}</span>
                <svg
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  className="size-4 shrink-0 motion-safe:transition-transform motion-safe:duration-200 group-open:rotate-90"
                >
                  <path d="m6 4 6 6-6 6" />
                </svg>
              </summary>
              <p className="border-t border-black px-6 py-4 text-sm leading-relaxed text-neutral-600 dark:border-[#333] dark:text-neutral-400">{a}</p>
            </details>
          ))}
        </div>
      </section>

      <footer className="mt-24 flex flex-col gap-1 border-t-2 border-black py-6 text-[11px] font-semibold uppercase tracking-widest md:flex-row md:items-baseline md:justify-between dark:border-[#333]">
            <span>CVibe</span>
        <Link href="/guia" className="hover:text-[#e30613] focus-visible:underline">
          Guías ATS
        </Link>
        <span className="text-neutral-500 dark:text-neutral-400">Hecho con IA · Sin datos personales almacenados</span>
      </footer>
    </>
  );
}
