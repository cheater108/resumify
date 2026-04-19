import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  ArrowRight,
  ScanSearch,
  FileText,
  BriefcaseBusiness,
  CheckCircle2,
  ChevronRight,
  Sparkles,
  TrendingUp,
  Users,
} from "lucide-react";

export default async function Home() {
  const session = await auth();
  if (session) redirect("/dashboard");
  return (
    <main className="flex flex-col">
      {/* Hero */}
      <section className="relative flex flex-col items-center text-center px-6 pt-24 pb-20 overflow-hidden">
        {/* background glow */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10"
          style={{
            background:
              "radial-gradient(ellipse 80% 50% at 50% -10%, oklch(0.7 0.15 264 / 0.15), transparent)",
          }}
        />

        <span className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium text-muted-foreground mb-6">
          <Sparkles className="size-3" />
          AI-Powered Resume Platform
        </span>

        <h1 className="max-w-3xl text-5xl sm:text-6xl font-bold tracking-tight leading-[1.1]">
          Land your dream job with a{" "}
          <span
            style={{
              background:
                "linear-gradient(135deg, oklch(0.55 0.22 264), oklch(0.65 0.2 300))",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            perfect resume
          </span>
        </h1>

        <p className="mt-5 max-w-xl text-lg text-muted-foreground leading-relaxed">
          Check your ATS score, build job-winning resumes, and track every
          application — all in one place.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Button asChild size="lg" className="gap-2">
            <Link href="/sign-up">
              Get started free <ArrowRight className="size-4" />
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="gap-2">
            <Link href="#how-it-works">
              See how it works <ChevronRight className="size-4" />
            </Link>
          </Button>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-6 text-sm text-muted-foreground">
          {["No credit card required", "Free ATS scan", "Cancel anytime"].map(
            (t) => (
              <span key={t} className="flex items-center gap-1.5">
                <CheckCircle2 className="size-4 text-primary" />
                {t}
              </span>
            )
          )}
        </div>
      </section>

      {/* Stats */}
      <section className="border-y bg-muted/40">
        <div className="mx-auto max-w-5xl px-6 py-10 grid grid-cols-2 sm:grid-cols-4 gap-8 text-center">
          {[
            { value: "50k+", label: "Resumes created" },
            { value: "95%", label: "ATS pass rate" },
            { value: "3x", label: "More interviews" },
            { value: "500+", label: "Companies hiring" },
          ].map((s) => (
            <div key={s.label}>
              <p className="text-3xl font-bold">{s.value}</p>
              <p className="mt-1 text-sm text-muted-foreground">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="px-6 py-24">
        <div className="mx-auto max-w-5xl">
          <div className="text-center mb-14">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
              Everything you need to get hired
            </h2>
            <p className="mt-3 text-muted-foreground max-w-lg mx-auto">
              Three powerful tools working together to maximize your chances of
              landing the role.
            </p>
          </div>

          <div className="grid sm:grid-cols-3 gap-6">
            {[
              {
                icon: <ScanSearch className="size-6" />,
                title: "ATS Score Checker",
                description:
                  "Instantly analyse how well your resume passes Applicant Tracking Systems. Get a detailed score and actionable fixes.",
                accent: "oklch(0.55 0.22 264)",
                highlights: [
                  "Keyword gap analysis",
                  "Format compatibility check",
                  "Industry benchmarking",
                ],
              },
              {
                icon: <FileText className="size-6" />,
                title: "Resume Builder",
                description:
                  "Create polished, ATS-optimised resumes with AI-assisted content tailored to your target role and company.",
                accent: "oklch(0.6 0.2 300)",
                highlights: [
                  "AI content suggestions",
                  "50+ professional templates",
                  "One-click export to PDF",
                ],
              },
              {
                icon: <BriefcaseBusiness className="size-6" />,
                title: "Job Tracker",
                description:
                  "Keep every application organised in one place. Track status, deadlines, contacts, and notes effortlessly.",
                accent: "oklch(0.55 0.18 180)",
                highlights: [
                  "Kanban & list views",
                  "Deadline reminders",
                  "Interview notes",
                ],
              },
            ].map((f) => (
              <div
                key={f.title}
                className="group relative rounded-2xl border bg-card p-6 hover:shadow-lg transition-shadow"
              >
                <div
                  className="mb-4 inline-flex size-11 items-center justify-center rounded-xl text-white"
                  style={{ background: f.accent }}
                >
                  {f.icon}
                </div>
                <h3 className="text-lg font-semibold">{f.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                  {f.description}
                </p>
                <ul className="mt-4 space-y-1.5">
                  {f.highlights.map((h) => (
                    <li
                      key={h}
                      className="flex items-center gap-2 text-sm text-muted-foreground"
                    >
                      <CheckCircle2 className="size-3.5 shrink-0 text-primary" />
                      {h}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t px-6 py-8 text-center text-sm text-muted-foreground">
        © {new Date().getFullYear()} Resumify. All rights reserved.
      </footer>
    </main>
  );
}
