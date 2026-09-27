"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import { FREE_LIMIT } from "@/lib/usage";
import {
  BASIC_PRICE_CENTS,
  CREDITS_PER_PURCHASE,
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

const PAYMENT_FAQ: [string, string][] = [
  [
    "¿Los créditos comprados caducan?",
    "No. Los créditos de los paquetes de pago único no caducan.",
  ],
  [
    "¿Cómo se procesa el pago?",
    "Stripe procesa el pago. El checkout muestra los métodos disponibles para tu compra.",
  ],
  [
    "¿Y si no me sirve?",
    "Las compras están sujetas a las condiciones de reembolso publicadas. Revísalas antes de comprar.",
  ],
];

export default function PlanesClient() {
  const [usage, setUsage] = useState<UsageData | null>(null);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/usage", { cache: "no-store" })
      .then((response) => {
        if (!response.ok) throw new Error("No se pudo cargar el uso");
        return response.json();
      })
      .then((data: Partial<UsageData>) => {
        setUsage({
          remaining: data.remaining ?? 0,
          paidCredits: data.paidCredits ?? 0,
          subscribed: data.subscribed ?? false,
          pdf_unlocked: data.pdf_unlocked ?? false,
          cover_letter_unlocked: data.cover_letter_unlocked ?? false,
          purchasable: data.purchasable ?? false,
        });
      })
      .catch(() => setError("No se pudo cargar tu saldo. Puedes revisar los planes e intentarlo de nuevo."));
  }, []);

  async function handlePurchase(product: Product) {
    setCheckoutLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ product }),
      });
      const data = await response.json();

      if (!response.ok) throw new Error(data.error || "Error");
      if (data.url) window.location.assign(data.url);
    } catch (purchaseError) {
      setError(purchaseError instanceof Error ? purchaseError.message : "Error de conexión");
    } finally {
      setCheckoutLoading(false);
    }
  }

  const formatPrice = (cents: number) => `$${(cents / 100).toFixed(0)}`;
  const subscribed = usage?.subscribed === true;
  const notPurchasable = usage ? usage.purchasable === false : false;
  const planLabel = !usage
    ? "CONSULTANDO"
    : usage.subscribed
      ? "SUSCRIPCIÓN ACTIVA"
      : usage.pdf_unlocked
        ? "PAQUETE COMPRADO"
        : "PLAN GRATUITO";
  const balance = subscribed ? "ILIMITADOS" : usage ? `${usage.remaining} DISPONIBLES` : "CARGANDO";
  const plans = [
    {
      product: "basic" as const,
      index: "01 // PUNTUAL",
      name: "Pack Básico",
      price: formatPrice(BASIC_PRICE_CENTS),
      period: "USD",
      cadence: "PAGO ÚNICO",
      description: "20 optimizaciones y PDF, en un pago único.",
      features: [`${CREDITS_PER_PURCHASE} optimizaciones`, "PDF desbloqueado permanentemente"],
      unavailable: "Carta de presentación con IA",
      cta: `Elegir Básico (${formatPrice(BASIC_PRICE_CENTS)})`,
      footnote: "Los créditos del paquete no caducan.",
    },
    {
      product: "premium" as const,
      index: "02 // RECOMENDADO",
      name: "Pack Premium",
      price: formatPrice(PREMIUM_PRICE_CENTS),
      period: "USD",
      cadence: "PAGO ÚNICO",
      description: "20 optimizaciones y cartas de presentación con IA.",
      features: [
        `${CREDITS_PER_PURCHASE} optimizaciones`,
        "PDF desbloqueado permanentemente",
        "Carta de presentación con IA",
      ],
      cta: `Adquirir Premium (${formatPrice(PREMIUM_PRICE_CENTS)})`,
      footnote: "Pago único; los créditos no caducan.",
    },
    {
      product: "subscription" as const,
      index: "03 // MENSUAL",
      name: "Suscripción",
      price: formatPrice(SUBSCRIPTION_PRICE_CENTS),
      period: "USD / MES",
      cadence: "FACTURACIÓN MENSUAL",
      description: "Uso ilimitado durante el ciclo mensual.",
      features: [
        "Optimizaciones ilimitadas",
        "PDF disponible durante la suscripción",
        "Carta de presentación con IA",
      ],
      cta: `Suscribirme por ${formatPrice(SUBSCRIPTION_PRICE_CENTS)}/mes`,
      footnote: "Se cobra cada mes mientras esté activa.",
    },
  ];

  return (
    <main className="min-h-screen bg-canvas text-content selection:bg-accent selection:text-on-accent">
      <SiteHeader active="planes" />

      <div className="border-b border-ui-border bg-surface px-4 py-2 sm:px-6 lg:px-10">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-content-muted">
          <span className="flex items-center gap-2"><span className="size-1.5 bg-accent" />Precios y acceso</span>
          <span className="hidden sm:block">Pagos procesados por Stripe</span>
        </div>
      </div>

      <section className="border-b border-ui-border px-4 py-10 sm:px-6 lg:px-10 lg:py-16">
        <div className="mx-auto max-w-7xl">
          <span className="inline-flex border border-accent bg-surface px-2 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-accent">
            Precios claros // sin letra pequeña
          </span>
          <div className="mt-5 grid gap-6 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <h1 className="max-w-4xl text-4xl font-extrabold uppercase leading-[1.02] tracking-[-0.055em] sm:text-6xl lg:text-7xl">
                Planes y beneficios<br />
                <span>para tu búsqueda.</span>
              </h1>
            </div>
            <p className="border-l-2 border-accent pl-3 font-mono text-xs leading-relaxed text-content-muted lg:col-span-4">
              Elige entre un pago único o una suscripción mensual según el momento de tu búsqueda.
            </p>
          </div>
          <p className="mt-6 max-w-3xl text-sm leading-relaxed text-content-muted sm:text-base">
            Empieza con {FREE_LIMIT} optimizaciones gratis sin ingresar una tarjeta. Cuando las agotes, compra solo si necesitas más optimizaciones.
          </p>
        </div>
      </section>

      <section aria-label="Estado actual de tu plan" aria-live="polite" className="border-b border-ui-border bg-surface-raised px-4 py-4 sm:px-6 lg:px-10">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-3 md:flex-row md:items-center">
          <div className="flex flex-wrap gap-3 text-sm font-semibold">
            <div className="border border-ui-border bg-surface px-3 py-2 text-content-muted">Estado: <span className="text-accent">{planLabel}</span></div>
            <div className="border border-ui-border bg-surface px-3 py-2 text-content-subtle">Créditos: <span className="text-accent">{balance}</span></div>
          </div>
          <p className="text-sm text-content-muted">
            {subscribed ? "PDF y carta disponibles durante la suscripción" : usage?.pdf_unlocked ? "PDF desbloqueado" : "Sin tarjeta requerida para empezar"}
          </p>
        </div>
      </section>

      <section id="planes" className="border-b border-ui-border px-4 py-10 sm:px-6 lg:px-10 lg:py-16">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col justify-between gap-3 border-b border-ui-border pb-3 md:flex-row md:items-baseline">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-content-muted">01 // Matriz tarifaria</p>
            <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-content-subtle">Precios en USD</p>
          </div>

          {notPurchasable ? (
            <p className="mt-6 border border-danger bg-surface p-4 text-sm text-danger">Los pagos no están disponibles en este momento. Vuelve más tarde.</p>
          ) : subscribed ? (
            <div className="mt-8 border-2 border-accent bg-surface p-6 sm:p-8">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-accent">Suscripción activa</p>
              <h2 className="mt-3 text-2xl font-bold uppercase tracking-tight">Ya tienes optimizaciones ilimitadas</h2>
              <Link href="/" className="mt-6 inline-flex min-h-11 items-center bg-accent px-5 font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-on-accent transition-colors hover:bg-ui-border-strong focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2">
                Volver al optimizador →
              </Link>
            </div>
          ) : (
            <div role="group" aria-label="Planes de optimización" className="mt-8 grid border border-ui-border lg:grid-cols-3">
              {plans.map((plan) => {
                const recommended = plan.product === "premium";
                const subscription = plan.product === "subscription";
                const loadingLabel = subscription ? "Suscribirme · Redirigiendo…" : "Comprar ahora · Redirigiendo…";

                return (
                  <article key={plan.product} className={`relative flex min-h-[460px] flex-col p-5 sm:p-6 ${recommended ? "z-10 border-2 border-accent bg-surface lg:-my-0.5" : "bg-surface lg:border-r lg:border-ui-border last:border-r-0"}`}>
                    {recommended && <span className="absolute -top-3 left-4 bg-accent px-2 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-on-accent">Recomendado</span>}
                    <div className="flex items-center justify-between border-b border-ui-border pb-4">
                      <span className={`font-mono text-[10px] font-semibold uppercase tracking-[0.13em] ${recommended ? "text-accent" : "text-content-subtle"}`}>{plan.index}</span>
                      <span className="border border-ui-border bg-surface-raised px-2 py-1 font-mono text-[9px] font-semibold uppercase tracking-[0.1em] text-content">{subscription ? "Suscripción" : "Pago único"}</span>
                    </div>
                    <h2 className="mt-5 text-2xl font-bold uppercase tracking-[-0.03em]">{plan.name}</h2>
                    <div className="mt-2 flex items-baseline gap-2">
                      <span className="font-mono text-5xl font-bold leading-none tracking-[-0.07em]">{plan.price}</span>
                      <span className="font-mono text-xs uppercase text-content-muted">{plan.period}</span>
                    </div>
                    <p className="mt-3 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-accent">{plan.cadence}</p>
                    <p className="mt-5 border-y border-ui-border py-4 text-sm leading-relaxed text-content-muted">{plan.description}</p>
                    <ul className="mt-5 space-y-3 text-sm">
                      {plan.features.map((feature) => <li key={feature} className="flex gap-2"><span className="font-mono text-accent">■</span><span>{feature}</span></li>)}
                      {plan.unavailable && <li className="flex gap-2 text-content-subtle"><span className="font-mono">□</span><span className="line-through">{plan.unavailable}</span></li>}
                    </ul>
                    <div className="mt-auto border-t border-ui-border pt-5">
                      <button onClick={() => handlePurchase(plan.product)} disabled={checkoutLoading} aria-busy={checkoutLoading} className={`flex min-h-12 w-full items-center justify-between px-4 font-mono text-[11px] font-bold uppercase tracking-[0.1em] transition-colors focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2 disabled:opacity-50 ${recommended ? "bg-accent text-on-accent hover:bg-ui-border-strong" : "border border-ui-border-strong bg-surface-raised text-content hover:bg-ui-border-strong hover:text-surface"}`}>
                        <span>{checkoutLoading ? loadingLabel : plan.cta}</span><span aria-hidden="true">→</span>
                      </button>
                      <p className="mt-3 text-center text-sm leading-relaxed text-content-muted">{plan.footnote}</p>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
          {error && <p role="alert" className="mt-5 border border-danger bg-surface p-4 text-sm text-danger">{error}</p>}
          <p className="mt-5 text-sm leading-relaxed text-content-muted">Básico y Premium son pagos únicos. La Suscripción se cobra cada mes. Stripe procesa los pagos.</p>
        </div>
      </section>

      <section className="border-b border-ui-border bg-surface-raised px-4 py-10 sm:px-6 lg:px-10 lg:py-16">
        <div className="mx-auto max-w-7xl">
          <div className="border-b border-ui-border pb-3">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-accent">02 // Comparativa</p>
            <h2 className="mt-2 text-2xl font-bold uppercase tracking-[-0.035em] sm:text-3xl">Lo que incluye cada plan</h2>
          </div>
          <div className="mt-6 overflow-x-auto border border-ui-border">
            <table className="w-full min-w-[620px] text-left text-sm">
              <thead className="bg-surface font-mono text-[10px] uppercase tracking-[0.11em] text-content-muted"><tr><th className="p-4">Acceso</th><th className="p-4 text-center">Gratis</th><th className="p-4 text-center">Básico</th><th className="bg-surface-raised p-4 text-center text-content">Premium</th><th className="p-4 text-center">Suscripción</th></tr></thead>
              <tbody className="divide-y divide-ui-border text-content-muted">
                <tr><td className="p-4 text-content">Optimizaciones</td><td className="p-4 text-center">{FREE_LIMIT} iniciales</td><td className="p-4 text-center">{CREDITS_PER_PURCHASE}</td><td className="bg-surface-raised p-4 text-center text-content">{CREDITS_PER_PURCHASE}</td><td className="p-4 text-center text-accent">Ilimitadas</td></tr>
                <tr><td className="p-4 text-content">PDF</td><td className="p-4 text-center text-content-subtle">Bloqueado tras el límite</td><td className="p-4 text-center">Permanente</td><td className="bg-surface-raised p-4 text-center text-content">Permanente</td><td className="p-4 text-center">Durante la suscripción</td></tr>
                <tr><td className="p-4 text-content">Carta de presentación con IA</td><td className="p-4 text-center text-content-subtle">—</td><td className="p-4 text-center text-content-subtle">—</td><td className="bg-surface-raised p-4 text-center text-content">Incluida</td><td className="p-4 text-center">Incluida</td></tr>
                <tr><td className="p-4 text-content">Cobro</td><td className="p-4 text-center">Gratis</td><td className="p-4 text-center">Pago único</td><td className="bg-surface-raised p-4 text-center text-content">Pago único</td><td className="p-4 text-center">Mensual</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="border-b border-ui-border px-4 py-10 sm:px-6 lg:px-10 lg:py-16">
        <div className="mx-auto max-w-7xl">
          <div className="border-b border-ui-border pb-3"><p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-accent">03 // Pago</p><h2 className="mt-2 text-2xl font-bold uppercase tracking-[-0.035em] sm:text-3xl">Preguntas frecuentes</h2></div>
          <div className="mt-6 grid border border-ui-border md:grid-cols-3">
            {PAYMENT_FAQ.map(([question, answer], index) => <details key={question} className="group border-b border-ui-border bg-surface p-5 last:border-b-0 md:border-b-0 md:border-r md:last:border-r-0"><summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 text-sm font-bold leading-snug [&::-webkit-details-marker]:hidden"><span>{question}</span><span className="font-mono text-lg text-accent transition-transform group-open:rotate-45">+</span></summary><p className="mt-4 border-t border-ui-border pt-4 text-sm leading-relaxed text-content-muted">{answer}</p><p className="mt-6 font-mono text-[9px] uppercase tracking-[0.1em] text-content-subtle">FAQ // 0{index + 1}</p></details>)}
          </div>
        </div>
      </section>

      <section className="px-4 py-10 sm:px-6 lg:px-10 lg:py-16">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 border-2 border-ui-border bg-surface p-6 sm:p-8 lg:flex-row lg:items-center">
          <div><p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-accent">¿Listo para empezar?</p><h2 className="mt-2 text-2xl font-bold uppercase tracking-[-0.035em]">Adapta tu CV a una vacante</h2><p className="mt-2 max-w-2xl text-sm leading-relaxed text-content-muted">La herramienta ofrece orientación para adaptar tu CV; no garantiza resultados de contratación.</p></div>
          <Link href="/" className="inline-flex min-h-12 items-center bg-accent px-5 font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-on-accent transition-colors hover:bg-ui-border-strong focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2">Probar gratis →</Link>
        </div>
      </section>
    </main>
  );
}
