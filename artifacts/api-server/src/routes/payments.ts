import { Router } from "express";
import Stripe from "stripe";
import { db } from "@workspace/db";
import { proposalsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

function getStripe() {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error("STRIPE_SECRET_KEY is not configured");
  return new Stripe(key, { apiVersion: "2025-04-30.basil" });
}

function getBaseUrl(req: any): string {
  const domains = process.env.REPLIT_DOMAINS;
  if (domains) {
    const primary = domains.split(",")[0].trim();
    return `https://${primary}`;
  }
  return `${req.protocol}://${req.get("host")}`;
}

router.post("/payments/create-checkout-session", async (req, res) => {
  const { proposalId } = req.body;
  if (!proposalId) {
    res.status(400).json({ error: "proposalId is required" });
    return;
  }

  try {
    const stripe = getStripe();
    const [proposal] = await db
      .select()
      .from(proposalsTable)
      .where(eq(proposalsTable.id, proposalId));

    if (!proposal) {
      res.status(404).json({ error: "Proposal not found" });
      return;
    }

    if (!proposal.paymentAmount || parseFloat(proposal.paymentAmount) <= 0) {
      res.status(400).json({ error: "No payment amount set on this proposal" });
      return;
    }

    const amountCents = Math.round(parseFloat(proposal.paymentAmount) * 100);
    const baseUrl = getBaseUrl(req);

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: `${proposal.projectTitle}`,
              description: `Payment for project proposal — ${proposal.clientName}`,
            },
            unit_amount: amountCents,
          },
          quantity: 1,
        },
      ],
      metadata: { proposalId },
      success_url: `${baseUrl}/payment/success?session_id={CHECKOUT_SESSION_ID}&type=proposal`,
      cancel_url: `${baseUrl}/proposal/${proposal.shareToken}/view`,
    });

    res.json({ url: session.url, sessionId: session.id });
  } catch (err: any) {
    req.log.error({ err }, "Failed to create checkout session");
    res.status(500).json({ error: err.message ?? "Failed to create checkout session" });
  }
});

router.post("/payments/create-subscription-checkout", async (req, res) => {
  try {
    const stripe = getStripe();
    const baseUrl = getBaseUrl(req);

    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: "RateCard Pro",
              description: "Unlimited AI proposal generation, PDF exports, and payment collection",
            },
            unit_amount: 900,
            recurring: { interval: "month" },
          },
          quantity: 1,
        },
      ],
      success_url: `${baseUrl}/payment/success?session_id={CHECKOUT_SESSION_ID}&type=subscription`,
      cancel_url: `${baseUrl}/`,
    });

    res.json({ url: session.url, sessionId: session.id });
  } catch (err: any) {
    req.log.error({ err }, "Failed to create subscription checkout");
    res.status(500).json({ error: err.message ?? "Failed to create subscription checkout" });
  }
});

router.get("/payments/verify-session", async (req, res) => {
  const { sessionId } = req.query;
  if (!sessionId || typeof sessionId !== "string") {
    res.status(400).json({ error: "sessionId is required" });
    return;
  }

  try {
    const stripe = getStripe();
    const session = await stripe.checkout.sessions.retrieve(sessionId);

    if (session.payment_status === "paid" || session.status === "complete") {
      if (session.metadata?.proposalId) {
        await db
          .update(proposalsTable)
          .set({
            paymentStatus: "paid",
            stripePaymentIntentId: typeof session.payment_intent === "string"
              ? session.payment_intent
              : (session.payment_intent?.id ?? null),
            updatedAt: new Date(),
          })
          .where(eq(proposalsTable.id, session.metadata.proposalId));
      }

      res.json({
        success: true,
        type: session.mode,
        customerEmail: session.customer_details?.email ?? null,
        proposalId: session.metadata?.proposalId ?? null,
      });
    } else {
      res.json({ success: false, type: session.mode });
    }
  } catch (err: any) {
    req.log.error({ err }, "Failed to verify session");
    res.status(400).json({ error: err.message ?? "Failed to verify session" });
  }
});

router.post("/payments/webhook", async (req, res) => {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!webhookSecret) {
    res.status(200).send("Webhook secret not configured");
    return;
  }

  const sig = req.headers["stripe-signature"];
  if (!sig) {
    res.status(400).send("Missing stripe-signature header");
    return;
  }

  let event: Stripe.Event;
  try {
    const stripe = getStripe();
    event = stripe.webhooks.constructEvent(req.body as Buffer, sig, webhookSecret);
  } catch (err: any) {
    req.log.error({ err }, "Webhook signature verification failed");
    res.status(400).send(`Webhook Error: ${err.message}`);
    return;
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    if (session.metadata?.proposalId && session.payment_status === "paid") {
      try {
        await db
          .update(proposalsTable)
          .set({
            paymentStatus: "paid",
            stripePaymentIntentId: typeof session.payment_intent === "string"
              ? session.payment_intent
              : (session.payment_intent?.id ?? null),
            updatedAt: new Date(),
          })
          .where(eq(proposalsTable.id, session.metadata.proposalId));
      } catch (err) {
        req.log.error({ err }, "Failed to update proposal payment status from webhook");
      }
    }
  }

  res.json({ received: true });
});

export default router;
