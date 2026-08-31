import { createFileRoute, Link } from "@tanstack/react-router";
import { Clock, Flower2, HeartPulse, Leaf } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useLatestAssessment } from "@/lib/useLatestAssessment";

export const Route = createFileRoute("/_authenticated/yoga")({
  head: () => ({
    meta: [
      { title: "Yoga Asanas & Exercise Plan — AyurSetu" },
      {
        name: "description",
        content:
          "A personalised yoga and pranayama routine with durations, steps and benefits, matched to your Ayurvedic dosha diagnosis.",
      },
      { property: "og:title", content: "Yoga Asanas & Exercise Plan — AyurSetu" },
      {
        property: "og:description",
        content: "Asanas and breathing practices sequenced for your condition.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: YogaPage,
});

function YogaPage() {
  const { data, isLoading } = useLatestAssessment();

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10">
      <span className="inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-1 text-xs font-medium uppercase tracking-[0.18em] text-secondary-foreground">
        <HeartPulse className="size-3.5" /> Step 3
      </span>
      <h1 className="mt-4 font-display text-4xl font-semibold text-foreground">
        Yoga & exercises for you
      </h1>
      <p className="mt-3 max-w-2xl text-muted-foreground">
        Practise on an empty stomach, preferably at sunrise. Move slowly and stop if you feel pain.
      </p>

      {isLoading && (
        <div className="mt-8 grid gap-5 md:grid-cols-2">
          {[0, 1, 2, 3].map((key) => (
            <Skeleton key={key} className="h-44 rounded-3xl" />
          ))}
        </div>
      )}

      {!isLoading && !data && (
        <div className="mt-10 rounded-3xl border border-dashed border-border bg-secondary/40 p-10 text-center">
          <Leaf className="mx-auto size-8 text-primary" />
          <p className="mt-3 font-medium text-foreground">No plan yet</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Complete the assessment to receive your asana routine.
          </p>
          <Button asChild className="mt-5">
            <Link to="/assessment">Go to assessment</Link>
          </Button>
        </div>
      )}

      {!isLoading && data && (
        <>
          <p className="mt-6 rounded-2xl bg-secondary/60 px-4 py-3 text-sm text-secondary-foreground">
            Routine for <strong>{data.patient_name}</strong> — balancing {data.dosha}
          </p>
          <ol className="mt-6 grid gap-5 md:grid-cols-2">
            {data.yoga?.map((pose, index) => (
              <li
                key={pose.name}
                className="rounded-3xl border border-border bg-card p-6 shadow-soft"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <span className="font-display text-sm text-primary">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <h2 className="text-lg font-semibold text-foreground">{pose.name}</h2>
                    <p className="text-sm italic text-muted-foreground">{pose.sanskrit_name}</p>
                  </div>
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-leaf-gradient">
                    <Flower2 className="size-5 text-leaf-foreground" />
                  </span>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{pose.steps}</p>
                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border pt-4 text-xs">
                  <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-3 py-1 font-medium text-secondary-foreground">
                    <Clock className="size-3.5" /> {pose.duration}
                  </span>
                  <span className="rounded-full bg-accent px-3 py-1 font-medium text-accent-foreground">
                    {pose.benefit}
                  </span>
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-8">
            <Button asChild>
              <Link to="/doctors">Next: consult a doctor →</Link>
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
