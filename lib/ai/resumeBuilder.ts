import { generateText, tool } from "ai";
import { z } from "zod";
import { model } from "@/lib/ai";
import type { AtsResult } from "@/lib/ai/atsChecker";

// ─── Input Types ────────────────────────────────────────────────────────────

export type ExperienceEntry = {
  company: string;
  role: string;
  duration: string;
  bullets: string[];
};

export type EducationEntry = {
  institution: string;
  degree: string;
  duration: string;
  gpa?: string;
};

export type ProjectEntry = {
  name: string;
  description: string;
  technologies: string[];
  link?: string;
};

export type ResumeDetails = {
  fullName: string;
  email: string;
  phone?: string;
  location?: string;
  linkedin?: string;
  github?: string;
  summary?: string;
  experience: ExperienceEntry[];
  education: EducationEntry[];
  skills: string[];
  projects?: ProjectEntry[];
  certifications?: string[];
};

// ─── Output Schema ──────────────────────────────────────────────────────────

const ResumeBuilderResultSchema = z.object({
  resumeContent: z
    .string()
    .describe("Complete, compilable LaTeX source code for the optimized resume"),
  summary: z
    .string()
    .describe("Brief summary of how the resume was optimized for the job"),
  keyChanges: z
    .array(z.string())
    .describe("Specific changes made to improve ATS compatibility"),
  error: z.string().optional(),
});

export type ResumeBuilderResult = z.infer<typeof ResumeBuilderResultSchema>;

// ─── Helpers ─────────────────────────────────────────────────────────────────

function serializeResumeDetails(details: ResumeDetails): string {
  return `
CANDIDATE: ${details.fullName}
Email: ${details.email}${details.phone ? ` | Phone: ${details.phone}` : ""}${details.location ? ` | Location: ${details.location}` : ""}${details.linkedin ? ` | LinkedIn: ${details.linkedin}` : ""}${details.github ? ` | GitHub: ${details.github}` : ""}

${details.summary ? `SUMMARY:\n${details.summary}\n` : ""}

EXPERIENCE:
${details.experience
  .map(
    (e) => `  ${e.role} @ ${e.company} (${e.duration})
${e.bullets.map((b) => `    • ${b}`).join("\n")}`
  )
  .join("\n\n")}

EDUCATION:
${details.education
  .map(
    (e) =>
      `  ${e.degree} — ${e.institution} (${e.duration})${e.gpa ? ` | GPA: ${e.gpa}` : ""}`
  )
  .join("\n")}

SKILLS: ${details.skills.join(", ")}

${
  details.projects?.length
    ? `PROJECTS:\n${details.projects
        .map(
          (p) =>
            `  ${p.name}${p.link ? ` (${p.link})` : ""}\n  Tech: ${p.technologies.join(", ")}\n  ${p.description}`
        )
        .join("\n\n")}`
    : ""
}

${details.certifications?.length ? `CERTIFICATIONS:\n${details.certifications.map((c) => `  • ${c}`).join("\n")}` : ""}
`.trim();
}

function serializeAtsHints(ats: AtsResult): string {
  return `
ATS ANALYSIS (from previous scan — use to guide optimizations):
  Score: ${ats.score}/100
  Missing keywords to incorporate: ${ats.keywords.missing.join(", ")}
  Matched keywords to preserve: ${ats.keywords.matched.join(", ")}
  Weaknesses to address: ${ats.cons.join("; ")}
  Suggestions: ${ats.suggestions.join("; ")}
`.trim();
}

// ─── System Prompt ───────────────────────────────────────────────────────────

const SYSTEM_PROMPT = `You are an expert resume writer and LaTeX typesetter specialising in ATS-optimised resumes.

Your task is to generate a complete, professional LaTeX resume that:
1. Uses the moderncv or a clean custom LaTeX template (prefer a simple, ATS-friendly single-column or two-column layout)
2. Naturally incorporates missing keywords from the job description without keyword stuffing
3. Tailors bullet points to mirror language and priorities in the job description
4. Keeps all factual details from the candidate's resume — never fabricate experience or skills
5. Outputs valid, compilable LaTeX — include all necessary \\usepackage declarations and document structure
6. Avoids tables, columns, and graphics that ATS systems cannot parse

Use the moderncv package with the "classic" or "banking" style for clean ATS parsing.`;

// ─── Input Union ─────────────────────────────────────────────────────────────

export type ResumeInput =
  | { kind: "structured"; details: ResumeDetails }
  | { kind: "text"; content: string }
  | { kind: "pdf"; data: string }; // base64

// ─── Main Function ────────────────────────────────────────────────────────────

export async function buildResume(
  jobDescription: string,
  resumeInput: ResumeInput,
  atsResult?: AtsResult
): Promise<ResumeBuilderResult> {
  try {
    const textContent =
      resumeInput.kind === "structured"
        ? `CANDIDATE RESUME DETAILS:\n${serializeResumeDetails(resumeInput.details)}`
        : resumeInput.kind === "text"
        ? `CANDIDATE RESUME:\n${resumeInput.content}`
        : null;

    const baseText = `
JOB DESCRIPTION:
${jobDescription}

${textContent ?? ""}

${atsResult ? serializeAtsHints(atsResult) : ""}

Generate a fully optimized LaTeX resume for this candidate targeting this specific job.
`.trim();

    const userContent =
      resumeInput.kind === "pdf"
        ? [
            { type: "file" as const, data: resumeInput.data, mediaType: "application/pdf" as const },
            { type: "text" as const, text: `The file above is the candidate's resume.\n\n${baseText}` },
          ]
        : baseText;

    const userMessage = typeof userContent === "string"
      ? userContent
      : userContent;

    const result = await generateText({
      model,
      system: SYSTEM_PROMPT,
      tools: {
        buildResume: tool({
          description:
            "Return the optimized LaTeX resume and a summary of changes made",
          inputSchema: ResumeBuilderResultSchema,
        }),
      },
      toolChoice: "required",
      messages: [{ role: "user", content: userContent }],
    });

    const toolCall = result.toolCalls[0];
    if (!toolCall) throw new Error("Model did not return a resume.");

    return toolCall.input as ResumeBuilderResult;
  } catch (err) {
    return {
      resumeContent: "",
      summary: "",
      keyChanges: [],
      error: err instanceof Error ? err.message : "An unexpected error occurred.",
    };
  }
}
