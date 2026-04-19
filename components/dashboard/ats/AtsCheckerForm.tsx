"use client";

import { useActionState, useEffect, useState } from "react";
import { Loader2, Upload, FileText } from "lucide-react";
import { analyseResume } from "@/lib/actions/ats.actions";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/useToast";
import { useAtsStore } from "@/store/useAtsStore";
import AtsResultDisplay from "@/components/dashboard/ats/AtsResultDisplay";

const initialState = { result: null, error: null };

export default function AtsCheckerForm() {
  const [state, action, pending] = useActionState(analyseResume, initialState);
  const [fileName, setFileName] = useState<string | null>(null);

  const toast = useToast();
  const {
    jobDescription, setJobDescription,
    resumeInput, setResumeInput,
    resumeTab, setResumeTab,
    setAtsResult,
  } = useAtsStore();

  const resumeText = resumeInput?.type === "text" ? resumeInput.content : "";

  // Sync result to Zustand after successful analysis
  useEffect(() => {
    if (state.error) { toast.error(state.error); return; }
    if (state.result) setAtsResult(state.result);
  }, [state]);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    // Read as base64 and store in Zustand so resume builder can reuse it
    const buffer = await file.arrayBuffer();
    const base64 = btoa(
      new Uint8Array(buffer).reduce((s, b) => s + String.fromCharCode(b), "")
    );
    setResumeInput({ type: "pdf", base64, fileName: file.name });
  }

  function handleTextChange(e: React.ChangeEvent<HTMLTextAreaElement>) {
    setResumeInput({ type: "text", content: e.target.value });
  }

  return (
    <div className="flex flex-col-reverse gap-8 xl:grid xl:grid-cols-2 xl:items-start">
      {/* Left — Input Form */}
      <form action={action} className="space-y-5">
        <input type="hidden" name="inputType" value={resumeTab} />

        {/* Job Description */}
        <div className="space-y-1.5">
          <Label htmlFor="jobDescription">Job Description</Label>
          <Textarea
            id="jobDescription"
            name="jobDescription"
            placeholder="Paste the job description here…"
            className="h-44 resize-none overflow-y-auto"
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            required
          />
        </div>

        {/* Resume Input */}
        <Tabs
          value={resumeTab}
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
              <Label>Resume PDF</Label>
              <label
                htmlFor="resumeFile"
                className="flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed bg-muted/30 h-44 cursor-pointer hover:bg-muted/50 transition-colors"
              >
                <Upload className="size-7 text-muted-foreground" />
                <span className="text-sm text-muted-foreground text-center px-4">
                  {fileName ?? "Click to upload or drag & drop"}
                </span>
                <span className="text-xs text-muted-foreground">PDF only</span>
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
              <Label htmlFor="resumeText">Resume Text / LaTeX</Label>
              <Textarea
                id="resumeText"
                name="resumeText"
                placeholder="Paste your resume text or LaTeX source here…"
                className="h-44 resize-none overflow-y-auto font-mono text-sm"
                value={resumeText}
                onChange={handleTextChange}
              />
            </div>
          </TabsContent>
        </Tabs>

        <Button type="submit" disabled={pending} className="w-full gap-2">
          {pending ? (
            <><Loader2 className="size-4 animate-spin" />Analysing…</>
          ) : (
            <><FileText className="size-4" />Check ATS Score</>
          )}
        </Button>
      </form>

      {/* Right — Results */}
      <div>
        {state.result ? (
          <AtsResultDisplay result={state.result} />
        ) : (
          <div className="hidden xl:flex h-full min-h-64 items-center justify-center rounded-2xl border-2 border-dashed text-muted-foreground text-sm">
            Results will appear here after analysis
          </div>
        )}
      </div>
    </div>
  );
}
