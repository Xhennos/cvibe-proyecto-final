import { NextRequest } from "next/server";
import type Stripe from "stripe";
import { applyStripeCheckout, claimStripeEvent, completeStripeEvent, failStripeEvent, setSubscription } from "@/lib/creditsDb";

export async function POST(request: NextRequest) {
  const sig = request.headers.get("stripe-signature");
  const secret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!sig || !secret) {
    return Response.json({ error: "Missing signature or secret" }, { status: 400 });
  }

  const stripe = (await import("stripe")).default;
  const client = new stripe(process.env.STRIPE_SECRET_KEY || "");

  let event: Stripe.Event;
  try {
    const payload = await request.text();
    event = await client.webhooks.constructEventAsync(payload, sig, secret);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("[webhook] signature verification failed:", msg);
    return Response.json({ error: "Invalid signature" }, { status: 400 });
  }

  try {
    if (!(await claimStripeEvent(event.id))) return Response.json({ received: true });
  } catch {
    return Response.json({ error: "Database unavailable" }, { status: 503 });
  }

  if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
    const session = event.data.object as Stripe.Checkout.Session;
    if (session.payment_status !== "paid") {
      await completeStripeEvent(event.id);
      return Response.json({ received: true });
    }
    const uid = session.client_reference_id;
    if (!uid) {
      console.error("[webhook] no client_reference_id in session", session.id);
      await failStripeEvent(event.id);
      return Response.json({ error: "Missing uid" }, { status: 400 });
    }
    const product = session.metadata?.product;
    if (!["basic", "premium", "subscription"].includes(product ?? "")) {
      await failStripeEvent(event.id);
      return Response.json({ error: "Invalid product" }, { status: 400 });
    }
    if ((session.mode === "subscription") !== (product === "subscription")) {
      await failStripeEvent(event.id);
      return Response.json({ error: "Product and payment mode mismatch" }, { status: 400 });
    }
    try {
      const subscription = session.subscription ? await client.subscriptions.retrieve(String(session.subscription)) : null;
      const periodEnd = subscription?.items.data[0]?.current_period_end;
      await applyStripeCheckout(
        event.id,
        uid,
        product as "basic" | "premium" | "subscription",
        session.customer_details?.email ?? undefined,
        periodEnd ? new Date(periodEnd * 1000) : null,
        event.created,
      );
      console.log("[webhook] checkout processed:", { uid, sessionId: session.id, product });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error("[webhook] failed:", msg);
      await failStripeEvent(event.id);
      return Response.json({ error: "Failed to process" }, { status: 500 });
    }
  }

  if (event.type === "customer.subscription.updated" || event.type === "customer.subscription.deleted") {
    const sub = event.data.object as Stripe.Subscription;
    const uid = sub.metadata?.uid;
    if (uid) {
      const status = event.type === "customer.subscription.deleted" ? "canceled" : sub.status;
      const periodEnd = sub.items?.data?.[0]?.current_period_end;
      const endDate = periodEnd ? new Date(periodEnd * 1000) : null;
      try {
        await setSubscription(uid, status, endDate, event.created);
        console.log("[webhook] subscription updated:", { uid, status });
      } catch (err) {
        await failStripeEvent(event.id);
        console.error("[webhook] subscription update failed:", err);
        return Response.json({ error: "Failed to process" }, { status: 500 });
      }
    }
  }

  await completeStripeEvent(event.id);
  return Response.json({ received: true });
}
