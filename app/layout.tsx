import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { auth } from "@/auth";
import "./globals.css";
import { Header } from "@/components/Header";

export const metadata: Metadata = {
  title: "Leave Tracker — Leave Requests & Approval App",
  description: "Employee leave request and manager approval app with Keycloak sign-in",
};

async function DynamicHeader() {
  await connection();
  const session = await auth();
  return <Header user={session?.user ?? null} />;
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gradient-to-br from-slate-100 via-indigo-50/50 to-purple-50/50 text-slate-900 antialiased">
        <Suspense fallback={<div className="h-16 border-b border-slate-200 bg-white" />}>
          <DynamicHeader />
        </Suspense>
        <main className="mx-auto max-w-5xl px-4 py-8">
          <Suspense fallback={<div className="py-12 text-center text-sm text-slate-500">Loading...</div>}>
            {children}
          </Suspense>
        </main>
      </body>
    </html>
  );
}
