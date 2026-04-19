"use client";

import { useState } from "react";
import { Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import ResumeViewerModal from "@/components/ResumeViewerModal";
import { formatDate } from "@/lib/utils";
import type { RecentResume } from "@/types";

export default function DashboardResumeCard({ resume }: { resume: RecentResume }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <div className="flex items-center justify-between gap-3 rounded-xl border bg-card px-4 py-3">
        <div className="min-w-0">
          <p className="text-sm font-medium truncate">{resume.jobRole}</p>
          <p className="text-xs text-muted-foreground truncate">{resume.companyName} · {formatDate(resume.createdAt)}</p>
        </div>
        <Button size="icon" variant="ghost" className="size-8 shrink-0" onClick={() => setOpen(true)}>
          <Eye className="size-3.5" />
        </Button>
      </div>

      <ResumeViewerModal
        resumeId={resume.id}
        open={open}
        onOpenChange={setOpen}
        title={resume.jobRole}
        description={`${resume.companyName} · ${formatDate(resume.createdAt)}`}
        fileName={`${resume.jobRole} - ${resume.companyName}`}
      />
    </>
  );
}
