import { Suspense } from "react";
import DashboardFeed from "@/components/dashboard/DashboardFeed";
import DashboardSkeleton from "@/components/dashboard/DashboardSkeleton";

export const metadata = { title: "Dashboard – Resumify" };

export default function DashboardPage() {
  return (
    <div className="max-w-5xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Overview</h1>
        <p className="mt-1 text-muted-foreground">Welcome back! Here&apos;s your recent activity.</p>
      </div>
      <Suspense fallback={<DashboardSkeleton />}>
        <DashboardFeed />
      </Suspense>
    </div>
  );
}
