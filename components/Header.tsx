"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, CheckCircle2, LogOut, ShieldCheck, User } from "lucide-react";
import { Button } from "@/components/ui/button";

type HeaderUser = {
  id: string;
  name?: string | null;
  email?: string | null;
  roles: string[];
} | null;

export function Header({ user }: { user: HeaderUser }) {
  const pathname = usePathname();
  const isManager = user?.roles?.includes("manager") ?? false;
  const displayName = user?.name || user?.email || "";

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

          {user && (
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
              {isManager && (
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
          )}
        </div>

        {user ? (
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5">
              {isManager ? (
                <ShieldCheck className="h-4 w-4 text-indigo-600" />
              ) : (
                <User className="h-4 w-4 text-slate-500" />
              )}
              <span className="text-sm font-semibold text-slate-800">{displayName}</span>
              <span
                className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                  isManager
                    ? "bg-indigo-100 text-indigo-700"
                    : "bg-slate-200 text-slate-700"
                }`}
              >
                {isManager ? "Manager" : "Employee"}
              </span>
            </div>

            <a href="/api/logout">
              <Button type="button" size="sm" variant="outline" className="rounded-xl">
                <LogOut className="mr-1.5 h-3.5 w-3.5" />
                Sign out
              </Button>
            </a>
          </div>
        ) : (
          <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700">
            Employee & Manager Portal
          </span>
        )}
      </div>
    </header>
  );
}
