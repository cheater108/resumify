import { create } from "zustand";
import type { AtsResult } from "@/lib/ai/atsChecker";

export type StoredResumeInput =
  | { type: "text"; content: string }
  | { type: "pdf"; base64: string; fileName: string };

type AtsStore = {
  jobDescription: string;
  resumeInput: StoredResumeInput | null;
  resumeTab: "pdf" | "text";
  atsResult: AtsResult | null;
  setJobDescription: (jd: string) => void;
  setResumeInput: (input: StoredResumeInput | null) => void;
  setResumeTab: (tab: "pdf" | "text") => void;
  setAtsResult: (result: AtsResult) => void;
  clear: () => void;
};

export const useAtsStore = create<AtsStore>()((set) => ({
  jobDescription: "",
  resumeInput: null,
  resumeTab: "pdf",
  atsResult: null,
  setJobDescription: (jobDescription) => set({ jobDescription }),
  setResumeInput: (resumeInput) => set({ resumeInput }),
  setResumeTab: (resumeTab) => set({ resumeTab }),
  setAtsResult: (atsResult) => set({ atsResult }),
  clear: () => set({ jobDescription: "", resumeInput: null, resumeTab: "pdf", atsResult: null }),
}));
