# AI-CFO Codebase Map

## Supabase Database Schema

### Table: `transactions`
- `id` (uuid, primary key)
- `created_at` (timestamp with time zone, default: now())
- `vendor` (text, not null)
- `date` (date, not null)
- `amount` (numeric, not null)
- `category` (text, not null)
- `expense_type` (text, not null) - e.g., 'Operational', 'Capital', 'Cost of Goods Sold'
- `gst_tax_bracket` (numeric, not null) - e.g., 0, 5, 12, 18, 28
- `user_id` (uuid, references auth.users) - optional, for tracking which user uploaded
- `raw_text` (text, nullable) - original text extracted from receipt/invoice
- `source_file_url` (text, nullable) - URL of the uploaded image/PDF

## Component Tree (Proposed)
```text
App
 ├── LoginView (Google OAuth Auth UI)
 ├── Header (Profile & Notifications Dropdowns)
 ├── Sidebar (Navigation: Dashboard, Data Ingest, Chat)
 ├── MainContent
 │    ├── DashboardView (The "One-Click CFO")
 │    │    ├── KPIs (Revenue, Expenses, Profit)
 │    │    ├── StrategicAdvice (LLM 3-point summary)
 │    │    └── RecentTransactionsTable
 │    ├── IngestionView
 │    │    ├── DragDropZone (Image/PDF upload)
 │    │    ├── CameraCapture (Webcam integration)
 │    │    └── ProcessingStatus (Gemini API state)
 │    └── ChatView (Chat-to-Database)
 │         ├── ChatMessageList
 │         └── ChatInput (Text to SQL via LLaMA 3.3 / Gemini Flash)
 ├── Footer
 └── lib/ (AI & Backend Integrations)
      ├── supabase.ts (Supabase client & types)
      ├── gemini.ts (Gemini Vision API logic)
      └── groq.ts (Text-to-SQL logic)
```
