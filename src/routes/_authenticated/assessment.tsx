import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast } from "sonner";
import { Leaf, Loader2, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { SYMPTOM_OPTIONS, assessmentInputSchema } from "@/lib/ayurveda-schema";
import { createAssessment } from "@/lib/ayurveda.functions";
import { useLatestAssessment, type AssessmentRecord } from "@/lib/useLatestAssessment";

export const Route = createFileRoute("/_authenticated/assessment")({
  head: () => ({
    meta: [
      { title: "Health Assessment & Dosha Diagnosis — AyurSetu" },
      {
        name: "description",
        content:
          "Enter age, height, weight and symptoms to get an AI Ayurvedic dosha diagnosis with condition, severity and a personalised care plan.",
      },
      { property: "og:title", content: "Health Assessment & Dosha Diagnosis — AyurSetu" },
      {
        property: "og:description",
        content: "AI-assisted Ayurvedic diagnosis based on your vitals and symptoms.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AssessmentPage,
});

function AssessmentPage() {
  const queryClient = useQueryClient();
  const run = useServerFn(createAssessment);
  const { data: latest } = useLatestAssessment();

  const [patientName, setPatientName] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("Female");
  const [height, setHeight] = useState("");
  const [weight, setWeight] = useState("");
  const [notes, setNotes] = useState("");
  const [symptoms, setSymptoms] = useState<string[]>([]);
  const [result, setResult] = useState<AssessmentRecord | null>(null);

  const mutation = useMutation({
    mutationFn: async () => {
      const parsed = assessmentInputSchema.safeParse({
        patient_name: patientName,
        age: Number(age),
        gender,
        height_cm: Number(height),
        weight_kg: Number(weight),
        symptoms,
        notes,
      });
      if (!parsed.success) {
        throw new Error("Please fill name, age, gender, height and weight with valid values.");
      }
      return (await run({ data: parsed.data })) as unknown as AssessmentRecord;
    },
    onSuccess: (data) => {
      setResult(data);
      queryClient.invalidateQueries({ queryKey: ["latest-assessment"] });
      toast.success("Your Ayurvedic plan is ready");
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const shown = result ?? latest ?? null;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10">
      <div className="max-w-2xl">
        <span className="inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-1 text-xs font-medium uppercase tracking-[0.18em] text-secondary-foreground">
          <Sparkles className="size-3.5" /> Step 1
        </span>
        <h1 className="mt-4 font-display text-4xl font-semibold text-foreground">
          Patient details & symptoms
        </h1>
        <p className="mt-3 text-muted-foreground">
          Share your vitals and what you are feeling. Our AI vaidya identifies the dosha imbalance
          and the likely condition.
        </p>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.05fr_1fr]">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            mutation.mutate();
          }}
          className="space-y-6 rounded-3xl border border-border bg-card p-6 shadow-soft"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="name">Patient name</Label>
              <Input
                id="name"
                value={patientName}
                onChange={(event) => setPatientName(event.target.value)}
                maxLength={100}
                required
                placeholder="Ananya Verma"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="age">Age (years)</Label>
              <Input
                id="age"
                type="number"
                min={1}
                max={120}
                value={age}
                onChange={(event) => setAge(event.target.value)}
                required
                placeholder="28"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="gender">Gender</Label>
              <select
                id="gender"
                value={gender}
                onChange={(event) => setGender(event.target.value)}
                className="h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
              >
                <option>Female</option>
                <option>Male</option>
                <option>Other</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="height">Height (cm)</Label>
              <Input
                id="height"
                type="number"
                min={30}
                max={260}
                value={height}
                onChange={(event) => setHeight(event.target.value)}
                required
                placeholder="165"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="weight">Weight (kg)</Label>
              <Input
                id="weight"
                type="number"
                min={2}
                max={400}
                value={weight}
                onChange={(event) => setWeight(event.target.value)}
                required
                placeholder="62"
              />
            </div>
          </div>

          <div className="space-y-3">
            <Label>Symptoms you are experiencing</Label>
            <div className="grid gap-2 sm:grid-cols-2">
              {SYMPTOM_OPTIONS.map((symptom) => {
                const checked = symptoms.includes(symptom);
                return (
                  <label
                    key={symptom}
                    className="flex cursor-pointer items-center gap-2 rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground transition-colors hover:bg-secondary/60"
                  >
                    <Checkbox
                      checked={checked}
                      onCheckedChange={(value) =>
                        setSymptoms((current) =>
                          value ? [...current, symptom] : current.filter((s) => s !== symptom),
                        )
                      }
                    />
                    {symptom}
                  </label>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Anything else? (sleep, digestion, stress, history)</Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              maxLength={1000}
              rows={4}
              placeholder="I feel heavy after meals and wake up tired…"
            />
          </div>

          <Button type="submit" size="lg" className="w-full" disabled={mutation.isPending}>
            {mutation.isPending ? (
              <>
                <Loader2 className="size-4 animate-spin" /> Analysing your prakriti…
              </>
            ) : (
              <>
                <Leaf className="size-4" /> Diagnose with AI
              </>
            )}
          </Button>
        </form>

        <div className="space-y-4">
          {!shown && (
            <div className="rounded-3xl border border-dashed border-border bg-secondary/40 p-8 text-center">
              <Leaf className="mx-auto size-8 text-primary" />
              <p className="mt-3 font-medium text-foreground">No assessment yet</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Fill the form to see your dosha, condition and plan here.
              </p>
            </div>
          )}

          {shown && (
            <>
              <article className="rounded-3xl bg-hero-gradient p-6 text-primary-foreground shadow-lift">
                <p className="text-xs uppercase tracking-[0.2em] text-primary-foreground/70">
                  Dosha imbalance
                </p>
                <h2 className="mt-2 font-display text-3xl font-semibold text-primary-foreground">
                  {shown.dosha}
                </h2>
                <p className="mt-4 text-sm font-medium text-primary-foreground/90">
                  {shown.condition}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-primary-foreground/80">
                  {shown.summary}
                </p>
                <span className="mt-4 inline-block rounded-full bg-primary-foreground/15 px-3 py-1 text-xs font-medium text-primary-foreground">
                  Severity: {shown.severity}
                </span>
              </article>

              {shown.lifestyle?.length > 0 && (
                <article className="rounded-3xl border border-border bg-card p-6 shadow-soft">
                  <h3 className="font-display text-xl font-semibold text-foreground">
                    Daily routine tips
                  </h3>
                  <ul className="mt-3 space-y-2">
                    {shown.lifestyle.map((tip) => (
                      <li key={tip} className="flex gap-2 text-sm text-muted-foreground">
                        <Leaf className="mt-0.5 size-4 shrink-0 text-primary" />
                        {tip}
                      </li>
                    ))}
                  </ul>
                </article>
              )}

              <div className="flex flex-wrap gap-3">
                <Button asChild>
                  <Link to="/medicines">See medicines →</Link>
                </Button>
                <Button asChild variant="outline">
                  <Link to="/yoga">See yoga plan →</Link>
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
