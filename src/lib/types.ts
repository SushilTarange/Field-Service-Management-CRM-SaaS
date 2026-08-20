export type UserRole = "Admin" | "Dispatcher" | "Technician";

export type LeadStatus = "New" | "Contacted" | "Quotation" | "Won" | "Lost";
export type Priority = "Low" | "Medium" | "High";
export type JobStatus = "Pending" | "In Progress" | "Completed";
export type TechnicianStatus = "Available" | "On Job" | "Off Duty";
export type QuotationStatus = "Draft" | "Sent" | "Accepted" | "Rejected" | "Converted";
export type InvoiceStatus = "Draft" | "Sent" | "Paid" | "Overdue";

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  company?: string;
  address: string;
  city: string;
  type: "Residential" | "Commercial";
  createdAt: string;
  notes?: string;
  totalSpent: number;
  jobsCount: number;
}

export interface Lead {
  id: string;
  name: string;
  email: string;
  phone: string;
  company?: string;
  source: string;
  status: LeadStatus;
  assignedTo: string;
  value: number;
  notes: string;
  followUps: { date: string; note: string }[];
  createdAt: string;
}

export interface WorkOrder {
  id: string;
  title: string;
  customerId: string;
  customerName: string;
  technicianId?: string;
  technicianName?: string;
  priority: Priority;
  status: JobStatus;
  scheduledDate: string;
  scheduledTime: string;
  address: string;
  description: string;
  notes: string[];
  photos: string[];
  estimatedCost: number;
  createdAt: string;
}

export interface Technician {
  id: string;
  name: string;
  email: string;
  phone: string;
  specialty: string;
  status: TechnicianStatus;
  rating: number;
  completedJobs: number;
  avatar?: string;
}

export interface QuotationItem {
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface Quotation {
  id: string;
  customerId: string;
  customerName: string;
  title: string;
  items: QuotationItem[];
  status: QuotationStatus;
  validUntil: string;
  notes: string;
  createdAt: string;
  total: number;
}

export interface Invoice {
  id: string;
  quotationId?: string;
  customerId: string;
  customerName: string;
  title: string;
  items: QuotationItem[];
  status: InvoiceStatus;
  dueDate: string;
  paidAt?: string;
  createdAt: string;
  total: number;
}

export interface Activity {
  id: string;
  type: "work_order" | "lead" | "customer" | "invoice" | "quotation";
  message: string;
  timestamp: string;
  user: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
}
