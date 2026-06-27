import { z } from "zod";

/**
 * Fail-fast, type-safe environment access.
 * Server secrets are only validated/loaded on the server; importing this from a
 * client component will throw, which is intentional.
 */
const serverSchema = z.object({
  DATABASE_URL: z.string().url(),
  DIRECT_URL: z.string().url(),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
  SUPABASE_STORAGE_BUCKET: z.string().default("user-photos"),
  OPENAI_API_KEY: z.string().min(1),
  OPENAI_VISION_MODEL: z.string().default("gpt-4o"),
  OPENAI_TEXT_MODEL: z.string().default("gpt-4o-mini"),
  STRIPE_SECRET_KEY: z.string().min(1),
  STRIPE_WEBHOOK_SECRET: z.string().min(1),
});

const clientSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.string().url(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1),
  NEXT_PUBLIC_STRIPE_PREMIUM_PRICE_ID: z.string().min(1),
  NEXT_PUBLIC_STRIPE_PREMIUM_ANNUAL_PRICE_ID: z.string().min(1).optional(),
  NEXT_PUBLIC_APP_URL: z.string().url(),
});

// Client-safe vars must be referenced statically so Next can inline them.
export const clientEnv = clientSchema.parse({
  NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
  NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  NEXT_PUBLIC_STRIPE_PREMIUM_PRICE_ID:
    process.env.NEXT_PUBLIC_STRIPE_PREMIUM_PRICE_ID,
  NEXT_PUBLIC_STRIPE_PREMIUM_ANNUAL_PRICE_ID:
    process.env.NEXT_PUBLIC_STRIPE_PREMIUM_ANNUAL_PRICE_ID,
  NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
});

let _serverEnv: z.infer<typeof serverSchema> | null = null;

/** Lazily validated server-only env. Call inside server code paths. */
export function serverEnv() {
  if (typeof window !== "undefined") {
    throw new Error("serverEnv() must not be called on the client");
  }
  if (!_serverEnv) _serverEnv = serverSchema.parse(process.env);
  return _serverEnv;
}
