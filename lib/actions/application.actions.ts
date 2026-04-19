"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import type { ApplicationStatus } from "@/types/types";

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

export async function getApplications(): Promise<ApplicationRow[]> {
  const session = await auth();
  if (!session?.user?.id) return [];

  return prisma.application.findMany({
    where: { userId: session.user.id },
    orderBy: { updatedAt: "desc" },
  }) as Promise<ApplicationRow[]>;
}

export async function createApplication(data: {
  companyName: string;
  jobRole: string;
  jobDescription?: string;
  status: ApplicationStatus;
  resumeId?: string;
}): Promise<{ success: boolean; error?: string }> {
  const session = await auth();
  if (!session?.user?.id) return { success: false, error: "Not signed in." };

  await prisma.application.create({
    data: {
      userId: session.user.id,
      companyName: data.companyName.trim(),
      jobRole: data.jobRole.trim(),
      jobDescription: data.jobDescription?.trim() || null,
      status: data.status,
      resumeId: data.resumeId || null,
    },
  });

  return { success: true };
}

export async function updateApplication(
  id: string,
  data: {
    companyName?: string;
    jobRole?: string;
    jobDescription?: string;
    status?: ApplicationStatus;
    resumeId?: string | null;
  }
): Promise<{ success: boolean; error?: string }> {
  const session = await auth();
  if (!session?.user?.id) return { success: false, error: "Not signed in." };

  const app = await prisma.application.findUnique({ where: { id } });
  if (!app || app.userId !== session.user.id) return { success: false, error: "Not found." };

  await prisma.application.update({
    where: { id },
    data: {
      ...(data.companyName !== undefined && { companyName: data.companyName.trim() }),
      ...(data.jobRole !== undefined && { jobRole: data.jobRole.trim() }),
      ...(data.jobDescription !== undefined && { jobDescription: data.jobDescription.trim() || null }),
      ...(data.status !== undefined && { status: data.status }),
      ...(data.resumeId !== undefined && { resumeId: data.resumeId }),
    },
  });

  return { success: true };
}

export async function deleteApplication(id: string): Promise<{ success: boolean; error?: string }> {
  const session = await auth();
  if (!session?.user?.id) return { success: false, error: "Not signed in." };

  const app = await prisma.application.findUnique({ where: { id } });
  if (!app || app.userId !== session.user.id) return { success: false, error: "Not found." };

  await prisma.application.delete({ where: { id } });
  return { success: true };
}
