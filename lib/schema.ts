import { z } from "zod";

export const leaveRequestSchema = z
  .object({
    name: z.string().trim().min(1, "Please enter your name in the header first"),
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
      if (!data.from || !data.to) return true;
      return new Date(data.to) >= new Date(data.from);
    },
    {
      message: "Last day is before first day",
      path: ["to"],
    }
  );

export function calculateLeaveDays(from: Date | string, to: Date | string): number {
  const start = new Date(from);
  const end = new Date(to);
  start.setUTCHours(0, 0, 0, 0);
  end.setUTCHours(0, 0, 0, 0);
  const diffTime = end.getTime() - start.getTime();
  return Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1;
}
