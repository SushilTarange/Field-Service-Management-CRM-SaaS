"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Wrench } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAuth } from "@/components/providers/auth-provider";
import { ROLE_HOME, ROLE_USERS } from "@/lib/auth";
import type { UserRole } from "@/lib/types";
import { toast } from "sonner";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [role, setRole] = useState<UserRole>("Admin");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      login(role);
      const user = ROLE_USERS[role];
      toast.success(`Welcome back, ${user.name.split(" ")[0]}!`, {
        description: `Signed in as ${role}`,
      });
      router.push(ROLE_HOME[role]);
    }, 800);
  }

  return (
    <div className="flex min-h-screen">
      <div className="relative hidden w-1/2 overflow-hidden bg-gradient-to-br from-blue-600 via-blue-700 to-blue-900 lg:flex lg:flex-col lg:justify-between p-12 text-white">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PHBhdGggZD0iTTM2IDM0djItaDJ2LTJoLTJ6bTAtNHYyaDJ2LTJoLTJ6bTAgNHYyaDJ2LTJoLTJ6bTItMnYyaDJ2LTJoLTJ6bS0yIDJ2Mmgydi0yaC0yem0wLTJ2Mmgydi0yaC0yeiIvPjwvZz48L2c+PC9zdmc+')] opacity-50" />
        <div className="relative z-10">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 backdrop-blur">
              <Wrench className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">FieldFlow</h1>
              <p className="text-sm text-blue-200">FSM CRM Platform</p>
            </div>
          </div>
        </div>
        <div className="relative z-10 space-y-6">
          <h2 className="text-4xl font-bold leading-tight tracking-tight">
            Run your field service
            <br />
            business smarter.
          </h2>
          <p className="max-w-md text-lg text-blue-100">
            Schedule jobs, manage technicians, close leads, and invoice customers
            — all in one modern platform built for service companies.
          </p>
          <div className="space-y-3 rounded-xl bg-white/10 p-4 backdrop-blur text-sm">
            <p className="font-semibold text-white">Demo roles</p>
            <p className="text-blue-100">
              <span className="font-medium text-white">Admin</span> — full CRM,
              billing & reports
            </p>
            <p className="text-blue-100">
              <span className="font-medium text-white">Dispatcher</span> —
              scheduling, jobs & technicians
            </p>
            <p className="text-blue-100">
              <span className="font-medium text-white">Technician</span> — my
              jobs & field schedule only
            </p>
          </div>
        </div>
        <p className="relative z-10 text-sm text-blue-300">
          © 2026 FieldFlow Inc. All rights reserved.
        </p>
      </div>

      <div className="flex w-full flex-col justify-center px-6 py-12 lg:w-1/2 lg:px-16 xl:px-24">
        <div className="mx-auto w-full max-w-md space-y-8">
          <div className="flex items-center gap-2 lg:hidden">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Wrench className="h-4 w-4" />
            </div>
            <span className="text-lg font-bold">FieldFlow</span>
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl font-bold tracking-tight">Welcome back</h2>
            <p className="text-muted-foreground">
              Choose a role to see that portal experience.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={ROLE_USERS[role].email}
                readOnly
                className="bg-muted/40"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
                <Link
                  href="/forgot-password"
                  className="text-sm text-primary hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  defaultValue="demo1234"
                  required
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="role">Sign in as</Label>
              <Select
                value={role}
                onValueChange={(v) => v && setRole(v as UserRole)}
              >
                <SelectTrigger id="role">
                  <SelectValue placeholder="Select role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Admin">Admin — Alex Rivera</SelectItem>
                  <SelectItem value="Dispatcher">
                    Dispatcher — Sam Torres
                  </SelectItem>
                  <SelectItem value="Technician">
                    Technician — Mike Johnson
                  </SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                {role === "Admin" &&
                  "Full access: customers, billing, reports, AI."}
                {role === "Dispatcher" &&
                  "Ops access: dispatch, schedule, leads — no invoices/reports."}
                {role === "Technician" &&
                  "Field access: your jobs and schedule only."}
              </p>
            </div>

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Signing in..." : `Sign in as ${role}`}
            </Button>
          </form>

          <p className="text-center text-sm text-muted-foreground">
            Password is pre-filled for demo. Pick a role and sign in.
          </p>
        </div>
      </div>
    </div>
  );
}
