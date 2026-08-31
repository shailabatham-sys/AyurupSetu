import { z } from "zod";

// Models occasionally return a number/array where a string is expected, so
// coerce loosely instead of failing the whole plan.
const looseString = z.preprocess(
  (value) =>
    Array.isArray(value)
      ? value.join(", ")
      : value === null || value === undefined
        ? ""
        : typeof value === "object"
          ? Object.values(value as Record<string, unknown>).join(" — ")
          : String(value),
  z.string(),
);

export const diagnosisSchema = z.object({
  dosha: looseString,
  condition: looseString,
  summary: looseString,
  severity: looseString,
  medicines: z.array(
    z.object({
      name: looseString,
      sanskrit_name: looseString.default(""),
      form: looseString.default(""),
      dosage: looseString.default(""),
      purpose: looseString.default(""),
    }),
  ),
  yoga: z.array(
    z.object({
      name: looseString,
      sanskrit_name: looseString.default(""),
      duration: looseString.default(""),
      benefit: looseString.default(""),
      steps: looseString.default(""),
    }),
  ),
  lifestyle: z.array(looseString),
});

export type Diagnosis = z.infer<typeof diagnosisSchema>;


export const assessmentInputSchema = z.object({
  patient_name: z.string().trim().min(1).max(100),
  age: z.number().int().min(1).max(120),
  gender: z.string().trim().min(1).max(30),
  height_cm: z.number().min(30).max(260),
  weight_kg: z.number().min(2).max(400),
  symptoms: z.array(z.string().trim().max(80)).max(30),
  notes: z.string().trim().max(1000).default(""),
});

export type AssessmentInput = z.infer<typeof assessmentInputSchema>;

export const SYMPTOM_OPTIONS = [
  "Acidity / heartburn",
  "Bloating & gas",
  "Constipation",
  "Loss of appetite",
  "Chronic fatigue",
  "Poor sleep / insomnia",
  "Anxiety & stress",
  "Frequent headaches",
  "Joint pain / stiffness",
  "Back pain",
  "Skin rashes / acne",
  "Hair fall",
  "Cough & cold",
  "Breathlessness",
  "Irregular periods",
  "Weight gain",
  "Weight loss",
  "High blood sugar",
  "High blood pressure",
  "Low immunity",
];

export const DIAGNOSIS_SYSTEM_PROMPT = `You are an experienced Ayurvedic vaidya (practitioner) assisting a student project.
Given a patient's vitals and symptoms, determine the likely dosha imbalance (Vata, Pitta, Kapha or a combination),
name the most probable condition in both modern and Ayurvedic terms, and build a plan.
Rules:
- Return 4 to 6 classical Ayurvedic medicines/herbs with realistic dosage guidance.
- Return 4 to 6 yoga asanas or pranayama practices with duration and step summary (max 2 sentences each).
- Return 4 to 6 short lifestyle/diet tips.
- severity must be one of: Mild, Moderate, Needs medical attention.
- Keep the summary under 90 words, warm and simple.
- Always remind implicitly that this is educational guidance, not a prescription.`;

export const CHAT_SYSTEM_PROMPT = `You are "Vaidya", a friendly Ayurvedic wellness assistant inside an Ayurveda health website.
Answer questions about doshas, herbs, diet, yoga, daily routine (dinacharya) and general wellbeing.
Be concise (under 120 words unless asked for detail), warm, and use simple language.
Use markdown-free plain text with short line breaks and dashes for lists.
Never give emergency or prescription-only medical advice: for serious symptoms, advise consulting a doctor through the Consult a Doctor page.`;

export function buildDiagnosisPrompt(input: AssessmentInput) {
  const bmi = input.weight_kg / Math.pow(input.height_cm / 100, 2);
  return `Patient: ${input.patient_name}
Age: ${input.age}
Gender: ${input.gender}
Height: ${input.height_cm} cm
Weight: ${input.weight_kg} kg
BMI: ${bmi.toFixed(1)}
Reported symptoms: ${input.symptoms.length ? input.symptoms.join(", ") : "none selected"}
Additional notes: ${input.notes || "none"}

Diagnose the dosha imbalance and build the Ayurvedic care plan.

Reply with ONLY a raw JSON object (no markdown fences, no commentary) in exactly this shape:
{
  "dosha": "string",
  "condition": "string",
  "summary": "string",
  "severity": "Mild | Moderate | Needs medical attention",
  "medicines": [{ "name": "", "sanskrit_name": "", "form": "", "dosage": "", "purpose": "" }],
  "yoga": [{ "name": "", "sanskrit_name": "", "duration": "", "benefit": "", "steps": "" }],
  "lifestyle": ["string"]
}`;
}

/** Extracts a JSON object from a model reply that may include fences or prose. */
export function extractJsonObject(text: string): unknown | null {
  const cleaned = text.replace(/```json/gi, "```").split("```").join("\n");
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start === -1 || end <= start) return null;
  try {
    return JSON.parse(cleaned.slice(start, end + 1));
  } catch {
    return null;
  }
}

