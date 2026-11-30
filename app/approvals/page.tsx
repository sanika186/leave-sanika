import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { calculateLeaveDays } from "@/lib/schema";
import { ApprovalActions } from "@/components/ApprovalActions";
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

export default async function ApprovalsPage() {
  const cookieStore = await cookies();
  const role = cookieStore.get("user_role")?.value;

  if (role !== "MANAGER") {
    redirect("/");
  }

  const allRequests = await prisma.leaveRequest.findMany({
    orderBy: { createdAt: "desc" },
  });

  const pendingRequests = allRequests.filter((r) => r.status === "PENDING");
  const decidedRequests = allRequests.filter((r) => r.status !== "PENDING");

  return (
    <div className="space-y-8">
      <div className="rounded-lg border bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold">Pending Approvals</h2>

        {pendingRequests.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">
            Nothing waiting for you
          </p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Employee</TableHead>
                <TableHead>Dates</TableHead>
                <TableHead>Days</TableHead>
                <TableHead>Reason</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pendingRequests.map((req) => {
                const days = calculateLeaveDays(req.from, req.to);
                return (
                  <TableRow key={req.id}>
                    <TableCell className="font-medium">{req.name}</TableCell>
                    <TableCell className="whitespace-nowrap">
                      {formatDate(req.from)} to {formatDate(req.to)}
                    </TableCell>
                    <TableCell>
                      {days} {days === 1 ? "day" : "days"}
                    </TableCell>
                    <TableCell className="max-w-xs break-words">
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
        )}
      </div>

      <div className="rounded-lg border bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold">Decided Requests</h2>

        {decidedRequests.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">
            No decided requests yet
          </p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Employee</TableHead>
                <TableHead>Dates</TableHead>
                <TableHead>Days</TableHead>
                <TableHead>Reason</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {decidedRequests.map((req) => {
                const days = calculateLeaveDays(req.from, req.to);
                return (
                  <TableRow key={req.id}>
                    <TableCell className="font-medium">{req.name}</TableCell>
                    <TableCell className="whitespace-nowrap">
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
                          req.status === "APPROVED" ? "default" : "destructive"
                        }
                      >
                        {req.status === "APPROVED" ? "Approved" : "Rejected"}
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
