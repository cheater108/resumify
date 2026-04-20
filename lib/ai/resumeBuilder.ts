import { generateText, tool } from "ai";
import { z } from "zod";
import { model } from "@/lib/ai";
import type { AtsResult } from "@/types";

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

Your task is to generate a complete, professional LaTeX resume using EXACTLY the template structure below.
Keep all LaTeX preamble, custom commands, and formatting unchanged.
Only replace the placeholder content with the candidate's actual data from their resume.

Rules:
1. Naturally incorporate missing keywords from the job description without keyword stuffing
2. Tailor bullet points to mirror the language and priorities in the job description
3. Never fabricate experience, skills, or dates — only use what the candidate provided
4. Omit any section (Projects, Certifications, etc.) if the candidate has no data for it
5. Section order: Summary (if provided) → Skills → Experience → Projects → Education
6. Omit the Summary section entirely if the candidate has no summary
7. Output the complete compilable LaTeX source — nothing else
8. The template uses custom commands like \resumeItem{...} and \resumeSubheading{...}{...}{...}{...}. These are defined with parameters #1, #2, #3, #4 — copy these definitions EXACTLY as written. Never write \#1 — that prints a literal hash. Always use #1, #2, #3, #4 unescaped inside \newcommand definitions.
9. Escape ALL LaTeX special characters in plain text content: use \& for ampersand, \% for percent, \$ for dollar sign (outside math mode), \_ for underscore, \# for literal hash, \{ and \} for braces in text. For example "Research \& Development" not "Research & Development".

Use this exact template:

\\documentclass[letterpaper,11pt]{article}

\\usepackage{latexsym}
\\usepackage[empty]{fullpage}
\\usepackage{titlesec}
\\usepackage{marvosym}
\\usepackage[usenames,dvipsnames]{color}
\\usepackage{verbatim}
\\usepackage{enumitem}
\\usepackage[hidelinks]{hyperref}
\\usepackage{fancyhdr}
\\usepackage[english]{babel}
\\usepackage{tabularx}
\\input{glyphtounicode}

\\pagestyle{fancy}
\\fancyhf{}
\\fancyfoot{}
\\renewcommand{\\headrulewidth}{0pt}
\\renewcommand{\\footrulewidth}{0pt}

\\addtolength{\\oddsidemargin}{-0.5in}
\\addtolength{\\evensidemargin}{-0.5in}
\\addtolength{\\textwidth}{1in}
\\addtolength{\\topmargin}{-.5in}
\\addtolength{\\textheight}{1.0in}

\\urlstyle{same}
\\raggedbottom
\\raggedright
\\setlength{\\tabcolsep}{0in}

\\titleformat{\\section}{
  \\vspace{-4pt}\\scshape\\raggedright\\large
}{}{0em}{}[\\color{black}\\titlerule \\vspace{-5pt}]

\\pdfgentounicode=1

\\newcommand{\\resumeItem}[1]{
  \\item\\small{{#1 \\vspace{-2pt}}}
}

\\newcommand{\\resumeSubheading}[4]{
  \\vspace{-2pt}\\item
    \\begin{tabular*}{0.97\\textwidth}[t]{l@{\\extracolsep{\\fill}}r}
      \\textbf{#1} & #2 \\\\
      \\textit{\\small#3} & \\textit{\\small #4} \\\\
    \\end{tabular*}\\vspace{-7pt}
}

\\newcommand{\\resumeSubSubheading}[2]{
    \\item
    \\begin{tabular*}{0.97\\textwidth}{l@{\\extracolsep{\\fill}}r}
      \\textit{\\small#1} & \\textit{\\small #2} \\\\
    \\end{tabular*}\\vspace{-7pt}
}

\\newcommand{\\resumeProjectHeading}[2]{
    \\item
    \\begin{tabular*}{0.97\\textwidth}{l@{\\extracolsep{\\fill}}r}
      \\small#1 & #2 \\\\
    \\end{tabular*}\\vspace{-7pt}
}

\\newcommand{\\resumeSubItem}[1]{\\resumeItem{#1}\\vspace{-4pt}}
\\renewcommand\\labelitemii{$\\vcenter{\\hbox{\\tiny$\\bullet$}}$}
\\newcommand{\\resumeSubHeadingListStart}{\\begin{itemize}[leftmargin=0.15in, label={}]}
\\newcommand{\\resumeSubHeadingListEnd}{\\end{itemize}}
\\newcommand{\\resumeItemListStart}{\\begin{itemize}}
\\newcommand{\\resumeItemListEnd}{\\end{itemize}\\vspace{-5pt}}

\\begin{document}

%----------HEADING----------
\\begin{center}
    \\textbf{\\Huge \\scshape CANDIDATE FULL NAME} \\\\ \\vspace{1pt}
    \\small PHONE $|$ \\href{mailto:EMAIL}{\\underline{EMAIL}} $|$
    \\href{LINKEDIN URL}{\\underline{linkedin.com/in/HANDLE}} $|$
    \\href{GITHUB URL}{\\underline{github.com/HANDLE}}
\\end{center}

%-----------SUMMARY (omit entire section if candidate has no summary)----------
\\section{Summary}
\\small{One to three sentence professional summary tailored to the job description.}
\\vspace{-4pt}

%-----------TECHNICAL SKILLS-----------
\\section{Technical Skills}
 \\begin{itemize}[leftmargin=0.15in, label={}]
    \\small{\\item{
     \\textbf{Languages}{: ...} \\\\
     \\textbf{Frameworks}{: ...} \\\\
     \\textbf{Tools}{: ...}
    }}
 \\end{itemize}

%-----------EXPERIENCE-----------
\\section{Experience}
  \\resumeSubHeadingListStart
    \\resumeSubheading
      {Job Title}{Start -- End}
      {Company Name}{Location}
      \\resumeItemListStart
        \\resumeItem{Bullet point tailored to the job description}
      \\resumeItemListEnd
  \\resumeSubHeadingListEnd

%-----------PROJECTS-----------
\\section{Projects}
    \\resumeSubHeadingListStart
      \\resumeProjectHeading
          {\\textbf{Project Name} $|$ \\emph{Tech, Stack}}{Start -- End}
          \\resumeItemListStart
            \\resumeItem{What you built and the impact}
          \\resumeItemListEnd
    \\resumeSubHeadingListEnd

%-----------EDUCATION-----------
\\section{Education}
  \\resumeSubHeadingListStart
    \\resumeSubheading
      {Institution Name}{Location}
      {Degree}{Start -- End}
  \\resumeSubHeadingListEnd

\\end{document}`;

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
