import { redirect } from "next/navigation";
import { connection } from "next/server";
import {
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { calculateLeaveDays } from "@/lib/schema";
import { ApprovalActions } from "@/components/ApprovalActions";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export const instant = false;

function formatDate(date: Date) {
  return date.toISOString().split("T")[0];
}

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .map((part) => part[0] || "")
    .join("")
    .toUpperCase()
    .slice(0, 2);
}


export default async function ApprovalsPage() {
    await connection();
  const session = await auth();
  const isManager = session?.user?.roles?.includes("manager") ?? false;

  if (!isManager) {
    redirect("/");
  }

  const allRequests = await prisma.leaveRequest.findMany({
    orderBy: { createdAt: "desc" },
  });
  const pendingRequests = allRequests.filter((r) => r.status === "PENDING");
  const decidedRequests = allRequests.filter((r) => r.status !== "PENDING");

  return (
    <div className="space-y-8">
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 p-6 text-white shadow-lg shadow-slate-300/50">
        <div className="flex items-center justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-medium">
              <ShieldCheck className="h-3.5 w-3.5 text-indigo-300" />
              Manager Workspace
            </div>
            <h1 className="mt-2 text-2xl font-bold tracking-tight">Team Leave Approvals</h1>
            <p className="mt-1 text-sm text-slate-300">
              Review pending leave requests and manage team availability.
            </p>
          </div>
          <div className="hidden rounded-2xl border border-white/10 bg-white/10 px-5 py-3 text-right sm:block">
            <p className="text-xs text-slate-300">Waiting for review</p>
            <p className="text-2xl font-bold text-amber-400">{pendingRequests.length}</p>
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-amber-200/70 bg-white shadow-md shadow-slate-200/50">
        <div className="flex items-center justify-between border-b border-amber-100 bg-gradient-to-r from-amber-50 via-orange-50/60 to-slate-50 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500 text-white shadow-sm">
              <Clock className="h-4 w-4" />
            </div>
            <h2 className="text-base font-bold text-slate-900">Pending Approvals</h2>
          </div>
        </div>

        <div className="p-6">
          {pendingRequests.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                <ClipboardCheck className="h-7 w-7" />
              </div>
              <p className="mt-3 text-sm font-semibold text-slate-700">Nothing waiting for you</p>
            </div>
          ) : (
            <div className="overflow-hidden rounded-xl border border-slate-200/80">
              <Table>
                <TableHeader>
                  <TableRow className="bg-slate-900 hover:bg-slate-900">
                    <TableHead className="font-semibold text-white">Employee</TableHead>
                    <TableHead className="font-semibold text-white">Dates</TableHead>
                    <TableHead className="font-semibold text-white">Duration</TableHead>
                    <TableHead className="font-semibold text-white">Reason</TableHead>
                    <TableHead className="font-semibold text-white">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pendingRequests.map((req) => {
                    const days = calculateLeaveDays(req.from, req.to);
                    return (
                      <TableRow
                        key={req.id}
                        className="border-b border-slate-100 odd:bg-white even:bg-slate-50/70 hover:bg-amber-50/30"
                      >
                        <TableCell>
                          <div className="flex items-center gap-2.5">
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700">
                              {getInitials(req.name)}
                            </div>
                            <span className="font-semibold text-slate-900">{req.name}</span>
                          </div>
                        </TableCell>
                        <TableCell className="whitespace-nowrap text-slate-700">
                          <div className="flex items-center gap-1.5">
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
                        <TableCell>
                          <ApprovalActions id={req.id} />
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

      <div className="overflow-hidden rounded-2xl border border-indigo-100 bg-white shadow-md shadow-slate-200/50">
        <div className="flex items-center justify-between border-b border-indigo-100 bg-gradient-to-r from-indigo-50 via-violet-50/70 to-slate-50 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
              <CheckCircle2 className="h-4 w-4" />
            </div>
            <h2 className="text-base font-bold text-slate-900">Decided Requests</h2>
          </div>
        </div>

        <div className="p-6">
          {decidedRequests.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-400">No decided requests yet</p>
          ) : (
            <div className="overflow-hidden rounded-xl border border-slate-200/80">
              <Table>
                <TableHeader>
                  <TableRow className="bg-slate-900 hover:bg-slate-900">
                    <TableHead className="font-semibold text-white">Employee</TableHead>
                    <TableHead className="font-semibold text-white">Dates</TableHead>
                    <TableHead className="font-semibold text-white">Duration</TableHead>
                    <TableHead className="font-semibold text-white">Reason</TableHead>
                    <TableHead className="font-semibold text-white">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {decidedRequests.map((req) => {
                    const days = calculateLeaveDays(req.from, req.to);
                    return (
                      <TableRow
                        key={req.id}
                        className="border-b border-slate-100 odd:bg-white even:bg-slate-50/70 hover:bg-indigo-50/40"
                      >
                        <TableCell>
                          <div className="flex items-center gap-2.5">
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700">
                              {getInitials(req.name)}
                            </div>
                            <span className="font-semibold text-slate-900">{req.name}</span>
                          </div>
                        </TableCell>
                        <TableCell className="whitespace-nowrap text-slate-700">
                          <div className="flex items-center gap-1.5">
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
                          ) : (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-100 px-3 py-1 text-xs font-semibold text-rose-800">
                              <XCircle className="h-3.5 w-3.5 text-rose-600" />
                              Rejected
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
