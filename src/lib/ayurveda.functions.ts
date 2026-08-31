import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import {
  assessmentInputSchema,
  buildDiagnosisPrompt,
  diagnosisSchema,
  extractJsonObject,
  CHAT_SYSTEM_PROMPT,
  DIAGNOSIS_SYSTEM_PROMPT,
  type AssessmentInput,
} from "./ayurveda-schema";

export const createAssessment = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown): AssessmentInput => assessmentInputSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { generateText } = await import("ai");
    const { createLovableAiGatewayProvider, requireLovableApiKey, AYURVEDA_MODEL } = await import(
      "./ai-gateway.server"
    );

    const gateway = createLovableAiGatewayProvider(requireLovableApiKey());

    const { text } = await generateText({
      model: gateway(AYURVEDA_MODEL),
      system: DIAGNOSIS_SYSTEM_PROMPT,
      prompt: buildDiagnosisPrompt(data),
    });

    const raw = extractJsonObject(text);
    if (!raw) {
      console.error("Diagnosis reply was not JSON:", text.slice(0, 500));
      throw new Error("The AI could not build a plan. Please try again.");
    }

    const parsed = diagnosisSchema.safeParse(raw);
    if (!parsed.success) {
      console.error("Diagnosis JSON failed validation:", parsed.error.message);
      throw new Error("The AI could not build a plan. Please try again.");
    }
    const diagnosis: z.infer<typeof diagnosisSchema> = parsed.data;


    const { data: row, error } = await context.supabase
      .from("assessments")
      .insert({
        user_id: context.userId,
        patient_name: data.patient_name,
        age: data.age,
        gender: data.gender,
        height_cm: data.height_cm,
        weight_kg: data.weight_kg,
        symptoms: data.symptoms,
        notes: data.notes,
        dosha: diagnosis.dosha,
        condition: diagnosis.condition,
        summary: diagnosis.summary,
        severity: diagnosis.severity,
        medicines: diagnosis.medicines,
        yoga: diagnosis.yoga,
        lifestyle: diagnosis.lifestyle,
      })
      .select()
      .single();

    if (error) throw new Error(error.message);
    return row;
  });

export const sendChatMessage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) =>
    z.object({ message: z.string().trim().min(1).max(1000) }).parse(input),
  )
  .handler(async ({ data, context }) => {
    const { generateText } = await import("ai");
    const { createLovableAiGatewayProvider, requireLovableApiKey, AYURVEDA_MODEL } = await import(
      "./ai-gateway.server"
    );

    const { data: history } = await context.supabase
      .from("chat_messages")
      .select("role, content")
      .order("created_at", { ascending: true })
      .limit(40);

    const { error: userInsertError } = await context.supabase
      .from("chat_messages")
      .insert({ user_id: context.userId, role: "user", content: data.message });
    if (userInsertError) throw new Error(userInsertError.message);

    const gateway = createLovableAiGatewayProvider(requireLovableApiKey());
    const { text } = await generateText({
      model: gateway(AYURVEDA_MODEL),
      system: CHAT_SYSTEM_PROMPT,
      messages: [
        ...(history ?? []).map((m) => ({
          role: m.role === "assistant" ? ("assistant" as const) : ("user" as const),
          content: m.content,
        })),
        { role: "user" as const, content: data.message },
      ],
    });

    const reply = text.trim() || "Sorry, I could not answer that. Please try rephrasing.";
    const { error: assistantInsertError } = await context.supabase
      .from("chat_messages")
      .insert({ user_id: context.userId, role: "assistant", content: reply });
    if (assistantInsertError) throw new Error(assistantInsertError.message);

    return { reply };
  });

export const clearChat = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { error } = await context.supabase
      .from("chat_messages")
      .delete()
      .eq("user_id", context.userId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });
