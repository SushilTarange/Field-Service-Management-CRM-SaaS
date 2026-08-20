import { cn } from "@/lib/utils";
import type { JobStatus, LeadStatus, Priority, TechnicianStatus, QuotationStatus, InvoiceStatus } from "@/lib/types";

const statusStyles: Record<string, string> = {
  // Job
  Pending: "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
  "In Progress": "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
  Completed: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
  // Lead
  New: "bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300",
  Contacted: "bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300",
  Quotation: "bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300",
  Won: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
  Lost: "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300",
  // Priority
  Low: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
  Medium: "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
  High: "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300",
  // Technician
  Available: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
  "On Job": "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
  "Off Duty": "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
  // Quotation / Invoice
  Draft: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
  Sent: "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
  Accepted: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
  Rejected: "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300",
  Converted: "bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300",
  Paid: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
  Overdue: "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300",
};

type StatusType =
  | JobStatus
  | LeadStatus
  | Priority
  | TechnicianStatus
  | QuotationStatus
  | InvoiceStatus
  | string;

export function StatusBadge({ status, className }: { status: StatusType; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        statusStyles[status] || "bg-muted text-muted-foreground",
        className
      )}
    >
      {status}
    </span>
  );
}
