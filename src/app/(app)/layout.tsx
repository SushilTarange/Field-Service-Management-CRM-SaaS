"use client";

import { AppShell } from "@/components/layout/app-shell";
import { RoleGuard } from "@/components/providers/role-guard";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RoleGuard>
      <AppShell>{children}</AppShell>
    </RoleGuard>
  );
}
