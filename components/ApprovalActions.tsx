"use client";

import { useState, useTransition } from "react";
import { approveLeave, rejectLeave } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function ApprovalActions({ id }: { id: string }) {
  const [isPending, startTransition] = useTransition();
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);

  function handleApprove() {
    setError(null);
    startTransition(async () => {
      const res = await approveLeave(id);
      if (res?.error) {
        setError(res.error);
      }
    });
  }

  function handleReject() {
    setError(null);
    startTransition(async () => {
      const res = await rejectLeave(id, note);
      if (res?.error) {
        setError(res.error);
      }
    });
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          size="sm"
          disabled={isPending}
          onClick={handleApprove}
        >
          Approve
        </Button>
        <Input
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Rejection reason..."
          maxLength={200}
          className="h-8 w-44 text-xs"
        />
        <Button
          type="button"
          size="sm"
          variant="destructive"
          disabled={isPending}
          onClick={handleReject}
        >
          Reject
        </Button>
      </div>
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
