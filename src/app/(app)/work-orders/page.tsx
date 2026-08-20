"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { Plus, Search, MoreHorizontal, Eye, Pencil, Trash2, ImageIcon } from "lucide-react";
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
  workOrders as initialOrders,
  customers,
  technicians,
  formatCurrency,
  formatDate,
} from "@/lib/data";
import type { WorkOrder, Priority, JobStatus } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export default function WorkOrdersPage() {
  const router = useRouter();
  const [orders, setOrders] = useState<WorkOrder[]>(initialOrders);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<WorkOrder | null>(null);
  const [form, setForm] = useState({
    title: "",
    customerId: "",
    technicianId: "",
    priority: "Medium" as Priority,
    status: "Pending" as JobStatus,
    scheduledDate: "",
    scheduledTime: "09:00",
    address: "",
    description: "",
    estimatedCost: "",
    note: "",
  });

  const filtered = useMemo(() => {
    return orders.filter((o) => {
      const q = search.toLowerCase();
      const match =
        !q ||
        o.title.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        (o.technicianName || "").toLowerCase().includes(q);
      const matchStatus = statusFilter === "all" || o.status === statusFilter;
      return match && matchStatus;
    });
  }, [orders, search, statusFilter]);

  function openCreate() {
    setEditing(null);
    setForm({
      title: "",
      customerId: customers[0]?.id || "",
      technicianId: "",
      priority: "Medium",
      status: "Pending",
      scheduledDate: "2026-07-18",
      scheduledTime: "09:00",
      address: "",
      description: "",
      estimatedCost: "",
      note: "",
    });
    setDialogOpen(true);
  }

  function openEdit(o: WorkOrder) {
    setEditing(o);
    setForm({
      title: o.title,
      customerId: o.customerId,
      technicianId: o.technicianId || "",
      priority: o.priority,
      status: o.status,
      scheduledDate: o.scheduledDate,
      scheduledTime: o.scheduledTime,
      address: o.address,
      description: o.description,
      estimatedCost: String(o.estimatedCost),
      note: "",
    });
    setDialogOpen(true);
  }

  function handleSave() {
    if (!form.title || !form.customerId) {
      toast.error("Title and customer are required");
      return;
    }
    const customer = customers.find((c) => c.id === form.customerId);
    const tech = technicians.find((t) => t.id === form.technicianId);

    if (editing) {
      setOrders((prev) =>
        prev.map((o) =>
          o.id === editing.id
            ? {
                ...o,
                title: form.title,
                customerId: form.customerId,
                customerName: customer?.name || o.customerName,
                technicianId: tech?.id,
                technicianName: tech?.name,
                priority: form.priority,
                status: form.status,
                scheduledDate: form.scheduledDate,
                scheduledTime: form.scheduledTime,
                address: form.address || o.address,
                description: form.description,
                estimatedCost: Number(form.estimatedCost) || o.estimatedCost,
                notes: form.note
                  ? [...o.notes, form.note]
                  : o.notes,
              }
            : o
        )
      );
      toast.success("Work order updated");
    } else {
      const newOrder: WorkOrder = {
        id: `wo${Date.now()}`,
        title: form.title,
        customerId: form.customerId,
        customerName: customer?.name || "",
        technicianId: tech?.id,
        technicianName: tech?.name,
        priority: form.priority,
        status: form.status,
        scheduledDate: form.scheduledDate,
        scheduledTime: form.scheduledTime,
        address: form.address || customer?.address || "",
        description: form.description,
        notes: form.note ? [form.note] : [],
        photos: [],
        estimatedCost: Number(form.estimatedCost) || 0,
        createdAt: new Date().toISOString().slice(0, 10),
      };
      setOrders((prev) => [newOrder, ...prev]);
      toast.success("Work order created");
    }
    setDialogOpen(false);
  }

  function handleDelete(id: string) {
    setOrders((prev) => prev.filter((o) => o.id !== id));
    toast.success("Work order deleted");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Work Orders</h1>
          <p className="text-muted-foreground">
            Create, assign, and track field service jobs.
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="mr-2 h-4 w-4" />
          Create Work Order
        </Button>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search work orders..."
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
            <SelectItem value="Pending">Pending</SelectItem>
            <SelectItem value="In Progress">In Progress</SelectItem>
            <SelectItem value="Completed">Completed</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/40 text-left text-muted-foreground">
                <th className="px-5 py-3 font-medium">Job</th>
                <th className="px-5 py-3 font-medium">Customer</th>
                <th className="px-5 py-3 font-medium">Technician</th>
                <th className="px-5 py-3 font-medium">Schedule</th>
                <th className="px-5 py-3 font-medium">Priority</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium">Est. Cost</th>
                <th className="px-5 py-3 font-medium w-12" />
              </tr>
            </thead>
            <tbody>
              {filtered.map((o) => (
                <tr key={o.id} className="border-b last:border-0 hover:bg-muted/30">
                  <td className="px-5 py-3">
                    <Link
                      href={`/work-orders/${o.id}`}
                      className="font-medium text-primary hover:underline"
                    >
                      {o.title}
                    </Link>
                    {o.notes.length > 0 && (
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {o.notes.length} note{o.notes.length > 1 ? "s" : ""}
                      </p>
                    )}
                  </td>
                  <td className="px-5 py-3">{o.customerName}</td>
                  <td className="px-5 py-3">
                    {o.technicianName || (
                      <span className="text-muted-foreground">Unassigned</span>
                    )}
                  </td>
                  <td className="px-5 py-3">
                    <p>{formatDate(o.scheduledDate)}</p>
                    <p className="text-xs text-muted-foreground">
                      {o.scheduledTime}
                    </p>
                  </td>
                  <td className="px-5 py-3">
                    <StatusBadge status={o.priority} />
                  </td>
                  <td className="px-5 py-3">
                    <StatusBadge status={o.status} />
                  </td>
                  <td className="px-5 py-3 font-medium">
                    {formatCurrency(o.estimatedCost)}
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
                        <DropdownMenuItem
                          onClick={() => router.push(`/work-orders/${o.id}`)}
                        >
                          <Eye className="mr-2 h-4 w-4" /> View
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => openEdit(o)}>
                          <Pencil className="mr-2 h-4 w-4" /> Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="text-destructive"
                          onClick={() => handleDelete(o.id)}
                        >
                          <Trash2 className="mr-2 h-4 w-4" /> Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editing ? "Edit Work Order" : "Create Work Order"}
            </DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-2 max-h-[60vh] overflow-y-auto">
            <div className="space-y-2">
              <Label>Title *</Label>
              <Input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Customer *</Label>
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
                <Label>Technician</Label>
                <Select
                  value={form.technicianId || "none"}
                  onValueChange={(v) =>
                    v && setForm({ ...form, technicianId: v === "none" ? "" : v })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Assign..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Unassigned</SelectItem>
                    {technicians.map((t) => (
                      <SelectItem key={t.id} value={t.id}>
                        {t.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Priority</Label>
                <Select
                  value={form.priority}
                  onValueChange={(v) =>
                    v && setForm({ ...form, priority: v as Priority })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Low">Low</SelectItem>
                    <SelectItem value="Medium">Medium</SelectItem>
                    <SelectItem value="High">High</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <Select
                  value={form.status}
                  onValueChange={(v) =>
                    v && setForm({ ...form, status: v as JobStatus })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Pending">Pending</SelectItem>
                    <SelectItem value="In Progress">In Progress</SelectItem>
                    <SelectItem value="Completed">Completed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Date</Label>
                <Input
                  type="date"
                  value={form.scheduledDate}
                  onChange={(e) =>
                    setForm({ ...form, scheduledDate: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>Time</Label>
                <Input
                  type="time"
                  value={form.scheduledTime}
                  onChange={(e) =>
                    setForm({ ...form, scheduledTime: e.target.value })
                  }
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Address</Label>
              <Input
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea
                rows={2}
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Est. Cost ($)</Label>
                <Input
                  type="number"
                  value={form.estimatedCost}
                  onChange={(e) =>
                    setForm({ ...form, estimatedCost: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label className="flex items-center gap-1">
                  <ImageIcon className="h-3.5 w-3.5" /> Photos
                </Label>
                <Input type="file" accept="image/*" multiple disabled className="text-xs" />
                <p className="text-[10px] text-muted-foreground">Demo — upload disabled</p>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Add Note</Label>
              <Textarea
                rows={2}
                value={form.note}
                onChange={(e) => setForm({ ...form, note: e.target.value })}
                placeholder="Job notes..."
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave}>
              {editing ? "Save Changes" : "Create Work Order"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
