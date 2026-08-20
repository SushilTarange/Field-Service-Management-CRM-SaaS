"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { MapPin, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { useAuth } from "@/components/providers/auth-provider";
import { workOrders, formatCurrency, formatDate } from "@/lib/data";
import type { JobStatus } from "@/lib/types";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export default function MyJobsPage() {
  const { user } = useAuth();
  const techId = user?.id || "t1";
  const [orders, setOrders] = useState(
    () => workOrders.filter((w) => w.technicianId === techId)
  );
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const filtered = useMemo(() => {
    return orders.filter((o) => {
      const q = search.toLowerCase();
      const match =
        !q ||
        o.title.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q);
      const matchStatus = statusFilter === "all" || o.status === statusFilter;
      return match && matchStatus;
    });
  }, [orders, search, statusFilter]);

  function updateStatus(id: string, status: JobStatus) {
    setOrders((prev) =>
      prev.map((o) => (o.id === id ? { ...o, status } : o))
    );
    toast.success(`Job marked as ${status}`);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">My Jobs</h1>
        <p className="text-muted-foreground">
          Jobs assigned to you, {user?.name}. Update status as you work.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search my jobs..."
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select
          value={statusFilter}
          onValueChange={(v) => v && setStatusFilter(v)}
        >
          <SelectTrigger className="w-full sm:w-[180px]">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="Pending">Pending</SelectItem>
            <SelectItem value="In Progress">In Progress</SelectItem>
            <SelectItem value="Completed">Completed</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid gap-4">
        {filtered.map((job) => (
          <div
            key={job.id}
            className="rounded-xl border bg-card p-5 shadow-sm space-y-4"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <StatusBadge status={job.status} />
                  <StatusBadge status={job.priority} />
                </div>
                <h2 className="text-lg font-semibold">{job.title}</h2>
                <p className="text-sm text-muted-foreground">
                  {job.customerName}
                </p>
              </div>
              <div className="text-right">
                <p className="font-semibold">
                  {formatDate(job.scheduledDate)} · {job.scheduledTime}
                </p>
                <p className="text-sm text-muted-foreground">
                  {formatCurrency(job.estimatedCost)}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2 text-sm text-muted-foreground">
              <MapPin className="h-4 w-4 mt-0.5 shrink-0" />
              {job.address}
            </div>

            <p className="text-sm">{job.description}</p>

            {job.notes.length > 0 && (
              <div className="rounded-lg bg-muted/50 p-3 text-sm">
                <p className="text-xs font-medium text-muted-foreground mb-1">
                  Notes
                </p>
                <ul className="list-disc pl-4 space-y-0.5">
                  {job.notes.map((n, i) => (
                    <li key={i}>{n}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="flex flex-wrap gap-2 pt-1">
              {job.status === "Pending" && (
                <Button
                  size="sm"
                  onClick={() => updateStatus(job.id, "In Progress")}
                >
                  Start Job
                </Button>
              )}
              {job.status === "In Progress" && (
                <Button
                  size="sm"
                  onClick={() => updateStatus(job.id, "Completed")}
                >
                  Mark Completed
                </Button>
              )}
              <Link
                href={`/customers/${job.customerId}`}
                className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
              >
                View Customer
              </Link>
            </div>
          </div>
        ))}

        {filtered.length === 0 && (
          <div className="rounded-xl border bg-card p-12 text-center text-muted-foreground">
            No jobs match your filters.
          </div>
        )}
      </div>
    </div>
  );
}
