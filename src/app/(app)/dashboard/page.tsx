"use client";

import Link from "next/link";
import {
  Users,
  ClipboardList,
  CalendarDays,
  Clock,
  DollarSign,
  Activity,
  MapPin,
  Briefcase,
  UserPlus,
  AlertTriangle,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { StatCard } from "@/components/shared/stat-card";
import { StatusBadge } from "@/components/shared/status-badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { buttonVariants } from "@/components/ui/button";
import { useAuth } from "@/components/providers/auth-provider";
import { cn } from "@/lib/utils";
import {
  customers,
  workOrders,
  technicians,
  activities,
  leads,
  revenueByMonth,
  jobsByStatus,
  formatCurrency,
  formatDateTime,
} from "@/lib/data";

const today = "2026-07-18";

function AdminDashboard() {
  const activeOrders = workOrders.filter((w) => w.status !== "Completed");
  const todayJobs = workOrders.filter((w) => w.scheduledDate === today);
  const pendingJobs = workOrders.filter((w) => w.status === "Pending");
  const totalRevenue = revenueByMonth.reduce((s, m) => s + m.revenue, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Admin Dashboard</h1>
        <p className="text-muted-foreground">
          Full business overview — revenue, customers, and operations.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Customers"
          value={customers.length}
          icon={Users}
          trend={{ value: "12% vs last month", positive: true }}
        />
        <StatCard
          title="Active Work Orders"
          value={activeOrders.length}
          icon={ClipboardList}
          description={`${pendingJobs.length} pending assignment`}
        />
        <StatCard
          title="Today's Jobs"
          value={todayJobs.length}
          icon={CalendarDays}
          description="Scheduled for today"
        />
        <StatCard
          title="Revenue (YTD)"
          value={formatCurrency(totalRevenue)}
          icon={DollarSign}
          trend={{ value: "8.4% vs last year", positive: true }}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-xl border bg-card p-5 shadow-sm lg:col-span-2">
          <div className="mb-4">
            <h2 className="font-semibold">Revenue Overview</h2>
            <p className="text-sm text-muted-foreground">Monthly revenue trend</p>
          </div>
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueByMonth}>
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis
                  dataKey="month"
                  tick={{ fill: "currentColor", opacity: 0.5 }}
                />
                <YAxis
                  tick={{ fill: "currentColor", opacity: 0.5 }}
                  tickFormatter={(v) => `$${v / 1000}k`}
                />
                <Tooltip
                  formatter={(value) => [
                    formatCurrency(Number(value)),
                    "Revenue",
                  ]}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#3b82f6"
                  strokeWidth={2}
                  fill="url(#revGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border bg-card p-5 shadow-sm">
          <div className="mb-4">
            <h2 className="font-semibold">Job Status</h2>
            <p className="text-sm text-muted-foreground">Current work orders</p>
          </div>
          <div className="h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={jobsByStatus}
                  dataKey="count"
                  nameKey="status"
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={3}
                >
                  {jobsByStatus.map((entry) => (
                    <Cell key={entry.status} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 flex flex-wrap justify-center gap-3">
            {jobsByStatus.map((s) => (
              <div key={s.status} className="flex items-center gap-1.5 text-xs">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: s.fill }}
                />
                {s.status} ({s.count})
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border bg-card p-5 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <Clock className="h-4 w-4 text-primary" />
            <h2 className="font-semibold">Technician Status</h2>
          </div>
          <div className="space-y-3">
            {technicians.map((tech) => (
              <div
                key={tech.id}
                className="flex items-center justify-between rounded-lg border p-3"
              >
                <div className="flex items-center gap-3">
                  <Avatar className="h-9 w-9">
                    <AvatarFallback className="bg-primary/10 text-primary text-xs">
                      {tech.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-sm font-medium">{tech.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {tech.specialty}
                    </p>
                  </div>
                </div>
                <StatusBadge status={tech.status} />
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border bg-card p-5 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <Activity className="h-4 w-4 text-primary" />
            <h2 className="font-semibold">Recent Activities</h2>
          </div>
          <div className="space-y-4">
            {activities.slice(0, 6).map((act) => (
              <div key={act.id} className="flex gap-3">
                <div className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary" />
                <div className="flex-1 space-y-0.5">
                  <p className="text-sm">{act.message}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatDateTime(act.timestamp)} · {act.user}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function DispatcherDashboard() {
  const todayJobs = workOrders.filter((w) => w.scheduledDate === today);
  const unassigned = workOrders.filter(
    (w) => !w.technicianId && w.status === "Pending"
  );
  const availableTechs = technicians.filter((t) => t.status === "Available");
  const newLeads = leads.filter((l) => l.status === "New" || l.status === "Contacted");
  const highPriority = workOrders.filter(
    (w) => w.priority === "High" && w.status !== "Completed"
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dispatch Board</h1>
        <p className="text-muted-foreground">
          Assign jobs, manage schedule, and keep the field team moving.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Today's Jobs"
          value={todayJobs.length}
          icon={CalendarDays}
          description="Need coverage today"
        />
        <StatCard
          title="Unassigned"
          value={unassigned.length}
          icon={AlertTriangle}
          description="Waiting for a technician"
        />
        <StatCard
          title="Available Techs"
          value={availableTechs.length}
          icon={Users}
          description="Ready for assignment"
        />
        <StatCard
          title="Open Leads"
          value={newLeads.length}
          icon={UserPlus}
          description="Need follow-up"
        />
      </div>

      {highPriority.length > 0 && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 dark:border-rose-900 dark:bg-rose-950/40">
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle className="h-4 w-4 text-rose-600" />
            <h2 className="font-semibold text-rose-800 dark:text-rose-300">
              High Priority — Action Needed
            </h2>
          </div>
          <div className="space-y-2">
            {highPriority.map((job) => (
              <div
                key={job.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white/80 p-3 text-sm dark:bg-background/50"
              >
                <div>
                  <p className="font-medium">{job.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {job.customerName} · {job.scheduledTime}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={job.status} />
                  <span className="text-xs text-muted-foreground">
                    {job.technicianName || "Unassigned"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border bg-card shadow-sm">
          <div className="flex items-center justify-between border-b p-5">
            <div>
              <h2 className="font-semibold">Today&apos;s Schedule</h2>
              <p className="text-sm text-muted-foreground">
                {todayJobs.length} jobs · July 18
              </p>
            </div>
            <Link
              href="/scheduling"
              className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
            >
              Open Calendar
            </Link>
          </div>
          <div className="divide-y">
            {todayJobs.map((job) => (
              <div key={job.id} className="flex items-start gap-3 p-4">
                <div className="rounded-md bg-primary/10 px-2 py-1 text-xs font-semibold text-primary">
                  {job.scheduledTime}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm">{job.title}</p>
                  <p className="text-xs text-muted-foreground truncate">
                    {job.customerName} · {job.address}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <StatusBadge status={job.priority} />
                  <span className="text-xs text-muted-foreground">
                    {job.technicianName || "Assign"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-xl border bg-card p-5 shadow-sm">
            <h2 className="font-semibold mb-3">Technician Availability</h2>
            <div className="space-y-2">
              {technicians.map((tech) => (
                <div
                  key={tech.id}
                  className="flex items-center justify-between rounded-lg border p-3"
                >
                  <div>
                    <p className="text-sm font-medium">{tech.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {tech.specialty}
                    </p>
                  </div>
                  <StatusBadge status={tech.status} />
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border bg-card p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-semibold">Unassigned Jobs</h2>
              <Link
                href="/work-orders"
                className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
              >
                Manage
              </Link>
            </div>
            {unassigned.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                All jobs are assigned. Nice work!
              </p>
            ) : (
              <div className="space-y-2">
                {unassigned.map((job) => (
                  <div
                    key={job.id}
                    className="rounded-lg border border-dashed p-3 text-sm"
                  >
                    <p className="font-medium">{job.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {job.customerName} · {job.scheduledDate}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function TechnicianDashboard() {
  const { user } = useAuth();
  const techId = user?.id || "t1";
  const myJobs = workOrders.filter((w) => w.technicianId === techId);
  const todayJobs = myJobs.filter((w) => w.scheduledDate === today);
  const inProgress = myJobs.filter((w) => w.status === "In Progress");
  const pending = myJobs.filter((w) => w.status === "Pending");
  const completed = myJobs.filter((w) => w.status === "Completed");
  const tech = technicians.find((t) => t.id === techId);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Hey {user?.name.split(" ")[0]}
        </h1>
        <p className="text-muted-foreground">
          Your field jobs for today — stay safe out there.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Today's Jobs"
          value={todayJobs.length}
          icon={CalendarDays}
        />
        <StatCard
          title="In Progress"
          value={inProgress.length}
          icon={Briefcase}
        />
        <StatCard title="Pending" value={pending.length} icon={Clock} />
        <StatCard
          title="Completed"
          value={completed.length}
          icon={ClipboardList}
          description={tech ? `Rating ${tech.rating} ★` : undefined}
        />
      </div>

      <div className="rounded-xl border bg-card shadow-sm">
        <div className="flex items-center justify-between border-b p-5">
          <div>
            <h2 className="font-semibold">My Jobs Today</h2>
            <p className="text-sm text-muted-foreground">
              July 18, 2026 · {todayJobs.length} assigned
            </p>
          </div>
          <Link
            href="/my-jobs"
            className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
          >
            All My Jobs
          </Link>
        </div>
        {todayJobs.length === 0 ? (
          <p className="p-8 text-center text-sm text-muted-foreground">
            No jobs scheduled for you today.
          </p>
        ) : (
          <div className="divide-y">
            {todayJobs.map((job) => (
              <div key={job.id} className="p-5 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <StatusBadge status={job.status} />
                      <StatusBadge status={job.priority} />
                    </div>
                    <h3 className="font-semibold">{job.title}</h3>
                    <p className="text-sm text-muted-foreground">
                      {job.customerName}
                    </p>
                  </div>
                  <div className="text-right text-sm">
                    <p className="font-semibold text-primary">
                      {job.scheduledTime}
                    </p>
                    <p className="text-muted-foreground">
                      {formatCurrency(job.estimatedCost)}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2 text-sm text-muted-foreground">
                  <MapPin className="h-4 w-4 mt-0.5 shrink-0" />
                  {job.address}
                </div>
                <p className="text-sm">{job.description}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="rounded-xl border bg-card p-5 shadow-sm">
        <h2 className="font-semibold mb-3">Upcoming This Week</h2>
        <div className="space-y-2">
          {myJobs
            .filter((w) => w.scheduledDate > today && w.status !== "Completed")
            .map((job) => (
              <div
                key={job.id}
                className="flex items-center justify-between rounded-lg border p-3 text-sm"
              >
                <div>
                  <p className="font-medium">{job.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {job.scheduledDate} · {job.scheduledTime}
                  </p>
                </div>
                <StatusBadge status={job.priority} />
              </div>
            ))}
          {myJobs.filter(
            (w) => w.scheduledDate > today && w.status !== "Completed"
          ).length === 0 && (
            <p className="text-sm text-muted-foreground">
              No upcoming jobs scheduled yet.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { role } = useAuth();

  if (role === "Dispatcher") return <DispatcherDashboard />;
  if (role === "Technician") return <TechnicianDashboard />;
  return <AdminDashboard />;
}
