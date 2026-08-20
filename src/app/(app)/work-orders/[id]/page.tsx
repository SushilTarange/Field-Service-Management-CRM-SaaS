"use client";

import { use } from "react";
import Link from "next/link";
import { ArrowLeft, MapPin, User, Clock, StickyNote } from "lucide-react";
import { StatusBadge } from "@/components/shared/status-badge";
import { workOrders, formatCurrency, formatDate } from "@/lib/data";

export default function WorkOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const order = workOrders.find((w) => w.id === id);

  if (!order) {
    return (
      <div className="space-y-4">
        <Link
          href="/work-orders"
          className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="mr-2 h-4 w-4" /> Back
        </Link>
        <p>Work order not found.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link
        href="/work-orders"
        className="inline-flex items-center -ml-2 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="mr-2 h-4 w-4" /> Back to Work Orders
      </Link>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <StatusBadge status={order.status} />
            <StatusBadge status={order.priority} />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">{order.title}</h1>
          <p className="text-muted-foreground mt-1">{order.description}</p>
        </div>
        <p className="text-2xl font-bold">{formatCurrency(order.estimatedCost)}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border bg-card p-4 shadow-sm">
          <div className="flex items-center gap-2 text-muted-foreground text-sm mb-1">
            <User className="h-4 w-4" /> Customer
          </div>
          <p className="font-medium">{order.customerName}</p>
        </div>
        <div className="rounded-xl border bg-card p-4 shadow-sm">
          <div className="flex items-center gap-2 text-muted-foreground text-sm mb-1">
            <User className="h-4 w-4" /> Technician
          </div>
          <p className="font-medium">
            {order.technicianName || "Unassigned"}
          </p>
        </div>
        <div className="rounded-xl border bg-card p-4 shadow-sm">
          <div className="flex items-center gap-2 text-muted-foreground text-sm mb-1">
            <Clock className="h-4 w-4" /> Schedule
          </div>
          <p className="font-medium">
            {formatDate(order.scheduledDate)} · {order.scheduledTime}
          </p>
        </div>
        <div className="rounded-xl border bg-card p-4 shadow-sm">
          <div className="flex items-center gap-2 text-muted-foreground text-sm mb-1">
            <MapPin className="h-4 w-4" /> Location
          </div>
          <p className="font-medium text-sm">{order.address}</p>
        </div>
      </div>

      <div className="rounded-xl border bg-card p-5 shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <StickyNote className="h-4 w-4 text-primary" />
          <h2 className="font-semibold">Notes</h2>
        </div>
        {order.notes.length === 0 ? (
          <p className="text-sm text-muted-foreground">No notes yet.</p>
        ) : (
          <ul className="space-y-2">
            {order.notes.map((note, i) => (
              <li
                key={i}
                className="rounded-lg bg-muted/50 px-4 py-3 text-sm"
              >
                {note}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
