import { cookies } from "next/headers";
import {
  Calendar,
  CalendarCheck2,
  CalendarClock,
  CheckCircle2,
  Clock,
  FileText,
  Sparkles,
  XCircle,
} from "lucide-react";
import { prisma } from "@/lib/db";
import { calculateLeaveDays } from "@/lib/schema";
import { LeaveForm } from "@/components/LeaveForm";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export const instant = false;

const ANNUAL_LEAVE_QUOTA = 12;

function formatDate(date: Date) {
  return date.toISOString().split("T")[0];
}

export default async function EmployeePage() {
  const cookieStore = await cookies();
  const userName = cookieStore.get("user_name")?.value?.trim() || "";

  const requests = userName
    ? await prisma.leaveRequest.findMany({
        where: { name: userName },
        orderBy: { createdAt: "desc" },
      })
    : [];

  const usedDays = requests
    .filter((req) => req.status === "APPROVED")
    .reduce((sum, req) => sum + calculateLeaveDays(req.from, req.to), 0);

  const remainingDays = Math.max(0, ANNUAL_LEAVE_QUOTA - usedDays);
  const usedPercentage = Math.min(100, Math.round((usedDays / ANNUAL_LEAVE_QUOTA) * 100));

  return (
    <div className="space-y-8">
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600 p-6 text-white shadow-lg shadow-indigo-200/60">
        <div className="relative z-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-medium backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5" />
              Employee Leave Portal
            </div>
            <h1 className="mt-2 text-2xl font-bold tracking-tight">
              {userName ? `Welcome back, ${userName}!` : "Plan Your Time Off Easily"}
            </h1>
            <p className="mt-1 text-sm text-indigo-100">
              Submit leave requests, track approval status, and monitor your annual balance.
            </p>
          </div>
        </div>
      </div>

      {userName && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-indigo-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Annual Leave Quota
              </p>
              <div className="rounded-xl bg-indigo-100 p-2.5 text-indigo-600">
                <CalendarCheck2 className="h-4 w-4" />
              </div>
            </div>
            <p className="mt-2 text-2xl font-bold text-slate-900">{ANNUAL_LEAVE_QUOTA} days</p>
          </div>

          <div className="rounded-2xl border border-amber-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Used (Approved)
              </p>
              <div className="rounded-xl bg-amber-100 p-2.5 text-amber-600">
                <CalendarClock className="h-4 w-4" />
              </div>
            </div>
            <p className="mt-2 text-2xl font-bold text-slate-900">{usedDays} days</p>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-amber-100">
              <div
                className="h-full rounded-full bg-amber-500 transition-all"
                style={{ width: `${usedPercentage}%` }}
              />
            </div>
          </div>

          <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Remaining Balance
              </p>
              <div className="rounded-xl bg-emerald-100 p-2.5 text-emerald-600">
                <CheckCircle2 className="h-4 w-4" />
              </div>
            </div>
            <p className="mt-2 text-2xl font-bold text-emerald-600">{remainingDays} days</p>
          </div>
        </div>
      )}

      <LeaveForm userName={userName} />
      <div className="overflow-hidden rounded-2xl border border-indigo-100 bg-white shadow-md shadow-slate-200/50">
        <div className="flex items-center justify-between border-b border-indigo-100 bg-gradient-to-r from-indigo-50 via-violet-50/70 to-slate-50 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
              <FileText className="h-4 w-4" />
            </div>
            <h2 className="text-base font-bold text-slate-900">
              My Requests {userName ? `(${userName})` : ""}
            </h2>
          </div>
        </div>

        <div className="p-6">
          {requests.length === 0 ? (
            <p className="py-8 text-center text-sm font-medium text-slate-500">
              No requests yet. Fill out the form above to submit one.
            </p>
          ) : (
            <div className="overflow-hidden rounded-xl border border-slate-200/80">
              <Table>
                <TableHeader>
                  <TableRow className="bg-slate-900 hover:bg-slate-900">
                    <TableHead className="font-semibold text-white">Dates</TableHead>
                    <TableHead className="font-semibold text-white">Duration</TableHead>
                    <TableHead className="font-semibold text-white">Reason</TableHead>
                    <TableHead className="font-semibold text-white">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {requests.map((req) => {
                    const days = calculateLeaveDays(req.from, req.to);

                    return(
                      <TableRow
                        key={req.id}
                        className="border-b border-slate-100 odd:bg-white even:bg-slate-50/70 hover:bg-indigo-50/40"

                      >
                        <TableCell className="whitespace-nowrap font-medium text-slate-800">
                          <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4 text-indigo-500" />
                            <span>
                              {formatDate(req.from)} → {formatDate(req.to)}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className="inline-flex items-center rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
                            {days} {days === 1 ? "day" : "days"}
                          </span>
                        </TableCell>
                        <TableCell className="max-w-xs break-words font-medium text-slate-600">
                          {req.reason}
                        </TableCell>
                        <TableCell className="space-y-1.5">
                          {req.status === "APPROVED" ? (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
                              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                              Approved
                            </span>
                          ) : req.status === "REJECTED" ? (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-100 px-3 py-1 text-xs font-semibold text-rose-800">
                              <XCircle className="h-3.5 w-3.5 text-rose-600" />
                              Rejected
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
                              <Clock className="h-3.5 w-3.5 text-amber-600" />
                              Pending
                            </span>
                          )}
                          {req.status === "REJECTED" && req.rejectionNote && (
                            <div className="rounded-lg border border-rose-200 bg-rose-50/80 px-2.5 py-1 text-xs text-rose-700">
                              <span className="font-semibold">Note:</span> {req.rejectionNote}
                            </div>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
