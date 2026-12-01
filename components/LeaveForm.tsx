"use client";

import { useActionState, useEffect, useRef } from "react";
import { AlertCircle, CalendarPlus, CheckCircle2, Send } from "lucide-react";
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
    <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
      <div className="border-b border-slate-100 bg-slate-50/60 px-6 py-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-100 text-indigo-600">
            <CalendarPlus className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-slate-900">Request Leave</h2>
            <p className="text-xs text-slate-500">
              Select your dates and provide a brief reason for your time off
            </p>
          </div>
        </div>
      </div>

      <div className="p-6">
        {!userName && (
          <div className="mb-5 flex items-center gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-sm text-amber-800">
            <AlertCircle className="h-4 w-4 shrink-0 text-amber-600" />
            <span>Please enter your name in the top header before submitting a request.</span>
          </div>
        )}

        {state.errors?.name && (
          <p className="mb-4 text-sm text-red-600">{state.errors.name}</p>
        )}

        {state.warning && (
          <div className="mb-5 flex items-center gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-sm text-amber-800">
            <AlertCircle className="h-4 w-4 shrink-0 text-amber-600" />
            <span>{state.warning}</span>
          </div>
        )}

        {state.success && !state.warning && (
          <div className="mb-5 flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-emerald-800">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>Leave request submitted successfully!</span>
          </div>
        )}

        <form ref={formRef} action={formAction} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="from" className="text-slate-700">
                First day
              </Label>
              <Input id="from" name="from" type="date" required className="rounded-xl" />
              {state.errors?.from && (
                <p className="text-sm text-red-600">{state.errors.from}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="to" className="text-slate-700">
                Last day
              </Label>
              <Input id="to" name="to" type="date" required className="rounded-xl" />
              {state.errors?.to && (
                <p className="text-sm text-red-600">{state.errors.to}</p>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="reason" className="text-slate-700">
              Reason
            </Label>
            <Textarea
              id="reason"
              name="reason"
              placeholder="Why do you need leave? (max 300 characters)"
              maxLength={300}
              required
              className="min-h-24 rounded-xl"
            />
            {state.errors?.reason && (
              <p className="text-sm text-red-600">{state.errors.reason}</p>
            )}
          </div>

          <Button
            type="submit"
            disabled={isPending || !userName}
            className="rounded-xl bg-indigo-600 px-5 text-white shadow-sm hover:bg-indigo-700"
          >
            <Send className="mr-2 h-4 w-4" />
            {isPending ? "Submitting..." : "Submit Request"}
          </Button>
        </form>
      </div>
    </div>
  );
}
