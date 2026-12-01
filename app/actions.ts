"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { calculateLeaveDays, leaveRequestSchema } from "@/lib/schema";

const ANNUAL_LEAVE_QUOTA = 12;

export type ActionState = {
  errors?: {
    from?: string[];
    to?: string[];
    reason?: string[];
    general?: string[];
  };
  warning?: string;
  success?: boolean;
};

const rejectionNoteSchema = z
  .string()
  .trim()
  .min(1, "Please provide a reason for rejecting this request.")
  .max(200, "Rejection note must be 200 characters or less.");

export async function requestLeave(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const session = await auth();
  if (!session?.user?.id) {
    return {
      errors: { general: ["You must be signed in to submit a leave request."] },
    };
  }

  const userId = session.user.id;
  const userName = session.user.name || session.user.email || "Employee";

  const rawData = {
    from: formData.get("from") as string,
    to: formData.get("to") as string,
    reason: formData.get("reason") as string,
  };

  const parsed = leaveRequestSchema.safeParse(rawData);
  if (!parsed.success) {
    return {
      errors: parsed.error.flatten().fieldErrors,
    };
  }

  const fromDate = new Date(`${parsed.data.from}T00:00:00.000Z`);
  const toDate = new Date(`${parsed.data.to}T00:00:00.000Z`);

  const overlapping = await prisma.leaveRequest.findFirst({
    where: {
      userId,
      status: { in: ["PENDING", "APPROVED"] },
      from: { lte: toDate },
      to: { gte: fromDate },
    },
  });

  const approvedRequests = await prisma.leaveRequest.findMany({
    where: { userId, status: "APPROVED" },
  });
  const usedDays = approvedRequests.reduce(
    (sum, r) => sum + calculateLeaveDays(r.from, r.to),
    0
  );
  const remainingDays = Math.max(0, ANNUAL_LEAVE_QUOTA - usedDays);
  const requestedDays = calculateLeaveDays(fromDate, toDate);

  await prisma.leaveRequest.create({
    data: {
      userId,
      name: userName,
      from: fromDate,
      to: toDate,
      reason: parsed.data.reason,
      status: "PENDING",
    },
  });

  revalidatePath("/");
  revalidatePath("/approvals");

  const warnings: string[] = [];
  if (overlapping) {
    warnings.push("These dates overlap with one of your existing pending or approved requests.");
  }
  if (requestedDays > remainingDays) {
    warnings.push(
      `This request (${requestedDays} days) exceeds your remaining leave balance (${remainingDays} days).`
    );
  }

  return {
    success: true,
    warning: warnings.length > 0 ? `Note: ${warnings.join(" ")}` : undefined,
  };
}

export async function approveLeave(id: string): Promise<{ error?: string }> {
  const session = await auth();
  const isManager = session?.user?.roles?.includes("manager");

  if (!isManager) {
    return { error: "Only managers can approve requests." };
  }

  const result = await prisma.leaveRequest.updateMany({
    where: { id, status: "PENDING" },
    data: {
      status: "APPROVED",
      decidedAt: new Date(),
    },
  });

  if (result.count === 0) {
    return { error: "This request has already been decided." };
  }

  revalidatePath("/");
  revalidatePath("/approvals");
  return {};
}

export async function rejectLeave(
  id: string,
  rejectionNote: string
): Promise<{ error?: string }> {
  const session = await auth();
  const isManager = session?.user?.roles?.includes("manager");

  if (!isManager) {
    return { error: "Only managers can reject requests." };
  }

  const parsedNote = rejectionNoteSchema.safeParse(rejectionNote);
  if (!parsedNote.success) {
    return { error: parsedNote.error.issues[0]?.message || "Invalid rejection note" };

  }

  const result = await prisma.leaveRequest.updateMany({
    where: { id, status: "PENDING" },
    data: {
      status: "REJECTED",
      decidedAt: new Date(),
      rejectionNote: parsedNote.data,
    },
  });

  if (result.count === 0) {
    return { error: "This request has already been decided." };
  }

  revalidatePath("/");
  revalidatePath("/approvals");
  return {};
}
