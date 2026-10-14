"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import styles from "./PlanesClient.module.css";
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
    <div className={styles.page}>
      <SiteHeader active="planes" />
      <main className={styles.shell}>
        <h1 className="sr-only">Planes y beneficios para tu búsqueda</h1>
        <section aria-label="Estado actual de tu plan" aria-live="polite" className={styles.status}>
          <p className={styles.statusTitle}><span aria-hidden="true" className={styles.square} />Precios y acceso // Pagos procesados por Stripe</p>
          <div className={styles.metrics}>
            <p>Estado: <span className={subscribed ? styles.success : ""}>{planLabel}</span></p>
            <span aria-hidden="true" className={styles.separator}>/</span>
            <p>Créditos: <span>{balance}</span></p>
            <span aria-hidden="true" className={styles.separator}>/</span>
            <p className={styles.statusChip}>
              {subscribed ? "PDF y carta disponibles durante la suscripción" : usage?.pdf_unlocked ? "PDF desbloqueado" : "Sin tarjeta requerida para empezar"}
            </p>
          </div>
        </section>

      <section id="planes" aria-label="Elige tu plan" className={styles.section}>
          <div className={styles.matrixHeading}>
            <p className={styles.technical}>01 // Matriz tarifaria</p>
            <p className={styles.technical}>Valores expresados en USD</p>
          </div>

          {notPurchasable ? (
            <p className="mt-6 border border-danger bg-surface p-4 text-sm text-danger">Los pagos no están disponibles en este momento. Vuelve más tarde.</p>
          ) : subscribed ? (
            <div className="mt-8 border-2 border-accent bg-surface p-6 sm:p-8">
              <p className={styles.technical}>Suscripción activa</p>
              <h2 className="mt-3 text-2xl font-bold uppercase tracking-tight">Ya tienes optimizaciones ilimitadas</h2>
              <Link href="/" className={`${styles.secondary} mt-6`}>
                Volver al optimizador →
              </Link>
            </div>
          ) : (
            <div role="group" aria-label="Planes de optimización" className={styles.cards}>
              {plans.map((plan) => {
                const recommended = plan.product === "premium";
                const subscription = plan.product === "subscription";
                const loadingLabel = subscription ? "Suscribirme · Redirigiendo…" : "Comprar ahora · Redirigiendo…";

                return (
                  <article key={plan.product} className={`${styles.card} ${recommended ? styles.recommended : ""}`}>
                    {recommended && <span className={styles.badge}>Recomendado</span>}
                    <div className={styles.cardMeta}>
                      <span>{plan.index}</span>
                      <span className={styles.chip}>{subscription ? "Suscripción" : "Pago único"}</span>
                    </div>
                    <h2 className={styles.planTitle}>{plan.name}</h2>
                    <p className={styles.description}>{plan.description}</p>
                    <div className={styles.price}>
                      <span className={styles.amount}>{plan.price}</span>
                      <span className={styles.currency}>{plan.period}</span>
                      <span className={styles.cadence}>{plan.cadence}</span>
                    </div>
                    <ul className={styles.features}>
                      {plan.features.map((feature) => <li key={feature}><span aria-hidden="true" className={styles.success}>■</span><span>{feature}</span></li>)}
                      {plan.unavailable && <li className={styles.muted}><span aria-hidden="true">□</span><span><span className="sr-only">No incluida: </span><span className="line-through">{plan.unavailable}</span></span></li>}
                    </ul>
                    <div className={styles.cardAction}>
                      <button type="button" onClick={() => handlePurchase(plan.product)} disabled={checkoutLoading} aria-busy={checkoutLoading} className={`btn ${recommended ? "btn--primary" : "btn--outline"} ${styles.purchase}`}>
                        <span>{checkoutLoading ? loadingLabel : plan.cta}</span><span aria-hidden="true">→</span>
                      </button>
                      <p className={styles.footnote}>{plan.footnote}</p>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
          {error && <p role="alert" className="mt-5 border border-danger bg-surface p-4 text-sm text-danger">{error}</p>}
          <p className={styles.assurance}><span aria-hidden="true" className={styles.success}>✓</span><span>Básico y Premium son pagos únicos. La Suscripción se cobra cada mes. Stripe procesa los pagos.</span></p>
      </section>

      <section aria-labelledby="comparison-heading" className={styles.section}>
          <div className={styles.sectionHeading}>
            <p className={styles.technical}>02 // Comparativa</p>
            <h2 id="comparison-heading" className={styles.heading}>Lo que incluye cada plan</h2>
          </div>
          <div role="region" aria-label="Comparativa de planes, desplazable horizontalmente" tabIndex={0} className={styles.comparison}>
            <table>
              <caption className="sr-only">Beneficios y modalidad de cobro de los cuatro planes</caption>
              <thead><tr><th scope="col">Acceso</th><th scope="col">Gratis</th><th scope="col">Básico</th><th scope="col">Premium</th><th scope="col">Suscripción</th></tr></thead>
              <tbody>
                <tr><th scope="row">Optimizaciones</th><td className={styles.muted}>{FREE_LIMIT} iniciales</td><td>{CREDITS_PER_PURCHASE}</td><td>{CREDITS_PER_PURCHASE}</td><td className={styles.success}>Ilimitadas</td></tr>
                <tr><th scope="row">PDF</th><td className={styles.muted}>Bloqueado tras el límite</td><td>Permanente</td><td>Permanente</td><td>Durante la suscripción</td></tr>
                <tr><th scope="row">Carta de presentación con IA</th><td className={styles.muted}>—</td><td className={styles.muted}>—</td><td className={styles.success}>Incluida</td><td className={styles.success}>Incluida</td></tr>
                <tr><th scope="row">Cobro</th><td className={styles.muted}>Gratis</td><td>Pago único</td><td>Pago único</td><td>Mensual</td></tr>
              </tbody>
            </table>
          </div>
      </section>

      <section aria-labelledby="faq-heading" className={styles.section}>
          <div className={styles.sectionHeading}><p className={styles.technical}>03 // Condiciones de contratación</p><h2 id="faq-heading" className={styles.heading}>Preguntas frecuentes</h2></div>
          <div className={styles.faqList}>
            {PAYMENT_FAQ.map(([question, answer], index) => (
              <details key={question} className={styles.faq}>
                <summary><span className={styles.faqQuestion}><span className={styles.technical}>FAQ // 0{index + 1}</span><span>{question}</span></span><span aria-hidden="true" className={styles.faqIcon}>+</span></summary>
                <p className={styles.answer}>{answer}</p>
              </details>
            ))}
          </div>
      </section>

      <section className={styles.callout}>
          <div><p className={`${styles.technical} ${styles.accent}`}>¿Listo para empezar?</p><h2 className={styles.heading}>Adapta tu CV a una vacante</h2><p className={styles.body}>La herramienta ofrece orientación para adaptar tu CV; no garantiza resultados de contratación.</p></div>
          <Link href="/" className={styles.secondary}>Probar gratis →</Link>
      </section>
      </main>
      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <p><span aria-hidden="true" className={styles.square} /><span>© {new Date().getFullYear()} CVIBE. Un CV para cada oferta.</span></p>
          <nav aria-label="Navegación de pie de página"><Link href="/guia">Guías ATS</Link><Link href="/planes" aria-current="page">Planes</Link><Link href="/cuenta">Cuenta</Link></nav>
        </div>
      </footer>
      </div>
  );
}
