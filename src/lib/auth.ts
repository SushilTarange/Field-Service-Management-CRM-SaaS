import type { UserRole, User } from "./types";

export const ROLE_USERS: Record<UserRole, User> = {
  Admin: {
    id: "u1",
    name: "Alex Rivera",
    email: "alex@fieldflow.io",
    role: "Admin",
  },
  Dispatcher: {
    id: "u2",
    name: "Sam Torres",
    email: "sam@fieldflow.io",
    role: "Dispatcher",
  },
  Technician: {
    id: "t1",
    name: "Mike Johnson",
    email: "mike@fieldflow.io",
    role: "Technician",
  },
};

/** Linked technician id when logged in as Technician */
export const TECHNICIAN_LINK: Record<string, string> = {
  t1: "t1",
};

export type NavKey =
  | "dashboard"
  | "customers"
  | "leads"
  | "work-orders"
  | "technicians"
  | "scheduling"
  | "quotations"
  | "invoices"
  | "reports"
  | "ai-assistant"
  | "my-jobs";

export const ROLE_NAV: Record<UserRole, NavKey[]> = {
  Admin: [
    "dashboard",
    "customers",
    "leads",
    "work-orders",
    "technicians",
    "scheduling",
    "quotations",
    "invoices",
    "reports",
    "ai-assistant",
  ],
  Dispatcher: [
    "dashboard",
    "customers",
    "leads",
    "work-orders",
    "technicians",
    "scheduling",
    "quotations",
    "ai-assistant",
  ],
  Technician: ["dashboard", "my-jobs", "scheduling", "customers"],
};

export const ROLE_HOME: Record<UserRole, string> = {
  Admin: "/dashboard",
  Dispatcher: "/dashboard",
  Technician: "/dashboard",
};

export function canAccessPath(role: UserRole, pathname: string): boolean {
  const allowed = ROLE_NAV[role];

  if (pathname === "/dashboard" || pathname.startsWith("/dashboard/")) {
    return allowed.includes("dashboard");
  }
  if (pathname.startsWith("/my-jobs")) return allowed.includes("my-jobs");
  if (pathname.startsWith("/customers")) return allowed.includes("customers");
  if (pathname.startsWith("/leads")) return allowed.includes("leads");
  if (pathname.startsWith("/work-orders")) return allowed.includes("work-orders");
  if (pathname.startsWith("/technicians")) return allowed.includes("technicians");
  if (pathname.startsWith("/scheduling")) return allowed.includes("scheduling");
  if (pathname.startsWith("/quotations")) return allowed.includes("quotations");
  if (pathname.startsWith("/invoices")) return allowed.includes("invoices");
  if (pathname.startsWith("/reports")) return allowed.includes("reports");
  if (pathname.startsWith("/ai-assistant")) return allowed.includes("ai-assistant");

  return true;
}

export const AUTH_STORAGE_KEY = "fieldflow_auth";
