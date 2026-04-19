"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import type { DashboardData, RecentResume, RecentApplication } from "@/types/types";

export async function getDashboardData(): Promise<DashboardData> {
  const session = await auth();
  if (!session?.user?.id) return { resumes: [], applications: [] };

  const [resumes, applications] = await Promise.all([
    prisma.resume.findMany({
      where: { userId: session.user.id },
      select: { id: true, companyName: true, jobRole: true, createdAt: true },
      orderBy: { createdAt: "desc" },
      take: 4,
    }),
    prisma.application.findMany({
      where: { userId: session.user.id },
      select: { id: true, companyName: true, jobRole: true, status: true, updatedAt: true },
      orderBy: { updatedAt: "desc" },
      take: 4,
    }),
  ]);

  return {
    resumes: resumes as RecentResume[],
    applications: applications as RecentApplication[],
  };
}
