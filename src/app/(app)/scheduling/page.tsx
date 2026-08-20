"use client";

import { useState, useMemo } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/shared/status-badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { workOrders, technicians } from "@/lib/data";
import { useAuth } from "@/components/providers/auth-provider";
import { toast } from "sonner";
import type { WorkOrder } from "@/lib/types";

const WEEK_START = new Date(2026, 6, 13);

function addDays(date: Date, days: number) {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

function formatDay(date: Date) {
  return date.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

function toISODate(date: Date) {
  return date.toISOString().slice(0, 10);
}

const hours = Array.from({ length: 10 }, (_, i) => i + 8);

export default function SchedulingPage() {
  const { role, user } = useAuth();
  const isTech = role === "Technician";
  const [weekOffset, setWeekOffset] = useState(0);
  const [orders, setOrders] = useState<WorkOrder[]>(() =>
    isTech
      ? workOrders.filter((w) => w.technicianId === user?.id)
      : workOrders
  );
  const [dragId, setDragId] = useState<string | null>(null);

  const weekDays = useMemo(() => {
    const start = addDays(WEEK_START, weekOffset * 7);
    return Array.from({ length: 7 }, (_, i) => addDays(start, i));
  }, [weekOffset]);

  function handleDrop(date: Date, hour: number) {
    if (!dragId || isTech) return;
    const dateStr = toISODate(date);
    const time = `${String(hour).padStart(2, "0")}:00`;
    setOrders((prev) =>
      prev.map((o) =>
        o.id === dragId
          ? { ...o, scheduledDate: dateStr, scheduledTime: time }
          : o
      )
    );
    toast.success(`Rescheduled to ${formatDay(date)} at ${time}`);
    setDragId(null);
  }

  function assignTech(orderId: string, techId: string) {
    const tech = technicians.find((t) => t.id === techId);
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? { ...o, technicianId: tech?.id, technicianName: tech?.name }
          : o
      )
    );
    toast.success(`Assigned ${tech?.name}`);
  }

  const unassigned = orders.filter(
    (o) => !o.technicianId && o.status === "Pending"
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            {isTech ? "My Schedule" : "Scheduling"}
          </h1>
          <p className="text-muted-foreground">
            {isTech
              ? "Your assigned jobs this week."
              : "Calendar view — drag jobs to reschedule."}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="icon"
            onClick={() => setWeekOffset((w) => w - 1)}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="sm" onClick={() => setWeekOffset(0)}>
            This Week
          </Button>
          <Button
            variant="outline"
            size="icon"
            onClick={() => setWeekOffset((w) => w + 1)}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className={`grid gap-6 ${isTech ? "" : "lg:grid-cols-4"}`}>
        {!isTech && (
          <div className="rounded-xl border bg-card p-4 shadow-sm lg:col-span-1">
            <h2 className="font-semibold mb-3">
              Unassigned ({unassigned.length})
            </h2>
            <div className="space-y-2">
              {unassigned.length === 0 && (
                <p className="text-sm text-muted-foreground">
                  All jobs assigned.
                </p>
              )}
              {unassigned.map((job) => (
                <div
                  key={job.id}
                  draggable
                  onDragStart={() => setDragId(job.id)}
                  className="cursor-grab rounded-lg border bg-muted/30 p-3 active:cursor-grabbing"
                >
                  <p className="text-sm font-medium">{job.title}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {job.customerName}
                  </p>
                  <div className="mt-2">
                    <StatusBadge status={job.priority} />
                  </div>
                  <Select
                    onValueChange={(v: string | null) => {
                      if (v) assignTech(job.id, v);
                    }}
                  >
                    <SelectTrigger className="mt-2 h-8 text-xs">
                      <SelectValue placeholder="Assign tech..." />
                    </SelectTrigger>
                    <SelectContent>
                      {technicians
                        .filter((t) => t.status !== "Off Duty")
                        .map((t) => (
                          <SelectItem key={t.id} value={t.id}>
                            {t.name}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                </div>
              ))}
            </div>
          </div>
        )}

        <div
          className={`rounded-xl border bg-card shadow-sm overflow-hidden ${
            isTech ? "" : "lg:col-span-3"
          }`}
        >
          <div className="overflow-x-auto">
            <div className="min-w-[700px]">
              <div className="grid grid-cols-8 border-b bg-muted/40">
                <div className="p-2 text-xs text-muted-foreground font-medium" />
                {weekDays.map((day) => {
                  const isToday = toISODate(day) === "2026-07-18";
                  return (
                    <div
                      key={day.toISOString()}
                      className={`p-2 text-center text-xs font-medium ${
                        isToday
                          ? "bg-primary/10 text-primary"
                          : "text-muted-foreground"
                      }`}
                    >
                      {formatDay(day)}
                    </div>
                  );
                })}
              </div>

              {hours.map((hour) => (
                <div
                  key={hour}
                  className="grid grid-cols-8 border-b last:border-0"
                >
                  <div className="p-2 text-xs text-muted-foreground text-right pr-3">
                    {hour > 12
                      ? `${hour - 12} PM`
                      : hour === 12
                        ? "12 PM"
                        : `${hour} AM`}
                  </div>
                  {weekDays.map((day) => {
                    const dateStr = toISODate(day);
                    const jobsHere = orders.filter(
                      (o) =>
                        o.scheduledDate === dateStr &&
                        o.scheduledTime.startsWith(
                          String(hour).padStart(2, "0")
                        )
                    );

                    return (
                      <div
                        key={`${dateStr}-${hour}`}
                        className="min-h-[56px] border-l p-1 transition-colors hover:bg-muted/20"
                        onDragOver={(e) => {
                          if (!isTech) e.preventDefault();
                        }}
                        onDrop={() => handleDrop(day, hour)}
                      >
                        {jobsHere.map((job) => (
                          <div
                            key={job.id}
                            draggable={!isTech}
                            onDragStart={() => !isTech && setDragId(job.id)}
                            className={`rounded px-1.5 py-1 text-[10px] leading-tight mb-0.5 truncate ${
                              !isTech ? "cursor-grab" : ""
                            } ${
                              job.priority === "High"
                                ? "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300"
                                : job.priority === "Medium"
                                  ? "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
                                  : "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300"
                            }`}
                            title={`${job.title} — ${job.technicianName || "Unassigned"}`}
                          >
                            <span className="font-medium">{job.title}</span>
                            {job.technicianName && !isTech && (
                              <span className="block opacity-70 truncate">
                                {job.technicianName.split(" ")[0]}
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {!isTech && (
        <p className="text-xs text-muted-foreground text-center">
          Tip: Drag job cards onto calendar slots to reschedule. Color indicates
          priority.
        </p>
      )}
    </div>
  );
}
