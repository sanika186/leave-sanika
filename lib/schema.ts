import { z } from "zod";

export const leaveRequestSchema = z
  .object({
    from: z.string().min(1, "First day is required"),
    to: z.string().min(1, "Last day is required"),
    reason: z
      .string()
      .trim()
      .min(1, "Reason is required")
      .max(300, "Reason must be 300 characters or less"),
  })
  .refine(
    (data) => {
      const fromDate = new Date(data.from);
      const toDate = new Date(data.to);
      return !isNaN(fromDate.getTime()) && !isNaN(toDate.getTime()) && toDate >= fromDate;
    },
    {
      message: "Last day is before first day",
      path: ["to"],
    }
  );

export function calculateLeaveDays(from: Date, to: Date): number {
  const msPerDay = 1000 * 60 * 60 * 24;
  const start = Date.UTC(from.getUTCFullYear(), from.getUTCMonth(), from.getUTCDate());
  const end = Date.UTC(to.getUTCFullYear(), to.getUTCMonth(), to.getUTCDate());
  return Math.floor((end - start) / msPerDay) + 1;
}
