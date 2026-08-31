import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { BadgeCheck, IdCard, Save, UserRound } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { supabase } from "@/integrations/supabase/client";
import { useLatestAssessment } from "@/lib/useLatestAssessment";

export const Route = createFileRoute("/_authenticated/profile")({
  head: () => ({
    meta: [
      { title: "Patient Profile & ID — AyurSetu" },
      {
        name: "description",
        content:
          "View your AyurSetu patient ID, personal details, vitals and diagnosis history in one place.",
      },
      { property: "og:title", content: "Patient Profile & ID — AyurSetu" },
      {
        property: "og:description",
        content: "Your allotted AyurSetu patient number with full profile details.",
      },
      { property: "og:type", content: "profile" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ProfilePage,
});

type ProfileRow = {
  id: string;
  patient_id: string;
  full_name: string | null;
  email: string | null;
  phone: string | null;
  gender: string | null;
  date_of_birth: string | null;
  city: string | null;
  blood_group: string | null;
  created_at: string;
};

const FIELDS = [
  { key: "full_name", label: "Full name", type: "text", placeholder: "Ananya Sharma" },
  { key: "phone", label: "Phone", type: "tel", placeholder: "+91 98765 43210" },
  { key: "gender", label: "Gender", type: "text", placeholder: "Female" },
  { key: "date_of_birth", label: "Date of birth", type: "date", placeholder: "" },
  { key: "city", label: "City", type: "text", placeholder: "Pune" },
  { key: "blood_group", label: "Blood group", type: "text", placeholder: "O+" },
] as const;

function ProfilePage() {
  const queryClient = useQueryClient();
  const { data: assessment } = useLatestAssessment();
  const [form, setForm] = useState<Record<string, string>>({});

  const { data: profile, isLoading } = useQuery({
    queryKey: ["profile"],
    queryFn: async () => {
      const { data, error } = await supabase.from("profiles").select("*").maybeSingle();
      if (error) throw error;
      return (data as ProfileRow | null) ?? null;
    },
  });

  useEffect(() => {
    if (!profile) return;
    setForm({
      full_name: profile.full_name ?? "",
      phone: profile.phone ?? "",
      gender: profile.gender ?? "",
      date_of_birth: profile.date_of_birth ?? "",
      city: profile.city ?? "",
      blood_group: profile.blood_group ?? "",
    });
  }, [profile]);

  const save = useMutation({
    mutationFn: async () => {
      if (!profile) throw new Error("Profile not loaded yet");
      const { error } = await supabase
        .from("profiles")
        .update({
          full_name: form.full_name || null,
          phone: form.phone || null,
          gender: form.gender || null,
          date_of_birth: form.date_of_birth || null,
          city: form.city || null,
          blood_group: form.blood_group || null,
        })
        .eq("id", profile.id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Profile updated");
      queryClient.invalidateQueries({ queryKey: ["profile"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-10">
      <span className="inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-1 text-xs font-medium uppercase tracking-[0.18em] text-secondary-foreground">
        <UserRound className="size-3.5" /> Patient record
      </span>
      <h1 className="mt-4 font-display text-4xl font-semibold text-foreground">Your profile</h1>
      <p className="mt-3 max-w-2xl text-muted-foreground">
        Every AyurSetu patient is allotted a permanent registration number. Keep your details
        updated so your plans stay accurate.
      </p>

      {isLoading && <Skeleton className="mt-8 h-40 rounded-3xl" />}

      {!isLoading && profile && (
        <>
          <section className="mt-8 flex flex-wrap items-center justify-between gap-6 rounded-3xl bg-leaf-gradient p-6 text-leaf-foreground shadow-soft">
            <div>
              <p className="flex items-center gap-2 text-xs uppercase tracking-[0.22em] opacity-80">
                <IdCard className="size-4" /> Patient ID
              </p>
              <p className="mt-2 font-display text-4xl font-semibold tabular-nums">
                {profile.patient_id}
              </p>
              <p className="mt-2 text-sm opacity-90">
                Registered on{" "}
                {new Date(profile.created_at).toLocaleDateString(undefined, {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })}
              </p>
            </div>
            <div className="text-right text-sm">
              <p className="flex items-center justify-end gap-2 font-medium">
                <BadgeCheck className="size-4" /> Verified account
              </p>
              <p className="mt-1 opacity-90">{profile.email}</p>
            </div>
          </section>

          <form
            className="mt-8 rounded-3xl border border-border bg-card p-6 shadow-soft"
            onSubmit={(event) => {
              event.preventDefault();
              save.mutate();
            }}
          >
            <h2 className="text-lg font-semibold text-foreground">Personal details</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {FIELDS.map((field) => (
                <div key={field.key} className="space-y-2">
                  <Label htmlFor={field.key}>{field.label}</Label>
                  <Input
                    id={field.key}
                    type={field.type}
                    placeholder={field.placeholder}
                    value={form[field.key] ?? ""}
                    onChange={(event) =>
                      setForm((prev) => ({ ...prev, [field.key]: event.target.value }))
                    }
                  />
                </div>
              ))}
            </div>
            <Button type="submit" className="mt-6" disabled={save.isPending}>
              <Save className="size-4" />
              {save.isPending ? "Saving…" : "Save details"}
            </Button>
          </form>

          <section className="mt-6 rounded-3xl border border-border bg-card p-6 shadow-soft">
            <h2 className="text-lg font-semibold text-foreground">Latest assessment</h2>
            {assessment ? (
              <dl className="mt-4 grid gap-3 sm:grid-cols-2">
                {[
                  ["Patient name", assessment.patient_name],
                  ["Age", assessment.age ? `${assessment.age} yrs` : null],
                  ["Height", assessment.height_cm ? `${assessment.height_cm} cm` : null],
                  ["Weight", assessment.weight_kg ? `${assessment.weight_kg} kg` : null],
                  ["Dosha", assessment.dosha],
                  ["Condition", assessment.condition],
                  ["Severity", assessment.severity],
                  ["Symptoms", assessment.symptoms?.join(", ")],
                ].map(([label, value]) => (
                  <div key={label as string} className="flex justify-between gap-3 text-sm">
                    <dt className="text-muted-foreground">{label}</dt>
                    <dd className="text-right font-medium text-foreground">{value || "—"}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p className="mt-3 text-sm text-muted-foreground">
                No assessment yet — run one to fill in your health record.
              </p>
            )}
          </section>
        </>
      )}
    </div>
  );
}
