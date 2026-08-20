"use client";

import { useState, useMemo } from "react";
import { Plus, Search, MoreHorizontal, FileDown, ArrowRightLeft, Sparkles } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { StatusBadge } from "@/components/shared/status-badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  quotations as initialQuotations,
  customers,
  formatCurrency,
  formatDate,
} from "@/lib/data";
import { generateQuotationDescription } from "@/lib/ai";
import type { Quotation, QuotationStatus } from "@/lib/types";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export default function QuotationsPage() {
  const [quotations, setQuotations] = useState<Quotation[]>(initialQuotations);
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [viewQuote, setViewQuote] = useState<Quotation | null>(null);
  const [form, setForm] = useState({
    customerId: "",
    title: "",
    notes: "",
    description: "",
    itemDesc: "",
    itemQty: "1",
    itemPrice: "",
    validUntil: "2026-08-15",
  });

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return quotations.filter(
      (qt) =>
        !q ||
        qt.title.toLowerCase().includes(q) ||
        qt.customerName.toLowerCase().includes(q)
    );
  }, [quotations, search]);

  function openCreate() {
    setForm({
      customerId: customers[0]?.id || "",
      title: "",
      notes: "",
      description: "",
      itemDesc: "Service Labor",
      itemQty: "1",
      itemPrice: "250",
      validUntil: "2026-08-15",
    });
    setDialogOpen(true);
  }

  function handleAIDescription() {
    const customer = customers.find((c) => c.id === form.customerId);
    const desc = generateQuotationDescription(
      form.title || "hvac",
      customer?.name || "Customer"
    );
    setForm({ ...form, notes: desc });
    toast.success("AI description generated");
  }

  function handleSave() {
    if (!form.title || !form.customerId) {
      toast.error("Title and customer are required");
      return;
    }
    const customer = customers.find((c) => c.id === form.customerId);
    const qty = Number(form.itemQty) || 1;
    const price = Number(form.itemPrice) || 0;
    const total = qty * price;

    const newQuote: Quotation = {
      id: `q${Date.now()}`,
      customerId: form.customerId,
      customerName: customer?.name || "",
      title: form.title,
      items: [
        {
          description: form.itemDesc || form.title,
          quantity: qty,
          unitPrice: price,
        },
      ],
      status: "Draft",
      validUntil: form.validUntil,
      notes: form.notes,
      createdAt: new Date().toISOString().slice(0, 10),
      total,
    };
    setQuotations((prev) => [newQuote, ...prev]);
    toast.success("Quotation created");
    setDialogOpen(false);
  }

  function convertToInvoice(q: Quotation) {
    setQuotations((prev) =>
      prev.map((qt) =>
        qt.id === q.id ? { ...qt, status: "Converted" as QuotationStatus } : qt
      )
    );
    toast.success(`Converted to invoice — redirecting to Invoices`);
    setTimeout(() => {
      window.location.href = "/invoices";
    }, 1000);
  }

  function downloadPDF(q: Quotation) {
    const win = window.open("", "_blank");
    if (!win) return;
    win.document.write(`
      <html><head><title>${q.id.toUpperCase()} — ${q.title}</title>
      <style>
        body { font-family: system-ui, sans-serif; padding: 40px; color: #1a1a1a; }
        h1 { color: #2563eb; margin-bottom: 4px; }
        .meta { color: #666; margin-bottom: 32px; }
        table { width: 100%; border-collapse: collapse; margin: 24px 0; }
        th, td { text-align: left; padding: 10px; border-bottom: 1px solid #e5e5e5; }
        th { background: #f8fafc; }
        .total { font-size: 1.25rem; font-weight: bold; text-align: right; }
        .notes { margin-top: 24px; padding: 16px; background: #f8fafc; border-radius: 8px; }
      </style></head><body>
        <h1>FieldFlow</h1>
        <p class="meta">Quotation ${q.id.toUpperCase()} · ${formatDate(q.createdAt)}</p>
        <h2>${q.title}</h2>
        <p><strong>Customer:</strong> ${q.customerName}<br/>
        <strong>Valid Until:</strong> ${formatDate(q.validUntil)}<br/>
        <strong>Status:</strong> ${q.status}</p>
        <table>
          <thead><tr><th>Description</th><th>Qty</th><th>Unit Price</th><th>Amount</th></tr></thead>
          <tbody>
            ${q.items
              .map(
                (i) =>
                  `<tr><td>${i.description}</td><td>${i.quantity}</td><td>${formatCurrency(i.unitPrice)}</td><td>${formatCurrency(i.quantity * i.unitPrice)}</td></tr>`
              )
              .join("")}
          </tbody>
        </table>
        <p class="total">Total: ${formatCurrency(q.total)}</p>
        ${q.notes ? `<div class="notes"><strong>Notes</strong><p>${q.notes}</p></div>` : ""}
        <script>window.print()</script>
      </body></html>
    `);
    win.document.close();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Quotations</h1>
          <p className="text-muted-foreground">
            Create proposals and convert them to invoices.
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="mr-2 h-4 w-4" />
          New Quotation
        </Button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search quotations..."
          className="pl-9"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/40 text-left text-muted-foreground">
                <th className="px-5 py-3 font-medium">ID</th>
                <th className="px-5 py-3 font-medium">Title</th>
                <th className="px-5 py-3 font-medium">Customer</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium">Valid Until</th>
                <th className="px-5 py-3 font-medium">Total</th>
                <th className="px-5 py-3 font-medium w-12" />
              </tr>
            </thead>
            <tbody>
              {filtered.map((q) => (
                <tr key={q.id} className="border-b last:border-0 hover:bg-muted/30">
                  <td className="px-5 py-3 font-mono text-xs">
                    {q.id.toUpperCase()}
                  </td>
                  <td className="px-5 py-3 font-medium">{q.title}</td>
                  <td className="px-5 py-3">{q.customerName}</td>
                  <td className="px-5 py-3">
                    <StatusBadge status={q.status} />
                  </td>
                  <td className="px-5 py-3">{formatDate(q.validUntil)}</td>
                  <td className="px-5 py-3 font-medium">
                    {formatCurrency(q.total)}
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
                        <DropdownMenuItem onClick={() => setViewQuote(q)}>
                          View Details
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => downloadPDF(q)}>
                          <FileDown className="mr-2 h-4 w-4" /> Download PDF
                        </DropdownMenuItem>
                        {q.status !== "Converted" && q.status !== "Rejected" && (
                          <DropdownMenuItem onClick={() => convertToInvoice(q)}>
                            <ArrowRightLeft className="mr-2 h-4 w-4" /> Convert to Invoice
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

      {/* Create dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>New Quotation</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-2 max-h-[60vh] overflow-y-auto">
            <div className="space-y-2">
              <Label>Customer</Label>
              <Select
                value={form.customerId}
                onValueChange={(v) => v && setForm({ ...form, customerId: v })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {customers.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Title</Label>
              <Input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. HVAC Maintenance Package"
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-2 sm:col-span-1">
                <Label>Item</Label>
                <Input
                  value={form.itemDesc}
                  onChange={(e) => setForm({ ...form, itemDesc: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Qty</Label>
                <Input
                  type="number"
                  value={form.itemQty}
                  onChange={(e) => setForm({ ...form, itemQty: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Unit Price</Label>
                <Input
                  type="number"
                  value={form.itemPrice}
                  onChange={(e) => setForm({ ...form, itemPrice: e.target.value })}
                />
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>Notes / Description</Label>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleAIDescription}
                >
                  <Sparkles className="mr-1 h-3.5 w-3.5" /> AI Generate
                </Button>
              </div>
              <Textarea
                rows={4}
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Valid Until</Label>
              <Input
                type="date"
                value={form.validUntil}
                onChange={(e) => setForm({ ...form, validUntil: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave}>Create Quotation</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View dialog */}
      <Dialog open={!!viewQuote} onOpenChange={() => setViewQuote(null)}>
        <DialogContent className="sm:max-w-lg">
          {viewQuote && (
            <>
              <DialogHeader>
                <DialogTitle>{viewQuote.title}</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <StatusBadge status={viewQuote.status} />
                  <span className="text-sm text-muted-foreground">
                    {viewQuote.customerName}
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
                    {viewQuote.items.map((item, i) => (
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
                  Total: {formatCurrency(viewQuote.total)}
                </p>
                {viewQuote.notes && (
                  <p className="text-sm text-muted-foreground rounded-lg bg-muted/50 p-3">
                    {viewQuote.notes}
                  </p>
                )}
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => downloadPDF(viewQuote)}>
                  <FileDown className="mr-2 h-4 w-4" /> PDF
                </Button>
                <Button onClick={() => setViewQuote(null)}>Close</Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
