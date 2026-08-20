"use client";

import { Mail, Phone, Star, Briefcase } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { StatusBadge } from "@/components/shared/status-badge";
import { Progress } from "@/components/ui/progress";
import { technicians, workOrders } from "@/lib/data";

export default function TechniciansPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Technicians</h1>
        <p className="text-muted-foreground">
          Manage field technician availability and assignments.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {(["Available", "On Job", "Off Duty"] as const).map((status) => {
          const count = technicians.filter((t) => t.status === status).length;
          return (
            <div
              key={status}
              className="rounded-xl border bg-card p-4 shadow-sm flex items-center justify-between"
            >
              <div>
                <p className="text-sm text-muted-foreground">{status}</p>
                <p className="text-2xl font-bold">{count}</p>
              </div>
              <StatusBadge status={status} />
            </div>
          );
        })}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {technicians.map((tech) => {
          const assigned = workOrders.filter(
            (w) =>
              w.technicianId === tech.id && w.status !== "Completed"
          );
          const maxJobs = 5;
          const load = Math.min((assigned.length / maxJobs) * 100, 100);

          return (
            <div
              key={tech.id}
              className="rounded-xl border bg-card p-5 shadow-sm transition-shadow hover:shadow-md"
            >
              <div className="flex items-start gap-3">
                <Avatar className="h-12 w-12">
                  <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                    {tech.name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-semibold truncate">{tech.name}</h3>
                    <StatusBadge status={tech.status} />
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {tech.specialty}
                  </p>
                </div>
              </div>

              <div className="mt-4 space-y-2 text-sm">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Mail className="h-3.5 w-3.5" />
                  <span className="truncate">{tech.email}</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Phone className="h-3.5 w-3.5" />
                  {tech.phone}
                </div>
              </div>

              <div className="mt-4 flex items-center gap-4 text-sm">
                <div className="flex items-center gap-1">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  <span className="font-medium">{tech.rating}</span>
                </div>
                <div className="flex items-center gap-1 text-muted-foreground">
                  <Briefcase className="h-3.5 w-3.5" />
                  {tech.completedJobs} completed
                </div>
              </div>

              <div className="mt-4 space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Workload</span>
                  <span className="font-medium">
                    {assigned.length} active jobs
                  </span>
                </div>
                <Progress value={load} className="h-1.5" />
              </div>

              {assigned.length > 0 && (
                <div className="mt-4 border-t pt-3 space-y-1.5">
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                    Assigned Jobs
                  </p>
                  {assigned.map((job) => (
                    <div
                      key={job.id}
                      className="flex items-center justify-between text-sm"
                    >
                      <span className="truncate mr-2">{job.title}</span>
                      <StatusBadge status={job.status} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
