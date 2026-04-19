"use client";

import { useActionState, useEffect, useState } from "react";
import { Loader2, Upload, Wand2, Sparkles } from "lucide-react";
import { generateResume } from "@/lib/actions/resume.actions";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/useToast";
import { useAtsStore } from "@/store/useAtsStore";
import ResumePreview from "@/components/dashboard/resume/ResumePreview";

const initialState = { result: null, error: null };

export default function ResumeBuilderForm() {
  const [state, action, pending] = useActionState(generateResume, initialState);
  const toast = useToast();

  const {
    jobDescription: storedJD, setJobDescription: storeSetJD,
    resumeInput: storedResume, setResumeInput,
    resumeTab: storedTab, setResumeTab,
    atsResult: storedAts,
  } = useAtsStore();

  const [fileName, setFileName] = useState<string | null>(
    storedResume?.type === "pdf" ? storedResume.fileName : null
  );

  const jobDescription = storedJD;
  const resumeText = storedResume?.type === "text" ? storedResume.content : "";
  const tabValue = storedTab;
  const inputType: "pdf" | "text" | "pdfBase64" =
    storedResume?.type === "pdf" ? "pdfBase64" : storedResume?.type === "text" ? "text" : "pdf";

  useEffect(() => {
    if (state.error) toast.error(state.error);
  }, [state]);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    const buffer = await file.arrayBuffer();
    const base64 = btoa(
      new Uint8Array(buffer).reduce((s, b) => s + String.fromCharCode(b), "")
    );
    setResumeInput({ type: "pdf", base64, fileName: file.name });
  }

  const usingStoredPdf = inputType === "pdfBase64" && storedResume?.type === "pdf";

  return (
    <div className="flex flex-col-reverse gap-8 xl:grid xl:grid-cols-2 xl:items-start">
      {/* Left — Input Form */}
      <form action={action} className="space-y-5">
        <input type="hidden" name="inputType" value={inputType} />

        {/* Pass ATS result as JSON if available */}
        {storedAts && (
          <input type="hidden" name="atsResult" value={JSON.stringify(storedAts)} />
        )}

        {/* Pass stored PDF base64 if reusing from ATS checker */}
        {usingStoredPdf && (
          <input type="hidden" name="resumePdfBase64" value={(storedResume as { type: "pdf"; base64: string }).base64} />
        )}

        {/* ATS context badge */}
        {storedAts && (
          <div className="flex items-center gap-2 rounded-xl border border-primary/30 bg-primary/5 px-4 py-2.5 text-sm text-primary">
            <Sparkles className="size-4 shrink-0" />
            <span>
              ATS analysis loaded — score <strong>{storedAts.score}/100</strong>. Resume will be optimised using this feedback.
            </span>
          </div>
        )}

        {/* Job Description */}
        <div className="space-y-1.5">
          <Label htmlFor="jobDescription">Job Description</Label>
          <Textarea
            id="jobDescription"
            name="jobDescription"
            placeholder="Paste the job description here…"
            className="h-44 resize-none overflow-y-auto"
            value={jobDescription}
            onChange={(e) => storeSetJD(e.target.value)}
            required
          />
        </div>

        {/* Resume Input */}
        <Tabs
          value={tabValue}
          onValueChange={(v) => {
            const tab = v as "pdf" | "text";
            setResumeTab(tab);
            setFileName(null);
          }}
        >
          <TabsList className="mb-3">
            <TabsTrigger value="pdf">Upload PDF</TabsTrigger>
            <TabsTrigger value="text">Paste Text / LaTeX</TabsTrigger>
          </TabsList>

          <TabsContent value="pdf">
            <div className="space-y-1.5">
              <Label>Current Resume (PDF)</Label>
              <label
                htmlFor="resumeFile"
                className="flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed bg-muted/30 h-44 cursor-pointer hover:bg-muted/50 transition-colors"
              >
                <Upload className="size-7 text-muted-foreground" />
                <span className="text-sm text-muted-foreground text-center px-4">
                  {fileName ?? (usingStoredPdf ? "PDF loaded from ATS analysis" : "Click to upload or drag & drop")}
                </span>
                {usingStoredPdf && !fileName && (
                  <Badge variant="secondary" className="text-xs bg-primary/10 text-primary border-primary/20">
                    Pre-loaded — upload a new file to replace
                  </Badge>
                )}
                {!usingStoredPdf && <span className="text-xs text-muted-foreground">PDF only</span>}
                <input
                  id="resumeFile"
                  name="resumeFile"
                  type="file"
                  accept="application/pdf"
                  className="sr-only"
                  onChange={handleFileChange}
                />
              </label>
            </div>
          </TabsContent>

          <TabsContent value="text">
            <div className="space-y-1.5">
              <Label htmlFor="resumeText">Current Resume (Text / LaTeX)</Label>
              <Textarea
                id="resumeText"
                name="resumeText"
                placeholder="Paste your resume text or LaTeX source here…"
                className="h-44 resize-none overflow-y-auto font-mono text-sm"
                value={resumeText}
                onChange={(e) => setResumeInput({ type: "text", content: e.target.value })}
              />
            </div>
          </TabsContent>
        </Tabs>

        <Button type="submit" disabled={pending} className="w-full gap-2">
          {pending ? (
            <><Loader2 className="size-4 animate-spin" />Building resume…</>
          ) : (
            <><Wand2 className="size-4" />Build Optimised Resume</>
          )}
        </Button>
      </form>

      {/* Right — Preview */}
      <div>
        {state.result ? (
          <ResumePreview result={state.result} />
        ) : (
          <div className="hidden xl:flex h-full min-h-64 items-center justify-center rounded-2xl border-2 border-dashed text-muted-foreground text-sm">
            Your optimised resume will appear here
          </div>
        )}
      </div>
    </div>
  );
}
