"use client";

import { useState } from "react";
import {
  Sparkles,
  History,
  MessageSquare,
  FileText,
  Copy,
  Check,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { customers } from "@/lib/data";
import {
  summarizeCustomerHistory,
  suggestFollowUpMessage,
  generateQuotationDescription,
} from "@/lib/ai";
import { toast } from "sonner";

export default function AIAssistantPage() {
  const [customerId, setCustomerId] = useState(customers[0]?.id || "");
  const [serviceType, setServiceType] = useState("hvac");
  const [context, setContext] = useState(
    "the quotation we sent for your AC replacement"
  );
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState("summary");

  const customer = customers.find((c) => c.id === customerId);

  function runAI(type: string) {
    if (!customer) return;
    setLoading(true);
    setOutput("");
    setTimeout(() => {
      let result = "";
      if (type === "summary") {
        result = summarizeCustomerHistory(
          customer.name,
          customer.jobsCount,
          customer.totalSpent,
          customer.notes
        );
      } else if (type === "followup") {
        result = suggestFollowUpMessage(customer.name, context);
      } else {
        result = generateQuotationDescription(serviceType, customer.name);
      }
      setOutput(result);
      setLoading(false);
    }, 700);
  }

  function copyOutput() {
    navigator.clipboard.writeText(output);
    setCopied(true);
    toast.success("Copied to clipboard");
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <Sparkles className="h-6 w-6 text-primary" />
          <h1 className="text-2xl font-bold tracking-tight">AI Assistant</h1>
        </div>
        <p className="text-muted-foreground">
          Summarize history, draft follow-ups, and generate quotation copy.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border bg-card p-5 shadow-sm space-y-5">
          <div className="space-y-2">
            <Label>Select Customer</Label>
            <Select value={customerId} onValueChange={(v) => v && setCustomerId(v)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {customers.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.name}
                    {c.company ? ` — ${c.company}` : ""}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {customer && (
            <div className="rounded-lg bg-muted/50 p-4 text-sm space-y-1">
              <p className="font-medium">{customer.name}</p>
              <p className="text-muted-foreground">
                {customer.jobsCount} jobs · $
                {customer.totalSpent.toLocaleString()} lifetime · {customer.type}
              </p>
              {customer.notes && (
                <p className="text-muted-foreground italic mt-2">
                  &ldquo;{customer.notes}&rdquo;
                </p>
              )}
            </div>
          )}

          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="w-full">
              <TabsTrigger value="summary" className="flex-1 gap-1.5">
                <History className="h-3.5 w-3.5" />
                Summary
              </TabsTrigger>
              <TabsTrigger value="followup" className="flex-1 gap-1.5">
                <MessageSquare className="h-3.5 w-3.5" />
                Follow-up
              </TabsTrigger>
              <TabsTrigger value="quotation" className="flex-1 gap-1.5">
                <FileText className="h-3.5 w-3.5" />
                Quotation
              </TabsTrigger>
            </TabsList>

            <TabsContent value="summary" className="space-y-4 mt-4">
              <p className="text-sm text-muted-foreground">
                Generate a professional summary of this customer&apos;s service
                history, spending, and relationship health.
              </p>
              <Button
                className="w-full"
                onClick={() => runAI("summary")}
                disabled={loading}
              >
                <Sparkles className="mr-2 h-4 w-4" />
                {loading ? "Generating..." : "Summarize Customer History"}
              </Button>
            </TabsContent>

            <TabsContent value="followup" className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label>Follow-up context</Label>
                <Textarea
                  rows={3}
                  value={context}
                  onChange={(e) => setContext(e.target.value)}
                  placeholder="What are you following up about?"
                />
              </div>
              <Button
                className="w-full"
                onClick={() => runAI("followup")}
                disabled={loading}
              >
                <Sparkles className="mr-2 h-4 w-4" />
                {loading ? "Generating..." : "Suggest Follow-up Message"}
              </Button>
            </TabsContent>

            <TabsContent value="quotation" className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label>Service Type</Label>
                <Select value={serviceType} onValueChange={(v) => v && setServiceType(v)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="hvac">HVAC / AC</SelectItem>
                    <SelectItem value="electrical">Electrical</SelectItem>
                    <SelectItem value="plumbing">Plumbing</SelectItem>
                    <SelectItem value="solar">Solar</SelectItem>
                    <SelectItem value="cctv">CCTV / Security</SelectItem>
                    <SelectItem value="appliance">Appliance Repair</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button
                className="w-full"
                onClick={() => runAI("quotation")}
                disabled={loading}
              >
                <Sparkles className="mr-2 h-4 w-4" />
                {loading ? "Generating..." : "Generate Quotation Description"}
              </Button>
            </TabsContent>
          </Tabs>
        </div>

        <div className="rounded-xl border bg-card p-5 shadow-sm flex flex-col min-h-[420px]">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold">Output</h2>
            {output && (
              <Button variant="outline" size="sm" onClick={copyOutput}>
                {copied ? (
                  <Check className="mr-1.5 h-3.5 w-3.5" />
                ) : (
                  <Copy className="mr-1.5 h-3.5 w-3.5" />
                )}
                {copied ? "Copied" : "Copy"}
              </Button>
            )}
          </div>

          {loading ? (
            <div className="flex flex-1 items-center justify-center">
              <div className="flex flex-col items-center gap-3">
                <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                <p className="text-sm text-muted-foreground">
                  AI is thinking...
                </p>
              </div>
            </div>
          ) : output ? (
            <div className="flex-1 overflow-auto rounded-lg bg-muted/40 p-4">
              <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed">
                {output}
              </pre>
            </div>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center text-center text-muted-foreground">
              <Sparkles className="h-10 w-10 mb-3 opacity-30" />
              <p className="text-sm">
                Select a tool and generate content.
                <br />
                Results will appear here.
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="rounded-xl border bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/40 dark:to-indigo-950/40 p-5">
        <h3 className="font-semibold mb-2">How it works</h3>
        <div className="grid gap-4 sm:grid-cols-3 text-sm text-muted-foreground">
          <div>
            <p className="font-medium text-foreground mb-1">Customer Summary</p>
            Analyzes job count, spend, and notes to produce a relationship
            overview with recommendations.
          </div>
          <div>
            <p className="font-medium text-foreground mb-1">Follow-up Writer</p>
            Drafts a polished, ready-to-send message tailored to the customer
            and your follow-up context.
          </div>
          <div>
            <p className="font-medium text-foreground mb-1">Quotation Copy</p>
            Generates professional scope descriptions for HVAC, electrical,
            plumbing, solar, CCTV, and appliance work.
          </div>
        </div>
      </div>
    </div>
  );
}
