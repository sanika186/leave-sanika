import { connection } from "next/server";
import {
  Calendar,
  CalendarCheck2,
  CalendarClock,
  CheckCircle2,
  Clock,
  FileText,
  LogIn,
  ShieldCheck,
  Sparkles,
  XCircle,
} from "lucide-react";
import { auth, signIn } from "@/auth";
import { prisma } from "@/lib/db";
import { calculateLeaveDays } from "@/lib/schema";
import { LeaveForm } from "@/components/LeaveForm";
import { Button } from "@/components/ui/button";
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
  return date.toISOString().split("T");
}

export default async function EmployeePage() {
  await connection();
  const session = await auth();
  const user = session?.user;

  if (!user?.id) {
    return (
      <div className="mx-auto mt-6 max-w-xl overflow-hidden rounded-3xl border border-indigo-100 bg-white shadow-xl shadow-indigo-100/60">
        {/* Decorative Gradient Top Banner with SVG Illustration */}
        <div className="relative overflow-hidden bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600 px-8 py-8 text-white">
          <div className="relative z-10 flex items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-medium backdrop-blur-sm">
                <Sparkles className="h-3.5 w-3.5" />
                Single Sign-On Enabled
              </div>
              <h1 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
                Welcome to Leave Tracker
              </h1>
              <p className="mt-1.5 text-sm text-indigo-100">
                Manage time-off requests, annual leave balances, and team approvals in one place.
              </p>
            </div>

            <svg
              className="hidden h-24 w-24 shrink-0 text-white/25 sm:block"
              viewBox="0 0 80 80"
              fill="none"
              xmlns="http://w3.org"
            >
              <rect x="10" y="16" width="60" height="54" rx="12" stroke="currentColor" strokeWidth="4" />
              <path d="M10 32H70" stroke="currentColor" strokeWidth="4" />
              <path d="M26 10V22M54 10V22" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
              <path
                d="M28 48L36 56L54 40"
                stroke="currentColor"
                strokeWidth="4.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>

        {/* Feature Highlights & Single Primary Sign-In Action */}
        <div className="p-8">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-100 bg-slate-50/80 p-3.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-100 text-indigo-600">
                <CalendarCheck2 className="h-4 w-4" />
              </div>
              <p className="mt-2 text-xs font-semibold text-slate-800">Easy Requests</p>
              <p className="mt-0.5 text-[11px] text-slate-500">Apply for leave in seconds</p>
            </div>

            <div className="rounded-2xl border border-slate-100 bg-slate-50/80 p-3.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100 text-emerald-600">
                <CheckCircle2 className="h-4 w-4" />
              </div>
              <p className="mt-2 text-xs font-semibold text-slate-800">Live Balance</p>
              <p className="mt-0.5 text-[11px] text-slate-500">Track your 12-day quota</p>
            </div>

            <div className="rounded-2xl border border-slate-100 bg-slate-50/80 p-3.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-100 text-violet-600">
                <ShieldCheck className="h-4 w-4" />
              </div>
              <p className="mt-2 text-xs font-semibold text-slate-800">Role Access</p>
              <p className="mt-0.5 text-[11px] text-slate-500">Employee & Manager views</p>
            </div>
          </div>

          <form
            action={async () => {
              "use server";
              await signIn("keycloak");
            }}
            className="mt-6"
          >
            <Button
              type="submit"
              className="w-full rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 py-6 text-base font-semibold text-white shadow-md shadow-indigo-200 transition-all hover:from-indigo-700 hover:to-violet-700"
            >
              <LogIn className="mr-2 h-5 w-5" />
              Sign in with Keycloak
            </Button>
          </form>

          <p className="mt-4 text-center text-xs text-slate-400">
            Protected by Keycloak OpenID Connect authentication
          </p>
        </div>
      </div>
    );
  }
  const userName = user.name || user.email || "Employee";
  const requests = await prisma.leaveRequest.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
  });

  const usedDays = requests
    .filter((req) => req.status === "APPROVED")
    .reduce((sum, req) => sum + calculateLeaveDays(req.from, req.to), 0);

  const remainingDays = Math.max(0, ANNUAL_LEAVE_QUOTA - usedDays);
  const usedPercentage = Math.min(100, Math.round((usedDays / ANNUAL_LEAVE_QUOTA) * 100));

  return (
    <div className="space-y-8">
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600 p-6 text-white shadow-lg shadow-indigo-200/60">
        <div className="relative z-10">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-medium backdrop-blur-sm">
            <Sparkles className="h-3.5 w-3.5" />
            Employee Leave Portal
          </div>
          <h1 className="mt-2 text-2xl font-bold tracking-tight">Welcome back, {userName}!</h1>
          <p className="mt-1 text-sm text-indigo-100">
            Submit leave requests, track approval status, and monitor your annual balance.
          </p>
        </div>
      </div>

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

      <LeaveForm isSignedIn={true} />

      <div className="overflow-hidden rounded-2xl border border-indigo-100 bg-white shadow-md shadow-slate-200/50">
        <div className="flex items-center justify-between border-b border-indigo-100 bg-gradient-to-r from-indigo-50 via-violet-50/70 to-slate-50 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
              <FileText className="h-4 w-4" />
            </div>
            <h2 className="text-base font-bold text-slate-900">My Requests ({userName})</h2>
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
                    return (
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
