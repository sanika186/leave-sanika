import type { Metadata } from "next";
import { cookies } from "next/headers";
import "./globals.css";
import { Header } from "@/components/Header";

export const metadata: Metadata = {
  title: "Leave Requests App",
  description: "Employee leave request and manager approval app",
};

export const instant = false;

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = await cookies();
  const roleCookie = cookieStore.get("user_role")?.value;
  const role = roleCookie === "MANAGER" ? "MANAGER" : "EMPLOYEE";
  const name = cookieStore.get("user_name")?.value || "";

  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        <Header initialRole={role} initialName={name} />
        <main className="mx-auto max-w-4xl px-4 py-8">{children}</main>
      </body>
    </html>
  );
}
