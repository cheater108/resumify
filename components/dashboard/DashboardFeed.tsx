import Link from "next/link";
import { FileText, Briefcase, ArrowRight, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getDashboardData } from "@/lib/actions/dashboard.actions";
import { STATUS_LABELS, STATUS_COLORS } from "@/types/types";
import { formatDate } from "@/lib/utils";

export default async function DashboardFeed() {
  const { resumes, applications } = await getDashboardData();
  const isEmpty = resumes.length === 0 && applications.length === 0;

  if (isEmpty) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed py-20 text-center gap-4">
        <div className="size-14 rounded-2xl bg-muted flex items-center justify-center">
          <FileText className="size-7 text-muted-foreground opacity-60" />
        </div>
        <div>
          <p className="font-semibold">No recent activity</p>
          <p className="text-sm text-muted-foreground mt-1">Build your first ATS-optimised resume to get started.</p>
        </div>
        <Button asChild className="gap-2">
          <Link href="/resume-builder">
            <Plus className="size-4" />
            Create your first resume
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="grid md:grid-cols-2 gap-6">
      {/* Recent Resumes */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-sm flex items-center gap-2">
            <FileText className="size-4 text-primary" />
            Recent Resumes
          </h2>
          <Button asChild variant="ghost" size="sm" className="gap-1 text-xs h-7">
            <Link href="/resume-builder">New <Plus className="size-3" /></Link>
          </Button>
        </div>

        {resumes.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed py-10 gap-2 text-muted-foreground">
            <p className="text-sm">No resumes saved yet</p>
            <Button asChild variant="outline" size="sm" className="gap-1.5 text-xs">
              <Link href="/resume-builder"><Plus className="size-3" />Build a resume</Link>
            </Button>
          </div>
        ) : (
          <div className="space-y-2">
            {resumes.map((r) => (
              <div key={r.id} className="flex items-center justify-between gap-3 rounded-xl border bg-card px-4 py-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium truncate">{r.jobRole}</p>
                  <p className="text-xs text-muted-foreground truncate">{r.companyName} · {formatDate(r.createdAt)}</p>
                </div>
                <FileText className="size-4 shrink-0 text-muted-foreground" />
              </div>
            ))}
            <Button asChild variant="ghost" size="sm" className="w-full gap-1.5 text-xs text-muted-foreground">
              <Link href="/resume-builder">Go to Resume Builder <ArrowRight className="size-3" /></Link>
            </Button>
          </div>
        )}
      </section>

      {/* Recent Applications */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-sm flex items-center gap-2">
            <Briefcase className="size-4 text-primary" />
            Recent Applications
          </h2>
          <Button asChild variant="ghost" size="sm" className="gap-1 text-xs h-7">
            <Link href="/application-tracker">New <Plus className="size-3" /></Link>
          </Button>
        </div>

        {applications.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed py-10 gap-2 text-muted-foreground">
            <p className="text-sm">No applications tracked yet</p>
            <Button asChild variant="outline" size="sm" className="gap-1.5 text-xs">
              <Link href="/application-tracker"><Plus className="size-3" />Track an application</Link>
            </Button>
          </div>
        ) : (
          <div className="space-y-2">
            {applications.map((a) => (
              <div key={a.id} className="flex items-center justify-between gap-3 rounded-xl border bg-card px-4 py-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium truncate">{a.jobRole}</p>
                  <p className="text-xs text-muted-foreground truncate">{a.companyName} · {formatDate(a.updatedAt)}</p>
                </div>
                <Badge variant="secondary" className={`text-xs shrink-0 ${STATUS_COLORS[a.status]}`}>
                  {STATUS_LABELS[a.status]}
                </Badge>
              </div>
            ))}
            <Button asChild variant="ghost" size="sm" className="w-full gap-1.5 text-xs text-muted-foreground">
              <Link href="/application-tracker">Go to Application Tracker <ArrowRight className="size-3" /></Link>
            </Button>
          </div>
        )}
      </section>
    </div>
  );
}
