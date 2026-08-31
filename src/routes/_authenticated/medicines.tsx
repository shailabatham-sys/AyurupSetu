import { createFileRoute, Link } from "@tanstack/react-router";
import { FlaskConical, Leaf, Pill } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useLatestAssessment } from "@/lib/useLatestAssessment";

export const Route = createFileRoute("/_authenticated/medicines")({
  head: () => ({
    meta: [
      { title: "Ayurvedic Medicine Suggestions — AyurSetu" },
      {
        name: "description",
        content:
          "Personalised classical Ayurvedic medicines and herbs with dosage, form and purpose, matched to your dosha imbalance and symptoms.",
      },
      { property: "og:title", content: "Ayurvedic Medicine Suggestions — AyurSetu" },
      {
        property: "og:description",
        content: "Herbal formulations with dosage guidance for your diagnosed imbalance.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: MedicinesPage,
});

function MedicinesPage() {
  const { data, isLoading } = useLatestAssessment();

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10">
      <span className="inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-1 text-xs font-medium uppercase tracking-[0.18em] text-secondary-foreground">
        <Pill className="size-3.5" /> Step 2
      </span>
      <h1 className="mt-4 font-display text-4xl font-semibold text-foreground">
        Your Ayurvedic medicines
      </h1>
      <p className="mt-3 max-w-2xl text-muted-foreground">
        Classical formulations chosen for your imbalance. Always confirm dosage with a registered
        Ayurvedic physician before starting.
      </p>

      {isLoading && (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((key) => (
            <Skeleton key={key} className="h-52 rounded-3xl" />
          ))}
        </div>
      )}

      {!isLoading && !data && <EmptyState />}

      {!isLoading && data && (
        <>
          <p className="mt-6 rounded-2xl bg-secondary/60 px-4 py-3 text-sm text-secondary-foreground">
            Plan for <strong>{data.patient_name}</strong> — {data.dosha} · {data.condition}
          </p>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {data.medicines?.map((medicine) => (
              <article
                key={medicine.name}
                className="flex flex-col rounded-3xl border border-border bg-card p-6 shadow-soft"
              >
                <span className="flex size-11 items-center justify-center rounded-2xl bg-leaf-gradient">
                  <FlaskConical className="size-5 text-leaf-foreground" />
                </span>
                <h2 className="mt-4 text-lg font-semibold text-foreground">{medicine.name}</h2>
                <p className="text-sm italic text-muted-foreground">{medicine.sanskrit_name}</p>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  {medicine.purpose}
                </p>
                <dl className="mt-4 space-y-1 border-t border-border pt-4 text-sm">
                  <div className="flex justify-between gap-3">
                    <dt className="text-muted-foreground">Form</dt>
                    <dd className="text-right font-medium text-foreground">{medicine.form}</dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-muted-foreground">Dosage</dt>
                    <dd className="text-right font-medium text-foreground">{medicine.dosage}</dd>
                  </div>
                </dl>
              </article>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild>
              <Link to="/yoga">Next: yoga & exercises →</Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/doctors">Consult a doctor</Link>
            </Button>
          </div>
        </>
      )}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="mt-10 rounded-3xl border border-dashed border-border bg-secondary/40 p-10 text-center">
      <Leaf className="mx-auto size-8 text-primary" />
      <p className="mt-3 font-medium text-foreground">Run your assessment first</p>
      <p className="mt-1 text-sm text-muted-foreground">
        Medicines are generated from your dosha diagnosis.
      </p>
      <Button asChild className="mt-5">
        <Link to="/assessment">Go to assessment</Link>
      </Button>
    </div>
  );
}
