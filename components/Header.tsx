"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { CalendarDays, CheckCircle2, ShieldCheck, User } from "lucide-react";
import { updateSessionCookie } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function Header({
  initialRole,
  initialName,
}: {
  initialRole: "EMPLOYEE" | "MANAGER";
  initialName: string;
}) {
  const [role, setRole] = useState<"EMPLOYEE" | "MANAGER">(initialRole);
  const [name, setName] = useState(initialName);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();
  const pathname = usePathname();

  function handleRoleChange(newRole: "EMPLOYEE" | "MANAGER") {
    setRole(newRole);
    startTransition(async () => {
      await updateSessionCookie(newRole, name);
      if (newRole === "EMPLOYEE") {
        router.push("/");
      }
      router.refresh();
    });
  }

  function handleNameBlur() {
    startTransition(async () => {
      await updateSessionCookie(role, name);
      router.refresh();
    });
  }

  return (
    <header className="sticky top-0 z-10 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-4 py-3.5">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-sm">
              <CalendarDays className="h-5 w-5" />
            </div>
            <span className="bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-lg font-bold tracking-tight text-transparent">
              Leave Tracker
            </span>
          </Link>

          <nav className="flex items-center gap-1 text-sm font-medium">
            <Link
              href="/"
              className={`rounded-lg px-3 py-1.5 transition-colors ${
                pathname === "/"
                  ? "bg-indigo-50 text-indigo-700"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              My Requests
            </Link>
            {role === "MANAGER" && (
              <Link
                href="/approvals"
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition-colors ${
                  pathname === "/approvals"
                    ? "bg-indigo-50 text-indigo-700"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <CheckCircle2 className="h-4 w-4" />
                Approvals
              </Link>
            )}
          </nav>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex items-center gap-2">
            <label htmlFor="header-name" className="text-xs font-medium text-slate-500">
              Name:
            </label>
            <div className="relative">
              <User className="pointer-events-none absolute left-2.5 top-2 h-4 w-4 text-slate-400" />
              <Input
                id="header-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                onBlur={handleNameBlur}
                placeholder="Enter your name"
                className="h-8 w-44 pl-8 text-sm"
              />
            </div>
          </div>

          <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-100/80 p-1">
            <span className="px-1.5 text-xs font-medium text-slate-500">I am:</span>
            <Button
              type="button"
              size="sm"
              variant={role === "EMPLOYEE" ? "default" : "ghost"}
              className={`h-7 rounded-lg text-xs ${
                role === "EMPLOYEE" ? "bg-indigo-600 text-white hover:bg-indigo-700" : ""
              }`}
              disabled={isPending}
              onClick={() => handleRoleChange("EMPLOYEE")}
            >
              Employee
            </Button>
            <Button
              type="button"
              size="sm"
              variant={role === "MANAGER" ? "default" : "ghost"}
              className={`h-7 rounded-lg text-xs ${
                role === "MANAGER" ? "bg-indigo-600 text-white hover:bg-indigo-700" : ""
              }`}
              disabled={isPending}
              onClick={() => handleRoleChange("MANAGER")}
            >
              <ShieldCheck className="mr-1 h-3.5 w-3.5" />
              Manager
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
