import { useQuery } from "@tanstack/react-query";

import { supabase } from "@/integrations/supabase/client";
import type { Diagnosis } from "@/lib/ayurveda-schema";

export type AssessmentRecord = {
  id: string;
  patient_name: string | null;
  age: number | null;
  gender: string | null;
  height_cm: number | null;
  weight_kg: number | null;
  symptoms: string[];
  notes: string | null;
  dosha: string | null;
  condition: string | null;
  summary: string | null;
  severity: string | null;
  medicines: Diagnosis["medicines"];
  yoga: Diagnosis["yoga"];
  lifestyle: string[];
  created_at: string;
};

export function useLatestAssessment() {
  return useQuery({
    queryKey: ["latest-assessment"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("assessments")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      if (error) throw error;
      return (data as AssessmentRecord | null) ?? null;
    },
  });
}
