"use client";

import { useState, useTransition } from "react";
import { Pencil, Trash2, Building2, FileText, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import ApplicationForm from "@/components/dashboard/application/ApplicationForm";
import ResumeViewerModal from "@/components/ResumeViewerModal";
import { deleteApplication } from "@/lib/actions/application.actions";
import type { ApplicationRow } from "@/types";
import { useToast } from "@/hooks/useToast";
import { STATUS_LABELS, STATUS_COLORS } from "@/types";
import { useRouter } from "next/navigation";

export default function ApplicationCard({ app }: { app: ApplicationRow }) {
  const router = useRouter();
  const toast = useToast();
  const [deletePending, startDelete] = useTransition();

  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [jdOpen, setJdOpen] = useState(false);
  const [resumeOpen, setResumeOpen] = useState(false);

  function handleDone() {
    setEditOpen(false);
    router.refresh();
  }

  function confirmDelete() {
    startDelete(async () => {
      const res = await deleteApplication(app.id);
      if (res.success) {
        toast.success("Application deleted.");
        router.refresh();
      } else {
        toast.error(res.error ?? "Failed to delete.");
      }
      setDeleteOpen(false);
    });
  }

  return (
    <>
      <div className="flex items-start justify-between gap-4 rounded-2xl border bg-card p-4">
        <div className="flex items-start gap-3 min-w-0">
          <div className="size-9 shrink-0 rounded-xl bg-muted flex items-center justify-center">
            <Building2 className="size-4 text-muted-foreground" />
          </div>
          <div className="min-w-0">
            <p className="font-medium text-sm leading-tight truncate">{app.companyName}</p>
            <p className="text-xs text-muted-foreground truncate mt-0.5">{app.jobRole}</p>
            <div className="mt-2">
              <Badge variant="secondary" className={`text-xs ${STATUS_COLORS[app.status]}`}>
                {STATUS_LABELS[app.status]}
              </Badge>
            </div>
          </div>
        </div>

        <div className="flex shrink-0 gap-1.5">
          {app.resumeId && (
            <Button size="icon" variant="ghost" className="size-8" onClick={() => setResumeOpen(true)}>
              <Eye className="size-3.5" />
            </Button>
          )}
          {app.jobDescription && (
            <Button size="icon" variant="ghost" className="size-8" onClick={() => setJdOpen(true)}>
              <FileText className="size-3.5" />
            </Button>
          )}
          <Button size="icon" variant="ghost" className="size-8" onClick={() => setEditOpen(true)}>
            <Pencil className="size-3.5" />
          </Button>
          <Button
            size="icon"
            variant="ghost"
            className="size-8 text-destructive hover:text-destructive"
            onClick={() => setDeleteOpen(true)}
          >
            <Trash2 className="size-3.5" />
          </Button>
        </div>
      </div>

      {/* Edit */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Edit Application</DialogTitle>
            <DialogDescription>Update the details or status of this application.</DialogDescription>
          </DialogHeader>
          <ApplicationForm application={app} onDone={handleDone} />
        </DialogContent>
      </Dialog>

      {/* Job description */}
      <Dialog open={jdOpen} onOpenChange={setJdOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{app.jobRole} — {app.companyName}</DialogTitle>
            <DialogDescription>Job description for this application.</DialogDescription>
          </DialogHeader>
          <div className="max-h-[60vh] overflow-y-auto rounded-xl border bg-muted/40 p-4 text-sm text-muted-foreground whitespace-pre-wrap leading-relaxed">
            {app.jobDescription}
          </div>
        </DialogContent>
      </Dialog>

      {/* Linked resume viewer */}
      {app.resumeId && (
        <ResumeViewerModal
          resumeId={app.resumeId}
          open={resumeOpen}
          onOpenChange={setResumeOpen}
          title={`${app.jobRole} — Resume`}
          description={app.companyName}
          fileName={`${app.jobRole} - ${app.companyName}`}
        />
      )}

      {/* Delete confirm */}
      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Application?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently remove <strong>{app.jobRole}</strong> at <strong>{app.companyName}</strong>. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deletePending}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              disabled={deletePending}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
