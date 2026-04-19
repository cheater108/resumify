"use client";

import { useState, useEffect } from "react";
import { Download, ExternalLink, Loader2, FileText, FileCode2, Copy, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import PdfPreview from "@/components/PdfPreview";
import { getResumeContent } from "@/lib/actions/resume.actions";

type Props = {
  resumeId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  fileName?: string;
};

export default function ResumeViewerModal({ resumeId, open, onOpenChange, title, description, fileName }: Props) {
  const [content, setContent] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [pdfBlobUrl, setPdfBlobUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  async function copyLatex() {
    if (!content) return;
    await navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  useEffect(() => {
    if (!open || content) return;
    setLoading(true);
    getResumeContent(resumeId).then((res) => {
      setContent(res?.content ?? null);
      setLoading(false);
    });
  }, [open, resumeId, content]);

  // Reset when resumeId changes
  useEffect(() => {
    setContent(null);
    setPdfBlobUrl(null);
  }, [resumeId]);

  const baseName = fileName ?? title;

  function downloadTex() {
    if (!content) return;
    const blob = new Blob([content], { type: "application/x-tex" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${baseName}.tex`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function openInOverleaf() {
    if (!content) return;
    const form = document.createElement("form");
    form.method = "POST";
    form.action = "https://www.overleaf.com/docs";
    form.target = "_blank";
    const input = document.createElement("input");
    input.type = "hidden";
    input.name = "snip";
    input.value = content;
    form.appendChild(input);
    document.body.appendChild(form);
    form.submit();
    document.body.removeChild(form);
  }

  function downloadPdf() {
    if (!pdfBlobUrl) return;
    const a = document.createElement("a");
    a.href = pdfBlobUrl;
    a.download = `${baseName}.pdf`;
    a.click();
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>

        {loading ? (
          <div className="flex items-center justify-center h-48 gap-3 text-muted-foreground">
            <Loader2 className="size-5 animate-spin" />
            <span className="text-sm">Loading resume…</span>
          </div>
        ) : content ? (
          <div className="flex flex-col gap-4 overflow-hidden">
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="outline" onClick={downloadTex} className="gap-2">
                <Download className="size-3.5" />
                Download .tex
              </Button>
              <Button size="sm" variant="outline" onClick={openInOverleaf} className="gap-2">
                <ExternalLink className="size-3.5" />
                Open in Overleaf
              </Button>
              {pdfBlobUrl && (
                <Button size="sm" variant="outline" onClick={downloadPdf} className="gap-2">
                  <Download className="size-3.5" />
                  Download PDF
                </Button>
              )}
            </div>

            <Tabs defaultValue="pdf" className="flex flex-col overflow-hidden">
              <TabsList className="self-start">
                <TabsTrigger value="pdf" className="gap-1.5">
                  <FileText className="size-3.5" />
                  PDF Preview
                </TabsTrigger>
                <TabsTrigger value="latex" className="gap-1.5">
                  <FileCode2 className="size-3.5" />
                  LaTeX Source
                </TabsTrigger>
              </TabsList>

              <TabsContent value="pdf" className="mt-3">
                <PdfPreview
                  latexSource={content}
                  className="h-[420px]"
                  onReady={(url) => setPdfBlobUrl(url)}
                />
              </TabsContent>

              <TabsContent value="latex" className="mt-3">
                <div className="flex items-center justify-between mb-1">
                  <Badge variant="secondary" className="text-xs">resume.tex</Badge>
                  <Button size="sm" variant="ghost" onClick={copyLatex} className="gap-1.5 h-7 text-xs">
                    {copied ? <><Check className="size-3.5" />Copied!</> : <><Copy className="size-3.5" />Copy</>}
                  </Button>
                </div>
                <pre className="h-[420px] overflow-y-auto rounded-xl border bg-muted/40 p-4 text-xs font-mono leading-relaxed whitespace-pre-wrap break-words">
                  {content}
                </pre>
              </TabsContent>
            </Tabs>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground text-center py-8">Failed to load resume content.</p>
        )}
      </DialogContent>
    </Dialog>
  );
}
