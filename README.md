# Atelier — AI Fashion Stylist

A premium, mobile-first AI personal stylist. Upload a selfie, get a style profile,
daily outfits, a digital wardrobe, an event planner, and a stylist chat — monetized
with a Stripe subscription.

Stack: **Next.js 15 (App Router) · TypeScript · Tailwind + shadcn · Framer Motion ·
Prisma + Postgres · Supabase (Auth + Storage) · OpenAI (Vision + Text) · Stripe**

---

## Architecture at a glance

A **modular monolith** — one Next.js app with hard internal boundaries. This is the
right call for a VC-stage product: fast to ship, cheap to run, and the seams
(`lib/ai`, `lib/billing`, `server/actions`) are drawn so the AI layer can be lifted
into its own service once volume justifies it.

```
Browser ──▶ Next.js (RSC + Server Actions + Route Handlers)
                 │
     ┌───────────┼─────────────────────────────┐
     ▼           ▼                               ▼
 Supabase    Prisma / Postgres            lib/ai ─▶ OpenAI
 Auth+Storage  (typed data access)        (versioned prompts,
                                           structured outputs)
                 ▲
                 │  webhooks
              Stripe
```

### Key decisions

| Decision | Choice | Why |
|---|---|---|
| Mutations | **Server Actions** | Type-safe, no boilerplate API layer, progressive enhancement |
| Streaming / webhooks | **Route Handlers** (`/api/chat`, `/api/stripe/webhook`) | Streaming + raw-body signature verification need real HTTP |
| Reads | **React Server Components** | Zero client JS for data display; small bundles |
| Auth | **Supabase Auth** + `@supabase/ssr` + middleware | Session refresh + route guards at the edge |
| Data | **Prisma** over Supabase Postgres | End-to-end types; `User.id` mirrors `auth.users.id` |
| Images | **Supabase Storage**, private bucket, signed URLs | Selfies/wardrobe never publicly exposed |
| AI | **`lib/ai` boundary**, versioned prompts, strict JSON schema + Zod re-validation | Reproducible, auditable, swap-model-friendly |
| Billing | **Stripe Checkout + webhooks**, entitlements + daily quota metering | Sync source of truth to DB; gate features cleanly |

### Folder structure

```
src/
├── app/
│   ├── (marketing)/          # public: landing, /login, /register
│   ├── (app)/                # authed shell + onboarding guard
│   │   └── app/              # /app (today), /style, /wardrobe, /events, /chat, /settings
│   ├── onboarding/
│   ├── api/chat/             # streaming stylist chat
│   ├── api/stripe/webhook/   # subscription sync
│   ├── layout.tsx            # fonts (Fraunces + Inter), metadata
│   └── globals.css           # design tokens, glass + skeleton utilities
├── components/               # UI primitives (ui/) + feature components + brand/
├── lib/
│   ├── ai/                   # client, prompts (versioned), schemas, complete, style/outfit/wardrobe/chat
│   ├── billing/              # plans, usage metering, stripe client
│   ├── supabase/             # server / client / admin / middleware
│   ├── validations/          # Zod input schemas
│   ├── auth.ts env.ts prisma.ts storage.ts utils.ts profile-summary.ts
├── server/actions/           # style, outfit, profile (typed ActionResult)
└── types/
prisma/schema.prisma          # 13 models, fully relational
middleware.ts                 # session refresh + /app guard
```

### The AI prompt architecture

Everything funnels through `lib/ai/complete.ts#structuredCompletion`:

1. A **versioned** system prompt (`prompts.ts`, `PROMPT_VERSION`) sets the `Atelier`
   persona and per-task instructions.
2. The call uses OpenAI **strict `json_schema`** response format.
3. The response is **re-validated with Zod** before it can touch the DB.
4. The `modelVersion` (`model@promptVersion`) is persisted on each artifact for
   reproducibility and clean A/B testing.

This keeps prompts in one place, makes outputs type-safe end-to-end, and means a bad
model response degrades to a friendly error instead of corrupt data.

