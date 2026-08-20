"use client";

import { use } from "react";
import Link from "next/link";
import { ArrowLeft, Mail, Phone, MapPin, Building2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/shared/status-badge";
import {
  getCustomerById,
  getWorkOrdersByCustomer,
  getInvoicesByCustomer,
  formatCurrency,
  formatDate,
} from "@/lib/data";
import { summarizeCustomerHistory } from "@/lib/ai";
import { useState } from "react";

export default function CustomerProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const customer = getCustomerById(id);
  const orders = getWorkOrdersByCustomer(id);
  const invoices = getInvoicesByCustomer(id);
  const [summary, setSummary] = useState("");
  const [loading, setLoading] = useState(false);

  if (!customer) {
    return (
      <div className="space-y-4">
        <Link
          href="/customers"
          className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="mr-2 h-4 w-4" /> Back
        </Link>
        <p>Customer not found.</p>
      </div>
    );
  }

  function generateSummary() {
    setLoading(true);
    setTimeout(() => {
      setSummary(
        summarizeCustomerHistory(
          customer!.name,
          customer!.jobsCount,
          customer!.totalSpent,
          customer!.notes
        )
      );
      setLoading(false);
    }, 600);
  }

  return (
    <div className="space-y-6">
      <Link
        href="/customers"
        className="inline-flex items-center -ml-2 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="mr-2 h-4 w-4" /> Back to Customers
      </Link>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-1">
          <div className="rounded-xl border bg-card p-6 shadow-sm">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary text-xl font-bold">
              {customer.name
                .split(" ")
                .map((n) => n[0])
                .join("")}
            </div>
            <h1 className="text-xl font-bold">{customer.name}</h1>
            {customer.company && (
              <p className="flex items-center gap-1.5 text-sm text-muted-foreground mt-1">
                <Building2 className="h-3.5 w-3.5" />
                {customer.company}
              </p>
            )}
            <Badge variant="secondary" className="mt-3">
              {customer.type}
            </Badge>

            <div className="mt-6 space-y-3 text-sm">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Mail className="h-4 w-4" />
                <a href={`mailto:${customer.email}`} className="hover:text-primary">
                  {customer.email}
                </a>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Phone className="h-4 w-4" />
                {customer.phone}
              </div>
              <div className="flex items-start gap-2 text-muted-foreground">
                <MapPin className="h-4 w-4 mt-0.5" />
                <span>
                  {customer.address}
                  <br />
                  {customer.city}
                </span>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3 border-t pt-4">
              <div>
                <p className="text-xs text-muted-foreground">Total Spent</p>
                <p className="text-lg font-bold">
                  {formatCurrency(customer.totalSpent)}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Jobs</p>
                <p className="text-lg font-bold">{customer.jobsCount}</p>
              </div>
              <div className="col-span-2">
                <p className="text-xs text-muted-foreground">Customer Since</p>
                <p className="font-medium">{formatDate(customer.createdAt)}</p>
              </div>
            </div>

            {customer.notes && (
              <div className="mt-4 rounded-lg bg-muted/50 p-3 text-sm">
                <p className="text-xs font-medium text-muted-foreground mb-1">
                  Notes
                </p>
                {customer.notes}
              </div>
            )}
          </div>

          <div className="rounded-xl border bg-card p-5 shadow-sm">
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="h-4 w-4 text-primary" />
              <h2 className="font-semibold">AI Summary</h2>
            </div>
            {summary ? (
              <div className="prose prose-sm dark:prose-invert max-w-none whitespace-pre-wrap text-sm">
                {summary}
              </div>
            ) : (
              <Button
                variant="outline"
                className="w-full"
                onClick={generateSummary}
                disabled={loading}
              >
                <Sparkles className="mr-2 h-4 w-4" />
                {loading ? "Generating..." : "Summarize History"}
              </Button>
            )}
          </div>
        </div>

        <div className="space-y-6 lg:col-span-2">
          <div className="rounded-xl border bg-card shadow-sm">
            <div className="border-b p-5">
              <h2 className="font-semibold">Service History</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/40 text-left text-muted-foreground">
                    <th className="px-5 py-3 font-medium">Job</th>
                    <th className="px-5 py-3 font-medium">Date</th>
                    <th className="px-5 py-3 font-medium">Technician</th>
                    <th className="px-5 py-3 font-medium">Status</th>
                    <th className="px-5 py-3 font-medium">Cost</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-5 py-8 text-center text-muted-foreground">
                        No work orders yet.
                      </td>
                    </tr>
                  ) : (
                    orders.map((wo) => (
                      <tr key={wo.id} className="border-b last:border-0">
                        <td className="px-5 py-3 font-medium">{wo.title}</td>
                        <td className="px-5 py-3">{formatDate(wo.scheduledDate)}</td>
                        <td className="px-5 py-3">
                          {wo.technicianName || "—"}
                        </td>
                        <td className="px-5 py-3">
                          <StatusBadge status={wo.status} />
                        </td>
                        <td className="px-5 py-3">
                          {formatCurrency(wo.estimatedCost)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="rounded-xl border bg-card shadow-sm">
            <div className="border-b p-5">
              <h2 className="font-semibold">Invoices</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/40 text-left text-muted-foreground">
                    <th className="px-5 py-3 font-medium">Invoice</th>
                    <th className="px-5 py-3 font-medium">Title</th>
                    <th className="px-5 py-3 font-medium">Status</th>
                    <th className="px-5 py-3 font-medium">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {invoices.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-5 py-8 text-center text-muted-foreground">
                        No invoices yet.
                      </td>
                    </tr>
                  ) : (
                    invoices.map((inv) => (
                      <tr key={inv.id} className="border-b last:border-0">
                        <td className="px-5 py-3 font-medium">
                          {inv.id.toUpperCase()}
                        </td>
                        <td className="px-5 py-3">{inv.title}</td>
                        <td className="px-5 py-3">
                          <StatusBadge status={inv.status} />
                        </td>
                        <td className="px-5 py-3 font-medium">
                          {formatCurrency(inv.total)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
