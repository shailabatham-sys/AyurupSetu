import { createFileRoute, Link } from "@tanstack/react-router";
import { Activity, HeartPulse, Leaf, Sparkles, Stethoscope, Video } from "lucide-react";

import heroImage from "@/assets/hero-herbs.jpg";
import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "AyurSetu — AI Ayurvedic Health Guidance & Doctor Consults" },
      {
        name: "description",
        content:
          "AyurSetu blends classical Ayurveda with AI: symptom-based dosha analysis, herbal medicine plans, yoga routines and video consults with Ayurvedic doctors.",
      },
      { property: "og:title", content: "AyurSetu — AI Ayurvedic Health Guidance" },
      {
        property: "og:description",
        content:
          "Dosha analysis, herbal medicine suggestions, yoga plans and doctor video consults in one green, calm space.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

const FEATURES = [
  {
    icon: Activity,
    title: "Symptom assessment",
    text: "Share age, height, weight and symptoms — get a dosha reading in seconds.",
  },
  {
    icon: Leaf,
    title: "Herbal medicines",
    text: "Classical formulations with dosage guidance tailored to your imbalance.",
  },
  {
    icon: HeartPulse,
    title: "Yoga & exercise",
    text: "Asanas and pranayama sequenced for your condition and energy levels.",
  },
  {
    icon: Video,
    title: "Doctor video consult",
    text: "Book a certified Ayurvedic doctor and join a consultation room.",
  },
];

function Home() {
  return (
    <div className="min-h-screen bg-background">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-5">
        <Logo size={44} />
        <Button asChild>
          <Link to="/auth">Login</Link>
        </Button>
      </header>

      <section className="relative overflow-hidden">
        <div className="mx-auto grid w-full max-w-6xl items-center gap-10 px-4 pb-16 pt-8 lg:grid-cols-2 lg:pb-24">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-1 text-xs font-medium uppercase tracking-[0.18em] text-secondary-foreground">
              <Sparkles className="size-3.5" /> AI + 5000 years of Ayurveda
            </span>
            <h1 className="mt-5 font-display text-4xl font-semibold leading-tight text-foreground sm:text-5xl lg:text-6xl">
              Healing that begins with balance
            </h1>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-muted-foreground">
              AyurSetu reads your symptoms, identifies the dosha imbalance, and builds a complete
              plan — herbal medicines, yoga asanas and a doctor on video when you need one.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link to="/auth">Login to begin</Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link to="/auth" search={{ mode: "signup" }}>
                  Create an account
                </Link>
              </Button>
            </div>
            <dl className="mt-10 grid max-w-md grid-cols-3 gap-4">
              {[
                ["3", "Dosha types"],
                ["50+", "Herbs referenced"],
                ["6", "Doctors online"],
              ].map(([value, label]) => (
                <div key={label} className="rounded-2xl bg-secondary/70 p-4">
                  <dt className="font-display text-2xl font-semibold text-foreground">{value}</dt>
                  <dd className="text-xs uppercase tracking-wide text-muted-foreground">
                    {label}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative">
            <div className="overflow-hidden rounded-[2rem] shadow-lift">
              <img
                src={heroImage}
                alt="Brass mortar and pestle with tulsi leaves, turmeric root and herbal powders"
                width={1600}
                height={1104}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="absolute -bottom-6 left-6 hidden items-center gap-3 rounded-2xl border border-border bg-card px-4 py-3 shadow-soft sm:flex">
              <Stethoscope className="size-5 text-primary" />
              <p className="text-sm font-medium text-foreground">
                Personalised plan in under a minute
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-border bg-secondary/40 py-16">
        <div className="mx-auto w-full max-w-6xl px-4">
          <h2 className="font-display text-3xl font-semibold text-foreground">
            Your complete Ayurvedic journey
          </h2>
          <p className="mt-2 max-w-2xl text-muted-foreground">
            Four connected steps, from understanding your body to speaking with a vaidya.
          </p>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((feature) => (
              <article
                key={feature.title}
                className="rounded-3xl border border-border bg-card p-6 shadow-soft"
              >
                <span className="flex size-11 items-center justify-center rounded-2xl bg-leaf-gradient">
                  <feature.icon className="size-5 text-leaf-foreground" />
                </span>
                <h3 className="mt-4 text-lg font-semibold text-foreground">{feature.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {feature.text}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-hero-gradient py-16">
        <div className="mx-auto w-full max-w-3xl px-4 text-center">
          <Logo size={54} showText={false} tone="inverse" className="justify-center" />
          <h2 className="mt-5 font-display text-3xl font-semibold text-primary-foreground">
            Prakriti, Agni, Balance.
          </h2>
          <p className="mt-3 text-primary-foreground/80">
            Sign in to run your assessment and unlock your personalised herbal and yoga plan.
          </p>
          <Button asChild size="lg" variant="secondary" className="mt-7">
            <Link to="/auth">Login / Sign up</Link>
          </Button>
        </div>
      </section>

      <footer className="border-t border-border bg-background py-6">
        <p className="mx-auto max-w-6xl px-4 text-center text-xs text-muted-foreground">
          AyurSetu is an academic project. Guidance here is educational and does not replace a
          qualified physician.
        </p>
      </footer>
    </div>
  );
}
