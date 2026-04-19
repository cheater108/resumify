import { Suspense } from "react";
import ApplicationsFeed from "@/components/dashboard/application/ApplicationsFeed";
import ApplicationsSkeleton from "@/components/dashboard/application/ApplicationsSkeleton";

export const metadata = { title: "Application Tracker – Resumify" };

export default function ApplicationTrackerPage() {
  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Application Tracker</h1>
        <p className="mt-1 text-muted-foreground">Track and manage all your job applications.</p>
      </div>
      <Suspense fallback={<ApplicationsSkeleton />}>
        <ApplicationsFeed />
      </Suspense>
    </div>
  );
}
