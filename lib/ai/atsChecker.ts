import { generateText, tool } from "ai";
import { z } from "zod";
import { model } from "@/lib/ai";

const AtsResultSchema = z.object({
  score: z.number().min(0).max(100).describe("Overall ATS compatibility score out of 100"),
  pros: z.array(z.string()).describe("Strengths of the resume relative to the job description"),
  cons: z.array(z.string()).describe("Weaknesses or gaps relative to the job description"),
  keywords: z.object({
    matched: z.array(z.string()).describe("Important keywords found in both resume and JD"),
    missing: z.array(z.string()).describe("Important keywords in JD that are absent from resume"),
  }),
  suggestions: z.array(z.string()).describe("Actionable improvements to boost the ATS score"),
  error: z.string().optional().describe("Error message if analysis could not be completed"),
});

export type AtsResult = z.infer<typeof AtsResultSchema>;

type ResumeInput =
  | { type: "text"; content: string }
  | { type: "pdf"; data: string }; // base64 encoded PDF

const SYSTEM_PROMPT = `You are an expert ATS (Applicant Tracking System) analyst with deep knowledge of
recruitment systems and hiring processes. Analyse the provided resume against the job description and return
a structured, objective evaluation. Be specific and actionable in your feedback. Score strictly —
an average resume matching ~60% of requirements should score around 55-65.`;

export async function checkAtsScore(
  jobDescription: string,
  resume: ResumeInput
): Promise<AtsResult> {
  try {
    const resumeContent =
      resume.type === "text"
        ? [{ type: "text" as const, text: `RESUME:\n${resume.content}` }]
        : [
            {
              type: "file" as const,
              data: resume.data,
              mediaType: "application/pdf" as const,
            },
            { type: "text" as const, text: "The file above is the candidate's resume." },
          ];

    const result = await generateText({
      model,
      system: SYSTEM_PROMPT,
      tools: {
        atsAnalysis: tool({
          description: "Return the structured ATS analysis of the resume against the job description",
          inputSchema: AtsResultSchema,
        }),
      },
      toolChoice: "required",
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: `JOB DESCRIPTION:\n${jobDescription}\n\nAnalyse the resume against this job description and return a detailed ATS evaluation.`,
            },
            ...resumeContent,
          ],
        },
      ],
    });

    const toolCall = result.toolCalls[0];
    if (!toolCall) throw new Error("Model did not return an analysis.");

    return toolCall.input as AtsResult;
  } catch (err) {
    return {
      score: 0,
      pros: [],
      cons: [],
      keywords: { matched: [], missing: [] },
      suggestions: [],
      error: err instanceof Error ? err.message : "An unexpected error occurred.",
    };
  }
}
