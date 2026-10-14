import { NextRequest } from "next/server";
import type Stripe from "stripe";
import { applyStripeCheckout, claimStripeEvent, completeStripeEvent, failStripeEvent, setSubscription } from "@/lib/creditsDb";

export async function POST(request: NextRequest) {
  const sig = request.headers.get("stripe-signature");
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!sig || !secret) return Response.json({ error: "Missing signature or secret" }, { status: 400 });

  let client: Stripe;
  let event: Stripe.Event;
  try {
    const stripe = (await import("stripe")).default;
    client = new stripe(process.env.STRIPE_SECRET_KEY || "");
    event = await client.webhooks.constructEventAsync(await request.text(), sig, secret);
  } catch {
    console.error("[webhook]", { code: "signature_failed" });
    return Response.json({ error: "Invalid signature" }, { status: 400 });
  }

  let token: string;
  try {
    const claim = await claimStripeEvent(event.id);
    if (claim.status === "processed") return Response.json({ received: true });
    if (claim.status === "processing") return Response.json({ error: "Event processing; retry later" }, { status: 503, headers: { "Retry-After": "60" } });
    token = claim.token;
  } catch {
    console.error("[webhook]", { code: "claim_failed" });
    return Response.json({ error: "Database unavailable" }, { status: 503 });
  }

  try {
    if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
      const session = event.data.object as Stripe.Checkout.Session;
      if (session.payment_status !== "paid") {
        await completeStripeEvent(event.id, token);
        return Response.json({ received: true });
      }
      const uid = session.client_reference_id;
      const product = session.metadata?.product;
      let validationError: string | undefined;
      if (!uid) validationError = "Missing uid";
      else if (!["basic", "premium", "subscription"].includes(product ?? "")) validationError = "Invalid product";
      else if ((session.mode === "subscription") !== (product === "subscription")) validationError = "Product and payment mode mismatch";
      else if (!/^cs_[A-Za-z0-9_]+$/.test(session.id ?? "")) validationError = "Invalid checkout session";
      if (validationError) {
        await failStripeEvent(event.id, token);
        return Response.json({ error: validationError }, { status: 400 });
      }
      const subscription = session.subscription ? await client.subscriptions.retrieve(String(session.subscription)) : null;
      const periodEnd = subscription?.items.data[0]?.current_period_end;
      await applyStripeCheckout(event.id, uid!, product as "basic" | "premium" | "subscription", session.customer_details?.email ?? undefined, periodEnd ? new Date(periodEnd * 1000) : null, event.created, session.id, token);
      console.log("[webhook]", { code: "checkout_processed" });
    } else if (event.type === "customer.subscription.updated" || event.type === "customer.subscription.deleted") {
      const sub = event.data.object as Stripe.Subscription;
      const uid = sub.metadata?.uid;
      if (uid) {
        const status = event.type === "customer.subscription.deleted" ? "canceled" : sub.status;
        const periodEnd = sub.items?.data?.[0]?.current_period_end;
        await setSubscription(uid, status, periodEnd ? new Date(periodEnd * 1000) : null, event.created, { eventId: event.id, token });
        console.log("[webhook]", { code: "subscription_processed" });
      } else {
        await completeStripeEvent(event.id, token);
      }
    } else {
      await completeStripeEvent(event.id, token);
    }
    return Response.json({ received: true });
  } catch {
    console.error("[webhook]", { code: "processing_failed" });
    try {
      await failStripeEvent(event.id, token);
    } catch {
      console.error("[webhook]", { code: "failure_record_failed" });
    }
    return Response.json({ error: "Failed to process" }, { status: 500 });
  }
}
