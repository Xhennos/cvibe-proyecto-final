import { NextRequest } from "next/server";
import type Stripe from "stripe";
import { getUsageState, cookieHeader } from "@/lib/usage";
import {
  BASIC_PRICE_CENTS,
  CREDITS_PER_PURCHASE,
  PREMIUM_PRICE_CENTS,
  SUBSCRIPTION_PRICE_CENTS,
  SUBSCRIPTION_INTERVAL,
} from "@/lib/credits";
import { getSiteUrl } from "@/lib/site";
import { isBodyTooLarge } from "@/lib/request";
import { getClerkIdentity } from "@/lib/clerk";
import { resolveCreditUid } from "@/lib/creditsDb";

type Product = "basic" | "premium" | "subscription";

export async function POST(request: NextRequest) {
  if (isBodyTooLarge(request, 16_000)) {
    return Response.json({ error: "El cuerpo de la solicitud es demasiado grande." }, { status: 413 });
  }
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key || !key.startsWith("sk_")) {
    return Response.json(
      { error: "Pagos no configurados. Contacta al administrador." },
      { status: 503 }
    );
  }

  const priceIds = {
    basic: process.env.STRIPE_BASIC_PRICE_ID,
    premium: process.env.STRIPE_PREMIUM_PRICE_ID,
    subscription: process.env.STRIPE_SUBSCRIPTION_PRICE_ID,
  };

  const usage = getUsageState(request.cookies.get("atscv_usage")?.value);
  const identity = await getClerkIdentity();
  const creditUid = await resolveCreditUid(usage.uid, identity?.id, identity?.email);
  const siteUrl = getSiteUrl();

  let product: Product = "basic";
  try {
    const body = await request.json();
    if (body?.product && ["basic", "premium", "subscription"].includes(body.product)) {
      product = body.product as Product;
    }
  } catch {
    // body vacío → default basic
  }

  console.log("[checkout] product:", product, "uid:", creditUid);

  const stripe = (await import("stripe")).default;
  const client = new stripe(key);

  let session: Stripe.Checkout.Session;
  try {
    const commonParams = {
      client_reference_id: creditUid,
      success_url: `${siteUrl}/?purchased=1&product=${product}`,
      cancel_url: `${siteUrl}/?canceled=1`,
      metadata: { product },
    };

    if (product === "subscription") {
      session = await client.checkout.sessions.create({
        mode: "subscription",
        managed_payments: { enabled: false },
        line_items: [
          priceIds.subscription ? { price: priceIds.subscription, quantity: 1 } : {
            price_data: {
              currency: "usd",
              unit_amount: SUBSCRIPTION_PRICE_CENTS,
              recurring: {
                interval: SUBSCRIPTION_INTERVAL,
              },
              product_data: {
                name: "CVibe — Suscripción mensual ilimitada",
                description: "Optimizaciones ilimitadas, PDF y carta de presentación.",
              },
            },
          },
        ],
        subscription_data: { metadata: { uid: creditUid, product } },
        ...commonParams,
      });
    } else if (product === "premium") {
      session = await client.checkout.sessions.create({
        mode: "payment",
        managed_payments: { enabled: false },
        line_items: [
          priceIds.premium ? { price: priceIds.premium, quantity: 1 } : {
            price_data: {
              currency: "usd",
              unit_amount: PREMIUM_PRICE_CENTS,
              product_data: {
                name: `Paquete Premium: ${CREDITS_PER_PURCHASE} optimizaciones + carta de presentación`,
                description: `${CREDITS_PER_PURCHASE} creditos, PDF desbloqueado y generador de carta de presentacion.`,
              },
            },
          },
        ],
        ...commonParams,
      });
    } else {
      session = await client.checkout.sessions.create({
        mode: "payment",
        managed_payments: { enabled: false },
        line_items: [
          priceIds.basic ? { price: priceIds.basic, quantity: 1 } : {
            price_data: {
              currency: "usd",
              unit_amount: BASIC_PRICE_CENTS,
              product_data: {
                name: `Paquete de ${CREDITS_PER_PURCHASE} optimizaciones de CV`,
                description: `${CREDITS_PER_PURCHASE} creditos para optimizar tu CV con IA. PDF desbloqueado permanentemente.`,
              },
            },
          },
        ],
        ...commonParams,
      });
    }

    console.log("[checkout] session created:", session.id, "url:", session.url);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("[checkout] error:", msg);
    return Response.json({ error: "No se pudo iniciar el pago.", detail: msg }, { status: 502 });
  }

  const response = Response.json({ url: session.url });
  response.headers.set("Set-Cookie", cookieHeader(usage.token));
  return response;
}
