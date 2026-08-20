"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/components/providers/auth-provider";
import { ROLE_HOME } from "@/lib/auth";

export function RoleGuard({ children }: { children: React.ReactNode }) {
  const { user, isReady, canAccess } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (!isReady) return;

    if (!user) {
      router.replace("/login");
      return;
    }

    if (!canAccess(pathname)) {
      router.replace(ROLE_HOME[user.role]);
    }
  }, [isReady, user, pathname, canAccess, router]);

  if (!isReady || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  if (!canAccess(pathname)) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  return <>{children}</>;
}
