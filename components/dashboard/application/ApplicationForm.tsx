"use client";

import { useState, useTransition } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { createApplication, updateApplication, type ApplicationRow } from "@/lib/actions/application.actions";
import { useToast } from "@/hooks/useToast";
import { APPLICATION_STATUSES, STATUS_LABELS, type ApplicationStatus } from "@/types/types";

type Props = {
  application?: ApplicationRow;
  onDone: () => void;
};

export default function ApplicationForm({ application, onDone }: Props) {
  const toast = useToast();
  const [pending, startTransition] = useTransition();

  const [companyName, setCompanyName] = useState(application?.companyName ?? "");
  const [jobRole, setJobRole] = useState(application?.jobRole ?? "");
  const [jobDescription, setJobDescription] = useState(application?.jobDescription ?? "");
  const [status, setStatus] = useState<ApplicationStatus>(application?.status ?? "TO_APPLY");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!companyName.trim()) { toast.error("Company name is required."); return; }
    if (!jobRole.trim()) { toast.error("Job role is required."); return; }

    startTransition(async () => {
      const res = application
        ? await updateApplication(application.id, { companyName, jobRole, jobDescription, status })
        : await createApplication({ companyName, jobRole, jobDescription, status });

      if (res.success) {
        toast.success(application ? "Application updated." : "Application added.");
        onDone();
      } else {
        toast.error(res.error ?? "Something went wrong.");
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="companyName">Company Name</Label>
          <Input
            id="companyName"
            placeholder="e.g. Stripe"
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            disabled={pending}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="jobRole">Job Role</Label>
          <Input
            id="jobRole"
            placeholder="e.g. Senior Software Engineer"
            value={jobRole}
            onChange={(e) => setJobRole(e.target.value)}
            disabled={pending}
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="status">Status</Label>
        <Select value={status} onValueChange={(v) => setStatus(v as ApplicationStatus)} disabled={pending}>
          <SelectTrigger id="status">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {APPLICATION_STATUSES.map((s) => (
              <SelectItem key={s} value={s}>{STATUS_LABELS[s]}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="jobDescription">Job Description <span className="text-muted-foreground">(optional)</span></Label>
        <Textarea
          id="jobDescription"
          placeholder="Paste the job description here…"
          className="h-32 resize-none overflow-y-auto"
          value={jobDescription}
          onChange={(e) => setJobDescription(e.target.value)}
          disabled={pending}
        />
      </div>

      <div className="flex justify-end gap-2 pt-1">
        <Button type="button" variant="outline" onClick={onDone} disabled={pending}>
          Cancel
        </Button>
        <Button type="submit" disabled={pending} className="gap-2">
          {pending && <Loader2 className="size-4 animate-spin" />}
          {application ? "Save Changes" : "Add Application"}
        </Button>
      </div>
    </form>
  );
}
