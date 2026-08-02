import { NextRequest } from "next/server";
import type Stripe from "stripe";
import { getUsageState, cookieHeader } from "@/lib/usage";
import { CREDITS_PER_PURCHASE, PRICE_CENTS } from "@/lib/credits";
import { getSiteUrl } from "@/lib/site";

export async function POST(request: NextRequest) {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key || !key.startsWith("sk_")) {
    return Response.json(
      { error: "Pagos no configurados. Contacta al administrador." },
      { status: 503 }
    );
  }

  const usage = getUsageState(request.cookies.get("atscv_usage")?.value);
  const siteUrl = getSiteUrl();
  console.log("[checkout] siteUrl:", siteUrl, "uid:", usage.uid);

  const stripe = (await import("stripe")).default;
  const client = new stripe(key);

  let session: Stripe.Checkout.Session;
  try {
    session = await client.checkout.sessions.create({
      mode: "payment",
      managed_payments: { enabled: false },
      line_items: [
        {
          price_data: {
            currency: "usd",
            unit_amount: PRICE_CENTS,
            product_data: {
              name: `Paquete de ${CREDITS_PER_PURCHASE} optimizaciones de CV`,
              description: `${CREDITS_PER_PURCHASE} creditos para optimizar tu CV con IA.`,
            },
          },
          quantity: 1,
        },
      ],
      client_reference_id: usage.uid,
      success_url: `${siteUrl}/?purchased=1`,
      cancel_url: `${siteUrl}/?canceled=1`,
    });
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