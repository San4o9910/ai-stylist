"use server";

import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { stripe } from "@/lib/billing/stripe";
import { clientEnv } from "@/lib/env";
import { toMessage } from "@/lib/utils";
import type { ActionResult } from "./style";

/**
 * Creates (or reuses) a Stripe customer for the user, then opens a Checkout
 * session for the Premium price. The webhook is the source of truth for plan
 * state — this action only kicks off the hosted flow and returns its URL.
 */
export async function createCheckoutSession(
  interval: "month" | "year" = "month",
): Promise<ActionResult<{ url: string }>> {
  const user = await requireUser();

  try {
    if ((user.subscription?.plan ?? "FREE") === "PREMIUM") {
      return { ok: false, error: "You're already on Premium." };
    }

    const customerId = await ensureStripeCustomer(user.id, user.email);
    const appUrl = clientEnv.NEXT_PUBLIC_APP_URL;

    // Fall back to the monthly price if no annual price is configured.
    const annual = clientEnv.NEXT_PUBLIC_STRIPE_PREMIUM_ANNUAL_PRICE_ID;
    const price =
      interval === "year" && annual ? annual : clientEnv.NEXT_PUBLIC_STRIPE_PREMIUM_PRICE_ID;

    const session = await stripe().checkout.sessions.create({
      mode: "subscription",
      customer: customerId,
      client_reference_id: user.id,
      line_items: [{ price, quantity: 1 }],
      allow_promotion_codes: true,
      subscription_data: { metadata: { userId: user.id } },
      success_url: `${appUrl}/app/settings?checkout=success`,
      cancel_url: `${appUrl}/app/upgrade?checkout=cancelled`,
    });

    if (!session.url) return { ok: false, error: "Could not start checkout." };
    return { ok: true, data: { url: session.url } };
  } catch (err) {
    return { ok: false, error: toMessage(err, "Could not start checkout.") };
  }
}

/** Opens the Stripe Billing Portal so a customer can manage/cancel their plan. */
export async function createPortalSession(): Promise<ActionResult<{ url: string }>> {
  const user = await requireUser();

  try {
    const customerId = user.subscription?.stripeCustomerId;
    if (!customerId) return { ok: false, error: "No billing account found yet." };

    const portal = await stripe().billingPortal.sessions.create({
      customer: customerId,
      return_url: `${clientEnv.NEXT_PUBLIC_APP_URL}/app/settings`,
    });
    return { ok: true, data: { url: portal.url } };
  } catch (err) {
    return { ok: false, error: toMessage(err, "Could not open billing portal.") };
  }
}

/** Idempotently attaches a Stripe customer id to the user's subscription row. */
async function ensureStripeCustomer(userId: string, email: string): Promise<string> {
  const existing = await prisma.subscription.findUnique({
    where: { userId },
    select: { stripeCustomerId: true },
  });
  if (existing?.stripeCustomerId) return existing.stripeCustomerId;

  const customer = await stripe().customers.create({ email, metadata: { userId } });

  await prisma.subscription.upsert({
    where: { userId },
    update: { stripeCustomerId: customer.id },
    create: { userId, stripeCustomerId: customer.id, plan: "FREE" },
  });

  return customer.id;
}
