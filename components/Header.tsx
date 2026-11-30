"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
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
    <header className="border-b bg-white">
      <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-4 px-4 py-3">
        <div className="flex items-center gap-6">
          <Link href="/" className="text-lg font-bold tracking-tight">
            Leave Tracker
          </Link>
          <nav className="flex items-center gap-4 text-sm font-medium">
            <Link href="/" className="hover:underline">
              My Requests
            </Link>
            {role === "MANAGER" && (
              <Link href="/approvals" className="hover:underline">
                Approvals
              </Link>
            )}
          </nav>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <label htmlFor="header-name" className="text-sm text-muted-foreground">
              Name:
            </label>
            <Input
              id="header-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onBlur={handleNameBlur}
              placeholder="Enter your name"
              className="h-8 w-40"
            />
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-sm text-muted-foreground">I am:</span>
            <Button
              type="button"
              size="sm"
              variant={role === "EMPLOYEE" ? "default" : "outline"}
              disabled={isPending}
              onClick={() => handleRoleChange("EMPLOYEE")}
            >
              Employee
            </Button>
            <Button
              type="button"
              size="sm"
              variant={role === "MANAGER" ? "default" : "outline"}
              disabled={isPending}
              onClick={() => handleRoleChange("MANAGER")}
            >
              Manager
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
