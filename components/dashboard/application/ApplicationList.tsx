"use client";

import { useState } from "react";
import { Plus, Briefcase } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import ApplicationForm from "@/components/dashboard/application/ApplicationForm";
import ApplicationCard from "@/components/dashboard/application/ApplicationCard";
import { type ApplicationRow } from "@/lib/actions/application.actions";
import { useRouter } from "next/navigation";

export default function ApplicationList({ applications }: { applications: ApplicationRow[] }) {
  const router = useRouter();
  const [createOpen, setCreateOpen] = useState(false);

  function handleDone() {
    setCreateOpen(false);
    router.refresh();
  }

  return (
    <>
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {applications.length} application{applications.length !== 1 ? "s" : ""}
        </p>
        <Button onClick={() => setCreateOpen(true)} className="gap-2">
          <Plus className="size-4" />
          Add Application
        </Button>
      </div>

      {applications.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed py-16 text-center text-muted-foreground">
          <Briefcase className="size-10 mb-3 opacity-40" />
          <p className="text-sm font-medium">No applications yet</p>
          <p className="text-xs mt-1">Click &quot;Add Application&quot; to start tracking.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {applications.map((app) => (
            <ApplicationCard key={app.id} app={app} />
          ))}
        </div>
      )}

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Add Application</DialogTitle>
            <DialogDescription>Track a new job application.</DialogDescription>
          </DialogHeader>
          <ApplicationForm onDone={handleDone} />
        </DialogContent>
      </Dialog>
    </>
  );
}
