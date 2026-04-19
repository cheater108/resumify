"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { buildResume, type ResumeBuilderResult } from "@/lib/ai/resumeBuilder";
import type { ResumeSummary } from "@/types";

type ResumeActionState = { result: ResumeBuilderResult | null; error: string | null };

export async function generateResume(
  _: ResumeActionState,
  formData: FormData
): Promise<ResumeActionState> {
  const jobDescription = formData.get("jobDescription") as string;
  const inputType = formData.get("inputType") as "pdf" | "text";
  const resumeText = formData.get("resumeText") as string;
  const resumeFile = formData.get("resumeFile") as File | null;

  if (!jobDescription?.trim()) {
    return { result: null, error: "Job description is required." };
  }

  if (inputType === "text") {
    if (!resumeText?.trim()) return { result: null, error: "Resume text is required." };
    const atsResultRaw = formData.get("atsResult") as string | null;
    const atsResult = atsResultRaw ? JSON.parse(atsResultRaw) : undefined;
    const result = await buildResume(jobDescription, { kind: "text", content: resumeText }, atsResult);
    return { result, error: result.error ?? null };
  }

  if (inputType === "pdf") {
    if (!resumeFile || resumeFile.size === 0) return { result: null, error: "Please upload a PDF file." };
    if (resumeFile.type !== "application/pdf") return { result: null, error: "Only PDF files are supported." };
    const buffer = await resumeFile.arrayBuffer();
    const base64 = Buffer.from(buffer).toString("base64");
    const result = await buildResume(jobDescription, { kind: "pdf", data: base64 });
    return { result, error: result.error ?? null };
  }

  // PDF passed as pre-stored base64 from ATS checker (file input not reusable cross-page)
  if (inputType === "pdfBase64") {
    const base64 = formData.get("resumePdfBase64") as string;
    if (!base64) return { result: null, error: "No PDF data found. Please upload your resume again." };
    const atsResultRaw = formData.get("atsResult") as string | null;
    const atsResult = atsResultRaw ? JSON.parse(atsResultRaw) : undefined;
    const result = await buildResume(jobDescription, { kind: "pdf", data: base64 }, atsResult);
    return { result, error: result.error ?? null };
  }

  return { result: null, error: "Invalid input type." };
}

export async function saveResume(
  resumeResult: ResumeBuilderResult,
  jobDescription: string,
  companyName: string,
  jobRole: string
): Promise<{ success: boolean; error?: string; id?: string }> {
  const session = await auth();
  if (!session?.user?.id) return { success: false, error: "You must be signed in to save a resume." };

  const saved = await prisma.resume.create({
    data: {
      userId: session.user.id,
      companyName: companyName.trim(),
      jobRole: jobRole.trim(),
      content: resumeResult.resumeContent,
      jobDescription: jobDescription || null,
      summary: resumeResult.summary || null,
      keyChanges: resumeResult.keyChanges,
    },
  });

  return { success: true, id: saved.id };
}

export async function getResumeContent(id: string): Promise<{ content: string } | null> {
  const session = await auth();
  if (!session?.user?.id) return null;

  const resume = await prisma.resume.findUnique({
    where: { id },
    select: { content: true, userId: true },
  });

  if (!resume || resume.userId !== session.user.id) return null;
  return { content: resume.content };
}

export async function getSavedResumes(): Promise<ResumeSummary[]> {
  const session = await auth();
  if (!session?.user?.id) return [];

  return prisma.resume.findMany({
    where: { userId: session.user.id },
    select: { id: true, companyName: true, jobRole: true },
    orderBy: { createdAt: "desc" },
  });
}
