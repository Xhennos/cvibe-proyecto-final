import { NextRequest } from "next/server";
import type Stripe from "stripe";
import { addCredits } from "@/lib/creditsDb";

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

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const uid = session.client_reference_id;
    if (!uid) {
      console.error("[webhook] no client_reference_id in session", session.id);
      return Response.json({ error: "Missing uid" }, { status: 400 });
    }
    try {
      await addCredits(uid, 20);
      console.log("[webhook] credits added:", { uid, sessionId: session.id });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error("[webhook] addCredits failed:", msg);
      return Response.json({ error: "Failed to add credits" }, { status: 500 });
    }
  }

  return Response.json({ received: true });
}