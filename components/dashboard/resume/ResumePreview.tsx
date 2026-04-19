"use client";

import { useState } from "react";
import { Download, ExternalLink, CheckCircle2, Wand2, Cloud, Loader2, FileCode2, FileText, Copy, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { saveResume } from "@/lib/actions/resume.actions";
import { useAtsStore } from "@/store/useAtsStore";
import { useToast } from "@/hooks/useToast";
import type { ResumeBuilderResult } from "@/lib/ai/resumeBuilder";
import PdfPreview from "@/components/PdfPreview";

export default function ResumePreview({ result }: { result: ResumeBuilderResult }) {
  const { jobDescription } = useAtsStore();
  const toast = useToast();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [companyName, setCompanyName] = useState("");
  const [jobRole, setJobRole] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const [pdfBlobUrl, setPdfBlobUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  async function copyLatex() {
    await navigator.clipboard.writeText(result.resumeContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function downloadPdf() {
    if (!pdfBlobUrl) return;
    const a = document.createElement("a");
    a.href = pdfBlobUrl;
    a.download = `${jobRole.trim() || "resume"}.pdf`;
    a.click();
  }

  function downloadTex() {
    const blob = new Blob([result.resumeContent], { type: "application/x-tex" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${jobRole.trim() || "resume"}.tex`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function openInOverleaf() {
    const form = document.createElement("form");
    form.method = "POST";
    form.action = "https://www.overleaf.com/docs";
    form.target = "_blank";
    const input = document.createElement("input");
    input.type = "hidden";
    input.name = "snip";
    input.value = result.resumeContent;
    form.appendChild(input);
    document.body.appendChild(form);
    form.submit();
    document.body.removeChild(form);
  }

  async function handleSave() {
    if (!companyName.trim()) { toast.error("Company name is required."); return; }
    if (!jobRole.trim()) { toast.error("Job role is required."); return; }

    setSaving(true);
    const res = await saveResume(result, jobDescription, companyName, jobRole);
    setSaving(false);

    if (res.success) {
      setSaved(true);
      setDialogOpen(false);
      toast.success(`Resume saved — ${jobRole} @ ${companyName}`);
    } else {
      toast.error(res.error ?? "Failed to save resume.");
    }
  }

  return (
    <div className="space-y-4">
      {/* Optimisation Summary */}
      <div className="rounded-2xl border bg-card p-5 space-y-3">
        <div className="flex items-center gap-2">
          <Wand2 className="size-4 text-primary" />
          <h3 className="font-semibold text-sm">Optimisation Summary</h3>
        </div>
        <p className="text-sm text-muted-foreground">{result.summary}</p>
        {result.keyChanges.length > 0 && (
          <ul className="space-y-1.5 pt-1">
            {result.keyChanges.map((change, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                <CheckCircle2 className="size-3.5 mt-0.5 shrink-0 text-primary" />
                {change}
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Actions */}
      <div className="flex flex-wrap gap-2">
        <Button
          onClick={() => { setSaved(false); setDialogOpen(true); }}
          disabled={saved}
          variant={saved ? "secondary" : "default"}
          className="gap-2"
        >
          {saved
            ? <><CheckCircle2 className="size-4" />Saved to Cloud</>
            : <><Cloud className="size-4" />Save to Cloud</>}
        </Button>
        <Button variant="outline" onClick={downloadTex} className="gap-2">
          <Download className="size-4" />
          Download .tex
        </Button>
        {pdfBlobUrl && (
          <Button variant="outline" onClick={downloadPdf} className="gap-2">
            <Download className="size-4" />
            Download PDF
          </Button>
        )}
        <Button variant="outline" onClick={openInOverleaf} className="gap-2">
          <ExternalLink className="size-4" />
          Open in Overleaf
        </Button>
      </div>

      {/* Preview Tabs */}
      <Tabs defaultValue="pdf">
        <div className="flex items-center justify-between mb-2">
          <TabsList>
            <TabsTrigger value="pdf" className="gap-1.5">
              <FileText className="size-3.5" />
              PDF Preview
            </TabsTrigger>
            <TabsTrigger value="latex" className="gap-1.5">
              <FileCode2 className="size-3.5" />
              LaTeX Source
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="pdf">
          <PdfPreview
            latexSource={result.resumeContent}
            className="h-120"
            onReady={(url) => setPdfBlobUrl(url)}
          />
        </TabsContent>

        <TabsContent value="latex">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Badge variant="secondary" className="text-xs">resume.tex</Badge>
              <Button size="sm" variant="ghost" onClick={copyLatex} className="gap-1.5 h-7 text-xs">
                {copied ? <><Check className="size-3.5" />Copied!</> : <><Copy className="size-3.5" />Copy</>}
              </Button>
            </div>
            <pre className="h-120 overflow-y-auto rounded-xl border bg-muted/40 p-4 text-xs font-mono leading-relaxed whitespace-pre-wrap break-words">
              {result.resumeContent}
            </pre>
          </div>
        </TabsContent>
      </Tabs>

      {/* Save Modal */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Save Resume to Cloud</DialogTitle>
            <DialogDescription>
              Enter the company and role this resume is tailored for.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="companyName">Company Name</Label>
              <Input
                id="companyName"
                placeholder="e.g. Stripe"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                disabled={saving}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="jobRole">Job Role</Label>
              <Input
                id="jobRole"
                placeholder="e.g. Senior Software Engineer"
                value={jobRole}
                onChange={(e) => setJobRole(e.target.value)}
                disabled={saving}
                onKeyDown={(e) => e.key === "Enter" && handleSave()}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)} disabled={saving}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={saving} className="gap-2">
              {saving
                ? <><Loader2 className="size-4 animate-spin" />Saving…</>
                : <><Cloud className="size-4" />Save Resume</>}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
