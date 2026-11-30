"use client";

import { useActionState, useEffect, useRef } from "react";
import { requestLeave, type ActionState } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const initialState: ActionState = {};

export function LeaveForm({ userName }: { userName: string }) {
  const [state, formAction, isPending] = useActionState(requestLeave, initialState);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.success) {
      formRef.current?.reset();
    }
  }, [state.success]);

  return (
    <div className="rounded-lg border bg-white p-6 shadow-sm">
      <h2 className="mb-4 text-lg font-semibold">Request Leave</h2>

      {!userName && (
        <p className="mb-4 rounded-md bg-amber-50 p-3 text-sm text-amber-800">
          Please enter your name in the top header before submitting a request.
        </p>
      )}

      {state.errors?.name && (
        <p className="mb-4 text-sm text-red-600">{state.errors.name[0]}</p>
      )}

      {state.warning && (
        <p className="mb-4 rounded-md bg-amber-50 p-3 text-sm text-amber-800">
          {state.warning}
        </p>
      )}

      {state.success && !state.warning && (
        <p className="mb-4 rounded-md bg-emerald-50 p-3 text-sm text-emerald-800">
          Leave request submitted successfully!
        </p>
      )}

      <form ref={formRef} action={formAction} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="from">First day</Label>
            <Input id="from" name="from" type="date" required />
            {state.errors?.from && (
              <p className="text-sm text-red-600">{state.errors.from[0]}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="to">Last day</Label>
            <Input id="to" name="to" type="date" required />
            {state.errors?.to && (
              <p className="text-sm text-red-600">{state.errors.to[0]}</p>
            )}
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="reason">Reason</Label>
          <Textarea
            id="reason"
            name="reason"
            placeholder="Why do you need leave? (max 300 characters)"
            maxLength={300}
            required
          />
          {state.errors?.reason && (
            <p className="text-sm text-red-600">{state.errors.reason[0]}</p>
          )}
        </div>

        <Button type="submit" disabled={isPending || !userName}>
          {isPending ? "Submitting..." : "Submit Request"}
        </Button>
      </form>
    </div>
  );
}
