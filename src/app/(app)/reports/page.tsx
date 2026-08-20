"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  Legend,
  Cell,
} from "recharts";
import { StatCard } from "@/components/shared/stat-card";
import {
  revenueByMonth,
  jobsByStatus,
  technicianPerformance,
  workOrders,
  invoices,
  formatCurrency,
} from "@/lib/data";
import {
  DollarSign,
  ClipboardList,
  TrendingUp,
  Users,
} from "lucide-react";

export default function ReportsPage() {
  const totalRevenue = revenueByMonth.reduce((s, m) => s + m.revenue, 0);
  const totalJobs = revenueByMonth.reduce((s, m) => s + m.jobs, 0);
  const avgJobValue = Math.round(totalRevenue / totalJobs);
  const completionRate = Math.round(
    (workOrders.filter((w) => w.status === "Completed").length /
      workOrders.length) *
      100
  );
  const paidInvoices = invoices
    .filter((i) => i.status === "Paid")
    .reduce((s, i) => s + i.total, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Reports</h1>
        <p className="text-muted-foreground">
          Revenue, job performance, and technician analytics.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="YTD Revenue"
          value={formatCurrency(totalRevenue)}
          icon={DollarSign}
          trend={{ value: "18% YoY", positive: true }}
        />
        <StatCard
          title="Total Jobs"
          value={totalJobs}
          icon={ClipboardList}
          description="Across all months"
        />
        <StatCard
          title="Avg Job Value"
          value={formatCurrency(avgJobValue)}
          icon={TrendingUp}
        />
        <StatCard
          title="Completion Rate"
          value={`${completionRate}%`}
          icon={Users}
          description={`${formatCurrency(paidInvoices)} collected`}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border bg-card p-5 shadow-sm">
          <h2 className="font-semibold mb-1">Monthly Revenue</h2>
          <p className="text-sm text-muted-foreground mb-4">
            Revenue and job volume by month
          </p>
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={revenueByMonth}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis
                  dataKey="month"
                  tick={{ fill: "currentColor", opacity: 0.5, fontSize: 12 }}
                />
                <YAxis
                  yAxisId="left"
                  tick={{ fill: "currentColor", opacity: 0.5, fontSize: 12 }}
                  tickFormatter={(v) => `$${v / 1000}k`}
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  tick={{ fill: "currentColor", opacity: 0.5, fontSize: 12 }}
                />
                <Tooltip
                  formatter={(value, name) => [
                    name === "revenue"
                      ? formatCurrency(Number(value))
                      : value,
                    name === "revenue" ? "Revenue" : "Jobs",
                  ]}
                />
                <Legend />
                <Bar
                  yAxisId="left"
                  dataKey="revenue"
                  fill="#3b82f6"
                  radius={[4, 4, 0, 0]}
                  name="Revenue"
                />
                <Bar
                  yAxisId="right"
                  dataKey="jobs"
                  fill="#93c5fd"
                  radius={[4, 4, 0, 0]}
                  name="Jobs"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border bg-card p-5 shadow-sm">
          <h2 className="font-semibold mb-1">Job Status Summary</h2>
          <p className="text-sm text-muted-foreground mb-4">
            Current work order distribution
          </p>
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={jobsByStatus} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis type="number" tick={{ fill: "currentColor", opacity: 0.5, fontSize: 12 }} />
                <YAxis
                  dataKey="status"
                  type="category"
                  width={90}
                  tick={{ fill: "currentColor", opacity: 0.5, fontSize: 12 }}
                />
                <Tooltip />
                <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                  {jobsByStatus.map((entry) => (
                    <Cell key={entry.status} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {jobsByStatus.map((s) => (
              <div
                key={s.status}
                className="rounded-lg border p-3 text-center"
              >
                <p
                  className="text-2xl font-bold"
                  style={{ color: s.fill }}
                >
                  {s.count}
                </p>
                <p className="text-xs text-muted-foreground">{s.status}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="rounded-xl border bg-card p-5 shadow-sm">
        <h2 className="font-semibold mb-1">Technician Performance</h2>
        <p className="text-sm text-muted-foreground mb-4">
          Jobs completed, revenue generated, and ratings
        </p>
        <div className="h-[280px] mb-6">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={technicianPerformance}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
              <XAxis
                dataKey="name"
                tick={{ fill: "currentColor", opacity: 0.5, fontSize: 12 }}
              />
              <YAxis
                tick={{ fill: "currentColor", opacity: 0.5, fontSize: 12 }}
              />
              <Tooltip
                formatter={(value, name) => [
                  name === "revenue"
                    ? formatCurrency(Number(value))
                    : value,
                  name === "revenue"
                    ? "Revenue"
                    : name === "jobs"
                    ? "Jobs"
                    : "Rating",
                ]}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="jobs"
                stroke="#3b82f6"
                strokeWidth={2}
                name="Jobs"
              />
              <Line
                type="monotone"
                dataKey="rating"
                stroke="#22c55e"
                strokeWidth={2}
                name="Rating"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/40 text-left text-muted-foreground">
                <th className="px-4 py-3 font-medium">Technician</th>
                <th className="px-4 py-3 font-medium">Jobs</th>
                <th className="px-4 py-3 font-medium">Revenue</th>
                <th className="px-4 py-3 font-medium">Rating</th>
                <th className="px-4 py-3 font-medium">Avg / Job</th>
              </tr>
            </thead>
            <tbody>
              {technicianPerformance.map((t) => (
                <tr key={t.name} className="border-b last:border-0">
                  <td className="px-4 py-3 font-medium">{t.name}</td>
                  <td className="px-4 py-3">{t.jobs}</td>
                  <td className="px-4 py-3">{formatCurrency(t.revenue)}</td>
                  <td className="px-4 py-3">
                    <span className="text-amber-500">★</span> {t.rating}
                  </td>
                  <td className="px-4 py-3">
                    {formatCurrency(Math.round(t.revenue / t.jobs))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
