"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { calculateLeaveDays, leaveRequestSchema } from "@/lib/schema";

const ANNUAL_LEAVE_QUOTA = 24;

export type ActionState = {
  errors?: {
    name?: string[];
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

export async function updateSessionCookie(role: "EMPLOYEE" | "MANAGER", name: string) {
  const cookieStore = await cookies();
  cookieStore.set("user_role", role, { path: "/", maxAge: 60 * 60 * 24 * 30 });
  cookieStore.set("user_name", name.trim(), { path: "/", maxAge: 60 * 60 * 24 * 30 });
  revalidatePath("/");
  revalidatePath("/approvals");
}

export async function requestLeave(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const cookieStore = await cookies();
  const name = cookieStore.get("user_name")?.value || "";

  const rawData = {
    name,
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
      name: parsed.data.name,
      status: { in: ["PENDING", "APPROVED"] },
      from: { lte: toDate },
      to: { gte: fromDate },
    },
  });

  // Calculate remaining leave balance
  const approvedRequests = await prisma.leaveRequest.findMany({
    where: { name: parsed.data.name, status: "APPROVED" },
  });
  const usedDays = approvedRequests.reduce(
    (sum, r) => sum + calculateLeaveDays(r.from, r.to),
    0
  );
  const remainingDays = Math.max(0, ANNUAL_LEAVE_QUOTA - usedDays);
  const requestedDays = calculateLeaveDays(fromDate, toDate);

  await prisma.leaveRequest.create({
    data: {
      name: parsed.data.name,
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
  const cookieStore = await cookies();
  const role = cookieStore.get("user_role")?.value;

  if (role !== "MANAGER") {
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
  const cookieStore = await cookies();
  const role = cookieStore.get("user_role")?.value;

  if (role !== "MANAGER") {
    return { error: "Only managers can reject requests." };
  }

  const parsedNote = rejectionNoteSchema.safeParse(rejectionNote);
  if (!parsedNote.success) {
    return { error: parsedNote.error.issues[0].message };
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
