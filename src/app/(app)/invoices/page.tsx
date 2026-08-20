"use client";

import { useState, useMemo } from "react";
import { Search, MoreHorizontal, FileDown, CheckCircle } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StatusBadge } from "@/components/shared/status-badge";
import { StatCard } from "@/components/shared/stat-card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  invoices as initialInvoices,
  formatCurrency,
  formatDate,
} from "@/lib/data";
import type { Invoice, InvoiceStatus } from "@/lib/types";
import { DollarSign, Clock, AlertTriangle, FileText } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState<Invoice[]>(initialInvoices);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [viewInv, setViewInv] = useState<Invoice | null>(null);

  const filtered = useMemo(() => {
    return invoices.filter((inv) => {
      const q = search.toLowerCase();
      const match =
        !q ||
        inv.title.toLowerCase().includes(q) ||
        inv.customerName.toLowerCase().includes(q) ||
        inv.id.toLowerCase().includes(q);
      const matchStatus = statusFilter === "all" || inv.status === statusFilter;
      return match && matchStatus;
    });
  }, [invoices, search, statusFilter]);

  const paid = invoices
    .filter((i) => i.status === "Paid")
    .reduce((s, i) => s + i.total, 0);
  const outstanding = invoices
    .filter((i) => i.status === "Sent" || i.status === "Overdue")
    .reduce((s, i) => s + i.total, 0);
  const overdueCount = invoices.filter((i) => i.status === "Overdue").length;

  function markPaid(id: string) {
    setInvoices((prev) =>
      prev.map((inv) =>
        inv.id === id
          ? {
              ...inv,
              status: "Paid" as InvoiceStatus,
              paidAt: new Date().toISOString().slice(0, 10),
            }
          : inv
      )
    );
    toast.success("Invoice marked as paid");
  }

  function downloadPDF(inv: Invoice) {
    const win = window.open("", "_blank");
    if (!win) return;
    win.document.write(`
      <html><head><title>${inv.id.toUpperCase()} — Invoice</title>
      <style>
        body { font-family: system-ui, sans-serif; padding: 40px; color: #1a1a1a; }
        h1 { color: #2563eb; margin-bottom: 4px; }
        .meta { color: #666; margin-bottom: 32px; }
        table { width: 100%; border-collapse: collapse; margin: 24px 0; }
        th, td { text-align: left; padding: 10px; border-bottom: 1px solid #e5e5e5; }
        th { background: #f8fafc; }
        .total { font-size: 1.25rem; font-weight: bold; text-align: right; }
        .status { display: inline-block; padding: 4px 12px; border-radius: 999px; background: #dbeafe; color: #1d4ed8; font-size: 12px; }
      </style></head><body>
        <h1>FieldFlow</h1>
        <p class="meta">Invoice ${inv.id.toUpperCase()} · ${formatDate(inv.createdAt)}</p>
        <span class="status">${inv.status}</span>
        <h2 style="margin-top:16px">${inv.title}</h2>
        <p><strong>Bill To:</strong> ${inv.customerName}<br/>
        <strong>Due Date:</strong> ${formatDate(inv.dueDate)}
        ${inv.paidAt ? `<br/><strong>Paid:</strong> ${formatDate(inv.paidAt)}` : ""}</p>
        <table>
          <thead><tr><th>Description</th><th>Qty</th><th>Unit Price</th><th>Amount</th></tr></thead>
          <tbody>
            ${inv.items
              .map(
                (i) =>
                  `<tr><td>${i.description}</td><td>${i.quantity}</td><td>${formatCurrency(i.unitPrice)}</td><td>${formatCurrency(i.quantity * i.unitPrice)}</td></tr>`
              )
              .join("")}
          </tbody>
        </table>
        <p class="total">Total Due: ${formatCurrency(inv.total)}</p>
        <script>window.print()</script>
      </body></html>
    `);
    win.document.close();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Invoices</h1>
        <p className="text-muted-foreground">
          Track billing, payments, and outstanding balances.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Invoiced"
          value={formatCurrency(invoices.reduce((s, i) => s + i.total, 0))}
          icon={FileText}
        />
        <StatCard
          title="Paid"
          value={formatCurrency(paid)}
          icon={DollarSign}
        />
        <StatCard
          title="Outstanding"
          value={formatCurrency(outstanding)}
          icon={Clock}
        />
        <StatCard
          title="Overdue"
          value={overdueCount}
          icon={AlertTriangle}
          description="Require follow-up"
        />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search invoices..."
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select value={statusFilter} onValueChange={(v) => v && setStatusFilter(v)}>
          <SelectTrigger className="w-full sm:w-[180px]">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="Draft">Draft</SelectItem>
            <SelectItem value="Sent">Sent</SelectItem>
            <SelectItem value="Paid">Paid</SelectItem>
            <SelectItem value="Overdue">Overdue</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/40 text-left text-muted-foreground">
                <th className="px-5 py-3 font-medium">Invoice</th>
                <th className="px-5 py-3 font-medium">Customer</th>
                <th className="px-5 py-3 font-medium">Title</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium">Due Date</th>
                <th className="px-5 py-3 font-medium">Amount</th>
                <th className="px-5 py-3 font-medium w-12" />
              </tr>
            </thead>
            <tbody>
              {filtered.map((inv) => (
                <tr key={inv.id} className="border-b last:border-0 hover:bg-muted/30">
                  <td className="px-5 py-3 font-mono text-xs">
                    {inv.id.toUpperCase()}
                  </td>
                  <td className="px-5 py-3">{inv.customerName}</td>
                  <td className="px-5 py-3 font-medium">{inv.title}</td>
                  <td className="px-5 py-3">
                    <StatusBadge status={inv.status} />
                  </td>
                  <td className="px-5 py-3">{formatDate(inv.dueDate)}</td>
                  <td className="px-5 py-3 font-medium">
                    {formatCurrency(inv.total)}
                  </td>
                  <td className="px-5 py-3">
                    <DropdownMenu>
                      <DropdownMenuTrigger
                        className={cn(
                          buttonVariants({ variant: "ghost", size: "icon" }),
                          "h-8 w-8"
                        )}
                      >
                        <MoreHorizontal className="h-4 w-4" />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => setViewInv(inv)}>
                          View Details
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => downloadPDF(inv)}>
                          <FileDown className="mr-2 h-4 w-4" /> Download PDF
                        </DropdownMenuItem>
                        {inv.status !== "Paid" && (
                          <DropdownMenuItem onClick={() => markPaid(inv.id)}>
                            <CheckCircle className="mr-2 h-4 w-4" /> Mark as Paid
                          </DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Dialog open={!!viewInv} onOpenChange={() => setViewInv(null)}>
        <DialogContent className="sm:max-w-lg">
          {viewInv && (
            <>
              <DialogHeader>
                <DialogTitle>
                  {viewInv.id.toUpperCase()} — {viewInv.title}
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <StatusBadge status={viewInv.status} />
                  <span className="text-sm text-muted-foreground">
                    {viewInv.customerName}
                  </span>
                </div>
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b text-left text-muted-foreground">
                      <th className="py-2">Description</th>
                      <th className="py-2">Qty</th>
                      <th className="py-2">Price</th>
                      <th className="py-2 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {viewInv.items.map((item, i) => (
                      <tr key={i} className="border-b">
                        <td className="py-2">{item.description}</td>
                        <td className="py-2">{item.quantity}</td>
                        <td className="py-2">
                          {formatCurrency(item.unitPrice)}
                        </td>
                        <td className="py-2 text-right">
                          {formatCurrency(item.quantity * item.unitPrice)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="text-right text-lg font-bold">
                  Total: {formatCurrency(viewInv.total)}
                </p>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => downloadPDF(viewInv)}>
                  <FileDown className="mr-2 h-4 w-4" /> PDF
                </Button>
                <Button onClick={() => setViewInv(null)}>Close</Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
