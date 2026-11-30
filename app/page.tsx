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

function formatDate(date: Date) {
  return date.toISOString().split("T")[0];
}

export const instant = false;
export default async function EmployeePage() {
  const cookieStore = await cookies();
  const userName = cookieStore.get("user_name")?.value?.trim() || "";

  const requests = userName
    ? await prisma.leaveRequest.findMany({
        where: { name: userName },
        orderBy: { createdAt: "desc" },
      })
    : [];

  return (
    <div className="space-y-8">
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