### Monetization

`lib/billing/plans.ts` defines daily quotas and Premium-only features. Every AI
action calls `consumeQuota()` **before** spending tokens — it atomically increments
a per-UTC-day `UsageRecord` and throws `QuotaError` (`PREMIUM_ONLY` | `LIMIT_REACHED`),
which server actions surface as a paywall. Stripe webhooks keep `Subscription.plan`
in sync as the source of truth.

---

## Local setup

```bash
pnpm install                      # or npm install
cp .env.example .env              # fill in Supabase / OpenAI / Stripe
pnpm db:push                      # push schema to Postgres
pnpm dev
```

Supabase: create a **private** Storage bucket matching `SUPABASE_STORAGE_BUCKET`.
Stripe: create a $9.99/mo recurring price, set `NEXT_PUBLIC_STRIPE_PREMIUM_PRICE_ID`,
and run `pnpm stripe:listen` to forward webhooks in dev.

> Note: dependencies are declared but not installed in this scaffold (no network in
> the build sandbox). Run `pnpm install` locally — versions are pinned in `package.json`.

---

## Phase status

| Phase | Status |
|---|---|
| 1 — Architecture & scaffold | ✅ complete |
| 2 — Design system & UI primitives | ✅ complete (tokens, Button, Card, glass, tab bar, empty/skeleton states) |
| 3 — Database schema | ✅ complete (13 models) |
| 4 — Authentication | ✅ complete (Supabase + middleware guard + onboarding) |
| 5 — AI photo analysis | ✅ complete (upload → sign → vision → persist) |
| 6 — Outfit generator | ✅ complete (daily + "generate another", variety control) |
| 7 — Wardrobe | ✅ complete (upload → AI tag → grid; delete; "build outfit from my wardrobe") |
| 8 — Payments | ✅ complete (plans, quotas, webhook, Checkout + Portal actions, `/app/upgrade` paywall) |

All eight phases are functionally complete. The chat page now streams from `/api/chat`, the
event planner is interactive and premium-gated, and `/app/outfits` lists every saved look.

### Product hardening (v2 — paid-product pass)
A product-engineering review pass closed the gaps that block monetization:
- **UX / performance** — removed the full-page-reload anti-pattern; Style Analysis and
  Wardrobe now render results instantly (actions return full data + signed thumbnails),
  wardrobe add/delete are optimistic, and `requireUser()` is wrapped in React `cache()`
  so the layout + page share one DB round-trip instead of duplicating writes per nav.
- **AI quality** — Style Analysis now does a real **12-season color analysis** (color
  season, undertone, flattering + avoid palettes), runs vision at `high` detail for color
  fidelity, and the outfit prompt enforces named-garment specificity over generic advice.
- **Retention** — daily **style streak** (computed from usage records) on the home screen,
  plus a live "N of M free looks left today" counter that doubles as an upgrade nudge.
- **Onboarding** — completing onboarding now generates a **free first outfit** (doesn't
  consume quota) so users land on value, not an empty state.
- **Monetization** — added an **annual plan** with a monthly/annual toggle (-33%),
  value-forward paywalls that route to `/app/upgrade`, and quota transparency.
- **"Remembers you"** — **chat is now persistent**: messages save to `ChatThread`/
  `ChatMessage` (streamed reply captured via a `TransformStream`) and rehydrate on load.

### Suggested next improvements
- Supabase Row-Level Security policies as defense-in-depth behind Prisma (each table scoped to `auth.uid()`).
- A `toast` provider + per-route error boundaries; optimistic UI on outfit generation.
- Persist chat threads (`ChatThread`/`ChatMessage` models exist) so conversations survive reloads.
- Render real wardrobe thumbnails via short-lived signed URLs in the grid.
- Weather provider integration to feed live `tempC`/`condition` into the outfit generator.
- E2E tests (Playwright) for the onboarding → analysis → upgrade funnel; unit tests for `consumeQuota`.

