"use server";

import { checkAtsScore } from "@/lib/ai/atsChecker";
import type { AtsResult } from "@/types";

type AtsActionState = { result: AtsResult | null; error: string | null };

export async function analyseResume(
  _: AtsActionState,
  formData: FormData
): Promise<AtsActionState> {
  const jobDescription = formData.get("jobDescription") as string;
  const inputType = formData.get("inputType") as "pdf" | "text";
  const resumeText = formData.get("resumeText") as string;
  const resumeFile = formData.get("resumeFile") as File | null;

  if (!jobDescription?.trim()) {
    return { result: null, error: "Job description is required." };
  }

  if (inputType === "text") {
    if (!resumeText?.trim()) {
      return { result: null, error: "Resume text is required." };
    }
    const result = await checkAtsScore(jobDescription, { type: "text", content: resumeText });
    return { result, error: result.error ?? null };
  }

  if (inputType === "pdf") {
    if (!resumeFile || resumeFile.size === 0) {
      return { result: null, error: "Please upload a PDF file." };
    }
    if (resumeFile.type !== "application/pdf") {
      return { result: null, error: "Only PDF files are supported." };
    }

    const buffer = await resumeFile.arrayBuffer();
    const base64 = Buffer.from(buffer).toString("base64");
    const result = await checkAtsScore(jobDescription, { type: "pdf", data: base64 });
    return { result, error: result.error ?? null };
  }

  return { result: null, error: "Invalid input type." };
}
