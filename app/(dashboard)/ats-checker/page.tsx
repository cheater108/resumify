import AtsCheckerForm from "@/components/dashboard/ats/AtsCheckerForm";

export const metadata = { title: "ATS Checker – Resumify" };
export const maxDuration = 60;

export default function AtsCheckerPage() {
  return (
    <div className="max-w-6xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">ATS Checker</h1>
        <p className="mt-1 text-muted-foreground">
          Paste a job description and upload your resume to get an instant ATS score and actionable feedback.
        </p>
      </div>
      <AtsCheckerForm />
    </div>
  );
}
