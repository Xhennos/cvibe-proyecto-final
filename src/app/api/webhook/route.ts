import { NextRequest } from "next/server";
import type Stripe from "stripe";
import { addCredits, claimStripeEvent, completeStripeEvent, failStripeEvent, setBuyerEmail, setPremium, setSubscription } from "@/lib/creditsDb";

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

  if (event.type === "checkout.session.completed") {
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
    const email = session.customer_details?.email;
    if (email) {
      try {
        await setBuyerEmail(uid, email);
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        console.error("[webhook] failed to store buyer email:", msg);
      }
    }
    try {
      if (session.mode === "subscription") {
        await setSubscription(uid, "active", new Date(Date.now() + 30 * 86400000));
        await setPremium(uid, true, "subscription");
        console.log("[webhook] subscription activated:", { uid, sessionId: session.id });
      } else {
        await addCredits(uid, 20);
        const productName = product;
        if (productName === "premium") {
          await setPremium(uid, true);
        }
        console.log("[webhook] credits added:", { uid, sessionId: session.id, product: productName });
      }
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
        await setSubscription(uid, status, endDate);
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
