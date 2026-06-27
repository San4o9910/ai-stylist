import Stripe from "stripe";
import { serverEnv } from "@/lib/env";

let _stripe: Stripe | null = null;

export function stripe() {
  if (!_stripe) {
    _stripe = new Stripe(serverEnv().STRIPE_SECRET_KEY, { apiVersion: "2024-12-18.acacia" });
  }
  return _stripe;
}
