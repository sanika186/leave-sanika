import { cookies } from "next/headers";
import { prisma } from "@/lib/db";
import { calculateLeaveDays } from "@/lib/schema";
import { LeaveForm } from "@/components/LeaveForm";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export const instant = false;

const ANNUAL_LEAVE_QUOTA = 24;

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

  return (
    <div className="space-y-8">
      {userName && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-lg border bg-white p-4 shadow-sm">
            <p className="text-xs font-medium text-muted-foreground">Annual Leave Quota</p>
            <p className="mt-1 text-2xl font-bold">{ANNUAL_LEAVE_QUOTA} days</p>
          </div>
          <div className="rounded-lg border bg-white p-4 shadow-sm">
            <p className="text-xs font-medium text-muted-foreground">Used (Approved)</p>
            <p className="mt-1 text-2xl font-bold text-slate-800">{usedDays} days</p>
          </div>
          <div className="rounded-lg border bg-white p-4 shadow-sm">
            <p className="text-xs font-medium text-muted-foreground">Remaining Balance</p>
            <p className="mt-1 text-2xl font-bold text-emerald-600">{remainingDays} days</p>
          </div>
        </div>
      )}

      <LeaveForm userName={userName} />

      <div className="rounded-lg border bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold">
          My Requests {userName ? `(${userName})` : ""}
        </h2>

        {requests.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">
            No requests yet
          </p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Dates</TableHead>
                <TableHead>Days</TableHead>
                <TableHead>Reason</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {requests.map((req) => {
                const days = calculateLeaveDays(req.from, req.to);
                return (
                  <TableRow key={req.id}>
                    <TableCell className="whitespace-nowrap font-medium">
                      {formatDate(req.from)} to {formatDate(req.to)}
                    </TableCell>
                    <TableCell>
                      {days} {days === 1 ? "day" : "days"}
                    </TableCell>
                    <TableCell className="max-w-xs break-words">
                      {req.reason}
                    </TableCell>
                    <TableCell className="space-y-1">
                      <Badge
                        variant={
                          req.status === "APPROVED"
                            ? "default"
                            : req.status === "REJECTED"
                            ? "destructive"
                            : "secondary"
                        }
                      >
                        {req.status === "APPROVED"
                          ? "Approved"
                          : req.status === "REJECTED"
                          ? "Rejected"
                          : "Pending"}
                      </Badge>
                      {req.status === "REJECTED" && req.rejectionNote && (
                        <p className="text-xs text-red-600">
                          Note: {req.rejectionNote}
                        </p>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </div>
    </div>
  );
}
