"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FREE_LIMIT } from "@/lib/usage";
import {
  CREDITS_PER_PURCHASE,
  BASIC_PRICE_CENTS,
  PREMIUM_PRICE_CENTS,
  SUBSCRIPTION_PRICE_CENTS,
} from "@/lib/credits";

type UsageData = {
  remaining: number;
  paidCredits: number;
  subscribed: boolean;
  pdf_unlocked: boolean;
  cover_letter_unlocked: boolean;
  purchasable: boolean;
};

type Product = "basic" | "premium" | "subscription";

const BENEFITS: [string, string][] = [
  ["Score de afinidad", "Mide cuánto concuerda tu CV con la vacante antes de postularte."],
  ["CV optimizado por IA", "Reescribe tus logros con las palabras clave exactas del ATS. Sin inventar experiencia."],
  ["Cada cambio, explicado", "Un changelog te dice qué cambió, por qué y cómo ayuda tu postulación."],
  ["PDF permanente", "Descarga tu CV listo para enviar y guarda tantas versiones como quieras."],
  ["Carta de presentación", "Premium y Suscripción incluyen cartas adaptadas a cada vacante."],
  ["Sin cuenta ni banco", "Compra única con Stripe: acceso inmediato, sin suscripciones que olvidar."],
];

const PAYMENT_FAQ: [string, string][] = [
  [
    "¿Qué métodos de pago aceptan?",
    "Stripe procesa tarjetas de débito y crédito (Visa, Mastercard, AMEX). El pago es único y seguro, sin almacenar tu tarjeta.",
  ],
  [
    "¿Los créditos comprados caducan?",
    "No. Los créditos son permanentes: se suman a tus optimizaciones y no tienen fecha de vencimiento.",
  ],
  [
    "¿Puedo cancelar la suscripción?",
    "Sí, cuando quieras: la cancelación se procesa desde el portal de Stripe y dejas de pagar a partir del siguiente mes.",
  ],
  [
    "¿Y si no me sirve?",
    "Tienes reembolso completo dentro de 30 días de la compra si el servicio no cumple lo prometido.",
  ],
];

