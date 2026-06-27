import Link from "next/link";
import { Sparkles, Shirt, CalendarHeart, MessageCircle, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PRICING } from "@/lib/billing/plans";

const STEPS = [
  { n: "01", title: "Upload a photo", body: "A single selfie is all it takes to begin." },
  { n: "02", title: "Get your style profile", body: "AI reads your colors, fit, and direction." },
  { n: "03", title: "Dress with confidence", body: "Daily outfits tuned to you, weather, and plans." },
];

const FEATURES = [
  { icon: Sparkles, title: "AI style analysis", body: "Understand your palette and silhouette in seconds." },
  { icon: Shirt, title: "Digital wardrobe", body: "Snap your clothes; we tag and remix them into looks." },
  { icon: CalendarHeart, title: "Event planner", body: "Weddings, dates, interviews — dressed and explained." },
  { icon: MessageCircle, title: "Stylist chat", body: "Ask anything. Your stylist remembers your taste." },
];

const TESTIMONIALS = [
  {
    quote: "It finally clicked what actually suits me. I get dressed in seconds now.",
    name: "Mara L.",
    role: "Product designer",
  },
  {
    quote: "The event planner saved me before a wedding. The look — and the why — were perfect.",
    name: "Devon R.",
    role: "Consultant",
  },
  {
    quote: "Like having a stylist in my pocket who already knows my closet.",
    name: "Priya S.",
    role: "Founder",
  },
];

export default function LandingPage() {
  return (
    <main>
      {/* Hero */}
      <section className="container relative overflow-hidden pb-20 pt-10 sm:pt-20">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-32 left-1/2 h-[480px] w-[680px] -translate-x-1/2 rounded-full bg-accent/15 blur-3xl"
        />
        <div className="relative mx-auto max-w-2xl text-center">
          <p className="eyebrow animate-fade-up">Personal styling, reimagined</p>
          <h1 className="mt-4 animate-fade-up text-balance font-display text-5xl leading-[1.05] tracking-tight sm:text-7xl">
            Your AI personal <span className="italic text-accent">stylist</span>
          </h1>
          <p className="mx-auto mt-6 max-w-md animate-fade-up text-pretty text-lg text-muted-foreground">
            Upload your photo and discover what looks best on you — daily outfits,
            a smart wardrobe, and a stylist who knows your taste.
          </p>
          <div className="mt-8 flex animate-fade-up items-center justify-center gap-3">
            <Button size="lg" asChild>
              <Link href="/register">Discover your style</Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href="#how">How it works</Link>
            </Button>
          </div>
          <p className="mt-4 text-xs text-muted-foreground">Free to start · No credit card</p>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="container py-16">
        <div className="grid gap-4 sm:grid-cols-3">
          {STEPS.map((s) => (
            <Card key={s.n} className="bg-card/70">
              <CardContent className="p-7">
                <span className="font-display text-3xl text-accent">{s.n}</span>
                <h3 className="mt-3 text-xl">{s.title}</h3>
                <p className="mt-1.5 text-sm text-muted-foreground">{s.body}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="container py-16">
        <div className="mx-auto max-w-xl text-center">
          <p className="eyebrow">Everything you need</p>
          <h2 className="mt-3 text-4xl">A wardrobe that thinks with you</h2>
        </div>
        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          {FEATURES.map((f) => (
            <Card key={f.title} className="group transition-shadow hover:shadow-lift">
              <CardContent className="flex gap-4 p-7">
                <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-secondary">
                  <f.icon className="size-5 text-accent" />
                </div>
                <div>
                  <h3 className="text-lg">{f.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{f.body}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className="container py-16">
        <div className="mx-auto max-w-xl text-center">
          <p className="eyebrow">Loved by the well-dressed</p>
          <h2 className="mt-3 text-4xl">People dress better with Atelier</h2>
        </div>
        <div className="mt-12 grid gap-4 md:grid-cols-3">
          {TESTIMONIALS.map((t) => (
            <Card key={t.name} className="shadow-soft">
              <CardContent className="flex h-full flex-col p-7">
                <p className="flex-1 text-lg leading-relaxed">&ldquo;{t.quote}&rdquo;</p>
                <div className="mt-6">
                  <p className="font-medium">{t.name}</p>
                  <p className="text-sm text-muted-foreground">{t.role}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="container py-16">
        <div className="mx-auto max-w-xl text-center">
          <p className="eyebrow">Simple pricing</p>
          <h2 className="mt-3 text-4xl">Start free. Upgrade when you love it.</h2>
        </div>
        <div className="mx-auto mt-10 grid max-w-3xl gap-4 sm:grid-cols-2">
          <Card>
            <CardContent className="p-8">
              <h3 className="text-xl">{PRICING.free.name}</h3>
              <p className="mt-2 font-display text-4xl">$0</p>
              <ul className="mt-6 space-y-2.5 text-sm">
                {PRICING.free.features.map((f) => (
                  <li key={f} className="flex items-center gap-2">
                    <Check className="size-4 text-accent" /> {f}
                  </li>
                ))}
              </ul>
              <Button variant="outline" className="mt-7 w-full" asChild>
                <Link href="/register">Get started</Link>
              </Button>
            </CardContent>
          </Card>
          <Card className="border-accent/40 shadow-lift ring-1 ring-accent/20">
            <CardContent className="p-8">
              <div className="flex items-center justify-between">
                <h3 className="text-xl">{PRICING.premium.name}</h3>
                <span className="rounded-full bg-accent/10 px-3 py-1 text-xs font-medium text-accent">
                  Most popular
                </span>
              </div>
              <p className="mt-2 font-display text-4xl">
                ${PRICING.premium.price}
                <span className="text-base font-normal text-muted-foreground">/mo</span>
              </p>
              <ul className="mt-6 space-y-2.5 text-sm">
                {PRICING.premium.features.map((f) => (
                  <li key={f} className="flex items-center gap-2">
                    <Check className="size-4 text-accent" /> {f}
                  </li>
                ))}
              </ul>
              <Button variant="accent" className="mt-7 w-full" asChild>
                <Link href="/register">Go Premium</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* CTA */}
      <section className="container py-20">
        <Card className="overflow-hidden border-none bg-primary text-primary-foreground">
          <CardContent className="relative p-12 text-center">
            <h2 className="text-balance font-display text-4xl text-primary-foreground">
              Get dressed in 30 seconds
            </h2>
            <p className="mx-auto mt-3 max-w-md text-primary-foreground/70">
              Your stylist is waiting. Upload a photo and see your first look today.
            </p>
            <Button size="lg" variant="accent" className="mt-7" asChild>
              <Link href="/register">Discover your style</Link>
            </Button>
          </CardContent>
        </Card>
      </section>
    </main>
  );
}
