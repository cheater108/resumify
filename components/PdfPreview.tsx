"use client";

import { useState, useEffect, useRef } from "react";
import { Loader2, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";

type PdfState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "ready"; url: string }
  | { status: "error"; message: string };

type Props = {
  latexSource: string;
  className?: string;
  onReady?: (blobUrl: string) => void;
};

export default function PdfPreview({ latexSource, className, onReady }: Props) {
  const [pdf, setPdf] = useState<PdfState>({ status: "idle" });
  const blobUrlRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      if (blobUrlRef.current) URL.revokeObjectURL(blobUrlRef.current);
    };
  }, []);

  // Reset when source changes
  useEffect(() => {
    if (blobUrlRef.current) {
      URL.revokeObjectURL(blobUrlRef.current);
      blobUrlRef.current = null;
    }
    setPdf({ status: "idle" });
  }, [latexSource]);

  async function compile() {
    if (pdf.status === "loading") return;
    setPdf({ status: "loading" });

    try {
      const res = await fetch("/api/compile-latex", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ source: latexSource }),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        setPdf({
          status: "error",
          message: (body as { error?: string }).error ?? "Compilation failed.",
        });
        return;
      }

      const blob = await res.blob();
      if (blobUrlRef.current) URL.revokeObjectURL(blobUrlRef.current);
      const url = URL.createObjectURL(blob);
      blobUrlRef.current = url;
      setPdf({ status: "ready", url });
      onReady?.(url);
    } catch {
      setPdf({ status: "error", message: "Network error. Please try again." });
    }
  }

  const height = className ?? "h-[480px]";

  if (pdf.status === "idle") {
    return (
      <div className={`flex flex-col items-center justify-center ${height} rounded-xl border-2 border-dashed gap-3 text-muted-foreground`}>
        <FileText className="size-10 opacity-40" />
        <p className="text-sm">Compile your LaTeX to preview the PDF</p>
        <Button onClick={compile} className="gap-2">
          <FileText className="size-4" />
          Compile PDF
        </Button>
      </div>
    );
  }

  if (pdf.status === "loading") {
    return (
      <div className={`flex flex-col items-center justify-center ${height} rounded-xl border gap-3 bg-muted/30 text-muted-foreground`}>
        <Loader2 className="size-8 animate-spin text-primary" />
        <p className="text-sm">Compiling with pdflatex…</p>
      </div>
    );
  }

  if (pdf.status === "error") {
    return (
      <div className={`flex flex-col items-center justify-center ${height} rounded-xl border gap-3 bg-muted/30`}>
        <p className="text-sm text-destructive">{pdf.message}</p>
        <Button variant="outline" onClick={compile} className="gap-2">
          <Loader2 className="size-4" />
          Retry
        </Button>
      </div>
    );
  }

  return (
    <iframe
      src={pdf.url}
      className={`w-full ${height} rounded-xl border`}
      title="PDF Preview"
    />
  );
}
