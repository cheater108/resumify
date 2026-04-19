export type AtsResult = {
  score: number;
  pros: string[];
  cons: string[];
  keywords: {
    matched: string[];
    missing: string[];
  };
  suggestions: string[];
  error?: string;
};

export type ApplicationStatus = "TO_APPLY" | "APPLIED" | "IN_PROGRESS" | "REJECTED" | "SELECTED";

export const APPLICATION_STATUSES: ApplicationStatus[] = [
  "TO_APPLY",
  "APPLIED",
  "IN_PROGRESS",
  "REJECTED",
  "SELECTED",
];

export const STATUS_LABELS: Record<ApplicationStatus, string> = {
  TO_APPLY: "To Apply",
  APPLIED: "Applied",
  IN_PROGRESS: "In Progress",
  REJECTED: "Rejected",
  SELECTED: "Selected",
};

export type ApplicationRow = {
  id: string;
  companyName: string;
  jobRole: string;
  jobDescription: string | null;
  status: ApplicationStatus;
  resumeId: string | null;
  createdAt: Date;
  updatedAt: Date;
};

export type ResumeSummary = {
  id: string;
  companyName: string;
  jobRole: string;
};

export type RecentResume = {
  id: string;
  companyName: string;
  jobRole: string;
  createdAt: Date;
};

export type RecentApplication = {
  id: string;
  companyName: string;
  jobRole: string;
  status: ApplicationStatus;
  updatedAt: Date;
};

export type DashboardData = {
  resumes: RecentResume[];
  applications: RecentApplication[];
};

export const STATUS_COLORS: Record<ApplicationStatus, string> = {
  TO_APPLY: "bg-muted text-muted-foreground",
  APPLIED: "bg-blue-100 text-blue-700 border-blue-200",
  IN_PROGRESS: "bg-amber-100 text-amber-700 border-amber-200",
  REJECTED: "bg-red-100 text-red-600 border-red-200",
  SELECTED: "bg-green-100 text-green-700 border-green-200",
};