export default function PlanesClient() {
  const [usage, setUsage] = useState<{
    remaining: number;
    paidCredits: number;
    subscribed: boolean;
    pdf_unlocked: boolean;
    cover_letter_unlocked: boolean;
    purchasable: boolean;
  } | null>(null);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/usage")
      .then((r) => r.json())
      .then((d: Partial<UsageData>) => {
        setUsage({
          remaining: d.remaining ?? 0,
          paidCredits: d.paidCredits ?? 0,
          subscribed: d.subscribed ?? false,
          pdf_unlocked: d.pdf_unlocked ?? false,
          cover_letter_unlocked: d.cover_letter_unlocked ?? false,
          purchasable: d.purchasable ?? false,
        });
      })
      .catch(() => {});
  }, []);

  async function handlePurchase(product: Product) {
    setCheckoutLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ product }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Error");
      if (data.url) window.location.href = data.url;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error de conexión");
    } finally {
      setCheckoutLoading(false);
    }
  }

  function formatPrice(cents: number): string {
    return `$${(cents / 100).toFixed(0)}`;
  }

  const subscribed = usage?.subscribed === true;
  const notPurchasable = usage ? usage.purchasable === false : false;

  return (
    <main className="mx-auto w-full max-w-6xl px-6 pb-24">
      <nav className="sticky top-0 z-40 flex flex-wrap items-baseline justify-between gap-6 border-b border-black bg-[var(--background)] py-3 text-[11px] font-semibold uppercase tracking-widest dark:border-[#333]">
        <Link href="/" className="-mx-2 inline-flex min-h-11 items-center px-2 hover:text-[#e30613] focus-visible:underline focus-visible:decoration-2">
          ATS CV Optimizer
        </Link>
        <div className="flex gap-6">
          <Link href="/vacantes" className="-mx-2 inline-flex min-h-11 items-center px-2 hover:text-[#e30613] focus-visible:underline focus-visible:decoration-2">
            Buscar vacantes
          </Link>
          <Link href="/tablero" className="-mx-2 inline-flex min-h-11 items-center px-2 hover:text-[#e30613] focus-visible:underline focus-visible:decoration-2">
            Mi embudo
          </Link>
          <span>Planes</span>
        </div>
      </nav>

      <header className="grid grid-cols-12 gap-6 py-16">
        <div className="col-span-12 md:col-span-8">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-[#e30613]">
            Planes
          </p>
          <h1 className="mt-4 text-5xl font-bold leading-[0.95] tracking-tighter md:text-7xl text-balance">
            Planes y beneficios
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-neutral-600 text-pretty dark:text-neutral-400">
            Empezaste con {FREE_LIMIT} optimizaciones gratis, sin cuenta ni tarjeta.
            Cuando las agotes, un pago único te desbloquea todo el flujo. Elige el
            plan que se ajuste a tu búsqueda.
          </p>
        </div>
      </header>

      <section className="border-t-2 border-black pt-12 dark:border-[#333]">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-[#e30613]">
          Qué obtienes
        </p>
        <div className="mt-8 grid grid-cols-12 gap-x-6 gap-y-8">
          {BENEFITS.map(([title, text]) => (
            <div key={title} className="col-span-12 md:col-span-6 lg:col-span-4">
              <h2 className="text-base font-bold tracking-tight">{title}</h2>
              <p className="mt-1 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="planes" className="mt-20 scroll-mt-4 border-t-2 border-black pt-12 dark:border-[#333]">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-[#e30613]">
          Precios
        </p>
        <h2 className="mt-4 text-2xl font-bold tracking-tight md:text-3xl text-balance">
          Elige tu plan
        </h2>
        <p className="mt-2 text-sm text-neutral-600 text-pretty dark:text-neutral-400">
          {usage && usage.paidCredits > 0
            ? `Ya tienes ${usage.remaining} optimizaciones. Compra otro plan o guarda tus créditos: son permanentes.`
            : `Te quedan ${usage ? usage.remaining : FREE_LIMIT} de ${FREE_LIMIT} gratis. Cuando las agotes, cualquiera de estos planes te da más.`}
        </p>

        {notPurchasable ? (
          <p className="mt-8 text-sm font-medium text-[#e30613]">
            Los pagos no están disponibles en este momento. Vuelve más tarde.
          </p>
        ) : subscribed ? (
          <div className="mt-8 flex flex-col items-start gap-4 border-2 border-black bg-black px-6 py-10 dark:border-[#333] dark:bg-[#f5f5f5]">
            <p className="text-[11px] font-semibold uppercase tracking-widest text-[#f87171]">
              Suscripción activa
            </p>
            <h3 className="text-xl font-bold tracking-tight text-white dark:text-[#0a0a0a]">
              Ya tienes optimizaciones ilimitadas
            </h3>
            <Link
              href="/"
              className="bg-white px-6 py-3 text-sm font-semibold uppercase tracking-widest text-black transition-colors hover:bg-[#e30613] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e30613] dark:bg-black dark:text-[#f5f5f5]"
            >
              Volver al optimizador →
            </Link>
          </div>
        ) : (
          <>
            <div
              role="group"
              aria-label="Planes de optimización"
              className="mt-8 grid gap-5 grid-cols-1 lg:grid-cols-3"
            >
              <article className="flex flex-col lg:min-h-[36rem] rounded-xl border border-[var(--pricing-border)] bg-[var(--pricing-bg)] p-8 shadow-sm motion-safe:transition-all motion-safe:duration-150 motion-safe:ease-out motion-safe:hover:-translate-y-2 motion-safe:hover:shadow-xl">
                <h3 className="text-lg font-bold text-[var(--pricing-text)] md:text-xl">
                  Básico
                </h3>
                <p className="mt-2 min-h-11 text-sm text-[var(--pricing-muted)]">
                  Optimizaciones + PDF, sin compromisos
                </p>
                <p className="mt-9 text-[1.75rem] font-bold leading-none tracking-tight tabular-nums text-[var(--pricing-text)] md:text-[2.25rem]">
                  {formatPrice(BASIC_PRICE_CENTS)}
                  <span className="mt-1 block text-sm font-medium text-[var(--pricing-muted)]">
                    pago único
                  </span>
                </p>
                <ul className="mt-9 flex flex-col gap-3 text-sm text-[var(--pricing-text)]">
                  <li className="flex items-center gap-2.5">
                    <CheckIcon className="size-4 shrink-0 text-[var(--pricing-accent)]" />
                    {CREDITS_PER_PURCHASE} optimizaciones
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckIcon className="size-4 shrink-0 text-[var(--pricing-accent)]" />
                    PDF desbloqueado permanente
                  </li>
                  <li className="flex items-center gap-2.5 text-[var(--pricing-muted)]">
                    <MinusIcon className="size-4 shrink-0" />
                    Carta de presentación
                  </li>
                </ul>
                <p className="mt-10 text-xs text-[var(--pricing-muted)]">
                  Ideal para probar sin pagar mensualidad.
                </p>
                <button
                  onClick={() => handlePurchase("basic")}
                  disabled={checkoutLoading}
                  aria-label="Comprar plan Básico"
                  className="btn btn--outline mt-auto"
                >
                  {checkoutLoading ? "Redirigiendo…" : "Comprar ahora"}
                </button>
              </article>

              <article className="relative flex flex-col lg:min-h-[36rem] rounded-xl border-2 border-[var(--pricing-accent)] bg-[var(--pricing-bg)] p-8 shadow-lg motion-safe:transition-all motion-safe:duration-150 motion-safe:ease-out motion-safe:hover:-translate-y-2 motion-safe:hover:shadow-2xl">
                <span className="absolute -top-3 right-5 rounded-[10px] bg-[var(--pricing-accent)] px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-white shadow-md">
                  Recomendado
                </span>
                <h3 className="text-lg font-bold text-[var(--pricing-text)] md:text-xl">
                  Premium
                </h3>
                <p className="mt-2 min-h-11 text-sm text-[var(--pricing-muted)]">
                  Carta de presentación lista para cada vacante
                </p>
                <p className="mt-9 text-[1.75rem] font-bold leading-none tracking-tight tabular-nums text-[var(--pricing-text)] md:text-[2.25rem]">
                  {formatPrice(PREMIUM_PRICE_CENTS)}
                  <span className="mt-1 block text-sm font-medium text-[var(--pricing-muted)]">
                    pago único
                  </span>
                </p>
                <ul className="mt-9 flex flex-col gap-3 text-sm text-[var(--pricing-text)]">
                  <li className="flex items-center gap-2.5">
                    <CheckIcon className="size-4 shrink-0 text-[var(--pricing-accent)]" />
                    {CREDITS_PER_PURCHASE} optimizaciones
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckIcon className="size-4 shrink-0 text-[var(--pricing-accent)]" />
                    PDF desbloqueado permanente
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckIcon className="size-4 shrink-0 text-[var(--pricing-accent)]" />
                    Carta de presentación
                  </li>
                </ul>
                <p className="mt-10 text-xs text-[var(--pricing-muted)]">
                  Carta de presentación IA para cada vacante, lista para postular.
                </p>
                <button
                  onClick={() => handlePurchase("premium")}
                  disabled={checkoutLoading}
                  aria-label="Comprar plan Premium"
                  className="btn btn--primary mt-auto shadow-md"
                >
                  {checkoutLoading ? "Redirigiendo…" : "Comprar ahora"}
                </button>
              </article>

              <article className="flex flex-col lg:min-h-[36rem] rounded-xl border border-[var(--pricing-border)] bg-[var(--pricing-bg)] p-8 shadow-sm motion-safe:transition-all motion-safe:duration-150 motion-safe:ease-out motion-safe:hover:-translate-y-2 motion-safe:hover:shadow-xl">
                <h3 className="text-lg font-bold text-[var(--pricing-text)] md:text-xl">
                  Suscripción
                </h3>
                <p className="mt-2 min-h-11 text-sm text-[var(--pricing-muted)]">
                  Para uso continuo, sin techo
                </p>
                <p className="mt-9 text-[1.75rem] font-bold leading-none tracking-tight tabular-nums text-[var(--pricing-text)] md:text-[2.25rem]">
                  {formatPrice(SUBSCRIPTION_PRICE_CENTS)}
                  <span className="mt-1 block text-sm font-medium text-[var(--pricing-muted)]">
                    cada mes
                  </span>
                </p>
                <ul className="mt-9 flex flex-col gap-3 text-sm text-[var(--pricing-text)]">
                  <li className="flex items-center gap-2.5">
                    <CheckIcon className="size-4 shrink-0 text-[var(--pricing-accent)]" />
                    Optimizaciones ilimitadas
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckIcon className="size-4 shrink-0 text-[var(--pricing-accent)]" />
                    PDF desbloqueado permanente
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckIcon className="size-4 shrink-0 text-[var(--pricing-accent)]" />
                    Carta de presentación
                  </li>
                </ul>
                <p className="mt-10 text-xs text-[var(--pricing-muted)]">
                  Pago mensual · cancela cuando quieras.
                </p>
                <button
                  onClick={() => handlePurchase("subscription")}
                  disabled={checkoutLoading}
                  aria-label="Suscribirse al plan Suscripción"
                  className="btn btn--outline mt-auto"
                >
                  {checkoutLoading
                    ? "Redirigiendo…"
                    : "Suscribirme"}
                </button>
              </article>
            </div>
            <p className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-[11px] font-semibold uppercase tracking-widest text-[var(--pricing-muted)]">
              <span>Pago seguro con Stripe</span>
              <span aria-hidden="true">·</span>
              <span>Reembolso dentro de 30 días si no te sirve</span>
              <span aria-hidden="true">·</span>
              <span>Acceso inmediato al confirmar</span>
            </p>
          </>
        )}
        {error && (
          <p role="status" aria-live="polite" className="mt-6 text-sm font-medium text-[#e30613]">
            {error}
          </p>
        )}
      </section>

      <section className="mt-20 border-t-2 border-black pt-12 dark:border-[#333]">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-[#e30613]">
          Pago
        </p>
        <h2 className="mt-4 text-2xl font-bold tracking-tight md:text-3xl text-balance">
          Preguntas sobre el pago
        </h2>
        <div className="mt-8 grid grid-cols-12 gap-6">
          {PAYMENT_FAQ.map(([q, a]) => (
            <details key={q} className="group col-span-12 border border-black transition-colors md:col-span-6 dark:border-[#333]">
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

      <section className="mt-20 border-t-2 border-black pt-12 dark:border-[#333]">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-baseline">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-[#e30613]">
              ¿Listo?
            </p>
            <h2 className="mt-4 text-2xl font-bold tracking-tight md:text-3xl text-balance">
              Optimiza tu CV en 30 segundos
            </h2>
          </div>
          <Link
            href="/"
            className="bg-black px-8 py-3 text-sm font-semibold uppercase tracking-widest text-white transition-colors hover:bg-[#e30613] focus-visible:outline-2 focus-visible:outline-[#e30613] focus-visible:outline-offset-2 active:translate-y-px dark:bg-[#f5f5f5] dark:text-[#0a0a0a]"
          >
            Ir al optimizador →
          </Link>
        </div>
      </section>

      <footer className="mt-24 flex flex-col gap-1 border-t-2 border-black py-6 text-[11px] font-semibold uppercase tracking-widest md:flex-row md:items-baseline md:justify-between dark:border-[#333]">
        <span>ATS CV Optimizer</span>
        <span className="text-neutral-500 dark:text-neutral-400">Hecho con IA · Pago seguro con Stripe</span>
      </footer>
    </main>
  );
}

function CheckIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M16.7 5.3 8.5 13.5l-5-5" />
    </svg>
  );
}

function MinusIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M4 10h12" />
    </svg>
  );
}