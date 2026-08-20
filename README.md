# FieldFlow — AI-Powered FSM CRM

Modern Field Service Management CRM for AC repair, electricians, plumbers, solar installers, CCTV companies, and appliance service providers.

## Tech Stack

- **Next.js 16** (App Router)
- **TypeScript**
- **Tailwind CSS v4**
- **shadcn/ui**
- **Recharts**
- **next-themes** (light/dark mode)
- **Lucide React** icons

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). You will land on the login page.

### Demo Login

- Email: `alex@fieldflow.io`
- Password: `demo1234`
- Role: Admin / Dispatcher / Technician

Click **Sign in** (credentials are pre-filled) to explore the full demo.

## Modules

| Module | Path | Features |
|--------|------|----------|
| Dashboard | `/dashboard` | KPIs, revenue chart, tech status, activities |
| Customers | `/customers` | CRUD, search/filter, profile + service history |
| Leads | `/leads` | Pipeline, status tracking, notes |
| Work Orders | `/work-orders` | Create/assign, priority, status, notes |
| Technicians | `/technicians` | Availability, workload, assigned jobs |
| Scheduling | `/scheduling` | Week calendar, drag-and-drop reschedule |
| Quotations | `/quotations` | Create, AI description, PDF, convert to invoice |
| Invoices | `/invoices` | Status tracking, mark paid, PDF download |
| Reports | `/reports` | Revenue, job status, tech performance |
| AI Assistant | `/ai-assistant` | History summary, follow-ups, quote copy |

## Features

- Responsive sidebar + top navigation
- Light / Dark mode toggle
- Role selector on login (demo)
- Sample demo data throughout
- Printable PDF quotations & invoices
- Client-side AI helpers (demo, no API key required)

## Project Structure

```
src/
  app/
    login/              # Auth
    forgot-password/
    (app)/              # Authenticated shell
      dashboard/
      customers/
      leads/
      work-orders/
      technicians/
      scheduling/
      quotations/
      invoices/
      reports/
      ai-assistant/
  components/
    layout/             # Sidebar, Topbar, AppShell
    shared/             # StatCard, StatusBadge
    ui/                 # shadcn components
  lib/
    data.ts             # Demo data
    types.ts
    ai.ts               # AI helper functions
```
