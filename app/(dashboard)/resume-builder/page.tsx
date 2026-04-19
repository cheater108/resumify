import ResumeBuilderForm from "@/components/dashboard/resume/ResumeBuilderForm";

export const metadata = { title: "Resume Builder – Resumify" };
export const maxDuration = 60;

export default function ResumeBuilderPage() {
  return (
    <div className="max-w-6xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Resume Builder</h1>
        <p className="mt-1 text-muted-foreground">
          Paste a job description and your current resume — AI will generate an ATS-optimised LaTeX resume tailored to the role.
        </p>
      </div>
      <ResumeBuilderForm />
    </div>
  );
}
