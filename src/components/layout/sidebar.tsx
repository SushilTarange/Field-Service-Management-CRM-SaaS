"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  UserPlus,
  ClipboardList,
  Wrench,
  Calendar,
  FileText,
  Receipt,
  BarChart3,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Briefcase,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useAuth } from "@/components/providers/auth-provider";
import { ROLE_NAV, type NavKey } from "@/lib/auth";
import type { LucideIcon } from "lucide-react";

const NAV_CONFIG: Record<
  NavKey,
  { href: string; label: string; icon: LucideIcon }
> = {
  dashboard: { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  customers: { href: "/customers", label: "Customers", icon: Users },
  leads: { href: "/leads", label: "Leads", icon: UserPlus },
  "work-orders": {
    href: "/work-orders",
    label: "Work Orders",
    icon: ClipboardList,
  },
  technicians: { href: "/technicians", label: "Technicians", icon: Wrench },
  scheduling: { href: "/scheduling", label: "Scheduling", icon: Calendar },
  quotations: { href: "/quotations", label: "Quotations", icon: FileText },
  invoices: { href: "/invoices", label: "Invoices", icon: Receipt },
  reports: { href: "/reports", label: "Reports", icon: BarChart3 },
  "ai-assistant": {
    href: "/ai-assistant",
    label: "AI Assistant",
    icon: Sparkles,
  },
  "my-jobs": { href: "/my-jobs", label: "My Jobs", icon: Briefcase },
};

const ROLE_SUBTITLE: Record<string, string> = {
  Admin: "Admin Portal",
  Dispatcher: "Dispatch Portal",
  Technician: "Field Portal",
};

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

export function Sidebar({ collapsed, onToggle }: SidebarProps) {
  const pathname = usePathname();
  const { role } = useAuth();
  const keys = role ? ROLE_NAV[role] : [];

  return (
    <aside
      className={cn(
        "fixed inset-y-0 left-0 z-40 flex flex-col border-r border-sidebar-border bg-sidebar transition-all duration-300",
        collapsed ? "w-[72px]" : "w-64"
      )}
    >
      <div className="flex h-16 items-center gap-2 border-b border-sidebar-border px-4">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold text-sm">
          FF
        </div>
        {!collapsed && (
          <div className="flex flex-col overflow-hidden">
            <span className="truncate text-sm font-semibold text-sidebar-foreground">
              FieldFlow
            </span>
            <span className="truncate text-[11px] text-muted-foreground">
              {role ? ROLE_SUBTITLE[role] : "FSM CRM"}
            </span>
          </div>
        )}
      </div>

      <ScrollArea className="flex-1 py-3">
        <nav className="flex flex-col gap-0.5 px-2">
          {keys.map((key) => {
            const item = NAV_CONFIG[key];
            const active =
              pathname === item.href || pathname.startsWith(item.href + "/");
            const Icon = item.icon;
            const link = (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                )}
              >
                <Icon className="h-[18px] w-[18px] shrink-0" />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </Link>
            );

            if (collapsed) {
              return (
                <Tooltip key={item.href}>
                  <TooltipTrigger
                    render={
                      <Link
                        href={item.href}
                        className={cn(
                          "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                          active
                            ? "bg-primary text-primary-foreground shadow-sm"
                            : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                        )}
                      />
                    }
                  >
                    <Icon className="h-[18px] w-[18px] shrink-0" />
                  </TooltipTrigger>
                  <TooltipContent side="right">{item.label}</TooltipContent>
                </Tooltip>
              );
            }
            return link;
          })}
        </nav>
      </ScrollArea>

      <div className="border-t border-sidebar-border p-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={onToggle}
          className="w-full justify-center text-muted-foreground"
        >
          {collapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <>
              <ChevronLeft className="h-4 w-4 mr-2" />
              Collapse
            </>
          )}
        </Button>
      </div>
    </aside>
  );
}
